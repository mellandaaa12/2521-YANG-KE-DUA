import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { getSession } from '../services/api';
import { getQuizById, getUserById, createSubmission } from '../services/dataService';
import { syncGetSubmissionByQuizAndStudent } from '../services/dataSync';

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  time_limit?: number;
  total_questions: number;
  teacher_name: string;
  questions: Question[];
}

export default function StudentQuiz() {
  const navigate = useNavigate();
  const { quizId } = useParams();
  const location = useLocation();
  const classId = location.state?.classId;
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [showStartModal, setShowStartModal] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: number }>({});
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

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

    loadQuizData();
  }, [navigate, quizId]);

  useEffect(() => {
    if (quizStarted && timeRemaining !== null && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev === null || prev <= 1) {
            clearInterval(timer);
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [quizStarted, timeRemaining]);

  const loadQuizData = async () => {
    if (!quizId) return;
    
    // Load quiz from Supabase
    const quizData = await getQuizById(quizId);
    
    if (!quizData) {
      console.error('Quiz not found');
      navigate(-1);
      return;
    }
    
    // Get teacher info (optional)
    let teacher = null;
    if (quizData.teacherId) {
      teacher = await getUserById(quizData.teacherId);
    }
    
    // Format questions
    const formattedQuestions: Question[] = quizData.questions?.map(q => ({
      id: q.id,
      question: q.questionText,
      options: q.options || [],
      correct_answer: q.correctAnswer
    })) || [];
    
    const formattedQuiz: Quiz = {
      id: quizData.id,
      title: quizData.title,
      description: quizData.description || '',
      time_limit: quizData.timeLimit || 30,
      total_questions: formattedQuestions.length,
      teacher_name: teacher?.name || 'Guru',
      questions: formattedQuestions
    };

    setQuiz(formattedQuiz);
  };

  const handleStartQuiz = () => {
    // Navigate to Mario Quiz Game instead of showing traditional quiz
    navigate(`/student/quiz-game/${quizId}`, { state: { classId } });
  };

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }));
  };

  const handleNextQuestion = () => {
    if (quiz && currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = () => {
    if (!quiz) return;

    // Calculate score
    let correctAnswers = 0;
    quiz.questions.forEach(question => {
      if (answers[question.id] === question.correct_answer) {
        correctAnswers++;
      }
    });

    const score = (correctAnswers / quiz.questions.length) * 100;

    // Save submission to localStorage
    const session = getSession();
    const studentId = session?.user?.id;
    
    if (studentId) {
      const newSubmission = {
        quiz_id: quiz.id,
        quiz_title: quiz.title,
        score: Math.round(score),
        total_questions: quiz.questions.length,
        correct_answers: correctAnswers,
        answers: answers,
        completed_at: new Date().toISOString(),
        class_id: classId
      };
      
      createSubmission(studentId, newSubmission);
    }

    setQuizFinished(true);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (!quiz) {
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
        Loading Quiz...
      </div>
    );
  }

  if (quizFinished) {
    const correctAnswers = quiz.questions.filter(q => answers[q.id] === q.correct_answer).length;
    const score = Math.round((correctAnswers / quiz.questions.length) * 100);

    return (
      <>
        <style>{`
          .quiz-result-container {
            background-color: #4fb6e1;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            overflow: hidden;
          }

          .quiz-result-bg {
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

          .result-card {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 32px;
            padding: 48px 64px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
            z-index: 10;
            text-align: center;
            max-width: 600px;
          }

          .result-title {
            font-family: 'Pixelify Sans', Helvetica;
            font-size: 36px;
            font-weight: 700;
            color: #439bbf;
            margin-bottom: 24px;
          }

          .result-score {
            font-family: 'Pixelify Sans', Helvetica;
            font-size: 72px;
            font-weight: 700;
            color: ${score >= 70 ? '#00cc66' : '#ff4444'};
            margin-bottom: 16px;
          }

          .result-detail {
            font-family: 'Work Sans', Helvetica;
            font-size: 18px;
            color: #666666;
            margin-bottom: 32px;
          }

          .result-buttons {
            display: flex;
            gap: 16px;
            justify-content: center;
          }

          .result-button {
            padding: 14px 32px;
            border-radius: 16px;
            font-family: 'Pixelify Sans', Helvetica;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            border: none;
          }

          .result-button-primary {
            background-color: #4fb6e1;
            color: white;
          }

          .result-button-primary:hover {
            background-color: #439bbf;
            transform: translateY(-2px);
          }

          .result-button-secondary {
            background-color: #e0e0e0;
            color: #666666;
          }

          .result-button-secondary:hover {
            background-color: #d0d0d0;
            transform: translateY(-2px);
          }
        `}</style>

        <div className="quiz-result-container">
          <div className="quiz-result-bg"></div>
          <div className="result-card">
            <div className="result-title">Quiz Selesai!</div>
            <div className="result-score">{score}</div>
            <div className="result-detail">
              Kamu berhasil menjawab {correctAnswers} dari {quiz.questions.length} soal dengan benar
            </div>
            <div className="result-buttons">
              <button 
                className="result-button result-button-secondary"
                onClick={() => navigate(`/student/class/${classId}`)}
              >
                Kembali ke Kelas
              </button>
              <button 
                className="result-button result-button-primary"
                onClick={() => navigate(`/student/quiz-history/${quiz.id}`, { state: { classId } })}
              >
                Lihat Detail
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (showStartModal) {
    return (
      <>
        <style>{`
          * {
            box-sizing: border-box;
          }

          .quiz-start-container {
            background-color: #4fb6e1;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            overflow: hidden;
          }

          .quiz-bg {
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

          .quiz-start-card {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 32px;
            padding: 40px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
            z-index: 10;
            max-width: 650px;
            width: 90%;
          }

          .quiz-header {
            display: flex;
            gap: 24px;
            margin-bottom: 24px;
          }

          .quiz-thumbnail {
            width: 120px;
            height: 120px;
            border-radius: 16px;
            border: 3px solid #4fb6e1;
            background: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 48px;
            flex-shrink: 0;
          }

          .quiz-info {
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: center;
          }

          .quiz-badges {
            display: flex;
            gap: 8px;
            margin-bottom: 12px;
          }

          .quiz-badge {
            padding: 6px 14px;
            border-radius: 16px;
            font-family: 'Work Sans', Helvetica;
            font-size: 12px;
            font-weight: 600;
          }

          .badge-time {
            background-color: #4fb6e1;
            color: white;
          }

          .badge-subject {
            background-color: #e0f7ff;
            color: #4fb6e1;
          }

          .quiz-title {
            font-family: 'Pixelify Sans', Helvetica;
            font-size: 28px;
            font-weight: 700;
            color: #000000;
            margin-bottom: 8px;
            line-height: 1.2;
          }

          .quiz-teacher {
            font-family: 'Work Sans', Helvetica;
            font-size: 14px;
            color: #666666;
            margin-bottom: 12px;
          }

          .quiz-questions {
            display: flex;
            align-items: center;
            gap: 8px;
            font-family: 'Work Sans', Helvetica;
            font-size: 14px;
            color: #000000;
          }

          .quiz-questions-icon {
            width: 20px;
            height: 20px;
          }

          .start-button {
            width: 100%;
            padding: 16px;
            background-color: #4fb6e1;
            border: none;
            border-radius: 16px;
            color: white;
            font-family: 'Pixelify Sans', Helvetica;
            font-size: 18px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            margin-top: 24px;
          }

          .start-button:hover {
            background-color: #439bbf;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
          }

          .back-button {
            width: 100%;
            padding: 14px;
            background-color: transparent;
            border: 2px solid #4fb6e1;
            border-radius: 16px;
            color: #4fb6e1;
            font-family: 'Pixelify Sans', Helvetica;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            margin-top: 12px;
          }

          .back-button:hover {
            background-color: rgba(79, 182, 225, 0.1);
          }
        `}</style>

        <div className="quiz-start-container">
          <div className="quiz-bg"></div>
          <div className="quiz-start-card">
            <div className="quiz-header">
              <div className="quiz-thumbnail">
                📚
              </div>
              <div className="quiz-info">
                <div className="quiz-badges">
                  {quiz.time_limit && (
                    <span className="quiz-badge badge-time">
                      {quiz.time_limit} mnt
                    </span>
                  )}
                  <span className="quiz-badge badge-subject">
                    #matematika
                  </span>
                </div>
                <h1 className="quiz-title">{quiz.title}</h1>
                <p className="quiz-teacher">{quiz.teacher_name}</p>
                <div className="quiz-questions">
                  <svg className="quiz-questions-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" stroke="#4fb6e1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15.5 9.75L10.5 14.25" stroke="#4fb6e1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15.5 14.25L10.5 9.75" stroke="#4fb6e1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span><strong>{quiz.total_questions} Question</strong></span>
                </div>
              </div>
            </div>

            <button className="start-button" onClick={handleStartQuiz}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 12V8.44C4 4.02 7.13 2.21 10.96 4.42L14.05 6.2L17.14 7.98C20.97 10.19 20.97 13.81 17.14 16.02L14.05 17.8L10.96 19.58C7.13 21.79 4 19.98 4 15.56V12Z" fill="white"/>
              </svg>
              Start Queez
            </button>

            <button 
              className="back-button" 
              onClick={() => navigate(`/student/class/${classId}`)}
            >
              Kembali
            </button>
          </div>
        </div>
      </>
    );
  }

  // Quiz in progress
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const selectedAnswer = answers[currentQuestion.id];

  return (
    <>
      <style>{`
        .quiz-container {
          background-color: #4fb6e1;
          min-height: 100vh;
          padding: 40px 20px;
          position: relative;
          overflow: hidden;
        }

        .quiz-background {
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

        .quiz-content {
          max-width: 900px;
          margin: 0 auto;
          position: relative;
          z-index: 10;
        }

        .quiz-top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
          background: rgba(255, 255, 255, 0.95);
          padding: 20px 32px;
          border-radius: 24px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .quiz-progress {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 20px;
          font-weight: 600;
          color: #439bbf;
        }

        .quiz-timer {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          font-weight: 700;
          color: ${timeRemaining && timeRemaining < 60 ? '#ff4444' : '#000000'};
        }

        .question-card {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 24px;
          padding: 40px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          margin-bottom: 24px;
        }

        .question-number {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          color: #4fb6e1;
          margin-bottom: 12px;
        }

        .question-text {
          font-family: 'Work Sans', Helvetica;
          font-size: 20px;
          font-weight: 600;
          color: #000000;
          margin-bottom: 32px;
          line-height: 1.5;
        }

        .options-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .option-item {
          padding: 20px 24px;
          border: 2px solid #e0e0e0;
          border-radius: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          color: #000000;
          background: white;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .option-item:hover {
          border-color: #4fb6e1;
          background: rgba(79, 182, 225, 0.05);
        }

        .option-item.selected {
          border-color: #4fb6e1;
          background: rgba(79, 182, 225, 0.1);
          font-weight: 600;
        }

        .option-letter {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #e0e0e0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          flex-shrink: 0;
        }

        .option-item.selected .option-letter {
          background: #4fb6e1;
          color: white;
        }

        .navigation-buttons {
          display: flex;
          gap: 16px;
          justify-content: space-between;
        }

        .nav-button {
          padding: 14px 32px;
          border-radius: 16px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
        }

        .nav-button-secondary {
          background-color: #e0e0e0;
          color: #666666;
        }

        .nav-button-secondary:hover {
          background-color: #d0d0d0;
        }

        .nav-button-secondary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .nav-button-primary {
          background-color: #4fb6e1;
          color: white;
        }

        .nav-button-primary:hover {
          background-color: #439bbf;
        }

        .nav-button-submit {
          background-color: #00cc66;
          color: white;
        }

        .nav-button-submit:hover {
          background-color: #00b359;
        }
      `}</style>

      <div className="quiz-container">
        <div className="quiz-background"></div>
        <div className="quiz-content">
          {/* Top Bar */}
          <div className="quiz-top-bar">
            <div className="quiz-progress">
              Soal {currentQuestionIndex + 1} dari {quiz.questions.length}
            </div>
            {timeRemaining !== null && (
              <div className="quiz-timer">
                ⏱️ {formatTime(timeRemaining)}
              </div>
            )}
          </div>

          {/* Question Card */}
          <div className="question-card">
            <div className="question-number">
              Pertanyaan #{currentQuestionIndex + 1}
            </div>
            <div className="question-text">
              {currentQuestion.question}
            </div>

            {/* Options */}
            <div className="options-list">
              {currentQuestion.options.map((option, index) => (
                <div
                  key={index}
                  className={`option-item ${selectedAnswer === index ? 'selected' : ''}`}
                  onClick={() => handleAnswerSelect(currentQuestion.id, index)}
                >
                  <div className="option-letter">
                    {String.fromCharCode(65 + index)}
                  </div>
                  <div>{option}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="navigation-buttons">
            <button
              className="nav-button nav-button-secondary"
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              ← Sebelumnya
            </button>

            {currentQuestionIndex < quiz.questions.length - 1 ? (
              <button
                className="nav-button nav-button-primary"
                onClick={handleNextQuestion}
              >
                Selanjutnya →
              </button>
            ) : (
              <button
                className="nav-button nav-button-submit"
                onClick={handleSubmitQuiz}
              >
                Selesai ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}