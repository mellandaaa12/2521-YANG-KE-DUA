import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getSession, clearSession } from '../services/api';
import { 
  getClassesByTeacher, 
  getQuizzesByClass, 
  getMaterialsByClass,
  getSubmissionsByQuiz,
  getSubmissions,
  getUserById 
} from '../services/localStorage';
import { Trophy, Clock, Plus, X } from 'lucide-react';
import QuizTypeModal from '../components/QuizTypeModal';

interface ClassData {
  id: string;
  title: string;
  class_code: string;
  student_count: number;
  material_count: number;
  active_quiz_count: number;
}

interface StudentSpotlight {
  id: string;
  name: string;
  class_name: string;
  points: number;
  rank_change: number;
  type: 'top' | 'attention';
  reason?: string;
}

interface TeacherStats {
  total_classes: number;
  total_materials: number;
  total_students: number;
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

export default function TeacherMyClass() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [stats, setStats] = useState<TeacherStats>({ total_classes: 0, total_materials: 0, total_students: 0 });
  const [topStudents, setTopStudents] = useState<StudentSpotlight[]>([]);
  const [needsAttention, setNeedsAttention] = useState<StudentSpotlight[]>([]);
  const [loading, setLoading] = useState(true);
  const [showQuizTypeModal, setShowQuizTypeModal] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [newSchedule, setNewSchedule] = useState({ time: '', title: '', description: '' });
  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'teacher') {
      navigate('/student/dashboard');
      return;
    }

    loadData();
    loadSchedules();
  }, [user, navigate]);

  const loadData = async () => {
    try {
      const session = getSession();
      if (!session || !session.user) return;

      // Load classes from localStorage
      const teacherClasses = getClassesByTeacher(session.user.id);
      
      // Format classes data
      const formattedClasses: ClassData[] = teacherClasses.map(cls => {
        const materials = getMaterialsByClass(cls.id);
        const quizzes = getQuizzesByClass(cls.id);
        
        return {
          id: cls.id,
          title: cls.name,
          class_code: cls.code,
          student_count: cls.studentIds.length,
          material_count: materials.length,
          active_quiz_count: quizzes.filter(q => q.isActive).length
        };
      });

      // Calculate stats
      const totalStudents = new Set<string>();
      let totalMaterials = 0;
      let totalQuizzes = 0;

      teacherClasses.forEach(cls => {
        cls.studentIds.forEach(sid => totalStudents.add(sid));
        totalMaterials += getMaterialsByClass(cls.id).length;
        totalQuizzes += getQuizzesByClass(cls.id).length;
      });

      const teacherStats: TeacherStats = {
        total_classes: teacherClasses.length,
        total_materials: totalMaterials,
        total_students: totalStudents.size
      };

      // Get submissions only from current teacher's classes
      const teacherClassIds = teacherClasses.map(cls => cls.id);
      const allSubmissions = getSubmissions().filter(sub => teacherClassIds.includes(sub.classId));
      const studentScores = new Map<string, { total: number, count: number, classId: string }>();

      allSubmissions.forEach(sub => {
        const existing = studentScores.get(sub.studentId) || { total: 0, count: 0, classId: sub.classId };
        existing.total += sub.score;
        existing.count += 1;
        existing.classId = sub.classId;
        studentScores.set(sub.studentId, existing);
      });

      // Calculate average and create student spotlight
      const studentAverages = Array.from(studentScores.entries()).map(([studentId, data]) => {
        const student = getUserById(studentId);
        const classData = teacherClasses.find(c => c.id === data.classId);
        return {
          id: studentId,
          name: student?.name || 'Unknown',
          class_name: classData?.name || 'Unknown Class',
          points: Math.round(data.total / data.count),
          rank_change: 0,
          type: 'top' as const
        };
      });

      // Sort by score
      studentAverages.sort((a, b) => b.points - a.points);

      // Top 3 students
      const topThree = studentAverages.slice(0, 3);

      // Students need attention (score < 70)
      const needsAttentionList = studentAverages
        .filter(s => s.points < 70)
        .slice(0, 3)
        .map(s => ({
          ...s,
          type: 'attention' as const,
          reason: 'Nilai rata-rata di bawah 70'
        }));

      setClasses(formattedClasses);
      setStats(teacherStats);
      setTopStudents(topThree);
      setNeedsAttention(needsAttentionList);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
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

  const isTodayCalendar = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const hasSchedule = (date: Date) => {
    const dateKey = date.toISOString().split('T')[0];
    return schedules.some(s => s.date === dateKey);
  };

  const getSchedulesForDate = (date: Date) => {
    const dateKey = date.toISOString().split('T')[0];
    return schedules
      .filter(s => s.date === dateKey)
      .sort((a, b) => a.time.localeCompare(b.time));
  };

  const loadSchedules = () => {
    const savedSchedules = localStorage.getItem('teacher_schedules');
    if (savedSchedules) {
      setSchedules(JSON.parse(savedSchedules));
    }
  };

  const saveSchedules = (newSchedules: Schedule[]) => {
    localStorage.setItem('teacher_schedules', JSON.stringify(newSchedules));
    setSchedules(newSchedules);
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

  const getInitials = (name: string) => {
    if (!name) return 'A';
    const names = name.split(' ');
    return names[0].charAt(0).toUpperCase();
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: '#4fb6e1', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'white', fontFamily: 'Pixelify Sans, Helvetica', fontSize: '24px', fontWeight: 700 }}>Loading...</div>
      </div>
    );
  }

  const daySchedules = selectedDate ? getSchedulesForDate(selectedDate) : [];

  return (
    <>
      <div className="myclass-as-teacher screen">
        {/* Background Image */}
        <img 
          className="vector-axLyb7"
          src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vector.png"
          alt="Vector"
        />

        {/* Right Sidebar */}
        <div className="side-bar-teacher-axLyb7">
          {/* Profile Section */}
          <div className="frame-427319385-onu2vW">
            <div className="profile-XkRuNj smart-layers-pointers" onClick={() => navigate('/teacher/profile')}>
              <div className="avatar-text-100-HjiTgL">
                <div className="a-Kx1VxR">{getInitials(user?.name || 'G')}</div>
              </div>
              <div className="mellanda-kurniawati-HjiTgL">{user?.name || 'Guru Queez'}</div>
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
              {getCalendarDays().map((dayInfo, index) => (
                <div
                  key={index}
                  className={`calendar-day ${dayInfo.isCurrentMonth ? 'in-month' : 'out-month'} ${
                    isTodayCalendar(dayInfo.date) ? 'today' : ''
                  } ${
                    selectedDate && dayInfo.date.toDateString() === selectedDate.toDateString() ? 'selected' : ''
                  } ${
                    hasSchedule(dayInfo.date) ? 'has-schedule' : ''
                  }`}
                  onClick={() => handleDateClick(dayInfo.date, dayInfo.isCurrentMonth)}
                >
                  {dayInfo.day}
                </div>
              ))}
            </div>
          </div>

          {/* Schedule Section */}
          <div className="schedule-section-teacher">
            <div className="schedule-header">
              <div>
                <div className="schedule-title">Jadwal Mengajar</div>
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
                    placeholder="Contoh: Mengajar Matematika"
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

        {/* Left Sidebar Navigation */}
        <div className="nav-bar-axLyb7">
          <div className="nav-bar-student-OC6zso">
            <div className="group-63-zDsy38">
              {/* Logo */}
              <div className="logo-2523-vmEbM6" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                <img className="puzzle_piece-OjcPbq puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-24.svg" alt="puzzle_piece" />
                <img className="puzzle_piece-jDfJRH puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-25.svg" alt="puzzle_piece" />
                <img className="puzzle_piece-o10uWP puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-26.svg" alt="puzzle_piece" />
                <img className="puzzle_piece-nrx2ZD puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-27.svg" alt="puzzle_piece" />
              </div>

              {/* Navigation Icons */}
              <div className="group-62-vmEbM6">
                {/* Logout */}
                <div className="logout-r0Wx3h smart-layers-pointers" onClick={handleLogout}>
                  <div className="ellipse-2-TDkdRC ellipse-2"></div>
                  <img className="vuesaxoutlinelogout-TDkdRC" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-logout-1.svg" alt="vuesax/outline/logout" />
                </div>

                <div className="group-61-r0Wx3h">
                  {/* Notification */}
                  <div className="notification-8uIbgO smart-layers-pointers" onClick={() => navigate('/teacher/notifications')}>
                    <div className="ellipse-2-lX62Zz smart-layers-pointers ellipse-2"></div>
                    <img className="vuesaxoutlinenotification-bing-lX62Zz" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-notification-bing-1.svg" alt="vuesax/outline/notification-bing" />
                  </div>

                  {/* Notes */}
                  <div className="notes-8uIbgO smart-layers-pointers" onClick={() => navigate('/teacher/notes')}>
                    <div className="ellipse-2-ktuRGH ellipse-2"></div>
                    <img className="vuesaxoutlinestickynote-ktuRGH" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/vuesax-outline-stickynote-5.svg" alt="vuesax/outline/stickynote" />
                  </div>

                  {/* Course - Active */}
                  <div className="course-8uIbgO smart-layers-pointers">
                    <div className="ellipse-2-21ILnx ellipse-2"></div>
                    <img className="e-learning-21ILnx" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/e-learning-3.svg" alt="E-Learning" />
                  </div>

                  {/* Dashboard */}
                  <div className="dashboard-8uIbgO smart-layers-pointers" onClick={() => navigate('/teacher/dashboard')}>
                    <div className="ellipse-2-YxUzU5 ellipse-2"></div>
                    <img className="vuesaxoutlinehome-2-YxUzU5" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/vuesax-outline-home-2-8.svg" alt="vuesax/outline/home-2" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Header Card */}
        <div className="frame-427319389-axLyb7">
          <div className="frame-427319388-HwmJZx">
            <h1 className="every-lesson-builds-tomorrow-qlxwCy">Every Lesson Builds Tomorrow</h1>
            <p className="what-you-teach-today-qlxwCy">What you teach today shapes tomorrow's leaders</p>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="frame-427319425-axLyb7">
          {/* Action Buttons */}
          <div className="frame-427319194-N0KnM7">
            <div className="component-22-jsJql7 smart-layers-pointers">
              <div className="button" onClick={() => navigate('/teacher/create-material')} style={{ cursor: 'pointer' }}>
                <div className="frame-427319439-X5RfJE frame-427319439">
                  <img className="vuesaxoutlinemessage-add-CQuVpf" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-message-add-3.svg" alt="vuesax/outline/message-add" />
                </div>
                <div className="leaderboard worksans-normal-black-12px">Buat Materi</div>
              </div>
            </div>

            <div className="component-23-jsJql7 smart-layers-pointers">
              <div className="button" onClick={() => setShowQuizTypeModal(true)} style={{ cursor: 'pointer' }}>
                <div className="frame-427319439-GXtDlP frame-427319439">
                  <img className="vuesaxoutlinebook-SkIsf5" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-book-3.svg" alt="vuesax/outline/book" />
                </div>
                <div className="leaderboard worksans-normal-black-12px">Buat Tugas</div>
              </div>
            </div>

            <div className="component-25-jsJql7 smart-layers-pointers">
              <div className="button" onClick={() => navigate('/teacher/class-list')} style={{ cursor: 'pointer' }}>
                <div className="frame-427319439-bqcDX8 frame-427319439">
                  <img className="vuesaxoutlinebox-2-qNz728" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-box-2-3.svg" alt="vuesax/outline/box-2" />
                </div>
                <div className="leaderboard worksans-normal-black-12px">Buat Kelas</div>
              </div>
            </div>

            <div className="button-leaderboard-teacher-jsJql7 smart-layers-pointers">
              <div className="button" onClick={() => navigate('/teacher/leaderboard')} style={{ cursor: 'pointer' }}>
                <div className="frame-427319439-AMVxiY frame-427319439">
                  <Trophy className="vuesaxoutlinearchive-book-gmw8Je" size={35} style={{ color: '#4fb6e1', stroke: '#4fb6e1' }} />
                </div>
                <div className="leaderboard-AMVxiY leaderboard worksans-normal-black-12px">Leaderboard</div>
              </div>
            </div>
          </div>

          {/* Scrollable Section - Daftar Kelas & Student Spotlight */}
          <div className="frame-427319463-N0KnM7">
            {/* Class List */}
            <div className="frame-427319437-bUa9Sg">
              <div className="daftar-kelas-IknSNZ">Class List</div>
              {classes.length === 0 ? (
                <div style={{ 
                  backgroundColor: '#fcfcfc', 
                  borderRadius: '20px', 
                  padding: '32px 20px', 
                  textAlign: 'center',
                  marginTop: '10px'
                }}>
                  <p style={{ fontFamily: 'Work Sans, Helvetica', fontSize: '14px', color: '#666' }}>
                    No class list yet
                  </p>
                </div>
              ) : (
                classes.slice(0, 3).map((classItem) => (
                  <div key={classItem.id} className="card-kelas">
                    <div className="frame-427319196">
                      <div className="matematika-xii-ipa-1 worksans-semi-bold-black-20px">{classItem.title}</div>
                      <div className="frame-427319444">
                        <div className="frame-427319443">
                          <div className="x12 worksans-normal-black-12px">{classItem.student_count}</div>
                          <div className="siswa worksans-normal-black-12px">Siswa</div>
                        </div>
                        <div className="text_label worksans-normal-black-12px">•</div>
                        <div className="frame-427319441">
                          <div className="x12 worksans-normal-black-12px">{classItem.material_count}</div>
                          <div className="materi worksans-normal-black-12px">Materi</div>
                        </div>
                        <div className="text_label worksans-normal-black-12px">•</div>
                        <div className="frame-427319442">
                          <div className="x12 worksans-normal-black-12px">{classItem.active_quiz_count}</div>
                          <div className="tugas-aktif worksans-normal-black-12px">Tugas Aktif</div>
                        </div>
                      </div>
                    </div>
                    <div className="button-masuk">
                      <div className="button-filter-tugas" onClick={() => navigate(`/teacher/class/${classItem.id}`)} style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}>
                        <div className="belum-dikumpulkan worksans-medium-picton-blue-12px">Detail</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Student Spotlight */}
            <div className="frame-427319436-bUa9Sg">
              <div className="student-spotlight-N7Qrh9">Student Spotlight</div>
              
              {/* Siswa Teratas */}
              <div className="frame-427319439-N7Qrh9 frame-427319439">
                <div className="frame-427319440-Sdmg7J frame-427319440">
                  <img className="vuesaxoutlinetrend-up-bcok5b" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-trend-up-1.svg" alt="vuesax/outline/trend-up" />
                  <div className="siswa-teratas-bcok5b">Siswa Teratas</div>
                </div>
              </div>
              
              {/* Top Students - Card Format (DESAIN ORIGINAL) */}
              {topStudents.slice(0, 2).map((student, index) => (
                <div key={student.id} className={`card-permormer-${index === 0 ? 'N7Qrh9' : '9KiqYx'} card-permormer`}>
                  <div className={`card-permormer-${index === 0 ? 'axOAMB' : 'MvRd0e'} card-permormer`}>
                    <div className="frame-427319196">
                      <div className="ahmad-ridwan worksans-semi-bold-black-20px">{student.name}</div>
                      <div className="frame-427319444">
                        <div className="xii-ipa-1 worksans-normal-black-12px">{student.class_name}</div>
                        <div className="text_label worksans-normal-black-12px">•</div>
                        <div className="frame-427319441">
                          <div className="x1250 worksans-normal-black-12px">{student.points}</div>
                          <div className="xp worksans-normal-black-12px">Xp</div>
                        </div>
                      </div>
                      <div className="frame-427319445">
                        <p className="naik-peringkat-3-minggu-ini worksans-normal-black-12px">
                          🏆 Top {index + 1} Student
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Butuh Perhatian */}
              <div className="frame-427319440-N7Qrh9 frame-427319440">
                <div className="frame-427319440-CTcn8I frame-427319440">
                  <span style={{ fontSize: '16px' }}>⚠️</span>
                  <div className="butuh-perhatian-rA6U8E">Butuh Perhatian</div>
                </div>
              </div>

              {needsAttention.slice(0, 2).map((student, index) => (
                <div key={student.id} className={`card-permormer-${index === 0 ? 'rwuOEv' : 'SjLZa0'} card-permormer`}>
                  <div className={`card-permormer-${index === 0 ? 'LtAnSe' : 'IOFDPm'} card-permormer`}>
                    <div className="frame-427319196">
                      <div className="ahmad-ridwan worksans-semi-bold-black-20px">{student.name}</div>
                      <div className="frame-427319444">
                        <div className="xii-ipa-1 worksans-normal-black-12px">{student.class_name}</div>
                        <div className="text_label worksans-normal-black-12px">•</div>
                        <div className="frame-427319441">
                          <div className="x1250 worksans-normal-black-12px">{student.points}</div>
                          <div className="xp worksans-normal-black-12px">Xp</div>
                        </div>
                      </div>
                      <div className="frame-427319445">
                        <p className="naik-peringkat-3-minggu-ini worksans-normal-black-12px">
                          {student.reason}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Type Modal */}
      <QuizTypeModal isOpen={showQuizTypeModal} onClose={() => setShowQuizTypeModal(false)} />

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Work+Sans:500,400,600|Inter:500|Pixelify+Sans:500,700,400|Roboto:400|VT323:400");

        * {
          box-sizing: border-box;
        }

        .screen {
          -webkit-font-smoothing: antialiased;
        }

        .myclass-as-teacher {
          background-color: #4fb6e1;
          height: 900px;
          left: 0px;
          overflow: hidden;
          position: relative;
          top: 0px;
          width: 1440px;
          margin: 0 auto;
        }

        .vector-axLyb7 {
          background-color: transparent;
          bottom: 0px;
          height: 665px;
          left: calc(50.00% - 720px);
          position: absolute;
          width: 1440px;
        }

        /* RIGHT SIDEBAR */
        .side-bar-teacher-axLyb7 {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          height: 754px;
          left: 1038px;
          overflow: visible;
          position: absolute;
          top: 84px;
          width: 282px;
        }

        /* Modern Calendar */
        .modern-calendar {
          background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
          border-radius: 16px;
          box-shadow: 0 4px 16px rgba(79, 182, 225, 0.1);
          padding: 8px;
          margin: 1.5cm auto 0 auto;
          max-width: 220px;
          display: block;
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
          font-size: 14px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .calendar-nav-btn:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.05);
        }

        .calendar-weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
          margin-bottom: 6px;
        }

        .weekday {
          text-align: center;
          color: #4fb6e1;
          font-family: 'Work Sans', Helvetica;
          font-size: 8px;
          font-weight: 600;
          padding: 4px 0;
        }

        .calendar-days {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
        }

        .calendar-day {
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          cursor: pointer;
          font-family: 'Work Sans', Helvetica;
          font-size: 10px;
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

        /* Schedule Section */
        .schedule-section-teacher {
          margin-top: 24px;
          margin-left: 0.5cm;
          margin-right: 0.5cm;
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
          max-height: 250px;
          overflow-y: auto;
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

        .schedule-badge.manual {
          background: rgba(79, 182, 225, 0.1);
          color: #4fb6e1;
        }

        .kalender-onu2vW {
          background-color: #fcfcfc;
          border-radius: 15px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          height: 253px;
          left: calc(50.00% - 116px);
          overflow: hidden;
          position: absolute;
          top: 184px;
          width: 232px;
        }

        .calendar-2025-november-UcPNMX {
          align-items: center;
          background-color: #fcfcfc;
          display: inline-flex;
          flex-direction: column;
          gap: 9px;
          justify-content: center;
          left: calc(50.00% - 106px);
          overflow: hidden;
          padding: 6px 0px;
          position: absolute;
          top: calc(50.00% - 121px);
        }

        .dating-month-label-eX46px {
          background-color: #4fb6e1;
          border-radius: 100px;
          height: 20px;
          position: relative;
          width: 212px;
        }

        .november-hY4xdU {
          align-items: center;
          background-color: transparent;
          color: #fcfcfc;
          display: flex;
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          font-style: normal;
          font-weight: 400;
          height: 19px;
          justify-content: center;
          left: 66px;
          letter-spacing: 0.00px;
          line-height: normal;
          position: absolute;
          text-align: center;
          top: 0px;
          white-space: nowrap;
          width: calc(100% - 132px);
        }

        .frame-eX46px {
          align-self: stretch;
          background-color: #fcfcfc;
          height: 13.5px;
          overflow: hidden;
          position: relative;
          width: 100%;
        }

        .dating-week-label {
          height: 14px;
          position: absolute;
          top: 0px;
          width: 22px;
        }

        .dating-week-label-51ZBxb {
          background-color: #4fb6e1;
          border-radius: 100px;
          left: 0px;
        }

        .dating-week-label-yMFuGI {
          background-color: transparent;
          left: 32px;
        }

        .dating-week-label-USNKyo {
          background-color: transparent;
          left: 63px;
        }

        .dating-week-label-irzVaG {
          background-color: transparent;
          left: 94px;
        }

        .dating-week-label-ebR0Fp {
          background-color: transparent;
          left: 126px;
        }

        .dating-week-label-LJW5vu {
          background-color: transparent;
          left: 158px;
        }

        .dating-week-label-FpXsYQ {
          background-color: #4fb6e1;
          border-radius: 100px;
          left: 189px;
        }

        .sun {
          align-items: center;
          background-color: transparent;
          display: flex;
          height: 14px;
          justify-content: center;
          left: 0px;
          letter-spacing: 0.00px;
          line-height: normal;
          position: absolute;
          text-align: center;
          top: 0px;
          width: 22px;
        }

        .sun-kwbceI,
        .sun-oZZS9n {
          color: #fcfcfc;
          font-family: 'Roboto', Helvetica;
          font-size: 9px;
          font-style: normal;
          font-weight: 400;
        }

        .week {
          align-items: flex-start;
          background-color: #fcfcfc;
          display: inline-flex;
          flex: 0 0 auto;
          gap: 9px;
          overflow: hidden;
          position: relative;
        }

        .dating-day-in-month,
        .dating-day-out-of-month {
          background-color: transparent;
          height: 22.5px;
          position: relative;
          width: 22.5px;
        }

        .dating-day-out-of-month {
          opacity: 0.5;
        }

        .num {
          align-items: center;
          background-color: transparent;
          display: flex;
          height: 22px;
          justify-content: center;
          left: 0px;
          letter-spacing: 0.00px;
          line-height: normal;
          position: absolute;
          text-align: center;
          top: 0px;
          width: 22px;
        }

        .roboto-normal-black-10-5px {
          color: #000000;
          font-family: 'Roboto', Helvetica;
          font-size: 10.5px;
          font-style: normal;
          font-weight: 400;
        }

        .roboto-normal-gray-10-5px {
          color: #919191;
          font-family: 'Roboto', Helvetica;
          font-size: 10.5px;
          font-style: normal;
          font-weight: 400;
        }

        .roboto-normal-black-9px {
          color: #000000;
          font-family: 'Roboto', Helvetica;
          font-size: 9px;
          font-style: normal;
          font-weight: 400;
        }

        .frame-427319385-onu2vW {
          align-items: center;
          background-color: transparent;
          display: flex;
          flex-direction: column;
          gap: 20px;
          position: relative;
          width: 198px;
          margin: 1cm auto 24px;
        }

        .profile-XkRuNj {
          align-items: center;
          background-color: transparent;
          cursor: pointer;
          display: flex;
          flex: 0 0 auto;
          flex-direction: column;
          gap: 4px;
          pointer-events: auto;
          position: relative;
          transition: all 0.2s ease;
          width: 139px;
        }

        .profile-XkRuNj:hover {
          transform: translate(0, -5px);
        }

        .avatar-text-100-HjiTgL {
          background-color: #429abe;
          border-radius: 50px;
          height: 100px;
          overflow: hidden;
          position: relative;
          width: 100px;
        }

        .a-Kx1VxR {
          background-color: transparent;
          color: #ffffff;
          font-family: 'Inter', Helvetica;
          font-size: 48px;
          font-style: normal;
          font-weight: 500;
          height: auto;
          left: 0px;
          letter-spacing: 0.00px;
          line-height: 48px;
          position: absolute;
          text-align: center;
          top: 26px;
          width: 100px;
        }

        .mellanda-kurniawati-HjiTgL {
          align-self: stretch;
          background-color: transparent;
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-style: normal;
          font-weight: 500;
          letter-spacing: 0.00px;
          line-height: 25px;
          position: relative;
          text-align: center;
        }

        /* LEFT SIDEBAR NAVIGATION */
        .nav-bar-axLyb7 {
          background-color: transparent;
          height: 749px;
          left: 120px;
          position: absolute;
          top: calc(50.00% - 374px);
          width: 168px;
        }

        .nav-bar-student-OC6zso {
          align-items: center;
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          display: inline-flex;
          gap: 10px;
          left: 0px;
          padding: 40px;
          position: relative;
          top: calc(50.00% - 367px);
        }

        .group-63-zDsy38 {
          background-color: transparent;
          height: 653.6796875px;
          position: relative;
          width: 88.00078582763672px;
        }

        .logo-2523-vmEbM6 {
          aspect-ratio: 1.039216;
          background-color: transparent;
          height: 85px;
          left: calc(50.00% - 44px);
          position: absolute;
          top: 0px;
          width: 88px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .logo-2523-vmEbM6:hover {
          transform: translateY(-5px);
        }

        .puzzle_piece {
          background-color: transparent;
          position: absolute;
        }

        .puzzle_piece-OjcPbq {
          height: 45.91%;
          left: 13.39%;
          top: 0px;
          width: 43.90%;
        }

        .puzzle_piece-jDfJRH {
          height: 47.47%;
          left: 0px;
          top: 38.43%;
          width: 45.40%;
        }

        .puzzle_piece-o10uWP {
          height: 44.18%;
          left: 50.02%;
          top: 6.65%;
          width: 49.25%;
        }

        .puzzle_piece-nrx2ZD {
          height: 47.47%;
          left: 36.84%;
          top: 52.53%;
          width: 43.90%;
        }

        .group-62-vmEbM6 {
          background-color: transparent;
          height: 521px;
          left: calc(50.00% - 33px);
          position: absolute;
          top: 133px;
          width: 66px;
        }

        .logout-r0Wx3h {
          background-color: transparent;
          cursor: pointer;
          height: 65px;
          left: calc(50.00% - 33px);
          pointer-events: auto;
          position: absolute;
          top: 456px;
          transition: all 0.2s ease;
          width: 65px;
        }

        .logout-r0Wx3h:hover {
          transform: translate(0, -5px);
        }

        .group-61-r0Wx3h {
          background-color: transparent;
          height: 356px;
          left: 1px;
          position: absolute;
          top: 0px;
          width: 65px;
        }

        .notification-8uIbgO,
        .notes-8uIbgO,
        .course-8uIbgO,
        .dashboard-8uIbgO {
          background-color: transparent;
          cursor: pointer;
          height: 65px;
          left: 0px;
          pointer-events: auto;
          position: absolute;
          transition: all 0.2s ease;
          width: 65px;
        }

        .notification-8uIbgO:hover,
        .notes-8uIbgO:hover,
        .course-8uIbgO:hover,
        .dashboard-8uIbgO:hover,
        .logout-r0Wx3h:hover {
          transform: translateY(-5px);
        }

        .notification-8uIbgO:hover .ellipse-2,
        .notes-8uIbgO:hover .ellipse-2,
        .course-8uIbgO:hover .ellipse-2,
        .dashboard-8uIbgO:hover .ellipse-2,
        .logout-r0Wx3h:hover .ellipse-2 {
          background: #439bbf;
        }

        /* Icon color changes on hover - turns white */
        .notification-8uIbgO:hover img,
        .notes-8uIbgO:hover img,
        .course-8uIbgO:hover img,
        .dashboard-8uIbgO:hover img,
        .logout-r0Wx3h:hover img {
          filter: brightness(0) invert(1);
        }

        .notification-8uIbgO {
          top: 0px;
        }

        .notes-8uIbgO {
          top: 291px;
        }

        .course-8uIbgO {
          top: 202px;
        }

        .dashboard-8uIbgO {
          top: 113px;
        }

        .notification-8uIbgO:hover,
        .notes-8uIbgO:hover,
        .course-8uIbgO:hover,
        .dashboard-8uIbgO:hover,
        .logout-r0Wx3h:hover {
          transform: translate(0, -5px);
        }

        .ellipse-2 {
          border-radius: 32.5px;
          height: 100%;
          left: 0px;
          position: absolute;
          top: 0px;
          width: 100%;
        }

        .ellipse-2-TDkdRC,
        .ellipse-2-lX62Zz,
        .ellipse-2-ktuRGH,
        .ellipse-2-YxUzU5 {
          background-color: #fcfcfc;
        }

        .ellipse-2-21ILnx {
          background-color: #439bbf;
        }

        .vuesaxoutlinelogout-TDkdRC,
        .vuesaxoutlinenotification-bing-lX62Zz,
        .vuesaxoutlinestickynote-ktuRGH,
        .e-learning-21ILnx,
        .vuesaxoutlinehome-2-YxUzU5 {
          background-color: transparent;
          height: 53.85%;
          left: 23.08%;
          position: absolute;
          top: 23.08%;
          width: 53.85%;
        }

        /* HEADER CARD */
        .frame-427319389-axLyb7 {
          align-items: flex-start;
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          gap: 10px;
          height: 207px;
          justify-content: center;
          left: calc(50.00% - 396px);
          padding: 32px 40px;
          position: absolute;
          top: 83px;
          width: 690px;
        }

        .frame-427319388-HwmJZx {
          align-items: flex-start;
          align-self: stretch;
          background-color: transparent;
          display: flex;
          flex: 0 0 auto;
          flex-direction: column;
          gap: 4px;
          position: relative;
          width: 100%;
        }

        .every-lesson-builds-tomorrow-qlxwCy {
          align-items: flex-start;
          align-self: stretch;
          background-color: transparent;
          color: #439bbf;
          display: flex;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 48px;
          font-style: normal;
          font-weight: 700;
          letter-spacing: 0.00px;
          line-height: normal;
          margin-top: -1.00px;
          position: relative;
          text-align: left;
        }

        .what-you-teach-today-qlxwCy {
          align-self: stretch;
          background-color: transparent;
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-style: normal;
          font-weight: 400;
          letter-spacing: 0.00px;
          line-height: normal;
          position: relative;
          text-align: left;
        }

        /* MAIN CONTENT CARD */
        .frame-427319425-axLyb7 {
          align-items: flex-start;
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          gap: 10px;
          height: 515px;
          left: calc(50.00% - 396px);
          padding: 20px 24px;
          position: absolute;
          top: 310px;
          width: 690px;
        }

        /* ACTION BUTTONS */
        .frame-427319194-N0KnM7 {
          align-items: center;
          align-self: stretch;
          background-color: transparent;
          display: flex;
          flex: 0 0 auto;
          gap: 40px;
          justify-content: center;
          position: relative;
          width: 100%;
        }

        .component-22-jsJql7,
        .component-23-jsJql7,
        .component-25-jsJql7,
        .button-leaderboard-teacher-jsJql7 {
          align-items: flex-start;
          background-color: transparent;
          cursor: pointer;
          display: inline-flex;
          flex: 0 0 auto;
          flex-direction: column;
          pointer-events: auto;
          position: relative;
          transition: all 0.2s ease;
        }

        .component-22-jsJql7:hover,
        .component-23-jsJql7:hover,
        .component-25-jsJql7:hover,
        .button-leaderboard-teacher-jsJql7:hover {
          transform: translate(0, -5px);
        }

        .button {
          align-items: center;
          background-color: transparent;
          display: flex;
          flex: 0 0 auto;
          flex-direction: column;
          gap: 8px;
          position: relative;
          width: 74px;
        }

        .frame-427319439 {
          align-items: center;
          border-radius: 100px;
          flex: 0 0 auto;
          gap: 10px;
          position: relative;
        }

        .frame-427319439-X5RfJE,
        .frame-427319439-GXtDlP,
        .frame-427319439-bqcDX8,
        .frame-427319439-AMVxiY,
        .frame-427319439-VzznjG {
          background-color: #fcfcfc;
          display: inline-flex;
          justify-content: center;
          padding: 16px;
        }

        .vuesaxoutlinemessage-add-CQuVpf,
        .vuesaxoutlinebook-SkIsf5,
        .vuesaxoutlinebox-2-qNz728,
        .vuesaxoutlinearchive-book-gmw8Je,
        .bar-group-02-abu2eB {
          background-color: transparent;
          height: 35px;
          position: relative;
          width: 35px;
        }

        .leaderboard {
          background-color: transparent;
          letter-spacing: 0.00px;
          line-height: normal;
          position: relative;
          text-align: center;
          white-space: nowrap;
          width: fit-content;
        }

        .worksans-normal-black-12px {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-style: normal;
          font-weight: 400;
        }

        /* STATS CARDS */
        .frame-427319435-N0KnM7 {
          align-items: flex-start;
          align-self: stretch;
          background-color: transparent;
          display: flex;
          flex: 0 0 auto;
          gap: 10px;
          position: relative;
          width: 100%;
        }

        .frame-427319181-CidrNx,
        .frame-427319183-CidrNx,
        .frame-427319182-CidrNx {
          align-items: flex-start;
          background-color: #fcfcfc;
          border-radius: 25px;
          display: flex;
          flex: 1;
          flex-grow: 1;
          flex-wrap: wrap;
          gap: 10px 10px;
          height: 112px;
          padding: 21px 16px;
          position: relative;
        }

        .frame-427319180 {
          align-items: flex-start;
          background-color: transparent;
          display: flex;
          flex: 1;
          flex-direction: column;
          flex-grow: 1;
          gap: 8px;
          position: relative;
        }

        .vt323-normal-black-32px {
          color: #000000;
          font-family: 'VT323', Helvetica;
          font-size: 32px;
          font-style: normal;
          font-weight: 400;
        }

        .x8-mAwEHx,
        .x24-P9HlLc,
        .x156-Emyxc1 {
          align-self: stretch;
          background-color: transparent;
          letter-spacing: 0.00px;
          line-height: normal;
          margin-top: -1.00px;
          position: relative;
          text-align: left;
        }

        .worksans-normal-black-14px {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-style: normal;
          font-weight: 400;
        }

        .total-kelas-aktif-mAwEHx {
          background-color: transparent;
          letter-spacing: 0.00px;
          line-height: normal;
          position: relative;
          text-align: left;
          white-space: nowrap;
          width: fit-content;
        }

        .materi-dipublish-P9HlLc {
          background-color: transparent;
          letter-spacing: 0.00px;
          line-height: normal;
          position: relative;
          text-align: left;
          width: 121px;
        }

        .total-siswa-Emyxc1 {
          align-self: stretch;
          background-color: transparent;
          letter-spacing: 0.00px;
          line-height: normal;
          position: relative;
          text-align: left;
        }

        /* SCROLLABLE SECTION */
        .frame-427319463-N0KnM7 {
          background-color: transparent;
          height: 350px;
          margin-bottom: -9.00px;
          overflow-y: auto;
          overflow-x: hidden;
          position: relative;
          width: 642px;
        }

        .frame-427319463-N0KnM7::-webkit-scrollbar {
          width: 6px;
        }

        .frame-427319463-N0KnM7::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }

        .frame-427319463-N0KnM7::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.5);
          border-radius: 3px;
        }

        .frame-427319463-N0KnM7::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.7);
        }

        .frame-427319437-bUa9Sg {
          align-items: flex-start;
          background-color: transparent;
          display: inline-flex;
          flex-direction: column;
          gap: 10px;
          left: 0px;
          position: absolute;
          top: 40px;
        }

        .daftar-kelas-IknSNZ {
          background-color: transparent;
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          position: relative;
          text-align: left;
          width: fit-content;
        }

        .frame-427319436-bUa9Sg {
          align-items: flex-start;
          background-color: transparent;
          display: inline-flex;
          flex-direction: column;
          gap: 12px;
          left: 339px;
          position: absolute;
          top: 40px;
        }

        .student-spotlight-N7Qrh9 {
          background-color: transparent;
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          position: relative;
          text-align: left;
          width: fit-content;
        }

        /* CARD KELAS */
        .card-kelas {
          align-items: flex-end;
          background-color: #fcfcfc;
          border-radius: 20px;
          display: flex;
          flex: 0 0 auto;
          flex-direction: column;
          gap: 19px;
          padding: 16px 20px;
          position: relative;
          width: 303px;
        }

        .frame-427319196 {
          align-items: flex-start;
          align-self: stretch;
          background-color: transparent;
          display: flex;
          flex: 0 0 auto;
          flex-direction: column;
          gap: 6px;
          position: relative;
          width: 100%;
        }

        .matematika-xii-ipa-1 {
          align-self: stretch;
          background-color: transparent;
          letter-spacing: 0.00px;
          line-height: normal;
          margin-top: -1.00px;
          position: relative;
          text-align: left;
        }

        .worksans-semi-bold-black-20px {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 20px;
          font-style: normal;
          font-weight: 600;
        }

        .frame-427319444 {
          align-items: flex-start;
          background-color: transparent;
          display: inline-flex;
          flex: 0 0 auto;
          gap: 6px;
          position: relative;
        }

        .frame-427319443,
        .frame-427319441,
        .frame-427319442 {
          align-items: center;
          background-color: transparent;
          display: inline-flex;
          flex: 0 0 auto;
          gap: 4px;
          position: relative;
        }

        .x12,
        .siswa,
        .materi,
        .tugas-aktif,
        .text_label {
          align-items: center;
          background-color: transparent;
          display: flex;
          justify-content: center;
          letter-spacing: 0.00px;
          line-height: normal;
          margin-top: -1.00px;
          position: relative;
          text-align: left;
          white-space: nowrap;
          width: fit-content;
        }

        .button-masuk {
          align-items: flex-start;
          background-color: transparent;
          display: inline-flex;
          flex: 0 0 auto;
          position: relative;
        }

        .button-filter-tugas {
          align-items: center;
          background-color: #fcfcfc;
          border: 1px solid;
          border-color: #b3e0f2;
          border-radius: 100px;
          display: inline-flex;
          flex: 0 0 auto;
          gap: 6px;
          height: 35px;
          justify-content: flex-end;
          padding: 8px 12px;
          position: relative;
        }

        .button-filter-tugas:hover {
          background-color: #4fb6e1;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        }

        .button-filter-tugas:hover .belum-dikumpulkan {
          color: white;
        }

        .belum-dikumpulkan {
          align-items: center;
          background-color: transparent;
          display: flex;
          justify-content: center;
          letter-spacing: 0.00px;
          line-height: normal;
          position: relative;
          text-align: left;
          white-space: nowrap;
          width: fit-content;
        }

        .worksans-medium-picton-blue-12px {
          color: #4fb6e1;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-style: normal;
          font-weight: 500;
        }

        /* STUDENT SPOTLIGHT CARDS */
        .frame-427319439-N7Qrh9 {
          align-self: stretch;
          background-color: #4fb6e1;
          display: flex;
          padding: 4px 12px;
          width: 100%;
        }

        .frame-427319440 {
          align-items: center;
          flex: 0 0 auto;
          position: relative;
        }

        .frame-427319440-Sdmg7J,
        .frame-427319440-CTcn8I {
          background-color: transparent;
          display: inline-flex;
          gap: 4px;
        }

        .vuesaxoutlinetrend-up-bcok5b {
          background-color: transparent;
          height: 16px;
          position: relative;
          width: 16px;
        }

        .siswa-teratas-bcok5b,
        .butuh-perhatian-rA6U8E {
          align-items: center;
          background-color: transparent;
          color: #fcfcfc;
          display: flex;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-style: normal;
          font-weight: 500;
          justify-content: center;
          letter-spacing: 0.00px;
          line-height: normal;
          margin-top: -1.00px;
          position: relative;
          text-align: center;
          white-space: nowrap;
          width: fit-content;
        }

        .frame-427319440-N7Qrh9 {
          align-self: stretch;
          background-color: #4fb6e1;
          border-radius: 100px;
          display: flex;
          gap: 10px;
          padding: 4px 12px;
          width: 100%;
        }

        .card-permormer {
          flex: 0 0 auto;
          flex-direction: column;
          position: relative;
        }

        /* Top 3 Podium Styling */
        .top-three-podium {
          display: flex;
          align-items: flex-end;
          justify-content: center;
          gap: 16px;
          margin: 20px 0;
          padding: 24px 16px;
          background: linear-gradient(135deg, #f5f5f5 0%, #ffffff 100%);
          border-radius: 20px;
        }

        .podium-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 20px 16px;
          border-radius: 16px;
          background: white;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
          position: relative;
          flex: 1;
          max-width: 180px;
        }

        .podium-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        }

        .podium-first {
          background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
          border: 3px solid #ffaa00;
          box-shadow: 0 8px 24px rgba(255, 215, 0, 0.4);
          z-index: 3;
          min-height: 260px;
        }

        .podium-second {
          background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
          border: 3px solid #a0a0a0;
          box-shadow: 0 6px 20px rgba(192, 192, 192, 0.4);
          z-index: 2;
          min-height: 240px;
        }

        .podium-third {
          background: linear-gradient(135deg, #cd7f32 0%, #e6a55c 100%);
          border: 3px solid #b56020;
          box-shadow: 0 6px 20px rgba(205, 127, 50, 0.4);
          z-index: 1;
          min-height: 220px;
        }

        .podium-crown {
          position: absolute;
          top: -20px;
          font-size: 32px;
          animation: float 2s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .podium-rank {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          position: relative;
        }

        .rank-gold {
          background: linear-gradient(135deg, #ffd700 0%, #ffaa00 100%);
          color: #ffffff;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }

        .rank-silver {
          background: linear-gradient(135deg, #c0c0c0 0%, #a0a0a0 100%);
          color: #ffffff;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }

        .rank-bronze {
          background: linear-gradient(135deg, #cd7f32 0%, #b56020 100%);
          color: #ffffff;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }

        .rank-number {
          font-size: 24px;
        }

        .podium-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Inter', Helvetica;
          font-size: 36px;
          font-weight: 600;
          color: white;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
          transition: all 0.3s ease;
        }

        .podium-card:hover .podium-avatar {
          transform: scale(1.1);
        }

        .avatar-gold {
          background: linear-gradient(135deg, #ffaa00 0%, #ff8800 100%);
        }

        .avatar-silver {
          background: linear-gradient(135deg, #a0a0a0 0%, #808080 100%);
        }

        .avatar-bronze {
          background: linear-gradient(135deg, #b56020 0%, #964000 100%);
        }

        .podium-name {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          color: #000000;
          text-align: center;
          line-height: 1.3;
        }

        .podium-first .podium-name {
          font-size: 18px;
          font-weight: 700;
        }

        .podium-class {
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 400;
          color: #666666;
          text-align: center;
        }

        .podium-points {
          display: flex;
          align-items: baseline;
          gap: 4px;
          margin-top: 8px;
          padding: 8px 16px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.5);
        }

        .points-value {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 20px;
          font-weight: 700;
          color: #000000;
        }

        .points-label {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 12px;
          font-weight: 500;
          color: #666666;
        }

        .card-permormer-N7Qrh9,
        .card-permormer-9KiqYx,
        .card-permormer-rwuOEv,
        .card-permormer-SjLZa0 {
          align-items: flex-start;
          background-color: transparent;
          display: inline-flex;
        }

        .card-permormer-axOAMB,
        .card-permormer-MvRd0e {
          align-items: flex-end;
          background-color: #d5edf8;
          border-radius: 20px;
          display: flex;
          gap: 19px;
          padding: 16px 20px;
          width: 303px;
        }

        .card-permormer-LtAnSe,
        .card-permormer-IOFDPm {
          align-items: flex-end;
          background-color: #f0e6e1;
          border-radius: 20px;
          display: flex;
          gap: 19px;
          padding: 16px 20px;
          width: 303px;
        }

        .ahmad-ridwan {
          align-self: stretch;
          background-color: transparent;
          letter-spacing: 0.00px;
          line-height: normal;
          margin-top: -1.00px;
          position: relative;
          text-align: left;
        }

        .xii-ipa-1,
        .x1250,
        .xp {
          align-items: center;
          background-color: transparent;
          display: flex;
          justify-content: center;
          letter-spacing: 0.00px;
          line-height: normal;
          margin-top: -1.00px;
          position: relative;
          text-align: left;
          white-space: nowrap;
          width: fit-content;
        }

        .frame-427319445 {
          align-items: center;
          background-color: transparent;
          display: inline-flex;
          flex: 0 0 auto;
          gap: 4px;
          position: relative;
        }

        .naik-peringkat-3-minggu-ini {
          align-items: center;
          background-color: transparent;
          display: flex;
          justify-content: center;
          letter-spacing: 0.00px;
          line-height: normal;
          margin-top: -1.00px;
          position: relative;
          text-align: left;
          white-space: nowrap;
          width: fit-content;
        }

        .smart-layers-pointers {
          pointer-events: auto;
          visibility: visible;
        }
      `}</style>
    </>
  );
}