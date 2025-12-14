import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { calculateTeacherStats } from '../services/statsService';
import {
  syncGetClassesByTeacher,
  syncGetQuizzesByClass,
  syncGetMaterialsByClass,
  syncGetQuizById,
  syncGetClassById,
  syncDeleteQuiz,
  syncToggleQuizActive,
  syncGetSubmissionsByQuiz,
  syncGetUserById
} from '../services/dataSync';
import {
  getQuizzesByClass,
  getMaterialsByClass,
  getSubmissionsByQuiz,
  getUserById,
  getQuizById,
  getQuizById as getQuizByIdSupabase,
  getUsersByIds,
  supabase
} from '../services/supabase';
import { toast } from 'sonner';

import QuizTypeModal from '../components/QuizTypeModal';

interface Quiz {
  id: string;
  title: string;
  description: string;
  class_name: string;
  created_at: string;
  is_active: boolean;
  time_limit: number;
  questions: Question[];
  is_essay: boolean; // Flag to detect essay quiz
}

interface Question {
  id: string;
  question_text: string;
  options?: string[];
  correct_answer?: number;
  type?: 'multiple_choice' | 'essay';
  min_words?: number;
}

interface Submission {
  id: string;
  student_id: string;
  student_name: string;
  score: number;
  submitted_at: string;
  status: 'passed' | 'failed';
  time_taken: number;
  question_count: number;
  essay_answers?: string[];
  answers?: (number | string)[];
}

interface LeaderboardEntry {
  rank: number;
  student_name: string;
  score: number;
  submitted_at: string;
  time_taken: string;
}

interface SidebarQuiz {
  id: number;
  title: string;
  description: string;
  time_limit: number;
  completed_students: number;
  total_students: number;
  percentage: number;
}

