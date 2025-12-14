import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getSession, clearSession } from '../services/api';
import { syncGetClassesByTeacher, syncCreateQuiz } from '../services/dataSync';
import { X, Plus, Upload, ArrowLeft, Save, Clock, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface EssayQuestion {
  id: string;
  questionText: string;
  minWords: number;
}

interface ClassData {
  id: string;
  title: string;
  description: string;
}

export default function TeacherCreateQuizEssay() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [quizTitle, setQuizTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [hasTimeLimit, setHasTimeLimit] = useState(false);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(30);
  const [quizImage, setQuizImage] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [questions, setQuestions] = useState<EssayQuestion[]>([{
    id: `question-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    questionText: '',
    minWords: 100
  }]);

  const [showClassModal, setShowClassModal] = useState(false);
  const [classList, setClassList] = useState<ClassData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'teacher') {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setQuizImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQuestionTextChange = (questionId: string, text: string) => {
    setQuestions(prev => prev.map(q =>
      q.id === questionId ? { ...q, questionText: text } : q
    ));
  };

  const handleMinWordsChange = (questionId: string, minWords: number) => {
    setQuestions(prev => prev.map(q =>
      q.id === questionId ? { ...q, minWords: Math.max(10, minWords) } : q
    ));
  };

  const handleAddQuestion = () => {
    const newId = `question-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setQuestions(prev => [...prev, {
      id: newId,
      questionText: '',
      minWords: 100
    }]);
  };

  const handleRemoveQuestion = (questionId: string) => {
    if (questions.length > 1) {
      setQuestions(prev => prev.filter(q => q.id !== questionId));
    }
  };

  const handleSave = () => {
    // Validation
    if (!quizTitle.trim()) {
      alert('Harap isi judul soal');
      return;
    }

    if (!deadline) {
      alert('Harap pilih tenggat tugas');
      return;
    }

    const hasEmptyQuestion = questions.some(q => !q.questionText.trim());
    if (hasEmptyQuestion) {
      alert('Harap isi semua pertanyaan');
      return;
    }

    // Load classes from Supabase
    loadClassesForModal();
  };

  const loadClassesForModal = async () => {
    const session = getSession();
    if (!session || !session.user) return;

    try {
      const teacherClasses = await syncGetClassesByTeacher(session.user.id);
      const formattedClasses: ClassData[] = teacherClasses.map(c => ({
        id: c.id,
        title: c.name,
        description: c.description
      }));

      setClassList(formattedClasses);
      setShowClassModal(true);
    } catch (error) {
      console.error('Error loading classes:', error);
      alert('Gagal memuat daftar kelas');
    }
  };

  const handleSelectClass = async (classId: string) => {
    const session = getSession();
    if (!session || !session.user) return;

    setShowClassModal(false);

    // Format questions for storage (essay format)
    const formattedQuestions = questions.map(q => ({
      id: q.id,
      questionText: q.questionText,
      minWords: q.minWords,
      type: 'essay' as const,
      options: [], // Empty array for essay questions (database requires non-null)
      correctAnswer: 0 // Default value (not used for essay)
    }));

    try {
      // Create quiz in Supabase with isActive: false
      const newQuiz = {
        id: `quiz-essay-${Date.now()}`,
        classId: classId,
        teacherId: session.user.id,
        title: quizTitle,
        description: `Quiz essay dengan ${questions.length} soal`,
        timeLimit: hasTimeLimit ? timeLimitMinutes : 60,
        isActive: false, // Set to false by default
        type: 'essay',
        questions: formattedQuestions,
        createdAt: new Date().toISOString()
      };

      const result = await syncCreateQuiz(newQuiz);

      if (!result) {
        throw new Error('Failed to create quiz in Supabase');
      }

      console.log('✅ Essay quiz created successfully:', result);

      setShowSuccessModal(true);
      toast.success('Quiz berhasil dibuat!');

      // Redirect after 2 seconds to TUGAS tab
      setTimeout(() => {
        navigate(`/teacher/class/${classId}?tab=TUGAS`);
      }, 2000);
    } catch (error) {
      console.error('Error creating essay quiz:', error);
      alert(`Terjadi kesalahan saat membuat quiz: ${(error as Error).message || 'Unknown error'}`);
    }
  };

  const filteredClasses = classList.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <div className="dashboard-as-teacher">
        {/* Background Image */}
        <img
          className="pixel-art-arcade-gam-o1Gvyb"
          src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/pixel-art-arcade-game-scene-with-trees-clouds-board-stones-flag-.png"
          alt="Background"
        />

        {/* Left Sidebar */}
        <div className="left-sidebar">
          <div className="sidebar-container">
            <div className="sidebar-content">
              {/* Logo */}
              <div className="logo-container" onClick={() => navigate('/teacher/dashboard')}>
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-24.svg" alt="logo" style={{ position: 'absolute', height: '45.91%', left: '13.39%', top: '0', width: '43.90%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-25.svg" alt="logo" style={{ position: 'absolute', height: '47.47%', left: '0', top: '38.43%', width: '45.40%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-26.svg" alt="logo" style={{ position: 'absolute', height: '44.18%', left: '50.02%', top: '6.65%', width: '49.25%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/puzzle-piece-27.svg" alt="logo" style={{ position: 'absolute', height: '47.47%', left: '36.84%', top: '52.53%', width: '43.90%' }} />
              </div>

              {/* Menu Items */}
              <div className="menu-items">
                {/* Notification */}
                <div className="menu-icon icon-notification" onClick={() => navigate('/teacher/notifications')}>
                  <div className="icon-bg"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12.02 2.91003C8.71003 2.91003 6.02003 5.60003 6.02003 8.91003V11.8C6.02003 12.41 5.76003 13.34 5.45003 13.86L4.30003 15.77C3.59003 16.95 4.08003 18.26 5.38003 18.7C9.69003 20.14 14.34 20.14 18.65 18.7C19.86 18.3 20.39 16.87 19.73 15.77L18.58 13.86C18.28 13.34 18.02 12.41 18.02 11.8V8.91003C18.02 5.61003 15.32 2.91003 12.02 2.91003Z" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round"/>
                    <path d="M13.87 3.19994C13.56 3.10994 13.24 3.03994 12.91 2.99994C11.95 2.87994 11.03 2.94994 10.17 3.19994C10.46 2.45994 11.18 1.93994 12.02 1.93994C12.86 1.93994 13.58 2.45994 13.87 3.19994Z" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15.02 19.0601C15.02 20.7101 13.67 22.0601 12.02 22.0601C11.2 22.0601 10.44 21.7201 9.90002 21.1801C9.36002 20.6401 9.02002 19.8801 9.02002 19.0601" stroke="#292D32" strokeWidth="1.5" strokeMiterlimit="10"/>
                  </svg>
                </div>

                {/* Dashboard */}
                <div className="menu-icon icon-dashboard" onClick={() => navigate('/teacher/dashboard')}>
                  <div className="icon-bg"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.02 2.84003L3.63 7.04003C2.73 7.74003 2 9.23003 2 10.36V17.77C2 20.09 3.89 21.99 6.21 21.99H17.79C20.11 21.99 22 20.09 22 17.78V10.5C22 9.29003 21.19 7.74003 20.2 7.05003L14.02 2.72003C12.62 1.74003 10.37 1.79003 9.02 2.84003Z" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 17.99V14.99" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

                {/* My Class */}
                <div className="menu-icon icon-myclass" onClick={() => navigate('/teacher/my-class')}>
                  <div className="icon-bg"></div>
                  <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/e-learning.svg" alt="my class" style={{ position: 'absolute', height: '53.85%', left: '23.08%', top: '23.08%', width: '53.85%' }} />
                </div>

                {/* Notes */}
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

                {/* Logout */}
                <div className="menu-icon icon-logout" onClick={() => {
                  clearSession();
                  navigate('/');
                }}>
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

        {/* Main Container */}
        <div className="quiz-container">
          {/* Header Card with Image Upload */}
          <div className="quiz-header-card">
            <div className="quiz-header-content">
              {/* Image Upload */}
              <div className="quiz-image-upload">
                <input
                  type="file"
                  id="quiz-image"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
                <label htmlFor="quiz-image" className="image-upload-label">
                  {quizImage ? (
                    <img src={quizImage} alt="Quiz" className="uploaded-image" />
                  ) : (
                    <div className="upload-placeholder">
                      <Upload size={32} />
                      <span>Upload Gambar</span>
                    </div>
                  )}
                </label>
              </div>

              {/* Quiz Info */}
              <div className="quiz-info-section">
                <input
                  type="text"
                  className="quiz-title-input"
                  placeholder="Judul Soal"
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                />

                <div className="quiz-deadline">
                  <Calendar size={16} />
                  <input
                    type="date"
                    className="deadline-input"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    placeholder="Tenggat Tugas"
                  />
                </div>

                <div className="quiz-author">{user?.name || 'Guru'}</div>

                <div className="quiz-question-count">
                  📝 {questions.length} Question{questions.length > 1 ? 's' : ''}
                </div>

                <button className="save-btn-header" onClick={handleSave}>
                  <Save size={16} />
                  Save
                </button>
              </div>
            </div>

            {/* Time Limit Section */}
            <div className="time-limit-section">
              <label className="time-limit-toggle">
                <input
                  type="checkbox"
                  checked={hasTimeLimit}
                  onChange={(e) => setHasTimeLimit(e.target.checked)}
                />
                <span>Waktu Pengerjaan</span>
              </label>

              {hasTimeLimit && (
                <div className="time-limit-input-group">
                  <Clock size={16} />
                  <input
                    type="number"
                    min="1"
                    max="300"
                    value={timeLimitMinutes}
                    onChange={(e) => setTimeLimitMinutes(parseInt(e.target.value) || 30)}
                    className="time-input"
                  />
                  <span>menit</span>
                </div>
              )}
            </div>
          </div>

          {/* Questions List */}
          <div className="questions-list">
            {questions.map((question, qIndex) => (
              <div key={question.id} className="question-card">
                <div className="question-header">
                  <span className="question-number">#{qIndex + 1}</span>
                  <span className="question-type">Essay</span>
                  {questions.length > 1 && (
                  <button
                    className="remove-question-btn"
                    onClick={() => handleRemoveQuestion(question.id)}
                  >
                    ✕ Hapus Soal
                  </button>
                  )}
                </div>

                <textarea
                  className="question-text-input"
                  placeholder="Silakan masukkan pernyataan Anda"
                  value={question.questionText}
                  onChange={(e) => handleQuestionTextChange(question.id, e.target.value)}
                />

                <div className="min-words-section">
                  <label>Minimal kata:</label>
                  <input
                    type="number"
                    min="10"
                    max="1000"
                    value={question.minWords}
                    onChange={(e) => handleMinWordsChange(question.id, parseInt(e.target.value) || 100)}
                    className="min-words-input"
                  />
                  <span className="words-label">kata</span>
                </div>
              </div>
            ))}
          </div>

          {/* Add Question Button */}
          <button className="add-question-btn" onClick={handleAddQuestion}>
            <Plus size={20} />
            Tambah Soal
          </button>
        </div>
      </div>

      {/* Class Selection Modal */}
      {showClassModal && (
        <div className="class-modal-overlay" onClick={() => setShowClassModal(false)}>
          <div className="class-modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="class-modal-title">Pilih Kelas Tujuan</h2>

            <input
              type="text"
              className="class-search-input"
              placeholder="Cari kelas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <div className="class-list">
              {filteredClasses.length === 0 ? (
                <div className="no-classes">Tidak ada kelas ditemukan</div>
              ) : (
                filteredClasses.map(classItem => (
                  <div
                    key={classItem.id}
                    className="class-item"
                    onClick={() => handleSelectClass(classItem.id)}
                  >
                    <div className="class-item-title">{classItem.title}</div>
                    <div className="class-item-desc">{classItem.description}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="class-modal-overlay">
          <div className="success-modal-content">
            <div className="success-icon">✓</div>
            <h2 className="success-modal-title">Quiz Berhasil Dibuat!</h2>
            <p className="success-modal-message">
              Quiz Anda telah disimpan dengan status Non-aktif.<br/>
              Aktifkan dari halaman detail kelas.
            </p>
          </div>
        </div>
      )}

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Work+Sans:500,400,600|Pixelify+Sans:500,700,400");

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
        }

        .back-btn {
          position: absolute;
          top: 40px;
          left: 40px;
          background: white;
          border: none;
          border-radius: 50%;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          transition: all 0.2s ease;
          z-index: 10;
        }

        .back-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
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

        .icon-notification { top: 0; left: 1px; }
        .icon-dashboard { top: 113px; left: 1px; }
        .icon-myclass { top: 202px; left: 1px; }
        .icon-notes { top: 291px; left: 1px; }
        .icon-logout { top: 456px; left: calc(50% - 33px); }

        .quiz-container {
          position: absolute;
          left: 324px;
          top: 83px;
          width: 990px;
          height: 749px;
          background: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 29px 40px;
          overflow-y: auto;
          z-index: 10;
        }

        /* Custom scrollbar to make it less visible */
        .quiz-container::-webkit-scrollbar {
          width: 6px;
        }

        .quiz-container::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }

        .quiz-container::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.3);
          border-radius: 10px;
        }

        .quiz-container::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.5);
        }

        /* HEADER CARD */
        .quiz-header-card {
          background: linear-gradient(135deg, #6eb9d9 0%, #4fb6e1 100%);
          border-radius: 24px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
        }

        .quiz-header-content {
          display: flex;
          gap: 20px;
          margin-bottom: 20px;
        }

        .quiz-image-upload {
          flex-shrink: 0;
        }

        .image-upload-label {
          display: block;
          width: 120px;
          height: 120px;
          background: rgba(255, 255, 255, 0.3);
          border: 2px dashed rgba(255, 255, 255, 0.6);
          border-radius: 16px;
          cursor: pointer;
          overflow: hidden;
          transition: all 0.3s ease;
        }

        .image-upload-label:hover {
          background: rgba(255, 255, 255, 0.4);
          border-color: rgba(255, 255, 255, 0.8);
        }

        .uploaded-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: white;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          gap: 8px;
        }

        .quiz-info-section {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .quiz-title-input {
          background: white;
          border: none;
          border-radius: 12px;
          padding: 12px 16px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 18px;
          font-weight: 600;
          outline: none;
        }

        .quiz-deadline {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 12px;
          padding: 8px 12px;
          color: white;
        }

        .deadline-input {
          background: transparent;
          border: none;
          color: white;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          outline: none;
          flex: 1;
        }

        .deadline-input::-webkit-calendar-picker-indicator {
          filter: invert(1);
        }

        .quiz-author {
          color: white;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
        }

        .quiz-question-count {
          color: white;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .save-btn-header {
          background: white;
          border: none;
          border-radius: 50px;
          padding: 10px 24px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          color: #4fb6e1;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          align-self: flex-start;
          transition: all 0.2s ease;
        }

        .save-btn-header:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        /* TIME LIMIT */
        .time-limit-section {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 12px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .time-limit-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          color: white;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          cursor: pointer;
        }

        .time-limit-input-group {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.3);
          padding: 6px 12px;
          border-radius: 8px;
          color: white;
        }

        .time-input {
          background: transparent;
          border: none;
          color: white;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          width: 60px;
          outline: none;
        }

        /* QUESTIONS */
        .questions-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 20px;
        }

        .question-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .question-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }

        .question-number {
          background: #4fb6e1;
          color: white;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 8px;
        }

        .question-type {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666;
        }

        .remove-question-btn {
          margin-left: auto;
          background: none;
          border: none;
          color: #ff6b6b;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .remove-question-btn:hover {
          color: #ff5252;
        }

        .question-text-input {
          width: 100%;
          background: #f5f5f5;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          padding: 16px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          min-height: 100px;
          resize: vertical;
          outline: none;
          margin-bottom: 16px;
        }

        .question-text-input:focus {
          border-color: #4fb6e1;
          background: white;
        }

        .min-words-section {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #f5f5f5;
          border-radius: 12px;
          padding: 12px 16px;
        }

        .min-words-section label {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666;
        }

        .min-words-input {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 8px 12px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          width: 80px;
          outline: none;
        }

        .min-words-input:focus {
          border-color: #4fb6e1;
        }

        .words-label {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666;
        }

        .add-question-btn {
          width: 100%;
          background: white;
          border: 2px dashed #4fb6e1;
          border-radius: 16px;
          padding: 16px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          color: #4fb6e1;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s ease;
          margin-bottom: 20px;
        }

        .add-question-btn:hover {
          background: #e3f5fb;
          transform: translateY(-2px);
        }

        /* CLASS MODAL */
        .class-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .class-modal-content {
          background: white;
          border-radius: 24px;
          padding: 32px;
          max-width: 500px;
          width: 90%;
          max-height: 80vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .class-modal-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          font-weight: 700;
          color: #4fb6e1;
          margin: 0 0 20px 0;
        }

        .class-search-input {
          background: #f5f5f5;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          padding: 12px 16px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          outline: none;
          margin-bottom: 20px;
        }

        .class-search-input:focus {
          border-color: #4fb6e1;
          background: white;
        }

        .class-list {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .class-item {
          background: #f5f5f5;
          border-radius: 12px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .class-item:hover {
          background: #e3f5fb;
          transform: translateX(4px);
        }

        .class-item-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          color: #000;
          margin-bottom: 4px;
        }

        .class-item-desc {
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          color: #666;
        }

        .no-classes {
          text-align: center;
          color: #999;
          font-family: 'Work Sans', Helvetica;
          padding: 40px 20px;
        }

        /* SUCCESS MODAL */
        .success-modal-content {
          background: white;
          border-radius: 24px;
          padding: 32px;
          max-width: 500px;
          width: 90%;
          max-height: 80vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .success-icon {
          font-size: 64px;
          color: #4fb6e1;
          margin-bottom: 20px;
        }

        .success-modal-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          font-weight: 700;
          color: #4fb6e1;
          margin: 0 0 20px 0;
        }

        .success-modal-message {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666;
          text-align: center;
          margin-bottom: 20px;
        }
      `}</style>
    </>
  );
}
