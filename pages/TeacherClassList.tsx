import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { syncGetClassesByTeacher, syncGetMaterialsByClass, syncGetQuizzesByClass } from '../services/dataSync';
import { initializeData } from '../services/localStorage';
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

interface ClassStats {
  [classId: string]: {
    materialsCount: number;
    activeQuizzesCount: number;
  };
}

export default function TeacherClassList() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState<any>(null);
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [classStats, setClassStats] = useState<ClassStats>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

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

    setUserData(session.user);
    loadClasses();
  }, [navigate]);

  const loadClasses = async () => {
    try {
      // Initialize demo data first
      initializeData();

      const session = getSession();
      if (!session || !session.user) return;

      console.log('📚 Loading classes for teacher:', session.user.id);
      const teacherClasses = await syncGetClassesByTeacher(session.user.id);
      console.log('✅ Classes loaded:', teacherClasses.length);
      setClasses(teacherClasses);

      // Load stats for each class
      await loadClassStats(teacherClasses);
    } catch (error) {
      console.error('❌ Error loading classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadClassStats = async (classes: ClassData[]) => {
    const stats: ClassStats = {};

    console.log('🔍 Checking localStorage data...');
    console.log('Classes in localStorage:', localStorage.getItem('queez_classes'));
    console.log('Materials in localStorage:', localStorage.getItem('queez_materials'));
    console.log('Quizzes in localStorage:', localStorage.getItem('queez_quizzes'));

    console.log('📊 Parallelizing stats loading for all classes...');

    // Parallelize all classes' stats loading
    const statsPromises = classes.map(async (classItem) => {
      try {
        console.log(`📊 Loading stats for class: ${classItem.name} (${classItem.id})`);

        // Parallelize materials and quizzes calls for each class
        const [materials, quizzes] = await Promise.all([
          syncGetMaterialsByClass(classItem.id),
          syncGetQuizzesByClass(classItem.id)
        ]);

        const materialsCount = materials.length;
        const activeQuizzesCount = quizzes.filter(quiz => quiz.isActive).length;

        console.log(`📚 Materials for ${classItem.name}:`, materials);
        console.log(`📝 Active quizzes for ${classItem.name}:`, quizzes);

        return {
          classId: classItem.id,
          stats: {
            materialsCount,
            activeQuizzesCount
          }
        };
      } catch (error) {
        console.error(`❌ Error loading stats for class ${classItem.id}:`, error);
        return {
          classId: classItem.id,
          stats: {
            materialsCount: 0,
            activeQuizzesCount: 0
          }
        };
      }
    });

    // Wait for all stats to be loaded
    const results = await Promise.all(statsPromises);

    // Build the stats object
    results.forEach(result => {
      stats[result.classId] = result.stats;
    });

    console.log('📈 Final stats:', stats);
    setClassStats(stats);
  };

  const refreshClassStats = async (classId: string) => {
    try {
      // Load materials count
      const materials = await syncGetMaterialsByClass(classId);
      const materialsCount = materials.length;

      // Load active quizzes count
      const quizzes = await syncGetQuizzesByClass(classId);
      const activeQuizzesCount = quizzes.filter(quiz => quiz.isActive).length;

      setClassStats(prev => ({
        ...prev,
        [classId]: {
          materialsCount,
          activeQuizzesCount
        }
      }));
    } catch (error) {
      console.error(`❌ Error refreshing stats for class ${classId}:`, error);
    }
  };

  const handleLogout = async () => {
    await clearSession();
    navigate('/login');
  };

  const filteredClasses = classes.filter(classItem =>
    classItem.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    classItem.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (name: string) => {
    if (!name) return 'G';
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

  return (
    <div className="dashboard-as-teacher">
      {/* Background Image */}
      <img
        className="pixel-art-arcade-gam-o1Gvyb"
        src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/pixel-art-arcade-game-scene-with-trees-clouds-board-stones-flag-.png"
        alt="Background"
      />

      {/* Main Content Area */}
      <div className="main-content">
        {/* Header Card */}
        <div className="header-card">
          <h1 className="header-title">Daftar Kelas</h1>
          <p className="header-subtitle">
            Kelola dan pantau semua kelas yang Anda buat
          </p>
        </div>

        {/* Search and Create Button */}
        <div className="search-create-section">
          <div className="search-create-bar">
            <div className="search-box">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                className="search-input"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="create-class-button" onClick={() => navigate('/teacher/create-class')}>
              + Create Class
            </button>
          </div>
        </div>

        {/* Classes Background Card */}
        <div className="classes-background-card">
          {/* Classes Grid */}
          <div className="classes-grid">
            {filteredClasses.length === 0 ? (
              <div className="empty-state">
                <p className="empty-text">
                  {searchQuery ? 'Tidak ada kelas yang cocok dengan pencarian' : 'Belum ada kelas. Klik "Create Class" untuk membuat kelas baru!'}
                </p>
              </div>
            ) : (
              filteredClasses.map((classItem) => (
                <div key={classItem.id} className="class-card">
                  <div className="class-card-content">
                    <h3 className="class-title">{classItem.name}</h3>
                    <div className="class-meta">
                      <div className="meta-item">
                        <span className="meta-value">{classItem.studentIds.length}</span>
                        <span className="meta-label">Siswa</span>
                      </div>
                      <span className="meta-separator">•</span>
                      <div className="meta-item">
                        <span className="meta-value">{classStats[classItem.id]?.materialsCount || 0}</span>
                        <span className="meta-label">Materi</span>
                      </div>
                      <span className="meta-separator">•</span>
                      <div className="meta-item">
                        <span className="meta-value">{classStats[classItem.id]?.activeQuizzesCount || 0}</span>
                        <span className="meta-label">Tugas Aktif</span>
                      </div>
                    </div>
                  </div>
                  <div className="class-card-buttons">
                    <button
                      className="detail-button"
                      onClick={() => navigate(`/teacher/class/${classItem.id}`)}
                    >
                      Detail
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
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
              <div className="logout-ZY3uxE" onClick={handleLogout}>
                <div className="ellipse-2"></div>
                <img
                  className="vuesaxoutlinelogout-2081CV"
                  src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-logout-5.svg"
                  alt="Logout"
                />
              </div>

              <div className="group-61-ZY3uxE">
                <div className="notification-cPE1Ob" onClick={() => navigate('/teacher/notifications')}>
                  <div className="ellipse-2"></div>
                  <img
                    className="vuesaxoutlinenotification-bing-9micZG"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-notification-bing-5.svg"
                    alt="Notification"
                  />
                </div>

                <div className="notes-cPE1Ob" onClick={() => navigate('/teacher/notes')}>
                  <div className="ellipse-2"></div>
                  <img
                    className="vuesaxoutlinestickynote-Ot3xCt"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-stickynote-8.svg"
                    alt="Notes"
                  />
                </div>

                {/* Course - Active */}
                <div className="course-Y4Qw4w smart-layers-pointers" onClick={() => navigate('/teacher/my-class')}>
                  <div className="ellipse-2 active"></div>
                  <img
                    className="e-learning-TTPWTM"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/e-learning.svg"
                    alt="My Class"
                  />
                </div>

                {/* Dashboard */}
                <div className="dashboard-cPE1Ob" onClick={() => navigate('/teacher/dashboard')}>
                  <div className="ellipse-2"></div>
                  <img
                    className="vuesaxoutlinehome-2-ih1dQO"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-home-2-8.svg"
                    alt="Dashboard"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    <style>{`
        @import url("https://fonts.googleapis.com/css?family=Pixelify+Sans:400,500,700|Work+Sans:400,500,600");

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

        /* Welcome Card */
        .welcome-card {
          position: absolute;
          left: calc(50% - 495px);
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

        .welcome-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
          width: 458px;
        }

        .welcome-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 48px;
          font-weight: 700;
          color: #439bbf;
          letter-spacing: 0px;
          line-height: normal;
          text-align: left;
        }

        .welcome-subtitle {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
          color: #000000;
          letter-spacing: 0px;
          line-height: normal;
          text-align: left;
        }

        /* Main Content Area */
        .main-content {
          position: absolute;
          left: 324px;
          top: 84px;
          width: 990px;
          z-index: 10;
          height: 749px;
          display: flex;
          flex-direction: column;
        }

        /* Header Card */
        .header-card {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 32px 40px;
          margin-bottom: 24px;
        }

        .header-title {
          color: #439bbf;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 48px;
          font-weight: 700;
          margin-bottom: 16px;
          line-height: 1;
        }

        .header-subtitle {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
          line-height: 1.4;
        }

        /* Search and Create Section */
        .search-create-section {
          margin-bottom: 24px;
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

        /* Search and Create Bar */
        .search-create-bar {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .search-box {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
          background-color: white;
          border-radius: 50px;
          padding: 12px 20px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .search-icon {
          color: #4fb6e1;
          margin-right: 12px;
          flex-shrink: 0;
        }

        .search-input {
          flex: 1;
          border: none;
          outline: none;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #000;
          background: transparent;
        }

        .search-input::placeholder {
          color: #999;
        }

        .create-class-button {
          background-color: #4fb6e1;
          color: white;
          border: none;
          border-radius: 25px;
          padding: 12px 28px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(79, 182, 225, 0.3);
        }

        .create-class-button:hover {
          background-color: #439bbf;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(67, 155, 191, 0.4);
        }

        .create-class-button:active {
          transform: translateY(0);
        }

        /* Navigation Bar */
        .nav-bar-o1Gvyb {
          position: absolute;
          left: 120px;
          top: calc(50% - 374px);
          width: 168px;
          height: 749px;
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
          transform: translateY(-5px);
        }

        .logout-ZY3uxE:hover .ellipse-2,
        .notification-cPE1Ob:hover .ellipse-2,
        .notes-cPE1Ob:hover .ellipse-2,
        .course-Y4Qw4w:hover .ellipse-2,
        .dashboard-cPE1Ob:hover .ellipse-2 {
          background: #439bbf;
        }

        /* Icon color changes on hover - turns white */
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

        /* Active state for course icon (always blue on class list page) */
        .course-Y4Qw4w .ellipse-2 {
          background: #439bbf;
        }

        /* Course icon should be white when active */
        .course-Y4Qw4w img {
          filter: brightness(0) invert(1);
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

        /* Classes Background Card */
        .classes-background-card {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 32px;
          margin-bottom: 24px;
          flex: 1;
        }

        /* Classes Grid */
        .classes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 20px;
          height: 100%;
          overflow-y: auto;
          padding-right: 8px;
        }

        .classes-grid::-webkit-scrollbar {
          width: 6px;
        }

        .classes-grid::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }

        .classes-grid::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.5);
          border-radius: 3px;
        }

        .classes-grid::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.7);
        }

        .class-card {
          background-color: white;
          border-radius: 20px;
          padding: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .class-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
        }

        .class-card-content {
          flex: 1;
        }

        .class-title {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 12px 0;
          line-height: 1.3;
        }

        .class-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .meta-item {
          display: flex;
          gap: 4px;
          align-items: baseline;
        }

        .meta-value {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 500;
        }

        .meta-label {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 400;
        }

        .meta-separator {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
        }

        .detail-button {
          background: none;
          border: 2px solid #4fb6e1;
          border-radius: 50px;
          padding: 8px 24px;
          color: #4fb6e1;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          align-self: flex-end;
        }

        .detail-button:hover {
          background-color: #4fb6e1;
          color: white;
        }

        .class-card-buttons {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          align-items: center;
        }

        .back-to-my-class-button {
          background-color: #4fb6e1;
          color: white;
          border: none;
          border-radius: 50px;
          padding: 8px 16px;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .back-to-my-class-button:hover {
          background-color: #439bbf;
          transform: translateY(-2px);
        }

        .class-card {
          background-color: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .class-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
        }

        .class-card-content {
          flex: 1;
        }

        .class-title {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 12px 0;
          line-height: 1.3;
        }

        .class-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .meta-item {
          display: flex;
          gap: 4px;
          align-items: baseline;
        }

        .meta-value {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 500;
        }

        .meta-label {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 400;
        }

        .meta-separator {
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
        }

        .detail-button {
          background: none;
          border: 2px solid #4fb6e1;
          border-radius: 50px;
          padding: 8px 24px;
          color: #4fb6e1;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          align-self: flex-end;
        }

        .detail-button:hover {
          background-color: #4fb6e1;
          color: white;
        }

        /* EMPTY STATE */
        .empty-state {
          grid-column: 1 / -1;
          background-color: rgba(245, 245, 245, 0.8);
          border-radius: 20px;
          padding: 48px 32px;
          text-align: center;
        }

        .empty-text {
          color: #666;
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
          margin: 0;
        }
      `}</style>
    </div>
  );
}
