import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { 
  getClassById, 
  getMaterialsByClass, 
  getQuizzesByClass, 
  getUserById
} from '../services/dataService';
import { syncGetSubmissionsByStudent } from '../services/dataSync';

interface Material {
  id: string;
  title: string;
  description: string;
  type: 'material';
  created_at: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  time_limit?: number;
  is_active: boolean;
  created_at: string;
  total_questions?: number;
  status?: string;
  image?: string;
  type?: 'multiple-choice' | 'essay';
  deadline?: string;
  hasTimeLimit?: boolean;
  timeLimitMinutes?: number;
  questions?: any[];
  isGameQuiz?: boolean;
}

interface QuizSubmission {
  quiz_id: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  completed_at: string;
}

interface ClassDetail {
  id: string;
  name: string;
  code: string;
  description: string;
  teacher_name: string;
  student_count: number;
}

export default function StudentClassDetail() {
  const navigate = useNavigate();
  const { classId } = useParams();
  const [classDetail, setClassDetail] = useState<ClassDetail | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [quizSubmissions, setQuizSubmissions] = useState<QuizSubmission[]>([]);
  const [activeTab, setActiveTab] = useState<'materials' | 'quizzes'>('materials');
  const [studentName, setStudentName] = useState('');
  const [materialSearchQuery, setMaterialSearchQuery] = useState('');
  const [quizSearchQuery, setQuizSearchQuery] = useState('');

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

    setStudentName(session.user.name || 'Student');
    loadClassDetail();
  }, [navigate, classId]);

  // Refresh submissions when window gains focus (student returns from quiz)
  useEffect(() => {
    const handleFocus = () => {
      console.log('🔄 Window focused - refreshing submissions...');
      loadQuizSubmissions();
    };

    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [classId]);

  const loadClassDetail = async () => {
    const session = getSession();
    const studentId = session?.user?.id;
    
    if (!studentId || !classId) return;
    
    // Get class detail
    const classData = await getClassById(classId);
    
    if (classData) {
      // Get teacher name
      const teacher = await getUserById(classData.teacherId);
      
      const detail: ClassDetail = {
        id: classData.id,
        name: classData.name,
        code: classData.code,
        description: classData.description,
        teacher_name: teacher?.name || 'Guru',
        student_count: classData.studentIds?.length || 0
      };

      setClassDetail(detail);
      await loadMaterials();
      await loadQuizzes();
      await loadQuizSubmissions();
    }
  };

  const loadMaterials = async () => {
    if (!classId) return;
    
    const materialsData = await getMaterialsByClass(classId);
    const formattedMaterials: Material[] = materialsData.map(m => ({
      id: m.id,
      title: m.title,
      description: m.description,
      type: 'material',
      created_at: m.createdAt
    }));
    
    setMaterials(formattedMaterials);
  };

  const loadQuizzes = async () => {
    if (!classId) return;
    
    const quizzesData = await getQuizzesByClass(classId);
    const formattedQuizzes: Quiz[] = quizzesData.map(q => ({
      id: q.id,
      title: q.title,
      description: q.description,
      time_limit: q.timeLimit,
      is_active: q.isActive,
      status: q.isActive ? 'active' : 'inactive',
      total_questions: q.questions?.length || 0,
      type: 'multiple-choice',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      hasTimeLimit: true,
      timeLimitMinutes: q.timeLimit,
      questions: q.questions || [],
      created_at: q.createdAt,
      isGameQuiz: q.id === 'quiz-1' // Special case for game quiz
    }));
    
    setQuizzes(formattedQuizzes);
  };

  const loadQuizSubmissions = async () => {
    const session = getSession();
    const studentId = session?.user?.id;
    
    if (!studentId) return;
    
    const submissionsData = await syncGetSubmissionsByStudent(studentId);
    
    // Get all quizzes to calculate correct answers
    const allQuizzes = classId ? await getQuizzesByClass(classId) : [];
    
    const formattedSubmissions: QuizSubmission[] = submissionsData.map(s => {
      const quiz = allQuizzes.find(q => q.id === s.quizId);
      const totalQuestions = quiz?.questions?.length || 0;
      const correctAnswers = s.answers?.filter((ans: number, idx: number) => 
        quiz?.questions?.[idx]?.correctAnswer === ans
      ).length || 0;
      
      return {
        quiz_id: s.quizId,
        score: s.score,
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
        completed_at: s.submittedAt
      };
    });
    
    setQuizSubmissions(formattedSubmissions);
  };

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const getInitials = (name: string) => {
    if (!name) return 'S';
    const names = name.split(' ');
    return names[0].charAt(0).toUpperCase();
  };

  const isQuizCompleted = (quizId: string) => {
    return quizSubmissions.some(sub => sub.quiz_id === quizId);
  };

  const getQuizSubmission = (quizId: string) => {
    return quizSubmissions.find(sub => sub.quiz_id === quizId);
  };

  const handleReadMaterial = (materialId: string) => {
    navigate(`/student/material/${materialId}`, { state: { classId } });
  };

  const handleStartQuiz = (quizId: string) => {
    // Check if this is the game quiz (Tugas Eksponen)
    const quiz = quizzes.find(q => q.id === quizId);
    if (quiz?.isGameQuiz || quizId === 'q_eksponen') {
      navigate(`/student/quiz-game/${quizId}`, { state: { classId } });
    } else {
      navigate(`/student/quiz/${quizId}`, { state: { classId } });
    }
  };

  const handleViewHistory = (quizId: string) => {
    navigate(`/student/quiz-history/${quizId}`, { state: { classId } });
  };

  const filteredMaterials = materials.filter(material => 
    material.title.toLowerCase().includes(materialSearchQuery.toLowerCase())
  );

  const filteredQuizzes = quizzes.filter(quiz => 
    quiz.title.toLowerCase().includes(quizSearchQuery.toLowerCase())
  );

  if (!classDetail) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        background: '#4fb6e1',
        fontFamily: '"Pixelify Sans", Helvetica',
        color: 'white',
        fontSize: '24px'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <>
      <div className="teacher-class-detail screen">
        {/* Background Image */}
        <img 
          className="vector-axLyb7"
          src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vector.png"
          alt="Vector"
        />

        {/* Left Sidebar Navigation */}
        <div className="nav-bar-axLyb7">
          <div className="nav-bar-student-OC6zso">
            <div className="group-63-zDsy38">
              <div className="logo-2523-vmEbM6" onClick={() => navigate('/student/dashboard')} style={{ cursor: 'pointer' }}>
                <img className="puzzle_piece-OjcPbq puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-24.svg" alt="puzzle_piece" />
                <img className="puzzle_piece-jDfJRH puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-25.svg" alt="puzzle_piece" />
                <img className="puzzle_piece-o10uWP puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-26.svg" alt="puzzle_piece" />
                <img className="puzzle_piece-nrx2ZD puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-27.svg" alt="puzzle_piece" />
              </div>

              <div className="group-62-vmEbM6">
                <div className="logout-r0Wx3h smart-layers-pointers" onClick={handleLogout}>
                  <div className="ellipse-2-TDkdRC ellipse-2"></div>
                  <img className="vuesaxoutlinelogout-TDkdRC" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-logout-1.svg" alt="Logout" />
                </div>

                <div className="group-61-r0Wx3h">
                  <div className="notification-8uIbgO smart-layers-pointers" onClick={() => navigate('/student/notifications')}>
                    <div className="ellipse-2-lX62Zz smart-layers-pointers ellipse-2"></div>
                    <img className="vuesaxoutlinenotification-bing-lX62Zz" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-notification-bing-1.svg" alt="Notification" />
                  </div>

                  <div className="notes-8uIbgO smart-layers-pointers" onClick={() => navigate('/student/notes')}>
                    <div className="ellipse-2-ktuRGH ellipse-2"></div>
                    <img className="vuesaxoutlinestickynote-ktuRGH" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/vuesax-outline-stickynote-5.svg" alt="Notes" />
                  </div>

                  <div className="course-8uIbgO smart-layers-pointers" onClick={() => navigate('/student/my-class')}>
                    <div className="ellipse-2-21ILnx ellipse-2" style={{ backgroundColor: '#439bbf' }}></div>
                    <img className="e-learning-21ILnx" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/e-learning-3.svg" alt="My Class" />
                  </div>

                  <div className="dashboard-8uIbgO smart-layers-pointers" onClick={() => navigate('/student/dashboard')}>
                    <div className="ellipse-2-YxUzU5 ellipse-2"></div>
                    <img className="vuesaxoutlinehome-2-YxUzU5" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/vuesax-outline-home-2-8.svg" alt="Dashboard" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Wider without right sidebar */}
        <div className="main-content-area">
          {/* Header Card */}
          <div className="frame-427319389-axLyb7">
            <div className="frame-427319388-HwmJZx">
              <button className="back-button" onClick={() => navigate('/student/my-class')}>
                ← Kembali ke My Class
              </button>
              <h1 className="every-lesson-builds-tomorrow-qlxwCy">{classDetail.name}</h1>
              <p className="what-you-teach-today-qlxwCy">{classDetail.description}</p>
            </div>
          </div>

          {/* Content Card */}
          <div className="frame-427319425-axLyb7">
            {/* Tabs */}
            <div className="tabs-navigation">
              <div 
                className={`tab-item ${activeTab === 'materials' ? 'active' : ''}`}
                onClick={() => setActiveTab('materials')}
              >
                📚 Materi ({materials.length})
              </div>
              <div 
                className={`tab-item ${activeTab === 'quizzes' ? 'active' : ''}`}
                onClick={() => setActiveTab('quizzes')}
              >
                📝 Tugas ({quizzes.length})
              </div>
            </div>

            {/* Tab Content */}
            <div className="tab-content-area">
              {/* Materials Tab */}
              {activeTab === 'materials' && (
                <div className="content-list">
                  <div className="search-box-container">
                    <input
                      type="text"
                      placeholder="🔍 Cari materi..."
                      className="search-input"
                      value={materialSearchQuery}
                      onChange={(e) => setMaterialSearchQuery(e.target.value)}
                    />
                  </div>

                  {filteredMaterials.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">📚</div>
                      <div className="empty-text">Belum ada materi</div>
                      <div className="empty-subtext">Materi akan muncul di sini setelah guru mengunggahnya</div>
                    </div>
                  ) : (
                    filteredMaterials.map((material) => (
                      <div key={material.id} className="item-card material-card">
                        <div className="material-icon">📄</div>
                        <div className="material-info">
                          <div className="material-title">{material.title}</div>
                          <div className="material-description">{material.description}</div>
                          <div className="material-date">
                            {new Date(material.created_at).toLocaleDateString('id-ID', { 
                              day: 'numeric', 
                              month: 'long', 
                              year: 'numeric' 
                            })}
                          </div>
                        </div>
                        <div className="material-actions">
                          <button 
                            className="action-button" 
                            onClick={() => handleReadMaterial(material.id)}
                          >
                            Baca Materi
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Quizzes Tab */}
              {activeTab === 'quizzes' && (
                <div className="content-list">
                  <div className="search-box-container">
                    <input
                      type="text"
                      placeholder="🔍 Cari tugas..."
                      className="search-input"
                      value={quizSearchQuery}
                      onChange={(e) => setQuizSearchQuery(e.target.value)}
                    />
                  </div>

                  {filteredQuizzes.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">📝</div>
                      <div className="empty-text">Belum ada tugas</div>
                      <div className="empty-subtext">Tugas akan muncul di sini setelah guru menambahkannya</div>
                    </div>
                  ) : (
                    filteredQuizzes.map((quiz) => {
                      const completed = isQuizCompleted(quiz.id);
                      const submission = getQuizSubmission(quiz.id);
                      
                      return (
                        <div key={quiz.id} className="item-card quiz-card-with-image">
                          {/* Quiz Thumbnail */}
                          <div className="quiz-thumbnail">
                            {quiz.image ? (
                              <img src={quiz.image} alt={quiz.title} className="quiz-image" />
                            ) : (
                              <div className="quiz-image-placeholder">
                                <div className="quiz-icon">{quiz.type === 'multiple-choice' ? '⚡' : '📝'}</div>
                              </div>
                            )}
                          </div>
                          
                          {/* Quiz Content */}
                          <div className="quiz-content-main">
                            <div className="quiz-header">
                              <div className="quiz-title">{quiz.title}</div>
                              {completed && submission && (
                                <div className="quiz-status-student completed">
                                  ✓ {submission.score.toFixed(0)}%
                                </div>
                              )}
                            </div>
                            <div className="quiz-description">
                              {quiz.type === 'multiple-choice' ? '⚡ Pilihan Ganda' : '📝 Essai'} • {' '}
                              {quiz.questions?.length || 0} soal • {' '}
                              📅 Tenggat: {new Date(quiz.deadline || Date.now()).toLocaleDateString('id-ID')}
                            </div>
                            <div className="quiz-footer">
                              <div className="quiz-info">
                                {quiz.hasTimeLimit && <span>⏱️ {quiz.timeLimitMinutes} menit</span>}
                                {completed && submission && (
                                  <>
                                    {quiz.hasTimeLimit && <span>•</span>}
                                    <span>✅ {submission.correct_answers}/{submission.total_questions} benar</span>
                                  </>
                                )}
                              </div>
                              <div className="quiz-actions-inline">
                                {!completed ? (
                                  <button 
                                    className="action-button"
                                    onClick={() => handleStartQuiz(quiz.id)}
                                  >
                                    Kerjakan
                                  </button>
                                ) : (
                                  <button 
                                    className="action-button secondary"
                                    onClick={() => handleViewHistory(quiz.id)}
                                  >
                                    📊 History
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Work+Sans:500,400,600|Inter:500|Pixelify+Sans:500,700,400|Roboto:400|VT323:400");

        * {
          box-sizing: border-box;
        }

        .screen {
          -webkit-font-smoothing: antialiased;
        }

        .teacher-class-detail {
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

        /* LEFT SIDEBAR */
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
        .dashboard-8uIbgO:hover {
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
        .ellipse-2-21ILnx,
        .ellipse-2-YxUzU5 {
          background-color: #fcfcfc;
        }

        .notification-8uIbgO:hover .ellipse-2,
        .notes-8uIbgO:hover .ellipse-2,
        .course-8uIbgO:hover .ellipse-2,
        .dashboard-8uIbgO:hover .ellipse-2,
        .logout-r0Wx3h:hover .ellipse-2 {
          background-color: #439bbf;
        }

        .vuesaxoutlinelogout-TDkdRC,
        .vuesaxoutlinenotification-bing-lX62Zz,
        .vuesaxoutlinestickynote-ktuRGH,
        .vuesaxoutlinehome-2-YxUzU5 {
          background-color: transparent;
          height: 32.5px;
          position: absolute;
          width: 32.5px;
          transition: all 0.2s ease;
        }

        .vuesaxoutlinelogout-TDkdRC {
          left: 16.25px;
          top: 16.25px;
        }

        .vuesaxoutlinenotification-bing-lX62Zz {
          left: 17.25px;
          top: 16.25px;
        }

        .vuesaxoutlinestickynote-ktuRGH {
          left: 17.25px;
          top: 16.25px;
        }

        .vuesaxoutlinehome-2-YxUzU5 {
          left: 17.25px;
          top: 16.25px;
        }

        .notification-8uIbgO:hover .vuesaxoutlinenotification-bing-lX62Zz,
        .notes-8uIbgO:hover .vuesaxoutlinestickynote-ktuRGH,
        .dashboard-8uIbgO:hover .vuesaxoutlinehome-2-YxUzU5,
        .logout-r0Wx3h:hover .vuesaxoutlinelogout-TDkdRC {
          filter: brightness(0) invert(1);
        }

        .e-learning-21ILnx {
          background-color: transparent;
          height: 35px;
          left: 16.25px;
          position: absolute;
          top: 15px;
          width: 35px;
          filter: brightness(0) invert(1);
        }

        /* MAIN CONTENT - WIDER WITHOUT RIGHT SIDEBAR */
        .main-content-area {
          position: absolute;
          left: 324px;
          top: 75px;
          width: 980px;
        }

        .frame-427319389-axLyb7 {
          align-items: flex-start;
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 32px;
          position: relative;
          width: 100%;
          margin-bottom: 24px;
        }

        .frame-427319388-HwmJZx {
          align-items: flex-start;
          background-color: transparent;
          display: flex;
          flex-direction: column;
          gap: 10px;
          position: relative;
          width: 100%;
        }

        .back-button {
          background: transparent;
          border: none;
          color: #4fb6e1;
          font-family: "Work Sans", Helvetica;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
          transition: all 0.2s ease;
        }

        .back-button:hover {
          color: #439bbf;
          transform: translateX(-5px);
        }

        .every-lesson-builds-tomorrow-qlxwCy {
          background-color: transparent;
          color: #000000;
          font-family: "Pixelify Sans", Helvetica;
          font-size: 32px;
          font-weight: 700;
          letter-spacing: 0px;
          line-height: 38.4px;
          position: relative;
          text-align: left;
          width: fit-content;
          margin: 0;
        }

        .what-you-teach-today-qlxwCy {
          background-color: transparent;
          color: #000000;
          font-family: "Work Sans", Helvetica;
          font-size: 14px;
          font-weight: 400;
          letter-spacing: 0.00px;
          line-height: normal;
          position: relative;
          text-align: left;
          margin: 0;
        }

        /* CONTENT CARD - SAME AS TEACHER */
        .frame-427319425-axLyb7 {
          align-items: flex-start;
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          gap: 10px;
          height: 515px;
          padding: 20px 24px;
          position: relative;
          width: 100%;
        }

        /* TABS - SAME AS TEACHER */
        .tabs-navigation {
          display: flex;
          gap: 12px;
          padding-bottom: 12px;
          border-bottom: 2px solid rgba(255, 255, 255, 0.3);
          width: 100%;
        }

        .tab-item {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 500;
          color: #666;
          padding: 10px 18px;
          border-radius: 20px;
          cursor: pointer;
          transition: all 0.2s ease;
          background-color: transparent;
          white-space: nowrap;
        }

        .tab-item:hover {
          background-color: rgba(255, 255, 255, 0.5);
          transform: translateY(-2px);
        }

        .tab-item.active {
          background-color: white;
          color: #439bbf;
          font-weight: 600;
        }

        /* TAB CONTENT - SAME AS TEACHER */
        .tab-content-area {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          width: 100%;
          padding-right: 8px;
        }

        .tab-content-area::-webkit-scrollbar {
          width: 6px;
        }

        .tab-content-area::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }

        .tab-content-area::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.5);
          border-radius: 3px;
        }

        .tab-content-area::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.7);
        }

        .content-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        /* SEARCH BOX - SAME AS TEACHER */
        .search-box-container {
          margin-bottom: 12px;
        }

        .search-input {
          width: 100%;
          padding: 10px;
          border: 1px solid #ccc;
          border-radius: 20px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #333;
          transition: all 0.2s ease;
        }

        .search-input:focus {
          border-color: #439bbf;
          outline: none;
        }

        /* EMPTY STATE - SAME AS TEACHER */
        .empty-state {
          text-align: center;
          padding: 60px 20px;
        }

        .empty-icon {
          font-size: 64px;
          margin-bottom: 16px;
        }

        .empty-text {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 20px;
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
        }

        .empty-subtext {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666;
        }

        /* ITEM CARDS - SAME AS TEACHER */
        .item-card {
          background-color: white;
          border-radius: 20px;
          padding: 16px 20px;
          transition: all 0.2s ease;
        }

        .item-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        /* MATERIAL CARD - SAME AS TEACHER */
        .material-card {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .material-icon {
          font-size: 32px;
          flex-shrink: 0;
        }

        .material-info {
          flex: 1;
        }

        .material-title {
          font-family: 'Work Sans', Helvetica;
          font-size: 18px;
          font-weight: 600;
          color: #000;
          margin-bottom: 6px;
        }

        .material-description {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666;
          margin-bottom: 8px;
          line-height: 1.4;
        }

        .material-date {
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          color: #999;
        }

        .material-actions {
          display: flex;
          gap: 10px;
        }

        /* QUIZ CARD WITH IMAGE - SAME AS TEACHER */
        .quiz-card-with-image {
          display: flex;
          flex-direction: row;
          gap: 16px;
          align-items: center;
        }

        .quiz-thumbnail {
          width: 100px;
          height: 100px;
          border-radius: 10px;
          overflow: hidden;
          flex-shrink: 0;
        }

        .quiz-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .quiz-image-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          background-color: #f5f5f5;
          border: 1px dashed #ccc;
        }

        .quiz-icon {
          font-size: 48px;
          color: #439bbf;
        }

        .quiz-content-main {
          flex: 1;
        }

        .quiz-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .quiz-title {
          font-family: 'Work Sans', Helvetica;
          font-size: 18px;
          font-weight: 600;
          color: #000;
        }

        /* QUIZ STATUS FOR STUDENT - WITH PROGRESS */
        .quiz-status-student {
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          padding: 6px 12px;
          border-radius: 15px;
          font-weight: 500;
        }

        .quiz-status-student.completed {
          background-color: #d5f5e3;
          color: #27ae60;
        }

        .quiz-description {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666;
          line-height: 1.4;
          margin: 8px 0;
        }

        .quiz-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .quiz-info {
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          color: #666;
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .quiz-actions-inline {
          display: flex;
          gap: 10px;
        }

        /* BUTTONS - SAME AS TEACHER */
        .action-button {
          background-color: #4fb6e1;
          color: white;
          border: none;
          border-radius: 20px;
          padding: 10px 20px;
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .action-button:hover {
          background-color: #439bbf;
          transform: translateY(-2px);
        }

        .action-button.secondary {
          background-color: #439bbf;
          color: white;
          border: none;
          border-radius: 20px;
          padding: 10px 20px;
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .action-button.secondary:hover {
          background-color: #357ab8;
          transform: translateY(-2px);
        }

        .smart-layers-pointers {
          pointer-events: auto;
        }
      `}</style>
    </>
  );
}