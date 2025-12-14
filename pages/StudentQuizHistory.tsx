import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { 
  getQuizById, 
  getSubmissionByQuizAndStudent,
  getUserById 
} from '../services/dataService';

interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: number;
}

interface QuizSubmission {
  id: string;
  quizId: string;
  studentId: string;
  classId: string;
  answers: number[];
  score: number;
  timeTaken: number;
  submittedAt: string;
}

interface LeaderboardEntry {
  student_name: string;
  score: number;
  completed_at: string;
  rank: number;
}

export default function StudentQuizHistory() {
  const navigate = useNavigate();
  const { quizId } = useParams();
  const location = useLocation();
  const classId = location.state?.classId;
  
  const [submission, setSubmission] = useState<QuizSubmission | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizTitle, setQuizTitle] = useState('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'history' | 'leaderboard' | 'questions'>('history');
  const [studentName, setStudentName] = useState('');

  useEffect(() => {
    // Check authentication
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
    loadSubmission(session.user.id);
    loadLeaderboard();
  }, [navigate, quizId]);

  const loadSubmission = (studentId: string) => {
    if (!quizId) return;
    
    // Get quiz data
    const quizData = getQuizById(quizId);
    if (!quizData) {
      console.error('Quiz not found');
      return;
    }
    
    setQuizTitle(quizData.title);
    setQuestions(quizData.questions);
    
    // Get submission
    const submissionData = getSubmissionByQuizAndStudent(quizId, studentId);
    if (submissionData) {
      setSubmission(submissionData);
    }
  };

  const loadLeaderboard = () => {
    if (!quizId) return;
    
    // Get all submissions for this quiz
    const allSubmissions = getSubmissionByQuizAndStudent(quizId);
    
    // Create leaderboard entries
    const entries: LeaderboardEntry[] = allSubmissions.map(sub => {
      const student = getUserById(sub.studentId);
      return {
        student_name: student?.name || 'Unknown',
        score: sub.score,
        completed_at: sub.submittedAt,
        rank: 0
      };
    });
    
    // Sort by score descending
    entries.sort((a, b) => b.score - a.score);
    
    // Assign ranks
    entries.forEach((entry, index) => {
      entry.rank = index + 1;
    });

    setLeaderboard(entries);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!submission) {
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
        Loading History...
      </div>
    );
  }

  return (
    <>
      <style>{`
        .quiz-history-container {
          background-color: #4fb6e1;
          min-height: 100vh;
          padding: 40px 20px;
          position: relative;
          overflow: hidden;
        }

        .quiz-history-bg {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: url('https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/vector.png');
          background-size: cover;
          background-position: bottom;
          z-index: 0;
        }

        .quiz-history-content {
          max-width: 900px;
          margin: 0 auto;
          position: relative;
          z-index: 10;
        }

        .history-header {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          margin-bottom: 24px;
        }

        .history-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 28px;
          font-weight: 700;
          color: #000000;
          margin-bottom: 8px;
        }

        .history-subtitle {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666666;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #4fb6e1;
          cursor: pointer;
          margin-top: 16px;
          transition: all 0.3s ease;
        }

        .back-link:hover {
          color: #439bbf;
          gap: 12px;
        }

        .tabs-container {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
        }

        .tab-button {
          flex: 1;
          padding: 16px;
          border: none;
          border-radius: 16px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .tab-button.active {
          background-color: rgba(255, 255, 255, 0.95);
          color: #4fb6e1;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .tab-button:not(.active) {
          background-color: rgba(255, 255, 255, 0.5);
          color: #666666;
        }

        .tab-button:not(.active):hover {
          background-color: rgba(255, 255, 255, 0.7);
        }

        .content-card {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .score-display {
          text-align: center;
          padding: 40px 20px;
          border-bottom: 2px solid #e0e0e0;
          margin-bottom: 32px;
        }

        .score-label {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666666;
          margin-bottom: 8px;
        }

        .score-value {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 72px;
          font-weight: 700;
          color: ${submission.score >= 70 ? '#00cc66' : '#ff4444'};
          margin-bottom: 16px;
        }

        .score-detail {
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          color: #666666;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          margin-bottom: 32px;
        }

        .stat-item {
          padding: 20px;
          background: rgba(79, 182, 225, 0.05);
          border-radius: 16px;
          border: 1px solid #e0e0e0;
        }

        .stat-label {
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          color: #666666;
          margin-bottom: 8px;
        }

        .stat-value {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          font-weight: 700;
          color: #4fb6e1;
        }

        .completion-date {
          text-align: center;
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          color: #999999;
        }

        .leaderboard-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .leaderboard-item {
          display: flex;
          align-items: center;
          padding: 20px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
        }

        .leaderboard-item:hover {
          transform: translateX(5px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        }

        .leaderboard-item.current-student {
          background: linear-gradient(135deg, rgba(79, 182, 225, 0.1) 0%, rgba(67, 155, 191, 0.1) 100%);
          border: 2px solid #4fb6e1;
        }

        .rank-badge {
          width: 80px;
          height: 40px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 700;
          margin-right: 16px;
          flex-shrink: 0;
        }

        .rank-badge.rank-1 {
          background: linear-gradient(135deg, #00cc66 0%, #00b359 100%);
          color: white;
        }

        .rank-badge.rank-2 {
          background: linear-gradient(135deg, #C0C0C0 0%, #A8A8A8 100%);
          color: white;
        }

        .rank-badge.rank-3 {
          background: linear-gradient(135deg, #CD7F32 0%, #B8733E 100%);
          color: white;
        }

        .rank-badge.rank-other {
          background: #ff4444;
          color: white;
        }

        .student-info {
          flex: 1;
        }

        .student-name {
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          color: #000000;
          margin-bottom: 4px;
        }

        .student-time {
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          color: #999999;
        }

        .student-score {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          font-weight: 700;
          color: #4fb6e1;
          margin-left: 16px;
        }

        .leaderboard-header {
          margin-bottom: 24px;
        }

        .leaderboard-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 20px;
          font-weight: 700;
          color: #000000;
          margin-bottom: 8px;
        }

        .leaderboard-subtitle {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666666;
        }

        .trophy-icon {
          margin-left: 8px;
        }
      `}</style>

      <div className="quiz-history-container">
        <div className="quiz-history-bg"></div>
        <div className="quiz-history-content">
          {/* Header */}
          <div className="history-header">
            <h1 className="history-title">{quizTitle}</h1>
            <p className="history-subtitle">Riwayat Pengerjaan Quiz</p>
            <div className="back-link" onClick={() => navigate(`/student/class/${classId}`)}>
              <span>←</span>
              <span>Kembali ke Kelas</span>
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs-container">
            <button 
              className={`tab-button ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              📊 Hasil Saya
            </button>
            <button 
              className={`tab-button ${activeTab === 'leaderboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('leaderboard')}
            >
              🏆 Leaderboard
            </button>
            <button 
              className={`tab-button ${activeTab === 'questions' ? 'active' : ''}`}
              onClick={() => setActiveTab('questions')}
            >
              📝 Pertanyaan
            </button>
          </div>

          {/* Content */}
          {activeTab === 'history' && (
            <div className="content-card">
              <div className="score-display">
                <div className="score-label">Nilai Kamu</div>
                <div className="score-value">{submission.score}</div>
                <div className="score-detail">
                  {submission.answers.filter((ans, idx) => ans === questions[idx]?.correctAnswer).length} dari {questions.length} soal benar
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-label">Total Soal</div>
                  <div className="stat-value">{questions.length}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Jawaban Benar</div>
                  <div className="stat-value">{submission.answers.filter((ans, idx) => ans === questions[idx]?.correctAnswer).length}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Jawaban Salah</div>
                  <div className="stat-value">{questions.length - submission.answers.filter((ans, idx) => ans === questions[idx]?.correctAnswer).length}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Persentase</div>
                  <div className="stat-value">{submission.score}%</div>
                </div>
              </div>

              <div className="completion-date">
                Dikerjakan pada {formatDate(submission.submittedAt)}
              </div>
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div className="content-card">
              <div className="leaderboard-header">
                <h2 className="leaderboard-title">
                  Leaderboard Quiz
                  <span className="trophy-icon">🏆</span>
                </h2>
                <p className="leaderboard-subtitle">
                  Ranking siswa berdasarkan skor tertinggi
                </p>
              </div>

              <div className="leaderboard-list">
                {leaderboard.map((entry, index) => (
                  <div 
                    key={index} 
                    className={`leaderboard-item ${entry.student_name === studentName ? 'current-student' : ''}`}
                  >
                    <div className={`rank-badge ${entry.rank <= 3 ? `rank-${entry.rank}` : 'rank-other'}`}>
                      {entry.rank}
                    </div>
                    <div className="student-info">
                      <div className="student-name">
                        {entry.student_name}
                        {entry.student_name === studentName && ' (Kamu)'}
                      </div>
                      <div className="student-time">
                        {formatDate(entry.completed_at)}
                      </div>
                    </div>
                    <div className="student-score">
                      {entry.score}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="content-card">
              <div className="leaderboard-header">
                <h2 className="leaderboard-title">
                  Pertanyaan Quiz
                </h2>
                <p className="leaderboard-subtitle">
                  Daftar pertanyaan dan jawabanmu
                </p>
              </div>

              <div className="leaderboard-list">
                {questions.map((question, index) => (
                  <div 
                    key={index} 
                    className={`leaderboard-item ${submission?.answers[index] === question.correctAnswer ? 'current-student' : ''}`}
                  >
                    <div className={`rank-badge ${submission?.answers[index] === question.correctAnswer ? 'rank-1' : 'rank-other'}`}>
                      {submission?.answers[index] === question.correctAnswer ? 'Benar' : 'Salah'}
                    </div>
                    <div className="student-info">
                      <div className="student-name">
                        {question.questionText}
                      </div>
                      <div className="student-time">
                        Jawabanmu: {question.options[submission?.answers[index] || 0]}
                      </div>
                    </div>
                    <div className="student-score">
                      Jawaban Benar: {question.options[question.correctAnswer]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}