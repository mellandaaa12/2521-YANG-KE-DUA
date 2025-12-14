import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { syncGetQuizById, syncUpdateQuiz } from '../services/dataSync';
import { toast } from 'sonner';

interface Question {
  id: string;
  question_text: string;
  options: string[];
  correct_answer: number;
}

interface QuizFormData {
  title: string;
  description: string;
  time_limit: number;
  questions: Question[];
}

export default function TeacherEditQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<QuizFormData>({
    title: '',
    description: '',
    time_limit: 30,
    questions: []
  });
  const [saving, setSaving] = useState(false);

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

    loadQuiz();
  }, [quizId, navigate]);

  const loadQuiz = async () => {
    if (!quizId) return;

    try {
      console.log('📝 Loading quiz for edit:', quizId);

      const quizData = await syncGetQuizById(quizId);
      
      if (!quizData) {
        console.error('Quiz not found');
        toast.error('Quiz tidak ditemukan');
        navigate('/teacher/my-class');
        return;
      }

      console.log('✅ Quiz loaded for edit:', quizData);

      // 🔍 DEBUG: Check questions in quizData
      console.log('🔍 DEBUG Questions from DB:', quizData.questions);
      console.log('🔍 DEBUG Questions length:', quizData.questions?.length);

      // Map quiz data to form format
      const formattedQuiz: QuizFormData = {
        title: quizData.title,
        description: quizData.description,
        time_limit: quizData.timeLimit,
        questions: quizData.questions.map(q => ({
          id: q.id,
          question_text: q.questionText,
          options: q.options,
          correct_answer: q.correctAnswer
        }))
      };

      console.log('🔍 DEBUG Formatted Quiz:', formattedQuiz);
      console.log('🔍 DEBUG Formatted Questions:', formattedQuiz.questions);

      setFormData(formattedQuiz);
    } catch (error) {
      console.error('Error loading quiz:', error);
      toast.error('Gagal memuat quiz');
      navigate('/teacher/my-class');
    }
  };

  const handleSave = async () => {
    if (!quizId) return;

    setSaving(true);
    try {
      // Get current quiz data
      const currentQuiz = await syncGetQuizById(quizId);
      if (!currentQuiz) {
        toast.error('Quiz tidak ditemukan');
        return;
      }

      // Map form data back to Quiz format
      const updatedQuizData = {
        ...currentQuiz,
        title: formData.title,
        description: formData.description,
        timeLimit: formData.time_limit,
        questions: formData.questions.map(q => ({
          id: q.id,
          questionText: q.question_text,
          options: q.options,
          correctAnswer: q.correct_answer
        }))
      };

      const success = await syncUpdateQuiz(updatedQuizData.id, updatedQuizData);
      
      if (success) {
        toast.success('Quiz berhasil disimpan!');
        navigate(`/teacher/quiz/${quizId}`);
      } else {
        throw new Error('Failed to update quiz');
      }
    } catch (error) {
      console.error('Error saving quiz:', error);
      toast.error('Gagal menyimpan quiz. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const handleInputChange = (field: keyof QuizFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleQuestionChange = (index: number, field: keyof Question, value: any) => {
    const newQuestions = [...formData.questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setFormData(prev => ({ ...prev, questions: newQuestions }));
  };

  const handleOptionChange = (questionIndex: number, optionIndex: number, value: string) => {
    const newQuestions = [...formData.questions];
    newQuestions[questionIndex].options[optionIndex] = value;
    setFormData(prev => ({ ...prev, questions: newQuestions }));
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      question_text: '',
      options: ['', '', '', ''],
      correct_answer: 0
    };
    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
  };

  const removeQuestion = (index: number) => {
    const newQuestions = formData.questions.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, questions: newQuestions }));
  };

  return (
    <>
      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Pixelify+Sans:400,500,700|Work+Sans:400,500,600");

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .teacher-edit-quiz-container {
          background-color: #4fb6e1;
          min-height: 900px;
          width: 1440px;
          margin: 0 auto;
          position: relative;
          overflow-x: hidden;
        }

        .background-vector {
          background-image: url('https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/vector.png');
          background-size: cover;
          height: 665px;
          left: 0;
          position: absolute;
          top: 235px;
          width: 100%;
        }

        /* Left Sidebar - sama seperti sebelumnya */
        .left-sidebar {
          height: 749px;
          left: 120px;
          position: fixed;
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
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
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

        .menu-icon:hover .icon-bg {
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

        .menu-icon:hover .icon-image {
          filter: brightness(0) invert(1);
        }

        .icon-notification { top: 0; left: 1px; }
        .icon-dashboard { top: 113px; left: 1px; }
        .icon-myclass { top: 202px; left: 1px; }
        .icon-myclass .icon-bg { background: #439bbf; }
        .icon-myclass .icon-image { filter: brightness(0) invert(1); }
        .icon-notes { top: 291px; left: 1px; }
        .icon-logout { top: 456px; left: calc(50% - 33px); }

        /* Main Content - Scrollable */
        .main-content-wrapper {
          position: absolute;
          left: 324px;
          top: 84px;
          width: 990px;
          height: calc(100vh - 168px);
          overflow-y: auto;
          overflow-x: hidden;
          padding-right: 10px;
          padding-bottom: 40px;
          z-index: 10;
        }

        .main-content-wrapper::-webkit-scrollbar {
          width: 8px;
        }

        .main-content-wrapper::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }

        .main-content-wrapper::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
        }

        /* Header Card */
        .header-card {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 32px 40px;
          margin-bottom: 24px;
        }

        .back-button {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          width: fit-content;
          margin-bottom: 16px;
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
          margin-bottom: 12px;
        }

        .page-subtitle {
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
        }

        /* Form Card */
        .form-card {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 40px;
          margin-bottom: 24px;
        }

        .form-group {
          margin-bottom: 24px;
        }

        .form-label {
          display: block;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin-bottom: 12px;
        }

        .form-input,
        .form-textarea {
          width: 100%;
          padding: 16px 20px;
          border: 2px solid #d0d0d0;
          border-radius: 16px;
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          color: #333;
          background: white;
          transition: all 0.2s ease;
        }

        .form-input:focus,
        .form-textarea:focus {
          outline: none;
          border-color: #4fb6e1;
        }

        .form-textarea {
          min-height: 100px;
          resize: vertical;
        }

        .question-card {
          background: white;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 16px;
        }

        .question-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .question-number {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          color: #4fb6e1;
        }

        .remove-question-btn {
          padding: 8px 16px;
          background: #ff6b6b;
          color: white;
          border: none;
          border-radius: 8px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .remove-question-btn:hover {
          background: #ff5252;
        }

        .options-group {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 16px;
        }

        .option-row {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .option-radio {
          width: 20px;
          height: 20px;
          cursor: pointer;
        }

        .add-question-btn {
          padding: 14px 32px;
          background: #00cc88;
          color: white;
          border: none;
          border-radius: 16px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          width: 100%;
        }

        .add-question-btn:hover {
          background: #00b377;
          transform: translateY(-2px);
        }

        .action-buttons {
          display: flex;
          gap: 16px;
          justify-content: flex-end;
        }

        .save-button,
        .cancel-button {
          padding: 14px 32px;
          border: none;
          border-radius: 16px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .save-button {
          background: linear-gradient(135deg, #4fb6e1 0%, #4870aa 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(79, 182, 225, 0.3);
        }

        .save-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(79, 182, 225, 0.4);
        }

        .save-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .cancel-button {
          background: #e0e0e0;
          color: #666;
        }

        .cancel-button:hover {
          background: #d0d0d0;
          transform: translateY(-2px);
        }
      `}</style>

      <div className="teacher-edit-quiz-container">
        {/* Background */}
        <div className="background-vector"></div>

        {/* Left Sidebar */}
        <div className="left-sidebar">
          <div className="sidebar-container">
            <div className="sidebar-content">
              <div className="logo-container" onClick={() => navigate('/teacher/dashboard')}>
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-24.svg" alt="logo" style={{ position: 'absolute', height: '45.91%', left: '13.39%', top: '0', width: '43.90%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-25.svg" alt="logo" style={{ position: 'absolute', height: '47.47%', left: '0', top: '38.43%', width: '45.40%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-26.svg" alt="logo" style={{ position: 'absolute', height: '44.18%', left: '50.02%', top: '6.65%', width: '49.25%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/puzzle-piece-27.svg" alt="logo" style={{ position: 'absolute', height: '47.47%', left: '36.84%', top: '52.53%', width: '43.90%' }} />
              </div>

              <div className="menu-items">
                <div className="menu-icon icon-notification" onClick={() => navigate('/teacher/notifications')}>
                  <div className="icon-bg"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12.02 2.91003C8.71003 2.91003 6.02003 5.60003 6.02003 8.91003V11.8C6.02003 12.41 5.76003 13.34 5.45003 13.86L4.30003 15.77C3.59003 16.95 4.08003 18.26 5.38003 18.7C9.69003 20.14 14.34 20.14 18.65 18.7C19.86 18.3 20.39 16.87 19.73 15.77L18.58 13.86C18.28 13.34 18.02 12.41 18.02 11.8V8.91003C18.02 5.61003 15.32 2.91003 12.02 2.91003Z" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round"/>
                    <path d="M13.87 3.19994C13.56 3.10994 13.24 3.03994 12.91 2.99994C11.95 2.87994 11.03 2.94994 10.17 3.19994C10.46 2.45994 11.18 1.93994 12.02 1.93994C12.86 1.93994 13.58 2.45994 13.87 3.19994Z" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15.02 19.0601C15.02 20.7101 13.67 22.0601 12.02 22.0601C11.2 22.0601 10.44 21.7201 9.90002 21.1801C9.36002 20.6401 9.02002 19.8801 9.02002 19.0601" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10"/>
                  </svg>
                </div>

                <div className="menu-icon icon-dashboard" onClick={() => navigate('/teacher/dashboard')}>
                  <div className="icon-bg"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.02 2.84003L3.63 7.04003C2.73 7.74003 2 9.23003 2 10.36V17.77C2 20.09 3.89 21.99 6.21 21.99H17.79C20.11 21.99 22 20.09 22 17.78V10.5C22 9.29003 21.19 7.74003 20.2 7.05003L14.02 2.72003C12.62 1.74003 10.37 1.79003 9.02 2.84003Z" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 17.99V14.99" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

                <div className="menu-icon icon-myclass">
                  <div className="icon-bg"></div>
                  <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/e-learning.svg" alt="my class" className="icon-image" />
                </div>

                <div className="menu-icon icon-notes" onClick={() => navigate('/teacher/notes')}>
                  <div className="icon-bg"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 2V5" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 2V5" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M7 13H15" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M7 17H12" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 3.5C19.33 3.68 21 4.95 21 9.65V15.83C21 19.95 20 22.01 15 22.01H9C4 22.01 3 19.95 3 15.83V9.65C3 4.95 4.67 3.69 8 3.5H16Z" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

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
        <div className="main-content-wrapper">
          {/* Header Card */}
          <div className="header-card">
            <div className="back-button" onClick={() => navigate(`/teacher/quiz/${quizId}`)}>
              ← Kembali
            </div>
            <h1 className="page-title">Edit Quiz</h1>
            <p className="page-subtitle">Edit pertanyaan dan pengaturan quiz</p>
          </div>

          {/* Form Card - Basic Info */}
          <div className="form-card">
            <div className="form-group">
              <label className="form-label">Judul Quiz</label>
              <input
                type="text"
                className="form-input"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Masukkan judul quiz"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Deskripsi</label>
              <textarea
                className="form-textarea"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Masukkan deskripsi quiz"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Waktu (menit)</label>
              <input
                type="number"
                className="form-input"
                value={formData.time_limit}
                onChange={(e) => handleInputChange('time_limit', parseInt(e.target.value))}
                min="1"
              />
            </div>
          </div>

          {/* Questions Card */}
          <div className="form-card">
            <label className="form-label">Soal-Soal</label>
            
            {formData.questions.map((question, qIndex) => (
              <div key={question.id} className="question-card">
                <div className="question-header">
                  <span className="question-number">Soal {qIndex + 1}</span>
                  <button 
                    className="remove-question-btn"
                    onClick={() => removeQuestion(qIndex)}
                  >
                    🗑️ Hapus
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label">Pertanyaan</label>
                  <input
                    type="text"
                    className="form-input"
                    value={question.question_text}
                    onChange={(e) => handleQuestionChange(qIndex, 'question_text', e.target.value)}
                    placeholder="Masukkan pertanyaan"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Pilihan Jawaban</label>
                  <div className="options-group">
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="option-row">
                        <input
                          type="radio"
                          className="option-radio"
                          name={`correct-${qIndex}`}
                          checked={question.correct_answer === oIndex}
                          onChange={() => handleQuestionChange(qIndex, 'correct_answer', oIndex)}
                        />
                        <input
                          type="text"
                          className="form-input"
                          value={option}
                          onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                          placeholder={`Pilihan ${String.fromCharCode(65 + oIndex)}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            <button className="add-question-btn" onClick={addQuestion}>
              ➕ Tambah Soal
            </button>
          </div>

          {/* Action Buttons */}
          <div className="form-card">
            <div className="action-buttons">
              <button 
                className="cancel-button" 
                onClick={() => navigate(`/teacher/quiz/${quizId}`)}
              >
                Batal
              </button>
              <button 
                className="save-button" 
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Menyimpan...' : '💾 Simpan Perubahan'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}