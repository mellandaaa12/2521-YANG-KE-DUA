import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL } from '../utils/supabase/client';
import { getSession } from '../services/api';
import { syncCreateClass, syncGetClassesByTeacher } from '../services/dataSync';
import { Search } from 'lucide-react';

interface ClassData {
  id: string;
  name: string;
  description: string;
  code: string;
  teacherId: string;
  studentIds: string[];
  createdAt: string;
}

export default function TeacherCreateClass() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState<ClassData[]>([]); // Poin 2: Tampilkan kelas yang sudah dibuat
  const [searchQuery, setSearchQuery] = useState(''); // Poin 9: Fitur search

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    schedule: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'teacher') {
      navigate('/student/dashboard');
      return;
    }

    loadClasses(); // Poin 2 & 9: Load existing classes
  }, [user, navigate]);

  const loadClasses = async () => {
    try {
      if (user?.id) {
        const teacherClasses = await syncGetClassesByTeacher(user.id);
        setClasses(teacherClasses);
      }
    } catch (error) {
      console.error('Error loading classes:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateClass = async () => {
    // Poin 10: Create class dengan redirect yang benar
    if (!formData.title || !formData.description) {
      alert('Harap isi Nama Kelas dan Deskripsi Kelas');
      return;
    }

    setLoading(true);

    try {
      // Generate unique class code - Poin 15: Kode kelas berfungsi dengan baik
      const classCode = 'CLS-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      
      // Create new class object
      const newClass: ClassData = {
        id: `class-${Date.now()}`,
        name: formData.title,
        description: formData.description,
        code: classCode,
        teacherId: user?.id || '',
        studentIds: [],
        createdAt: new Date().toISOString()
      };

      // Use dataSync to save class to both Supabase and localStorage
      const savedClass = await syncCreateClass(newClass);

      if (savedClass) {
        alert(`Kelas berhasil dibuat! Kode kelas: ${classCode}`);
        
        // Reset form
        setFormData({
          title: '',
          description: '',
          subject: '',
          schedule: ''
        });

        // Reload classes to show new one
        await loadClasses();

        // Poin 10: Redirect ke my-class setelah create
        navigate('/teacher/my-class');
      } else {
        alert('Gagal membuat kelas. Silakan coba lagi.');
      }
    } catch (error) {
      console.error('Error creating class:', error);
      alert('Terjadi kesalahan saat membuat kelas');
    } finally {
      setLoading(false);
    }
  };

  // Poin 3: Button kembali berfungsi
  const handleBack = () => {
    navigate('/teacher/class-list');
  };

  // Poin 9: Filter kelas berdasarkan search query
  const filteredClasses = classes.filter(classItem =>
    classItem.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    classItem.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    classItem.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (name: string) => {
    if (!name) return 'G';
    const names = name.split(' ');
    return names[0].charAt(0).toUpperCase();
  };

  return (
    <>
      <div className="teacher-create-class screen">
        {/* Background Image */}
        <img 
          className="vector-bg"
          src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vector.png"
          alt="Vector"
        />

        {/* Left Sidebar Navigation */}
        <div className="nav-bar-left">
          <div className="nav-bar-container">
            <div className="nav-group">
              {/* Logo */}
              <div className="logo-wrapper" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                <img className="puzzle-piece puzzle-1" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-24.svg" alt="puzzle" />
                <img className="puzzle-piece puzzle-2" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-25.svg" alt="puzzle" />
                <img className="puzzle-piece puzzle-3" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-26.svg" alt="puzzle" />
                <img className="puzzle-piece puzzle-4" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-27.svg" alt="puzzle" />
              </div>

              {/* Navigation Icons */}
              <div className="nav-icons-group">
                {/* Logout */}
                <div className="nav-icon logout-icon" onClick={handleLogout}>
                  <div className="icon-circle"></div>
                  <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-logout-1.svg" alt="Logout" />
                </div>

                <div className="nav-icons-subgroup">
                  {/* Notification */}
                  <div className="nav-icon" onClick={() => navigate('/teacher/notifications')}>
                    <div className="icon-circle"></div>
                    <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-notification-bing-1.svg" alt="Notification" />
                  </div>

                  {/* Notes */}
                  <div className="nav-icon">
                    <div className="icon-circle"></div>
                    <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/vuesax-outline-stickynote-5.svg" alt="Notes" />
                  </div>

                  {/* My Class - Active */}
                  <div className="nav-icon" onClick={() => navigate('/teacher/my-class')}>
                    <div className="icon-circle active"></div>
                    <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/e-learning-3.svg" alt="My Class" />
                  </div>

                  {/* Dashboard */}
                  <div className="nav-icon" onClick={() => navigate('/teacher/dashboard')}>
                    <div className="icon-circle"></div>
                    <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/vuesax-outline-home-2-8.svg" alt="Dashboard" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content-area">
          {/* Header */}
          <div className="header-card">
            <button className="back-button" onClick={handleBack}>
              ← Kembali ke Daftar Kelas
            </button>
            <h1 className="page-title">Create New Class</h1>
            <p className="page-subtitle">Build a learning space where knowledge grows</p>
          </div>

          {/* Form Card */}
          <div className="form-card">
            {/* Nama Kelas */}
            <div className="form-group">
              <label className="form-label">Nama Kelas*</label>
              <input
                type="text"
                name="title"
                className="form-input"
                placeholder="Contoh: Matematika XII IPA 1"
                value={formData.title}
                onChange={handleInputChange}
              />
            </div>

            {/* Deskripsi Kelas */}
            <div className="form-group">
              <label className="form-label">Deskripsi Kelas*</label>
              <textarea
                name="description"
                className="form-textarea"
                placeholder="Jelaskan tujuan dan fokus pembelajaran kelas ini"
                value={formData.description}
                onChange={handleInputChange}
              />
            </div>

            {/* Mata Pelajaran */}
            <div className="form-group">
              <label className="form-label">Mata Pelajaran</label>
              <input
                type="text"
                name="subject"
                className="form-input"
                placeholder="Contoh: Matematika, Fisika, Biologi"
                value={formData.subject}
                onChange={handleInputChange}
              />
            </div>

            {/* Jadwal */}
            <div className="form-group">
              <label className="form-label">Jadwal Kelas</label>
              <input
                type="text"
                name="schedule"
                className="form-input"
                placeholder="Contoh: Senin & Rabu, 08:00 - 10:00"
                value={formData.schedule}
                onChange={handleInputChange}
              />
            </div>

            {/* Info Box */}
            <div className="info-box">
              <div className="info-icon">ℹ️</div>
              <div className="info-text">
                <div className="info-title">Kode Kelas Otomatis</div>
                <div className="info-desc">Sistem akan membuat kode kelas unik otomatis setelah kelas dibuat. Bagikan kode tersebut kepada siswa untuk bergabung.</div>
              </div>
            </div>

            {/* Create Button */}
            <button
              type="button"
              className="create-button"
              onClick={handleCreateClass}
              disabled={loading}
            >
              {loading ? 'Membuat Kelas...' : '✨ Buat Kelas'}
            </button>
          </div>

          {/* Poin 2 & 9: Daftar Kelas yang Sudah Dibuat dengan Fitur Search */}
          {classes.length > 0 && (
            <div className="classes-list-section">
              <div className="section-header">
                <h2 className="section-title">Kelas Yang Sudah Dibuat</h2>
                <p className="section-subtitle">Total: {filteredClasses.length} kelas</p>
              </div>

              {/* Search Box - Poin 9 */}
              <div className="search-box">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Cari kelas berdasarkan nama, kode, atau deskripsi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Classes Grid */}
              <div className="classes-grid">
                {filteredClasses.length > 0 ? (
                  filteredClasses.map((classItem) => (
                    <div 
                      key={classItem.id} 
                      className="class-card"
                      onClick={() => navigate(`/teacher/class/${classItem.id}`)}
                    >
                      <div className="class-card-header">
                        <h3 className="class-name">{classItem.name}</h3>
                        <span className="class-code">{classItem.code}</span>
                      </div>
                      <p className="class-description">{classItem.description}</p>
                      <div className="class-footer">
                        <span className="student-count">
                          👥 {classItem.studentIds.length} Siswa
                        </span>
                        <span className="class-date">
                          📅 {new Date(classItem.createdAt).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-results">
                    <p>Tidak ada kelas yang cocok dengan pencarian "{searchQuery}"</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Work+Sans:500,400,600|Inter:500|Pixelify+Sans:500,700,400|Roboto:400");

        * {
          box-sizing: border-box;
        }

        .screen {
          -webkit-font-smoothing: antialiased;
        }

        .teacher-create-class {
          background-color: #4fb6e1;
          height: 900px;
          left: 0px;
          overflow: hidden;
          position: relative;
          top: 0px;
          width: 1440px;
          margin: 0 auto;
        }

        .vector-bg {
          background-color: transparent;
          bottom: 0px;
          height: 665px;
          left: calc(50.00% - 720px);
          position: absolute;
          width: 1440px;
        }

        /* LEFT SIDEBAR */
        .nav-bar-left {
          background-color: transparent;
          height: 749px;
          left: 120px;
          position: absolute;
          top: calc(50.00% - 374px);
          width: 168px;
          z-index: 10;
        }

        .nav-bar-container {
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

        .nav-group {
          background-color: transparent;
          height: 653.6796875px;
          position: relative;
          width: 88.00078582763672px;
        }

        .logo-wrapper {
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

        .logo-wrapper:hover {
          transform: translateY(-5px);
        }

        .nav-icon:hover {
          transform: translateY(-5px);
        }

        .nav-icon:hover .icon-circle {
          background: #439bbf;
        }

        /* Icon color changes on hover - turns white for some icons */
        .nav-icon:hover img {
          filter: brightness(0) invert(1);
        }

        /* Active state for my-class icon (always blue on create class page) */
        .nav-icon.active .icon-circle {
          background: #439bbf;
        }

        /* Active icon should be white */
        .nav-icon.active img {
          filter: brightness(0) invert(1);
        }

        .puzzle-piece {
          background-color: transparent;
          position: absolute;
        }

        .puzzle-1 {
          height: 45.91%;
          left: 13.39%;
          top: 0px;
          width: 43.90%;
        }

        .puzzle-2 {
          height: 47.47%;
          left: 0px;
          top: 38.43%;
          width: 45.40%;
        }

        .puzzle-3 {
          height: 44.18%;
          left: 50.02%;
          top: 6.65%;
          width: 49.25%;
        }

        .puzzle-4 {
          height: 47.47%;
          left: 36.84%;
          top: 52.53%;
          width: 43.90%;
        }

        .nav-icons-group {
          background-color: transparent;
          height: 521px;
          left: calc(50.00% - 33px);
          position: absolute;
          top: 133px;
          width: 66px;
        }

        .nav-icon {
          background-color: transparent;
          cursor: pointer;
          height: 65px;
          width: 65px;
          position: absolute;
          transition: all 0.2s ease;
        }

        .nav-icon:hover {
          transform: translateY(-5px);
        }

        .logout-icon {
          left: calc(50.00% - 33px);
          top: 456px;
        }

        .nav-icons-subgroup {
          background-color: transparent;
          height: 356px;
          left: 1px;
          position: absolute;
          top: 0px;
          width: 65px;
        }

        .nav-icons-subgroup .nav-icon:nth-child(1) {
          left: 0px;
          top: 0px;
        }

        .nav-icons-subgroup .nav-icon:nth-child(2) {
          left: 0px;
          top: 291px;
        }

        .nav-icons-subgroup .nav-icon:nth-child(3) {
          left: 0px;
          top: 202px;
        }

        .nav-icons-subgroup .nav-icon:nth-child(4) {
          left: 0px;
          top: 113px;
        }

        .icon-circle {
          background-color: #fcfcfc;
          border-radius: 32.5px;
          height: 100%;
          left: 0px;
          position: absolute;
          top: 0px;
          width: 100%;
        }

        .icon-circle.active {
          background-color: #439bbf;
        }

        .icon-img {
          background-color: transparent;
          height: 53.85%;
          left: 23.08%;
          position: absolute;
          top: 23.08%;
          width: 53.85%;
        }

        /* MAIN CONTENT */
        .main-content-area {
          position: absolute;
          left: 324px;
          top: 75px;
          width: 990px;
          height: 749px;
          overflow-y: auto;
          overflow-x: hidden;
          padding-right: 10px;
        }

        .main-content-area::-webkit-scrollbar {
          width: 6px;
        }

        .main-content-area::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }

        .main-content-area::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.5);
          border-radius: 3px;
        }

        .main-content-area::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.7);
        }

        /* HEADER CARD */
        .header-card {
          background-color: rgba(245, 245, 245, 0.8);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 24px 32px;
          margin-bottom: 20px;
        }

        .back-button {
          background: none;
          border: none;
          color: #439bbf;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          margin-bottom: 12px;
          transition: all 0.2s ease;
          padding: 0;
          text-align: left;
        }

        .back-button:hover {
          transform: translateX(-5px);
        }

        .page-title {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 42px;
          font-weight: 700;
          margin: 0 0 8px 0;
          line-height: 1;
        }

        .page-subtitle {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          margin: 0;
        }

        /* FORM CARD */
        .form-card {
          background-color: rgba(245, 245, 245, 0.8);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 32px;
          margin-bottom: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }

        .form-label {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 500;
        }

        .form-input {
          background-color: white;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          padding: 12px 16px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #000;
          outline: none;
          transition: all 0.2s ease;
        }

        .form-input:focus {
          border-color: #4fb6e1;
          box-shadow: 0 0 0 3px rgba(79, 182, 225, 0.1);
        }

        .form-input::placeholder {
          color: #999;
        }

        .form-textarea {
          background-color: white;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          padding: 12px 16px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #000;
          outline: none;
          resize: vertical;
          min-height: 100px;
          max-height: 200px;
          transition: all 0.2s ease;
        }

        .form-textarea:focus {
          border-color: #4fb6e1;
          box-shadow: 0 0 0 3px rgba(79, 182, 225, 0.1);
        }

        .form-textarea::placeholder {
          color: #999;
        }

        /* INFO BOX */
        .info-box {
          background-color: #e3f5fb;
          border-left: 4px solid #4fb6e1;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
        }

        .info-icon {
          font-size: 24px;
          flex-shrink: 0;
        }

        .info-text {
          flex: 1;
        }

        .info-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          color: #000;
          margin-bottom: 4px;
        }

        .info-desc {
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          color: #666;
          line-height: 1.4;
        }

        /* CREATE BUTTON */
        .create-button {
          width: 100%;
          background-color: #4fb6e1;
          color: white;
          border: none;
          border-radius: 25px;
          padding: 14px 24px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .create-button:hover {
          background-color: #439bbf;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(67, 155, 191, 0.3);
        }

        .create-button:active {
          transform: translateY(0);
        }

        .create-button:disabled {
          background-color: #ccc;
          cursor: not-allowed;
          transform: none;
        }

        /* CLASSES LIST SECTION */
        .classes-list-section {
          background-color: rgba(245, 245, 245, 0.8);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 32px;
          margin-bottom: 20px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .section-title {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          font-weight: 700;
          margin: 0;
        }

        .section-subtitle {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          margin: 0;
        }

        .search-box {
          display: flex;
          align-items: center;
          margin-bottom: 16px;
        }

        .search-icon {
          margin-right: 8px;
          color: #999;
        }

        .search-input {
          background-color: white;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          padding: 12px 16px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #000;
          outline: none;
          transition: all 0.2s ease;
          width: 100%;
        }

        .search-input:focus {
          border-color: #4fb6e1;
          box-shadow: 0 0 0 3px rgba(79, 182, 225, 0.1);
        }

        .search-input::placeholder {
          color: #999;
        }

        .classes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 16px;
        }

        .class-card {
          background-color: white;
          border-radius: 12px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .class-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        .class-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .class-name {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 18px;
          font-weight: 700;
          margin: 0;
        }

        .class-code {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          margin: 0;
        }

        .class-description {
          color: #666;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          margin: 0 0 8px 0;
        }

        .class-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 8px;
        }

        .student-count {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          margin: 0;
        }

        .class-date {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          margin: 0;
        }

        .no-results {
          text-align: center;
          color: #666;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          margin: 0;
        }
      `}</style>
    </>
  );
}