export default function TeacherQuizDetail() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [userData, setUserData] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStartTime, setLoadingStartTime] = useState<number | null>(null);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'questions' | 'submissions' | 'leaderboard'>('questions');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [showEssayModal, setShowEssayModal] = useState(false);
  const [showQuizTypeModal, setShowQuizTypeModal] = useState(false);

  // Cache for quiz data to prevent unnecessary re-fetches
  const CACHE_KEY = `quiz_detail_${quizId}`;
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  useEffect(() => {
    const session = getSession();
    
    if (!session || !session.user) {
      navigate('/login');
      return;
    }

    if (session.user.role !== 'teacher') {
      navigate('/student/dashboard');
      return;
    }

    loadQuizDetail();
  }, [quizId, navigate]);

  // Refresh dashboard when window gains focus (when returning from creating class/quiz)
  useEffect(() => {
    const handleFocus = () => {
      console.log('🔄 Window focused, refreshing dashboard data');
      loadDashboard();
      loadQuizDetail();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const loadDashboard = async () => {
    try {
      const session = getSession();
      if (!session || !session.user) return;

      console.log('📊 Loading dashboard data for teacher:', session.user.id);

      // Use calculateTeacherStats for real-time backend data
      const stats = await calculateTeacherStats(session.user.id);
      console.log('✅ Teacher stats loaded:', stats);

      // Get teacher's classes for quiz stats and recent activities
      const classes = await syncGetClassesByTeacher(session.user.id);
      console.log('✅ Classes loaded:', classes.length);

      // Get all quizzes and materials in PARALLEL (FAST!)
      console.log('⚡ Fetching quizzes and materials in parallel...');
      const [allQuizzes, allMaterials] = await Promise.all([
        // Fetch all quizzes in parallel
        Promise.all(classes.map(cls => syncGetQuizzesByClass(cls.id))).then(results => results.flat()),
        // Fetch all materials in parallel
        Promise.all(classes.map(cls => syncGetMaterialsByClass(cls.id))).then(results => results.flat())
      ]);

      console.log('✅ Quizzes loaded:', allQuizzes.length);
      console.log('✅ Materials loaded:', allMaterials.length);

      // Get submissions only from current teacher's classes
      const teacherClassIds = classes.map(cls => cls.id);
      console.log('📊 Fetching submissions for teacher classes:', teacherClassIds);

      // Get all submissions for teacher's quizzes
      const allSubmissions: any[] = [];
      for (const quiz of allQuizzes) {
        if (teacherClassIds.includes(quiz.classId)) {
          const quizSubmissions = await getSubmissionsByQuiz(quiz.id);
          allSubmissions.push(...quizSubmissions);
        }
      }
      console.log('✅ Submissions loaded:', allSubmissions.length);

      // Calculate quiz statistics
      const quizStats = allQuizzes.map(quiz => {
        const submissions = allSubmissions.filter(s => s.quizId === quiz.id);
        const totalStudents = classes.find(c => c.id === quiz.classId)?.studentIds.length || 0;
        const completedStudents = submissions.length;
        const percentage = totalStudents > 0 ? Math.round((completedStudents / totalStudents) * 100) : 0;

        return {
          id: parseInt(quiz.id.split('-')[1]),
          title: quiz.title,
          description: quiz.description,
          time_limit: quiz.timeLimit,
          completed_students: completedStudents,
          total_students: totalStudents,
          percentage: percentage
        };
      });

      // Get recent activities (last 5 submissions)
      const recentSubmissions = allSubmissions
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
        .slice(0, 5);

      const recentActivities = await Promise.all(recentSubmissions.map(async (submission) => {
        const student = await getUserById(submission.studentId);
        const quiz = await getQuizById(submission.quizId);
        const submittedDate = new Date(submission.submittedAt);
        const now = new Date();
        const diffInMs = now.getTime() - submittedDate.getTime();
        const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
        const diffInDays = Math.floor(diffInHours / 24);

        let timeAgo = '';
        if (diffInDays > 0) {
          timeAgo = `${diffInDays} hari yang lalu`;
        } else if (diffInHours > 0) {
          timeAgo = `${diffInHours} jam yang lalu`;
        } else {
          timeAgo = 'Baru saja';
        }

        return {
          student_name: student?.name || 'Unknown',
          quiz_title: quiz?.title || 'Unknown Quiz',
          score: submission.score,
          time_ago: timeAgo
        };
      }));

      setDashboardData({
        total_students: stats.totalStudents,
        total_courses: stats.totalActiveClasses,
        total_quizzes: stats.totalQuizzes,
        quizzes: quizStats,
        courses: [],
        recent_activities: recentActivities
      });

      // Load unread notification count
      loadNotificationCount();
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadNotificationCount = async () => {
    // DISABLED: Backend API call
    // Using mock data for demo purposes
    // To enable backend: Import backend/database/NOTIFICATIONS_SETUP.sql
    setUnreadNotifCount(0); // Set to 0 to hide badge when backend not ready

    /* BACKEND VERSION (Uncomment when backend is ready):
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setUnreadNotifCount(0);
        return;
      }

      const response = await fetch('http://localhost/queez-learning/backend/api/teacher/notifications.php', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        setUnreadNotifCount(0);
        return;
      }

      const data = await response.json();

      if (data.success && data.data) {
        setUnreadNotifCount(data.data.unread_count || 0);
      } else {
        setUnreadNotifCount(0);
      }
    } catch (error) {
      setUnreadNotifCount(0);
    }
    */
  };

  const loadQuizDetail = async () => {
    if (!quizId) {
      console.error('No quizId provided');
      return;
    }

    // Check cache first
    const cachedData = sessionStorage.getItem(CACHE_KEY);
    if (cachedData) {
      try {
        const { data, timestamp } = JSON.parse(cachedData);
        if (Date.now() - timestamp < CACHE_DURATION) {
          console.log('✅ Using cached quiz detail data');
          setQuiz(data.quiz);
          setSubmissions(data.submissions);
          setLeaderboard(data.leaderboard);
          return;
        }
      } catch (error) {
        console.warn('Cache parsing failed, fetching fresh data');
      }
    }

    // Start loading
    setIsLoading(true);
    setLoadingStartTime(Date.now());

    console.log('📝 Loading quiz detail:', quizId);

    // OPTIMIZED: Fetch quiz and class data in parallel
    console.log('⚡ Fetching quiz and class data in parallel...');
    const [quizData, classData] = await Promise.all([
      syncGetQuizById(quizId),
      // We'll get class data after we have quiz data, but we can optimize this later
      Promise.resolve(null)
    ]);

    if (!quizData) {
      console.error('Quiz not found');
      toast.error('Quiz tidak ditemukan');
      navigate('/teacher/my-class');
      setIsLoading(false);
      return;
    }

    console.log('✅ Quiz loaded:', quizData);

    // Get class data
    const classInfo = await syncGetClassById(quizData.classId);
    console.log('✅ Class loaded:', classInfo);
    
    console.log('🔍 DEBUG Questions from DB:', quizData.questions);
    console.log('🔍 DEBUG Questions length:', quizData.questions?.length);
    
    // Detect if quiz is essay type
    const isEssayQuiz = quizData.questions.some((q: any) => 
      q.type === 'essay' || (q.options && q.options.length === 0)
    );
    
    const formattedQuiz: Quiz = {
      id: quizData.id,
      title: quizData.title,
      description: quizData.description,
      class_name: classInfo?.name || 'Unknown Class',
      created_at: new Date(quizData.createdAt).toLocaleDateString('id-ID', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      }),
      is_active: quizData.isActive,
      time_limit: quizData.timeLimit,
      is_essay: isEssayQuiz,
      questions: quizData.questions.map(q => ({
        id: q.id,
        question_text: q.questionText,
        options: q.options || [],
        correct_answer: q.correctAnswer,
        type: q.type || (q.options && q.options.length > 0 ? 'multiple_choice' : 'essay'),
        min_words: q.minWords || 100
      }))
    };

    console.log('🔍 DEBUG Formatted Quiz:', formattedQuiz);
    console.log('🔍 DEBUG Is Essay Quiz:', isEssayQuiz);

    // Get submissions
    console.log('📊 Fetching submissions for quiz:', quizId);
    const submissionsData = await syncGetSubmissionsByQuiz(quizId);
    console.log('📊 Submissions data received:', submissionsData.length, 'submissions');
    
    // OPTIMIZED: Batch fetch all students for submissions
    console.log('🔄 Batch fetching students for submissions...');
    const uniqueStudentIds = [...new Set(submissionsData.map(s => s.studentId))];
    const students = await getUsersByIds(uniqueStudentIds);
    const studentMap = new Map(students.map(s => [s.id, s]));

    console.log(`✅ Batch fetched ${students.length} students for submissions`);

    const formattedSubmissions: Submission[] = submissionsData.map((sub) => {
      const student = studentMap.get(sub.studentId);
      console.log('👤 Student for submission:', student?.name, 'Score:', sub.score, 'Time:', sub.timeTaken);
      return {
        id: sub.id,
        student_id: sub.studentId,
        student_name: student?.name || 'Unknown',
        score: sub.score,
        submitted_at: new Date(sub.submittedAt).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        status: sub.score >= 70 ? 'passed' as const : 'failed' as const,
        time_taken: sub.timeTaken || 0,
        question_count: formattedQuiz.questions.length,
        essay_answers: sub.essayAnswers || [],
        answers: sub.answers || []
      };
    });
    
    console.log('✅ Total formatted submissions:', formattedSubmissions.length);

    // Create leaderboard - for essay quiz, sort by time; for multiple choice, sort by score
    const sortedSubmissions = [...submissionsData].sort((a, b) => {
      if (isEssayQuiz) {
        // For essay quiz, sort by time (faster is better)
        return (a.timeTaken || 999999) - (b.timeTaken || 999999);
      } else {
        // For multiple choice, sort by score first, then by time
        if (b.score !== a.score) return b.score - a.score;
        return (a.timeTaken || 999999) - (b.timeTaken || 999999);
      }
    });

    // OPTIMIZED: Use the same studentMap for leaderboard (already fetched above)
    console.log('🔄 Using cached student data for leaderboard...');
    const formattedLeaderboard: LeaderboardEntry[] = sortedSubmissions.map((sub, index) => {
      const student = studentMap.get(sub.studentId);
      const minutes = Math.floor((sub.timeTaken || 0) / 60);
      const seconds = (sub.timeTaken || 0) % 60;
      return {
        rank: index + 1,
        student_name: student?.name || 'Unknown',
        score: isEssayQuiz ? (sub.timeTaken || 0) : sub.score, // For essay, show time; for MC, show score
        submitted_at: new Date(sub.submittedAt).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        time_taken: `${minutes}:${seconds.toString().padStart(2, '0')}`
      };
    });

    setQuiz(formattedQuiz);
    setSubmissions(formattedSubmissions);
    setLeaderboard(formattedLeaderboard);

    // Cache the data
    const cacheData = {
      quiz: formattedQuiz,
      submissions: formattedSubmissions,
      leaderboard: formattedLeaderboard
    };
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({
      data: cacheData,
      timestamp: Date.now()
    }));

    // End loading
    setIsLoading(false);
    const loadTime = Date.now() - (loadingStartTime || Date.now());
    console.log(`✅ Quiz detail loaded in ${loadTime}ms`);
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

  const handleToggleActive = () => {
    if (quiz) {
      setQuiz({ ...quiz, is_active: !quiz.is_active });
      syncToggleQuizActive(quiz.id, !quiz.is_active);
    }
  };

  const handleEdit = () => {
    navigate(`/teacher/edit-quiz/${quizId!}`);
  };

  const handleDelete = () => {
    if (confirm('Apakah Anda yakin ingin menghapus quiz ini?')) {
      syncDeleteQuiz(quizId!);
      navigate(-1);
    }
  };

  const handleViewEssay = (submission: Submission) => {
    setSelectedSubmission(submission);
    setShowEssayModal(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!quiz || isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: '#4fb6e1',
        fontFamily: 'Pixelify Sans'
      }}>
        <div style={{ color: 'white', fontSize: '24px' }}>
          {isLoading ? 'Loading Quiz Details...' : 'Loading...'}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard-as-teacher">
        {/* Background Image */}
        <img
          className="pixel-art-arcade-gam-o1Gvyb"
          src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/pixel-art-arcade-game-scene-with-trees-clouds-board-stones-flag-.png"
          alt="Background"
        />

        {/* Title Card */}
        <div className="frame-427319389-o1Gvyb">
          <div className="back-button" onClick={() => navigate(-1)}>
            ← Kembali
          </div>
          <h1 className="page-title">{quiz.title}</h1>
          <div className="page-subtitle">
            <span>📚 {quiz.class_name}</span>
            <span>•</span>
            <span>📅 {quiz.created_at}</span>
            <span>•</span>
            <span>⏱️ {quiz.time_limit} menit</span>
            <span>•</span>
            {quiz.is_essay && (
              <>
                <span className="status-badge" style={{ background: 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)' }}>
                  📝 Essay Quiz
                </span>
                <span>•</span>
              </>
            )}
            <span className={`status-badge ${quiz.is_active ? 'active' : 'inactive'}`}>
              {quiz.is_active ? '✓ Aktif' : '✗ Non-Aktif'}
            </span>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="frame16-o1Gvyb">
          <div className="scrollable-content">
            {/* Quiz Description */}
            <p className="quiz-description">{quiz.description}</p>

            {/* Tabs */}
            <div className="tabs-container">
              <button 
                className={`tab-button ${activeTab === 'questions' ? 'active' : ''}`}
                onClick={() => setActiveTab('questions')}
              >
                📝 Soal <span className="tab-count">({quiz.questions.length})</span>
              </button>
              <button 
                className={`tab-button ${activeTab === 'submissions' ? 'active' : ''}`}
                onClick={() => setActiveTab('submissions')}
              >
                📊 Pengumpulan <span className="tab-count">({submissions.length})</span>
              </button>
              <button 
                className={`tab-button ${activeTab === 'leaderboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('leaderboard')}
              >
                🏆 Leaderboard <span className="tab-count">({leaderboard.length})</span>
              </button>
            </div>

            {/* Content */}
            <div className="content-list">
              {/* Questions Tab */}
              {activeTab === 'questions' && quiz.questions.map((question, index) => (
                <div key={question.id} className="question-item">
                  <div className="question-header-row">
                    <div className="question-number">Soal {index + 1}</div>
                    <div className="question-type-badge" style={
                      question.type === 'essay' 
                        ? { background: 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)' }
                        : {}
                    }>
                      {question.type === 'essay' ? '📝 Essay' : '✓ Pilihan Ganda'}
                    </div>
                  </div>
                  <div className="question-text">{question.question_text}</div>
                  
                  {/* Multiple Choice Options */}
                  {question.type === 'multiple_choice' && question.options && question.options.length > 0 && (
                    <div className="options-list">
                      {question.options.map((option, optIndex) => (
                        <div 
                          key={optIndex} 
                          className={`option-item ${optIndex === question.correct_answer ? 'correct' : ''}`}
                        >
                          <span className="option-label">{String.fromCharCode(65 + optIndex)}.</span>
                          <span>{option}</span>
                          {optIndex === question.correct_answer && <span style={{ marginLeft: 'auto', color: '#00cc88', fontWeight: 'bold' }}>✓ Jawaban Benar</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Essay Question Info */}
                  {question.type === 'essay' && (
                    <div className="essay-info">
                      <div className="essay-info-item">
                        <span className="essay-info-label">📊 Minimum Words:</span>
                        <span className="essay-info-value">{question.min_words || 100} kata</span>
                      </div>
                      <div className="essay-info-item">
                        <span className="essay-info-label">📋 Jenis Jawaban:</span>
                        <span className="essay-info-value">Esai panjang</span>
                      </div>
                      <div className="essay-note">
                        💡 Siswa perlu menulis jawaban minimal {question.min_words || 100} kata untuk soal ini.
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Submissions Tab */}
              {activeTab === 'submissions' && (
                submissions.length > 0 ? (
                  submissions.map(submission => (
                    <div 
                      key={submission.id} 
                      className="submission-item"
                      onClick={() => quiz.is_essay ? handleViewEssay(submission) : null}
                      style={{ cursor: quiz.is_essay ? 'pointer' : 'default' }}
                    >
                      <div className="submission-info">
                        <div className="submission-name">{submission.student_name}</div>
                        <div className="submission-time">
                          📅 {submission.submitted_at}
                          {' • '}
                          ⏱️ {formatTime(submission.time_taken * 60)}
                          {' • '}
                          📝 {submission.question_count} soal
                        </div>
                      </div>
                      <div className="submission-score">
                        {quiz.is_essay ? (
                          <span className="score-badge" style={{ background: 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)', color: 'white' }}>
                            {formatTime(submission.time_taken * 60)}
                          </span>
                        ) : (
                          <span className={`score-badge ${submission.status}`}>
                            {submission.score}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    Belum ada pengumpulan
                  </div>
                )
              )}

              {/* Leaderboard Tab */}
              {activeTab === 'leaderboard' && (
                leaderboard.length > 0 ? (
                  leaderboard.map(entry => (
                    <div key={entry.rank} className="leaderboard-item">
                      <div className={`rank-badge ${
                        entry.rank === 1 ? 'rank-1' : 
                        entry.rank === 2 ? 'rank-2' : 
                        entry.rank === 3 ? 'rank-3' : 
                        'rank-other'
                      }`}>
                        {entry.rank === 1 ? '🥇' : 
                         entry.rank === 2 ? '🥈' : 
                         entry.rank === 3 ? '🥉' : 
                         entry.rank}
                      </div>
                      <div className="leaderboard-info">
                        <div className="leaderboard-name">{entry.student_name}</div>
                        <div className="leaderboard-meta">
                          <span>📅 {entry.submitted_at}</span>
                          <span>•</span>
                          <span>⏱️ {entry.time_taken}</span>
                        </div>
                      </div>
                      <div className="leaderboard-score">
                        <div className="leaderboard-score-value">
                          {quiz.is_essay ? entry.time_taken : entry.score}
                        </div>
                        <div className="leaderboard-time">
                          {quiz.is_essay ? 'Waktu' : 'Score'}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    Belum ada data leaderboard
                  </div>
                )
              )}
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button 
                className={`toggle-button ${quiz.is_active ? 'active' : 'inactive'}`}
                onClick={handleToggleActive}
              >
                {quiz.is_active ? '✓ Aktif' : '✗ Non-Aktif'}
              </button>
              <button className="edit-button" onClick={handleEdit}>
                ✏️ Edit Quiz
              </button>
              <button className="delete-button" onClick={handleDelete}>
                🗑️ Hapus Quiz
              </button>
            </div>
          </div>
        </div>



        {/* Sidebar - Empty (Only used for spacing, navigation is in nav-bar) */}
        <div className="side-bar-teacher-o1Gvyb">
          {/* Sidebar content removed - Navigation handled by nav-bar-o1Gvyb only */}
        </div>

        {/* Navigation Bar */}
        <div className="nav-bar-o1Gvyb">
          <div className="nav-bar-student-VkKzcP">
            <div className="group-63-5lVmYO">
              {/* Logo */}
              <div className="logo-2522-PipMV9" onClick={() => navigate('/')}>
                <img
                  className="puzzle_piece-pxA52q puzzle_piece"
                  src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/puzzle-piece-24.svg"
                  alt="Puzzle 1"
                />
                <img
                  className="puzzle_piece-RBQmG6 puzzle_piece"
                  src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/puzzle-piece-25.svg"
                  alt="Puzzle 2"
                />
                <img
                  className="puzzle_piece-Z4AoxT puzzle_piece"
                  src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/puzzle-piece-26.svg"
                  alt="Puzzle 3"
                />
                <img
                  className="puzzle_piece-In9AIk puzzle_piece"
                  src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/puzzle-piece-27.svg"
                  alt="Puzzle 4"
                />
              </div>

              {/* Navigation Icons */}
              <div className="group-62-PipMV9">
                <div className="group-61-ZY3uxE">
                  <div className="notification-cPE1Ob" onClick={() => navigate('/teacher/notifications')}>
                    <div className="ellipse-2"></div>
                    <img
                      className="vuesaxoutlinenotification-bing-9micZG"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-notification-bing-5.svg"
                      alt="Notification"
                    />
                    {unreadNotifCount > 0 && (
                      <div className="notif-badge">{unreadNotifCount}</div>
                    )}
                  </div>

                  <div className="notes-cPE1Ob" onClick={() => navigate('/teacher/notes')}>
                    <div className="ellipse-2"></div>
                    <img
                      className="vuesaxoutlinestickynote-Ot3xCt"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-stickynote-8.svg"
                      alt="Notes"
                    />
                  </div>

                  {/* Course */}
                  <div className="course-Y4Qw4w smart-layers-pointers" onClick={() => navigate('/teacher/my-class')}>
                    <div className="ellipse-2"></div>
                    <img
                      className="e-learning-TTPWTM"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/e-learning.svg"
                      alt="My Class"
                    />
                  </div>

                  {/* Active state for dashboard icon (always blue on dashboard page) */}
                  <div className="dashboard-cPE1Ob" title="Dashboard">
                    <div className="ellipse-2"></div>
                    <img
                      className="vuesaxoutlinehome-2-ih1dQO"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-home-2-8.svg"
                      alt="Dashboard"
                    />
                  </div>
                </div>

                <div className="logout-ZY3uxE" onClick={handleLogout}>
                  <div className="ellipse-2"></div>
                  <img
                    className="vuesaxoutlinelogout-2081CV"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-logout-5.svg"
                    alt="Logout"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Type Modal */}
      <QuizTypeModal isOpen={showQuizTypeModal} onClose={() => setShowQuizTypeModal(false)} />

      {/* Essay Answers Modal */}
      {showEssayModal && selectedSubmission && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '32px',
            width: '100%',
            maxWidth: '900px',
            maxHeight: '80vh',
            overflow: 'auto',
            padding: '40px',
            boxShadow: '0 25px 70px rgba(0, 0, 0, 0.6)'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <div>
                <h2 style={{ fontFamily: '"Pixelify Sans", Helvetica', fontSize: '28px', fontWeight: '700', color: '#9b59b6', marginBottom: '8px' }}>
                  📝 Jawaban Essay
                </h2>
                <p style={{ fontFamily: '"Work Sans", Helvetica', fontSize: '16px', color: '#666' }}>
                  {selectedSubmission.student_name}
                </p>
              </div>
              <button
                onClick={() => setShowEssayModal(false)}
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: 'rgba(155, 89, 182, 0.1)',
                  border: '2px solid #9b59b6',
                  cursor: 'pointer',
                  fontSize: '24px',
                  color: '#9b59b6',
                  transition: 'all 0.3s ease',
                  fontWeight: 'bold'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#9b59b6';
                  e.currentTarget.style.color = '#fff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(155, 89, 182, 0.1)';
                  e.currentTarget.style.color = '#9b59b6';
                }}
              >
                ✕
              </button>
            </div>

            {/* Submission Info */}
            <div style={{
              background: 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)',
              borderRadius: '20px',
              padding: '20px',
              marginBottom: '24px',
              color: 'white'
            }}>
              <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontFamily: '"Work Sans", Helvetica', fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>
                    ⏱️ Waktu Pengerjaan
                  </div>
                  <div style={{ fontFamily: '"Pixelify Sans", Helvetica', fontSize: '20px', fontWeight: '700' }}>
                    {formatTime(selectedSubmission.time_taken * 60)}
                  </div>
                </div>
                <div>
                  <div style={{ fontFamily: '"Work Sans", Helvetica', fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>
                    📝 Jumlah Soal
                  </div>
                  <div style={{ fontFamily: '"Pixelify Sans", Helvetica', fontSize: '20px', fontWeight: '700' }}>
                    {selectedSubmission.question_count} soal
                  </div>
                </div>
                <div>
                  <div style={{ fontFamily: '"Work Sans", Helvetica', fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>
                    📅 Waktu Pengumpulan
                  </div>
                  <div style={{ fontFamily: '"Pixelify Sans", Helvetica', fontSize: '14px', fontWeight: '600' }}>
                    {selectedSubmission.submitted_at}
                  </div>
                </div>
              </div>
            </div>

            {/* Essay Answers */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {quiz.questions.map((question, index) => {
                const essayAnswer = selectedSubmission.essay_answers?.[index] || selectedSubmission.answers?.[index];
                const wordCount = typeof essayAnswer === 'string' 
                  ? essayAnswer.trim().split(/\s+/).filter(w => w.length > 0).length 
                  : 0;

                return (
                  <div key={index} style={{
                    background: 'rgba(155, 89, 182, 0.05)',
                    borderRadius: '20px',
                    padding: '24px',
                    border: '2px solid rgba(155, 89, 182, 0.2)'
                  }}>
                    {/* Question Header */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        color: 'white',
                        fontFamily: '"Pixelify Sans", Helvetica',
                        fontWeight: '700',
                        flexShrink: 0
                      }}>
                        {index + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: '"Work Sans", Helvetica', fontSize: '12px', color: '#666', fontWeight: '600', marginBottom: '4px' }}>
                          Soal #{index + 1}
                        </div>
                        <div style={{ fontFamily: '"Work Sans", Helvetica', fontSize: '18px', fontWeight: '700', color: '#000' }}>
                          {question.question_text}
                        </div>
                      </div>
                    </div>

                    {/* Essay Answer */}
                    {question.type === 'essay' ? (
                      <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '20px',
                        border: '2px solid rgba(155, 89, 182, 0.2)',
                        marginLeft: '64px'
                      }}>
                        <div style={{
                          fontFamily: '"Work Sans", Helvetica',
                          fontSize: '16px',
                          lineHeight: '1.6',
                          color: '#333',
                          whiteSpace: 'pre-wrap',
                          marginBottom: '12px'
                        }}>
                          {essayAnswer || <em style={{ color: '#999' }}>Tidak ada jawaban</em>}
                        </div>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingTop: '12px',
                          borderTop: '1px solid rgba(155, 89, 182, 0.1)'
                        }}>
                          <div style={{ fontFamily: '"Work Sans", Helvetica', fontSize: '12px', color: '#999' }}>
                            {wordCount} kata
                          </div>
                          <div style={{ fontFamily: '"Work Sans", Helvetica', fontSize: '12px', color: '#9b59b6', fontWeight: '600' }}>
                            Minimum: {question.min_words || 100} kata
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '16px',
                        border: '2px solid rgba(79, 182, 225, 0.2)',
                        marginLeft: '64px'
                      }}>
                        <div style={{ fontFamily: '"Work Sans", Helvetica', fontSize: '14px', color: '#666' }}>
                          Jawaban: <strong style={{ color: '#4fb6e1' }}>
                            {question.options?.[typeof essayAnswer === 'number' ? essayAnswer : 0] || 'N/A'}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Close Button */}
            <button
              onClick={() => setShowEssayModal(false)}
              style={{
                marginTop: '32px',
                width: '100%',
                padding: '16px',
                fontFamily: '"Pixelify Sans", Helvetica',
                fontSize: '18px',
                fontWeight: '700',
                color: '#fff',
                background: 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)',
                border: 'none',
                borderRadius: '16px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Pixelify+Sans:400,500,700|Work+Sans:400,500,600");

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .dashboard-as-teacher {
          background-color: #4fb6e1;
          height: 900px;
          width: 1440px;
          overflow: hidden;
          position: relative;
          margin: 0 auto;
        }

        .pixel-art-arcade-gam-o1Gvyb {
          position: absolute;
          bottom: 0;
          left: calc(50% - 721px);
          width: 1442px;
          height: 664px;
          object-fit: cover;
          z-index: 0;
        }

        /* Title Card */
        .frame-427319389-o1Gvyb {
          position: absolute;
          left: 324px;
          top: 83px;
          width: 990px;
          height: 207px;
          background: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 32px 40px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          justify-content: center;
          z-index: 10;
        }

        .back-button {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          width: fit-content;
          margin-bottom: 8px;
        }

        .back-button:hover {
          color: #439bbf;
          transform: translateX(-5px);
        }

        .page-title {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 48px;
          font-weight: 700;
          line-height: 1.1;
          margin-bottom: 8px;
        }

        .page-subtitle {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 500;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 12px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 12px;
          font-weight: 600;
        }

        .status-badge.active {
          background: #00cc88;
          color: white;
        }

        .status-badge.inactive {
          background: #ff6b6b;
          color: white;
        }

        /* Main Content Card */
        .frame16-o1Gvyb {
          position: absolute;
          left: 324px;
          top: 327px;
          width: 990px;
          height: 489px;
          background: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 0;
          overflow: hidden;
          z-index: 10;
        }

        .scrollable-content {
          height: 100%;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 29px 40px;
        }

        .scrollable-content::-webkit-scrollbar {
          width: 10px;
        }

        .scrollable-content::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
          margin: 10px 0;
        }

        .scrollable-content::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.5);
          border-radius: 10px;
        }

        .scrollable-content::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.7);
        }

        /* Navigation Bar */
        .nav-bar-o1Gvyb {
          position: absolute;
          left: 120px;
          top: calc(50% - 374px);
          width: 168px;
          height: 749px;
          z-index: 20;
        }

        .nav-bar-student-VkKzcP {
          position: relative;
          top: calc(50% - 367px);
          background: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 40px;
          display: inline-flex;
          gap: 10px;
          align-items: center;
        }

        .group-63-5lVmYO {
          width: 88px;
          height: 653.68px;
          position: relative;
        }

        .logo-2522-PipMV9 {
          position: absolute;
          top: 0;
          left: calc(50% - 44px);
          width: 88px;
          height: 85px;
          box-shadow: none; /* removed shadow to match other pages */
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .logo-2522-PipMV9:hover {
          transform: translateY(-5px);
        }

        .puzzle_piece {
          position: absolute;
        }

        .puzzle_piece-pxA52q {
          height: 45.91%;
          left: 13.39%;
          top: 0;
          width: 43.90%;
        }

        .puzzle_piece-RBQmG6 {
          height: 47.47%;
          left: 0;
          top: 38.43%;
          width: 45.40%;
        }

        .puzzle_piece-Z4AoxT {
          height: 44.18%;
          left: 50.02%;
          top: 6.65%;
          width: 49.25%;
        }

        .puzzle_piece-In9AIk {
          height: 47.47%;
          left: 36.84%;
          top: 52.53%;
          width: 43.90%;
        }

        .group-62-PipMV9 {
          position: absolute;
          left: calc(50% - 33px);
          top: 133px;
          width: 66px;
          height: 521px;
        }

        .ellipse-2 {
          background-color: #fcfcfc;
          border-radius: 32.5px;
          height: 65px;
          left: 0px;
          position: absolute;
          top: 0px;
          width: 65px;
          transition: all 0.2s ease;
        }

        /* Navigation Icons */
        .logout-ZY3uxE,
        .notification-cPE1Ob,
        .notes-cPE1Ob,
        .course-Y4Qw4w,
        .dashboard-cPE1Ob {
          width: 65px;
          height: 65px;
          cursor: pointer;
          transition: all 0.2s ease;
          position: absolute;
        }

        .logout-ZY3uxE:hover,
        .notification-cPE1Ob:hover,
        .notes-cPE1Ob:hover,
        .course-Y4Qw4w:hover,
        .dashboard-cPE1Ob:hover {
          transform: translate(0, -5px);
        }

        .logout-ZY3uxE:hover .ellipse-2,
        .notification-cPE1Ob:hover .ellipse-2,
        .notes-cPE1Ob:hover .ellipse-2,
        .course-Y4Qw4w:hover .ellipse-2,
        .dashboard-cPE1Ob:hover .ellipse-2 {
          background-color: #439bbf;
        }

        .logout-ZY3uxE:hover img,
        .notification-cPE1Ob:hover img,
        .notes-cPE1Ob:hover img,
        .course-Y4Qw4w:hover img,
        .dashboard-cPE1Ob:hover img {
          filter: brightness(0) invert(1);
        }

        .logout-ZY3uxE {
          left: calc(50% - 33px);
          top: 456px;
        }

        .group-61-ZY3uxE {
          position: absolute;
          left: 1px;
          top: 0;
          width: 65px;
          height: 356px;
        }

        .notification-cPE1Ob {
          left: 0;
          top: 0;
        }

        .notes-cPE1Ob {
          left: 0;
          top: 291px;
        }

        .course-Y4Qw4w {
          left: 0;
          top: 202px;
        }

        .dashboard-cPE1Ob {
          left: 0;
          top: 113px;
        }

        /* Dashboard icon on this page should look like other icons (neutral) */
        .dashboard-cPE1Ob .ellipse-2 {
          background: #fcfcfc; /* same as other icons */
        }

        /* Keep icon colors consistent (no invert) */
        .dashboard-cPE1Ob img {
          filter: none;
        }

        .vuesaxoutlinelogout-2081CV,
        .vuesaxoutlinenotification-bing-9micZG,
        .vuesaxoutlinestickynote-Ot3xCt,
        .e-learning-TTPWTM,
        .vuesaxoutlinehome-2-ih1dQO {
          height: 53.85%;
          left: 23.08%;
          position: absolute;
          top: 23.08%;
          width: 53.85%;
        }

        /* Quiz Description */
        .quiz-description {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          line-height: 1.6;
          margin-bottom: 20px;
        }

        /* Tabs */
        .tabs-container {
          display: flex;
          gap: 8px;
          padding-bottom: 12px;
          border-bottom: 2px solid rgba(255, 255, 255, 0.3);
          width: 100%;
          margin-bottom: 20px;
        }

        .tab-button {
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          font-weight: 500;
          color: #666;
          padding: 8px 14px;
          border-radius: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
          background-color: transparent;
          white-space: nowrap;
          border: none;
        }

        .tab-button:hover {
          background-color: rgba(255, 255, 255, 0.5);
          transform: translateY(-2px);
        }

        .tab-button.active {
          background-color: white;
          color: #439bbf;
          font-weight: 600;
        }

        .tab-count {
          margin-left: 0;
          color: inherit;
          font-weight: inherit;
        }

        /* Content List */
        .content-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        /* Question Item */
        .question-item {
          background: white;
          border-radius: 16px;
          padding: 20px;
        }

        .question-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .question-number {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 12px;
          font-weight: 700;
        }

        .question-type-badge {
          padding: 4px 12px;
          border-radius: 12px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 11px;
          font-weight: 600;
          background: linear-gradient(135deg, #4fb6e1 0%, #4870aa 100%);
          color: white;
        }

        .question-text {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 12px;
          line-height: 1.4;
        }

        .options-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .option-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          background: #f5f5f5;
          border-radius: 10px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
        }

        .option-item.correct {
          background: rgba(0, 204, 136, 0.1);
          border: 2px solid #00cc88;
        }

        .option-label {
          color: #4fb6e1;
          font-weight: 600;
          min-width: 24px;
        }

        .option-item.correct .option-label {
          color: #00cc88;
        }

        /* Essay Info */
        .essay-info {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 16px;
          margin-top: 12px;
        }

        .essay-info-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        }

        .essay-info-item:last-of-type {
          border-bottom: none;
        }

        .essay-info-label {
          color: #666;
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          font-weight: 500;
        }

        .essay-info-value {
          color: #000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 13px;
          font-weight: 600;
        }

        .essay-note {
          margin-top: 12px;
          padding: 12px;
          background: rgba(79, 182, 225, 0.1);
          border-left: 3px solid #4fb6e1;
          border-radius: 8px;
          color: #4870aa;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          line-height: 1.5;
        }

        /* Submission Item */
        .submission-item {
          background: white;
          border-radius: 16px;
          padding: 18px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: all 0.2s ease;
        }

        .submission-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .submission-info {
          flex: 1;
        }

        .submission-name {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 6px;
        }

        .submission-time {
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
        }

        .submission-score {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .score-badge {
          padding: 6px 16px;
          border-radius: 16px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 18px;
          font-weight: 700;
        }

        .score-badge.passed {
          background: rgba(0, 204, 136, 0.1);
          color: #00cc88;
        }

        .score-badge.failed {
          background: rgba(255, 107, 107, 0.1);
          color: #ff6b6b;
        }

        /* Leaderboard Item */
        .leaderboard-item {
          background: white;
          border-radius: 16px;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.2s ease;
        }

        .leaderboard-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .rank-badge {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 18px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .rank-badge.rank-1 {
          background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(255, 215, 0, 0.4);
        }

        .rank-badge.rank-2 {
          background: linear-gradient(135deg, #C0C0C0 0%, #808080 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(192, 192, 192, 0.4);
        }

        .rank-badge.rank-3 {
          background: linear-gradient(135deg, #CD7F32 0%, #8B4513 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(205, 127, 50, 0.4);
        }

        .rank-badge.rank-other {
          background: rgba(79, 182, 225, 0.1);
          color: #4fb6e1;
        }

        .leaderboard-info {
          flex: 1;
        }

        .leaderboard-name {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 6px;
        }

        .leaderboard-meta {
          display: flex;
          gap: 12px;
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 11px;
        }

        .leaderboard-score {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .leaderboard-score-value {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 28px;
          font-weight: 700;
          color: #4fb6e1;
        }

        .leaderboard-time {
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 11px;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 40px 20px;
          color: #666;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
        }

        /* Action Buttons */
        .action-buttons {
          display: flex;
          gap: 12px;
          margin-top: 24px;
          padding-top: 20px;
          border-top: 2px solid rgba(255, 255, 255, 0.3);
        }

        .toggle-button,
        .edit-button,
        .delete-button {
          padding: 10px 24px;
          border: none;
          border-radius: 14px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .toggle-button.active {
          background: #00cc88;
          color: white;
          box-shadow: 0 4px 12px rgba(0, 204, 136, 0.3);
        }

        .toggle-button.inactive {
          background: #ff6b6b;
          color: white;
          box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
        }

        .toggle-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        }

        .edit-button {
          background: linear-gradient(135deg, #4fb6e1 0%, #4870aa 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(79, 182, 225, 0.3);
        }

        .edit-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(79, 182, 225, 0.4);
        }

        .delete-button {
          background: #ff6b6b;
          color: white;
          box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
        }

        .delete-button:hover {
          background: #ff5252;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4);
        }
      `}</style>
    </>
  );
}
