import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { calculateStudentStats } from '../services/statsService';
import { syncGetClassesByStudent, syncGetQuizzesByClass, syncGetSubmissionsByStudent, syncGetUserById } from '../services/dataSync';
import {
  getClassesByStudent,
  getQuizzesByClass,
  getSubmissionsByStudent
} from '../services/dataService';
import { Target, Star, BookOpen, Trophy, Plus, X, Clock } from 'lucide-react';

interface DashboardData {
  student: {
    id: number;
    name: string;
    email: string;
  };
  is_enrolled: boolean;
  courses: Array<{
    id: number;
    title: string;
    description: string;
    quiz_count: number;
    teacher_name: string;
  }>;
  assignments: Array<{
    id: number;
    quiz_id: string;
    title: string;
    description: string;
    class_name: string;
    teacher_name: string;
    due_date: string;
    questions_count: number;
    time_limit: number;
  }>;
  calendar_deadlines: Record<string, Array<{
    title: string;
    course: string;
    status: string;
  }>>;
  notifications: Array<{
    id: number;
    type: string;
    title: string;
    message: string;
    is_read: boolean;
    time_display: string;
  }>;
}

interface Schedule {
  id: string;
  date: string;
  time: string;
  title: string;
  description: string;
  type: 'manual' | 'deadline';
  color?: string;
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    time: '',
    title: '',
    description: ''
  });

  useEffect(() => {
    const session = getSession();
    
    if (!session || !session.user) {
      navigate('/login');
      return;
    }

    if (session.user.role !== 'student') {
      navigate('/teacher/dashboard');
      return;
    }

    loadDashboard();
    loadSchedules();
  }, [navigate]);

  const loadDashboard = async () => {
    const session = getSession();
    if (!session || session.user.role !== 'student') {
      navigate('/login');
      return;
    }

    setCurrentUser(session.user);

    try {
      // OPTIMIZATION: Use sync functions for better caching and batch operations
      // Get student's classes with caching
      const studentClasses = await syncGetClassesByStudent(session.user.id);

      if (studentClasses.length === 0) {
        // No classes - set empty state immediately
        const formattedData: DashboardData = {
          student: {
            id: parseInt(session.user.id.split('-')[1]),
            name: session.user.name,
            email: session.user.email
          },
          is_enrolled: false,
          courses: [],
          assignments: [],
          calendar_deadlines: {},
          notifications: []
        };
        setDashboardData(formattedData);
        return;
      }

      // OPTIMIZATION: Parallel processing - run all independent API calls simultaneously
      const [allQuizzes, submissions, teacherIds, quizCounts] = await Promise.all([
        // Get all quizzes for all classes in batch
        (async () => {
          const quizPromises = studentClasses.map(cls => syncGetQuizzesByClass(cls.id));
          const quizzesArrays = await Promise.all(quizPromises);
          return quizzesArrays.flat().map(q => ({
            ...q,
            classId: studentClasses.find(cls => cls.id === q.classId)?.id,
            className: studentClasses.find(cls => cls.id === q.classId)?.name
          }));
        })(),

        // Get student submissions
        syncGetSubmissionsByStudent(session.user.id),

        // Collect all unique teacher IDs for batch fetching
        (async () => {
          const uniqueTeacherIds = [...new Set(studentClasses.map(cls => cls.teacherId))];
          return uniqueTeacherIds;
        })(),

        // Get quiz counts for each class in parallel
        Promise.all(studentClasses.map(cls => syncGetQuizzesByClass(cls.id).then(quizzes => quizzes.length)))
      ]);

      const submittedQuizIds = new Set(submissions.map(s => s.quizId));

      // OPTIMIZATION: Fetch all teachers in parallel instead of individual calls
      const teacherPromises = teacherIds.map(id => syncGetUserById(id));
      const teachers = await Promise.all(teacherPromises);
      const teacherMap = new Map(teachers.filter((t): t is NonNullable<any> => t !== null).map((t: any) => [t.id, t]));

      // Format courses using cached data
      const courses = studentClasses.map((cls, index) => {
        const teacher = teacherMap.get(cls.teacherId);
        return {
          id: parseInt(cls.id.split('-')[1]),
          title: cls.name,
          description: cls.description,
          quiz_count: quizCounts[index],
          teacher_name: (teacher as any)?.name || 'Unknown'
        };
      });

      // Format assignments (quizzes not yet submitted) using cached data
      const assignments = allQuizzes
        .filter(q => !submittedQuizIds.has(q.id) && q.isActive)
        .map(q => {
          const classData = studentClasses.find(c => c.id === q.classId);
          const teacher = classData ? teacherMap.get(classData.teacherId) : null;
          return {
            id: parseInt(q.id.split('-')[1]),
            quiz_id: q.id,
            title: q.title,
            description: q.description,
            class_name: q.className || 'Unknown Class',
            teacher_name: (teacher as any)?.name || 'Unknown',
            due_date: new Date(new Date(q.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            questions_count: q.questions.length,
            time_limit: q.timeLimit
          };
        });

      const formattedData: DashboardData = {
        student: {
          id: parseInt(session.user.id.split('-')[1]),
          name: session.user.name,
          email: session.user.email
        },
        is_enrolled: studentClasses.length > 0,
        courses: courses,
        assignments: assignments,
        calendar_deadlines: {},
        notifications: []
      };

      setDashboardData(formattedData);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      // Set minimal data on error to prevent blank screen
      const formattedData: DashboardData = {
        student: {
          id: parseInt(session.user.id.split('-')[1]),
          name: session.user.name,
          email: session.user.email
        },
        is_enrolled: false,
        courses: [],
        assignments: [],
        calendar_deadlines: {},
        notifications: []
      };
      setDashboardData(formattedData);
    }
  };

  const loadSchedules = () => {
    const savedSchedules = localStorage.getItem('student_schedules');
    if (savedSchedules) {
      setSchedules(JSON.parse(savedSchedules));
    }
  };

  const saveSchedules = (newSchedules: Schedule[]) => {
    localStorage.setItem('student_schedules', JSON.stringify(newSchedules));
    setSchedules(newSchedules);
  };

  const autoPopulateDeadlines = (calendar_deadlines: Record<string, Array<{title: string; course: string; status: string}>>) => {
    const savedSchedules = localStorage.getItem('student_schedules');
    let currentSchedules: Schedule[] = savedSchedules ? JSON.parse(savedSchedules) : [];
    
    currentSchedules = currentSchedules.filter(s => s.type !== 'deadline');
    
    Object.keys(calendar_deadlines).forEach(dateKey => {
      const deadlines = calendar_deadlines[dateKey];
      deadlines.forEach((deadline, index) => {
        currentSchedules.push({
          id: `deadline_${dateKey}_${index}`,
          date: dateKey,
          time: '23:59',
          title: deadline.title,
          description: deadline.course,
          type: 'deadline',
          color: deadline.status === 'overdue' ? '#ef4444' : deadline.status === 'due_today' ? '#f59e0b' : '#4fb6e1'
        });
      });
    });
    
    saveSchedules(currentSchedules);
  };

  const handleAddSchedule = () => {
    if (!selectedDate || !newSchedule.time || !newSchedule.title) return;
    
    const dateKey = selectedDate.toISOString().split('T')[0];
    const schedule: Schedule = {
      id: `manual_${Date.now()}`,
      date: dateKey,
      time: newSchedule.time,
      title: newSchedule.title,
      description: newSchedule.description,
      type: 'manual',
      color: '#4fb6e1'
    };
    
    saveSchedules([...schedules, schedule]);
    setNewSchedule({ time: '', title: '', description: '' });
    setShowAddSchedule(false);
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    saveSchedules(schedules.filter(s => s.id !== scheduleId));
  };

  const getSchedulesForDate = (date: Date) => {
    const dateKey = date.toISOString().split('T')[0];
    return schedules
      .filter(s => s.date === dateKey)
      .sort((a, b) => a.time.localeCompare(b.time));
  };

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const getInitials = (name: string) => {
    if (!name) return 'A';
    const names = name.split(' ');
    return names[0].charAt(0).toUpperCase();
  };

  const getMonthName = (month: number) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months[month];
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
    setSelectedDate(null);
  };

  const handleDateClick = (date: Date, isCurrentMonth: boolean) => {
    if (isCurrentMonth) {
      setSelectedDate(date);
      setShowAddSchedule(false);
    }
  };

  const getCalendarDays = () => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    
    const days = [];
    
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonthLastDay - i,
        isCurrentMonth: false,
        date: new Date(currentYear, currentMonth - 1, prevMonthLastDay - i)
      });
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        date: new Date(currentYear, currentMonth, i)
      });
    }
    
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
        date: new Date(currentYear, currentMonth + 1, i)
      });
    }
    
    return days;
  };

  const isDeadlineDate = (date: Date) => {
    const dateKey = date.toISOString().split('T')[0];
    return dashboardData?.calendar_deadlines?.[dateKey] || null;
  };

  const hasSchedule = (date: Date) => {
    const dateKey = date.toISOString().split('T')[0];
    return schedules.some(s => s.date === dateKey);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };



  const daySchedules = selectedDate ? getSchedulesForDate(selectedDate) : [];

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .student-dashboard-container {
          background-color: #4fb6e1;
          height: 900px;
          position: relative;
          overflow: hidden;
          width: 1440px;
          margin: 0 auto;
        }

        .background-vector {
          background-image: url('https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/vector.png');
          background-size: cover;
          height: 73.78%;
          left: 0;
          position: absolute;
          top: 26.22%;
          width: 100%;
        }

        /* Left Sidebar */
        .left-sidebar {
          height: 749px;
          left: 120px;
          position: absolute;
          top: calc(50% - 374px);
          width: 168px;
          z-index: 100;
        }

        .sidebar-container {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          padding: 40px;
          position: relative;
          top: calc(50% - 367px);
        }

        .sidebar-content {
          height: 653.68px;
          width: 88px;
        }

        .logo-container {
          height: 85px;
          width: 88px;
          position: relative;
          margin: 0 auto;
          cursor: pointer;
        }

        .logo-container:hover {
          transform: scale(1.05);
          transition: all 0.2s ease;
        }

        .menu-items {
          height: 521px;
          width: 66px;
          margin: 48px auto 0;
          position: relative;
        }

        .menu-icon {
          cursor: pointer;
          height: 65px;
          width: 65px;
          position: absolute;
          transition: all 0.2s ease;
        }

        .menu-icon:hover {
          transform: translate(0, -5px);
        }

        .menu-icon:hover .icon-bg {
          background: #439bbf;
        }

        .menu-icon:hover .icon-image {
          filter: brightness(0) invert(1);
        }

        .menu-icon:hover .icon-image path {
          stroke: #ffffff;
        }

        .icon-bg {
          background-color: #fcfcfc;
          border-radius: 32.5px;
          height: 100%;
          width: 100%;
          position: absolute;
          top: 0;
          left: 0;
          transition: all 0.2s ease;
        }

        .icon-bg.active {
          background: #439bbf;
        }

        .icon-image {
          position: absolute;
          height: 35px;
          width: 35px;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          transition: all 0.2s ease;
        }

        .icon-image.active {
          filter: brightness(0) invert(1);
        }

        .icon-image.active path {
          stroke: #ffffff;
        }

        .icon-notification { top: 0; left: 1px; }
        .icon-dashboard { top: 113px; left: 1px; }
        .icon-myclass { top: 202px; left: 1px; }
        .icon-notes { top: 291px; left: 1px; }
        .icon-logout { top: 456px; left: calc(50% - 33px); }

        /* Main Content */
        .main-content {
          position: absolute;
          left: 324px;
          top: 84px;
          width: 690px;
          z-index: 10;
        }

        /* Greeting Card */
        .greeting-card {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          height: 211px;
          padding: 32px 40px;
          margin-bottom: 24px;
        }

        .greeting-title {
          color: #439bbf;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 48px;
          font-weight: 700;
          margin-bottom: 8px;
          line-height: 1;
        }

        .greeting-subtitle {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
          line-height: 1.4;
        }

        /* Dashboard Stats & Achievements Card */
        .dashboard-stats-card {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          height: 489px;
          overflow: hidden;
          padding: 0;
        }

        .dashboard-header {
          padding: 28px 40px 20px;
          border-bottom: 2px solid rgba(67, 155, 191, 0.15);
        }

        .dashboard-title {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 18px;
          font-weight: 600;
          letter-spacing: -0.32px;
        }

        .dashboard-content-area {
          padding: 24px 40px 32px;
          max-height: 415px;
          overflow-y: auto;
        }

        /* Scrollbar styling */
        .dashboard-content-area::-webkit-scrollbar {
          width: 6px;
        }

        .dashboard-content-area::-webkit-scrollbar-track {
          background: rgba(67, 155, 191, 0.1);
          border-radius: 10px;
          margin: 10px 0;
        }

        .dashboard-content-area::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #4fb6e1, #4870aa);
          border-radius: 10px;
        }

        .dashboard-content-area::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #439bbf, #3d5f8e);
        }

        /* Quick Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: #ffffff;
          border-radius: 16px;
          padding: 20px;
          transition: all 0.3s ease;
          cursor: pointer;
          border: 2px solid transparent;
          position: relative;
          overflow: hidden;
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: var(--stat-color);
          transition: height 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 28px rgba(67, 155, 191, 0.2);
          border-color: var(--stat-color);
        }

        .stat-card:hover::before {
          height: 100%;
          opacity: 0.1;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: var(--stat-color);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
          color: #ffffff;
          transition: all 0.3s ease;
        }

        .stat-card:hover .stat-icon {
          transform: scale(1.1) rotate(5deg);
        }

        .stat-value {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .stat-label {
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 500;
        }

        /* Achievements */
        .achievements-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .achievement-badge {
          background: #ffffff;
          border-radius: 16px;
          padding: 16px;
          text-align: center;
          transition: all 0.3s ease;
          cursor: pointer;
          border: 2px solid transparent;
          position: relative;
        }

        .achievement-badge::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 16px;
          padding: 2px;
          background: linear-gradient(135deg, var(--achievement-color), transparent);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .achievement-badge:hover {
          transform: translateY(-5px) scale(1.05);
          box-shadow: 0 12px 32px rgba(67, 155, 191, 0.25);
        }

        .achievement-badge:hover::before {
          opacity: 1;
        }

        .achievement-icon-large {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: var(--achievement-color);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 12px;
          color: #ffffff;
          transition: all 0.3s ease;
        }

        .achievement-badge:hover .achievement-icon-large {
          transform: rotate(360deg) scale(1.15);
        }

        .achievement-title {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .achievement-desc {
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 10px;
          font-weight: 400;
          line-height: 1.3;
        }

        .achievement-date {
          color: #999999;
          font-family: 'Work Sans', Helvetica;
          font-size: 9px;
          font-weight: 400;
          margin-top: 6px;
        }

        /* Right Sidebar */
        .right-sidebar {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 24px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          height: 754px;
          position: absolute;
          right: 120px;
          top: 76px;
          width: 282px;
          overflow: hidden;
        }

        .right-sidebar-content {
          padding: 24px;
          height: 100%;
          overflow-y: auto;
        }

        .right-sidebar-content::-webkit-scrollbar {
          width: 6px;
        }

        .right-sidebar-content::-webkit-scrollbar-track {
          background: rgba(67, 155, 191, 0.1);
          border-radius: 10px;
        }

        .right-sidebar-content::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #4fb6e1, #4870aa);
          border-radius: 10px;
        }

        .profile-section {
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: center;
        }

        .profile-section:hover {
          transform: translate(0, -5px);
        }

        .profile-avatar-container {
          height: 100px;
          width: 100px;
          position: relative;
          margin: 0 auto;
        }

        .profile-avatar {
          background: linear-gradient(0deg, rgba(255, 255, 255, 0.49), rgba(255, 255, 255, 0.49)),
                      linear-gradient(0deg, rgba(20, 255, 165, 1), rgba(20, 255, 165, 1));
          border-radius: 50px;
          height: 100px;
          width: 100px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .profile-initial {
          color: #ffffff;
          font-family: 'Inter', Helvetica;
          font-size: 48px;
          font-weight: 500;
        }

        .profile-edit-icon {
          position: absolute;
          bottom: 7px;
          right: 0;
          height: 16px;
          width: 16px;
        }

        .profile-name {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 500;
          margin-top: 8px;
          text-align: center;
        }

        /* Modern Calendar */
        .modern-calendar {
          background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
          border-radius: 20px;
          box-shadow: 0 8px 24px rgba(79, 182, 225, 0.15);
          padding: 20px;
          margin-top: 24px;
        }

        .calendar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
          padding: 12px 16px;
          background: linear-gradient(135deg, #4fb6e1 0%, #4870aa 100%);
          border-radius: 12px;
        }

        .calendar-month {
          color: #ffffff;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          text-align: center;
        }

        .calendar-nav-btn {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: #ffffff;
          cursor: pointer;
          font-size: 18px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .calendar-nav-btn:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.1);
        }

        .calendar-weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 4px;
          margin-bottom: 8px;
        }

        .weekday {
          text-align: center;
          color: #4fb6e1;
          font-family: 'Work Sans', Helvetica;
          font-size: 10px;
          font-weight: 600;
          padding: 8px 0;
        }

        .calendar-days {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 4px;
        }

        .calendar-day {
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          cursor: pointer;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 500;
          position: relative;
          transition: all 0.2s ease;
        }

        .calendar-day.in-month {
          color: #333;
          background: #ffffff;
          border: 2px solid transparent;
        }

        .calendar-day.in-month:hover {
          background: #e3f2fd;
          border-color: #4fb6e1;
          transform: scale(1.05);
        }

        .calendar-day.out-month {
          color: #ccc;
          background: transparent;
          cursor: default;
        }

        .calendar-day.today {
          background: linear-gradient(135deg, #4fb6e1 0%, #4870aa 100%);
          color: #ffffff;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(79, 182, 225, 0.4);
        }

        .calendar-day.selected {
          background: linear-gradient(135deg, #4870aa 0%, #4fb6e1 100%);
          color: #ffffff;
          font-weight: 700;
          border: 2px solid #ffffff;
          box-shadow: 0 4px 12px rgba(72, 112, 170, 0.4);
        }

        .calendar-day.has-schedule::after {
          content: '';
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: #4fb6e1;
        }

        .calendar-day.today.has-schedule::after,
        .calendar-day.selected.has-schedule::after {
          background: #ffffff;
        }

        .calendar-day.deadline::before {
          content: '';
          position: absolute;
          top: 2px;
          right: 2px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #ef4444;
        }

        /* Schedule Section */
        .schedule-section {
          margin-top: 24px;
        }

        .schedule-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }

        .schedule-title {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
        }

        .schedule-date {
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 11px;
          font-weight: 500;
        }

        .add-schedule-btn {
          background: linear-gradient(135deg, #4fb6e1 0%, #4870aa 100%);
          border: none;
          border-radius: 8px;
          color: #ffffff;
          cursor: pointer;
          padding: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .add-schedule-btn:hover {
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(79, 182, 225, 0.3);
        }

        .schedule-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .schedule-item {
          background: #ffffff;
          border-radius: 12px;
          padding: 12px;
          border-left: 4px solid;
          transition: all 0.2s ease;
          position: relative;
        }

        .schedule-item:hover {
          transform: translateX(4px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .schedule-item-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 4px;
        }

        .schedule-time {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 11px;
          font-weight: 600;
        }

        .schedule-item-title {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 2px;
        }

        .schedule-item-desc {
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 11px;
          font-weight: 400;
          line-height: 1.4;
        }

        .schedule-delete-btn {
          background: transparent;
          border: none;
          color: #ef4444;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .schedule-delete-btn:hover {
          background: rgba(239, 68, 68, 0.1);
        }

        .add-schedule-form {
          background: #ffffff;
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 12px;
          box-shadow: 0 4px 12px rgba(79, 182, 225, 0.15);
        }

        .form-group {
          margin-bottom: 12px;
        }

        .form-label {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 11px;
          font-weight: 600;
          margin-bottom: 6px;
          display: block;
        }

        .form-input {
          width: 100%;
          padding: 8px 12px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          transition: all 0.2s ease;
        }

        .form-input:focus {
          outline: none;
          border-color: #4fb6e1;
          box-shadow: 0 0 0 3px rgba(79, 182, 225, 0.1);
        }

        .form-textarea {
          width: 100%;
          padding: 8px 12px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          min-height: 60px;
          resize: vertical;
          transition: all 0.2s ease;
        }

        .form-textarea:focus {
          outline: none;
          border-color: #4fb6e1;
          box-shadow: 0 0 0 3px rgba(79, 182, 225, 0.1);
        }

        .form-actions {
          display: flex;
          gap: 8px;
        }

        .form-btn {
          flex: 1;
          padding: 10px;
          border: none;
          border-radius: 8px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .form-btn.primary {
          background: linear-gradient(135deg, #4fb6e1 0%, #4870aa 100%);
          color: #ffffff;
        }

        .form-btn.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(79, 182, 225, 0.3);
        }

        .form-btn.secondary {
          background: #f5f5f5;
          color: #666666;
        }

        .form-btn.secondary:hover {
          background: #e0e0e0;
        }

        .empty-schedule {
          text-align: center;
          padding: 32px 16px;
          color: #999999;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
        }

        .empty-schedule-icon {
          font-size: 48px;
          margin-bottom: 12px;
        }

        .schedule-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 4px;
          font-family: 'Work Sans', Helvetica;
          font-size: 9px;
          font-weight: 600;
          margin-top: 4px;
        }

        .schedule-badge.deadline {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        .schedule-badge.manual {
          background: rgba(79, 182, 225, 0.1);
          color: #4fb6e1;
        }

        .empty-course {
          text-align: center;
          padding: 40px 20px;
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
        }
      `}</style>

      <div className="student-dashboard-container">
        {/* Background */}
        <div className="background-vector"></div>

        {/* Left Sidebar */}
        <div className="left-sidebar">
          <div className="sidebar-container">
            <div className="sidebar-content">
              {/* Logo */}
              <div className="logo-container" onClick={() => navigate('/student/dashboard')}>
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-24.svg" alt="logo" style={{ position: 'absolute', height: '45.91%', left: '13.39%', top: '0', width: '43.90%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-25.svg" alt="logo" style={{ position: 'absolute', height: '47.47%', left: '0', top: '38.43%', width: '45.40%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-26.svg" alt="logo" style={{ position: 'absolute', height: '44.18%', left: '50.02%', top: '6.65%', width: '49.25%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/puzzle-piece-27.svg" alt="logo" style={{ position: 'absolute', height: '47.47%', left: '36.84%', top: '52.53%', width: '43.90%' }} />
              </div>

              {/* Menu Items */}
              <div className="menu-items">
                {/* Notification */}
                <div className="menu-icon icon-notification" onClick={() => navigate('/student/notifications')}>
                  <div className="icon-bg"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12.02 2.91003C8.71003 2.91003 6.02003 5.60003 6.02003 8.91003V11.8C6.02003 12.41 5.76003 13.34 5.45003 13.86L4.30003 15.77C3.59003 16.95 4.08003 18.26 5.38003 18.7C9.69003 20.14 14.34 20.14 18.65 18.7C19.86 18.3 20.39 16.87 19.73 15.77L18.58 13.86C18.28 13.34 18.02 12.41 18.02 11.8V8.91003C18.02 5.61003 15.32 2.91003 12.02 2.91003Z" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round"/>
                    <path d="M13.87 3.19994C13.56 3.10994 13.24 3.03994 12.91 2.99994C11.95 2.87994 11.03 2.94994 10.17 3.19994C10.46 2.45994 11.18 1.93994 12.02 1.93994C12.86 1.93994 13.58 2.45994 13.87 3.19994Z" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15.02 19.0601C15.02 20.7101 13.67 22.0601 12.02 22.0601C11.2 22.0601 10.44 21.7201 9.90002 21.1801C9.36002 20.6401 9.02002 19.8801 9.02002 19.0601" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10"/>
                  </svg>
                </div>

                {/* Dashboard (Active) */}
                <div className="menu-icon icon-dashboard">
                  <div className="icon-bg active"></div>
                  <svg className="icon-image active" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.02 2.84003L3.63 7.04003C2.73 7.74003 2 9.23003 2 10.36V17.77C2 20.09 3.89 21.99 6.21 21.99H17.79C20.11 21.99 22 20.09 22 17.78V10.5C22 9.29003 21.19 7.74003 20.2 7.05003L14.02 2.72003C12.62 1.74003 10.37 1.79003 9.02 2.84003Z" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 17.99V14.99" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

                {/* My Class */}
                <div className="menu-icon icon-myclass" onClick={() => navigate('/student/my-class')}>
                  <div className="icon-bg"></div>
                  <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/e-learning.svg" alt="my class" style={{ position: 'absolute', height: '53.85%', left: '23.08%', top: '23.08%', width: '53.85%' }} />
                </div>

                {/* Notes */}
                <div className="menu-icon icon-notes" onClick={() => navigate('/student/notes')}>
                  <div className="icon-bg"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 2V5" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 2V5" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M7 13H15" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M7 17H12" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 3.5C19.33 3.68 21 4.95 21 9.65V15.83C21 19.95 20 22.01 15 22.01H9C4 22.01 3 19.95 3 15.83V9.65C3 4.95 4.67 3.69 8 3.5H16Z" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

                {/* Logout */}
                <div className="menu-icon icon-logout" onClick={handleLogout}>
                  <div className="icon-bg"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8.90002 7.55999C9.21002 3.95999 11.06 2.48999 15.11 2.48999H15.24C19.71 2.48999 21.5 4.27999 21.5 8.74999V15.27C21.5 19.74 19.71 21.53 15.24 21.53H15.11C11.09 21.53 9.24002 20.08 8.91002 16.54" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15 12H3.62" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M5.85 8.6499L2.5 11.9999L5.85 15.3499" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content">
          {/* Greeting Card */}
          <div className="greeting-card">
            <h1 className="greeting-title">Selamat datang kembali, {dashboardData?.student?.name?.split(' ')[0] || 'Student'}!</h1>
            <p className="greeting-subtitle">What you learn today becomes your power tomorrow.</p>
          </div>

          {/* Dashboard Stats & Achievements */}
          <div className="dashboard-stats-card">
            <div className="dashboard-header">
              <div className="dashboard-title">Dashboard Stats & Achievements</div>
            </div>
            <div className="dashboard-content-area">
              {/* Quick Stats Grid */}
              <div className="stats-grid">
                <div className="stat-card" style={{ '--stat-color': '#4fb6e1' } as React.CSSProperties}>
                  <div className="stat-icon">
                    <BookOpen size={24} />
                  </div>
                  <div className="stat-value">{dashboardData?.courses?.length || 0}</div>
                  <div className="stat-label">Kelas Aktif</div>
                </div>
                <div className="stat-card" style={{ '--stat-color': '#f59e0b' } as React.CSSProperties}>
                  <div className="stat-icon">
                    <Target size={24} />
                  </div>
                  <div className="stat-value">{dashboardData?.assignments?.length || 0}</div>
                  <div className="stat-label">Tugas</div>
                </div>
                <div className="stat-card" style={{ '--stat-color': '#10b981' } as React.CSSProperties}>
                  <div className="stat-icon">
                    <Star size={24} />
                  </div>
                  <div className="stat-value">0</div>
                  <div className="stat-label">Total Poin</div>
                </div>
                <div className="stat-card" style={{ '--stat-color': '#8b5cf6' } as React.CSSProperties}>
                  <div className="stat-icon">
                    <Trophy size={24} />
                  </div>
                  <div className="stat-value">3</div>
                  <div className="stat-label">Pencapaian</div>
                </div>
              </div>

              {/* Achievements */}
              <div className="achievements-grid">
                <div className="achievement-badge" style={{ '--achievement-color': '#4fb6e1' } as React.CSSProperties}>
                  <div className="achievement-icon-large">
                    <Target size={24} />
                  </div>
                  <div className="achievement-title">First Step</div>
                  <div className="achievement-desc">Join kelas pertama</div>
                </div>
                <div className="achievement-badge" style={{ '--achievement-color': '#10b981' } as React.CSSProperties}>
                  <div className="achievement-icon-large">
                    <Star size={24} />
                  </div>
                  <div className="achievement-title">Quiz Master</div>
                  <div className="achievement-desc">Selesaikan 5 quiz</div>
                </div>
                <div className="achievement-badge" style={{ '--achievement-color': '#f59e0b' } as React.CSSProperties}>
                  <div className="achievement-icon-large">
                    <Trophy size={24} />
                  </div>
                  <div className="achievement-title">Top Student</div>
                  <div className="achievement-desc">Rank 1 di kelas</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="right-sidebar">
          <div className="right-sidebar-content">
            {/* Profile Section */}
            <div className="profile-section" onClick={() => navigate('/student/profile')}>
              <div className="profile-avatar-container">
                <div className="profile-avatar">
                  <div className="profile-initial">{getInitials(dashboardData?.student?.name || 'Student')}</div>
                </div>
                <img
                  className="profile-edit-icon"
                  alt="Edit"
                  src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/vuesax-outline-edit.svg"
                />
              </div>
              <div className="profile-name">
                {dashboardData?.student?.name || 'Student'}
              </div>
            </div>

            {/* Modern Calendar */}
            <div className="modern-calendar">
              <div className="calendar-header">
                <button className="calendar-nav-btn" onClick={handlePrevMonth}>‹</button>
                <div className="calendar-month">
                  {getMonthName(currentMonth)} {currentYear}
                </div>
                <button className="calendar-nav-btn" onClick={handleNextMonth}>›</button>
              </div>

              <div className="calendar-weekdays">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                  <div key={idx} className="weekday">{day}</div>
                ))}
              </div>

              <div className="calendar-days">
                {getCalendarDays().map((day, idx) => (
                  <div
                    key={idx}
                    className={`calendar-day ${
                      day.isCurrentMonth ? 'in-month' : 'out-month'
                    } ${
                      isToday(day.date) ? 'today' : ''
                    } ${
                      selectedDate && day.date.toDateString() === selectedDate.toDateString() ? 'selected' : ''
                    } ${
                      hasSchedule(day.date) ? 'has-schedule' : ''
                    } ${
                      isDeadlineDate(day.date) ? 'deadline' : ''
                    }`}
                    onClick={() => handleDateClick(day.date, day.isCurrentMonth)}
                  >
                    {day.day}
                  </div>
                ))}
              </div>
            </div>

            {/* Schedule Section */}
            <div className="schedule-section">
              <div className="schedule-header">
                <div>
                  <div className="schedule-title">Jadwal Belajar</div>
                  {selectedDate && (
                    <div className="schedule-date">
                      {selectedDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                  )}
                </div>
                {selectedDate && (
                  <button className="add-schedule-btn" onClick={() => setShowAddSchedule(!showAddSchedule)}>
                    {showAddSchedule ? <X size={16} /> : <Plus size={16} />}
                  </button>
                )}
              </div>

              {selectedDate && showAddSchedule && (
                <div className="add-schedule-form">
                  <div className="form-group">
                    <label className="form-label">Waktu</label>
                    <input
                      type="time"
                      className="form-input"
                      value={newSchedule.time}
                      onChange={(e) => setNewSchedule({ ...newSchedule, time: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Judul</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Contoh: Belajar Matematika"
                      value={newSchedule.title}
                      onChange={(e) => setNewSchedule({ ...newSchedule, title: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Keterangan</label>
                    <textarea
                      className="form-textarea"
                      placeholder="Contoh: Bab Eksponen & Logaritma"
                      value={newSchedule.description}
                      onChange={(e) => setNewSchedule({ ...newSchedule, description: e.target.value })}
                    />
                  </div>
                  <div className="form-actions">
                    <button 
                      className="form-btn secondary"
                      onClick={() => {
                        setShowAddSchedule(false);
                        setNewSchedule({ time: '', title: '', description: '' });
                      }}
                    >
                      Batal
                    </button>
                    <button 
                      className="form-btn primary"
                      onClick={handleAddSchedule}
                      disabled={!newSchedule.time || !newSchedule.title}
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              )}

              {selectedDate ? (
                daySchedules.length > 0 ? (
                  <div className="schedule-list">
                    {daySchedules.map((schedule) => (
                      <div 
                        key={schedule.id} 
                        className="schedule-item"
                        style={{ borderLeftColor: schedule.color || '#4fb6e1' }}
                      >
                        <div className="schedule-item-header">
                          <div>
                            <div className="schedule-time">
                              <Clock size={12} />
                              {schedule.time}
                            </div>
                            <div className="schedule-item-title">{schedule.title}</div>
                            {schedule.description && (
                              <div className="schedule-item-desc">{schedule.description}</div>
                            )}
                            <span className={`schedule-badge ${schedule.type}`}>
                              {schedule.type === 'deadline' ? '📌 Deadline' : '✏️ Manual'}
                            </span>
                          </div>
                          {schedule.type === 'manual' && (
                            <button 
                              className="schedule-delete-btn"
                              onClick={() => handleDeleteSchedule(schedule.id)}
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-schedule">
                    <div className="empty-schedule-icon">📅</div>
                    <div>Belum ada jadwal untuk hari ini</div>
                    <div style={{ fontSize: '10px', marginTop: '4px' }}>
                      Klik tombol + untuk menambah jadwal
                    </div>
                  </div>
                )
              ) : (
                <div className="empty-schedule">
                  <div className="empty-schedule-icon">🗓️</div>
                  <div>Pilih tanggal untuk melihat jadwal</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}