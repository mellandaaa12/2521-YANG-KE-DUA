import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { syncGetClassesByTeacher, syncGetQuizzesByClass } from '../services/dataSync';
import { getSubmissions, getUserById } from '../services/localStorage';
import { supabase } from '../services/supabase';
import { Trophy, Search, X } from 'lucide-react';

interface StudentLeaderboard {
  id: string;
  name: string;
  email: string;
  class_name: string;
  class_id: string;
  average_score: number;
  total_quizzes: number;
  rank: number;
}

interface ClassFilter {
  id: string;
  title: string;
}

export default function TeacherLeaderboard() {
  const navigate = useNavigate();
  const [topStudents, setTopStudents] = useState<StudentLeaderboard[]>([]);
  const [needsAttention, setNeedsAttention] = useState<StudentLeaderboard[]>([]);
  const [allTopStudents, setAllTopStudents] = useState<StudentLeaderboard[]>([]);
  const [allNeedsAttention, setAllNeedsAttention] = useState<StudentLeaderboard[]>([]);
  const [classes, setClasses] = useState<ClassFilter[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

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

    loadLeaderboard();
  }, [navigate]);

  useEffect(() => {
    filterStudents();
  }, [selectedClass, searchQuery, allTopStudents, allNeedsAttention]);

  const loadLeaderboard = async () => {
    try {
      const session = getSession();
      if (!session || !session.user) return;

      console.log('📊 Loading leaderboard data for teacher:', session.user.id);

      // Get teacher's classes
      const teacherClasses = await syncGetClassesByTeacher(session.user.id);
      console.log('✅ Classes loaded:', teacherClasses.length);

      // Get all quizzes for all classes
      let allQuizzes: any[] = [];
      for (const cls of teacherClasses) {
        const classQuizzes = await syncGetQuizzesByClass(cls.id);
        allQuizzes = [...allQuizzes, ...classQuizzes];
      }
      console.log('✅ Quizzes loaded:', allQuizzes.length);

      // Get submissions only from current teacher's classes
      const teacherClassIds = teacherClasses.map(cls => cls.id);
      const allSubmissions = getSubmissions().filter(sub => teacherClassIds.includes(sub.classId));
      console.log('✅ Submissions loaded:', allSubmissions.length);

      // Calculate student statistics
      const studentStats = new Map<string, { 
        total: number; 
        count: number; 
        classId: string;
        studentId: string;
      }>();

      allSubmissions.forEach(submission => {
        const quiz = allQuizzes.find(q => q.id === submission.quizId);
        if (!quiz) return;

        const key = submission.studentId;
        if (!studentStats.has(key)) {
          studentStats.set(key, {
            total: 0,
            count: 0,
            classId: quiz.classId,
            studentId: submission.studentId
          });
        }

        const stats = studentStats.get(key)!;
        stats.total += submission.score;
        stats.count += 1;
      });

      // Convert to leaderboard format
      const leaderboardData: StudentLeaderboard[] = [];
      studentStats.forEach((stats, studentId) => {
        const student = getUserById(studentId);
        const classData = teacherClasses.find(c => c.id === stats.classId);
        
        if (student) {
          leaderboardData.push({
            id: studentId,
            name: student.name,
            email: student.email,
            class_name: classData?.name || 'Unknown Class',
            class_id: stats.classId,
            average_score: Math.round(stats.total / stats.count),
            total_quizzes: stats.count,
            rank: 0 // Will be set after sorting
          });
        }
      });

      // Sort by average score
      leaderboardData.sort((a, b) => b.average_score - a.average_score);

      // Assign ranks
      leaderboardData.forEach((student, index) => {
        student.rank = index + 1;
      });

      // Top students (score >= 70)
      const top = leaderboardData.filter(s => s.average_score >= 70);

      // Students need attention (score < 70)
      const attention = leaderboardData.filter(s => s.average_score < 70);

      setAllTopStudents(top);
      setAllNeedsAttention(attention);
      setTopStudents(top);
      setNeedsAttention(attention);

      // Set class filters
      const classFilters: ClassFilter[] = teacherClasses.map(c => ({
        id: c.id,
        title: c.name
      }));
      setClasses(classFilters);

      console.log('✅ Leaderboard loaded:', {
        top: top.length,
        attention: attention.length,
        classes: classFilters.length
      });

      setLoading(false);
    } catch (error) {
      console.error('❌ Error loading leaderboard:', error);
      setLoading(false);
    }
  };

  const filterStudents = () => {
    let filteredTop = [...allTopStudents];
    let filteredAttention = [...allNeedsAttention];

    // Filter by class
    if (selectedClass !== 'all') {
      filteredTop = filteredTop.filter(s => s.class_id === selectedClass);
      filteredAttention = filteredAttention.filter(s => s.class_id === selectedClass);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filteredTop = filteredTop.filter(s => 
        s.name.toLowerCase().includes(query) || 
        s.class_name.toLowerCase().includes(query)
      );
      filteredAttention = filteredAttention.filter(s => 
        s.name.toLowerCase().includes(query) || 
        s.class_name.toLowerCase().includes(query)
      );
    }

    setTopStudents(filteredTop);
    setNeedsAttention(filteredAttention);
  };

  const loadNotificationCount = async () => {
    try {
      const session = getSession();
      if (!session || !session.user) return;

      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', session.user.id)
        .eq('is_read', false);

      if (error) {
        console.error('Error loading notification count:', error);
        return;
      }

      setUnreadNotifCount(count || 0);
    } catch (error) {
      console.error('Error loading notification count:', error);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  const getInitials = (name: string) => {
    if (!name) return 'G';
    const names = name.split(' ');
    return names[0].charAt(0).toUpperCase();
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: '#4fb6e1', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'white', fontFamily: 'Pixelify Sans, Helvetica', fontSize: '24px', fontWeight: 700 }}>Loading...</div>
      </div>
    );
  }

  return (
    <>
      <div className="teacher-leaderboard screen">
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

                  {/* My Class */}
                  <div className="nav-icon" onClick={() => navigate('/teacher/my-class')}>
                    <div className="icon-circle"></div>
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
          {/* Header Card */}
          <div className="header-card">
            <button className="back-button" onClick={() => navigate('/teacher/my-class')}>
              ← Kembali ke My Class
            </button>
            <h1 className="page-title">Leaderboard</h1>
            <p className="page-subtitle">Pantau performa siswa dan berikan dukungan yang tepat</p>
          </div>

          {/* Search & Filter Card */}
          <div className="filter-card">
            {/* Search Bar */}
            <div className="search-container">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                className="search-input"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="clear-search" onClick={() => setSearchQuery('')}>
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Class Filters */}
            <div className="class-filters">
              <button
                className={`filter-chip ${selectedClass === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedClass('all')}
              >
                Semua Kelas
              </button>
              {classes.map(cls => (
                <button
                  key={cls.id}
                  className={`filter-chip ${selectedClass === cls.id ? 'active' : ''}`}
                  onClick={() => setSelectedClass(cls.id)}
                >
                  {cls.title}
                </button>
              ))}
            </div>
          </div>

          {/* Content Grid */}
          <div className="content-grid">
            {/* Student Teratas Section */}
            <div className="section-card top-students">
              <div className="section-header">
                <Trophy className="header-icon-trophy" size={32} color="#FFD700" />
                <h2 className="section-title">Siswa Teratas</h2>
              </div>
              
              {topStudents.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🎯</div>
                  <div className="empty-title">Belum Ada Siswa Teratas</div>
                  <div className="empty-desc">
                    {searchQuery || selectedClass !== 'all' 
                      ? 'Tidak ada siswa yang sesuai dengan filter'
                      : 'Siswa yang telah mengerjakan quiz akan muncul di sini'}
                  </div>
                </div>
              ) : (
                <div className="student-list">
                  {topStudents.map((student, index) => (
                    <div key={student.id} className="student-card top">
                      <div className="student-rank">
                        <span className={`rank-badge ${student.rank > 3 ? 'rank-badge-small' : ''}`}>{getRankIcon(student.rank)}</span>
                      </div>
                      <div className="student-avatar">
                        <div className="avatar-circle">
                          {getInitials(student.name)}
                        </div>
                      </div>
                      <div className="student-info">
                        <div className="student-name">{student.name}</div>
                        <div className="student-class">{student.class_name}</div>
                        <div className="student-stats">
                          <div className="stat-item">
                            <span className="stat-label">Rata-rata:</span>
                            <span className="stat-value success">{student.average_score.toFixed(1)}</span>
                          </div>
                          <div className="stat-divider">•</div>
                          <div className="stat-item">
                            <span className="stat-label">Quiz:</span>
                            <span className="stat-value">{student.total_quizzes}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Butuh Perhatian Section */}
            <div className="section-card needs-attention">
              <div className="section-header">
                <div className="header-icon warning">⚠️</div>
                <h2 className="section-title">Butuh Perhatian</h2>
              </div>
              
              {needsAttention.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">✨</div>
                  <div className="empty-title">Tidak Ada Siswa yang Butuh Perhatian</div>
                  <div className="empty-desc">
                    {searchQuery || selectedClass !== 'all'
                      ? 'Tidak ada siswa yang sesuai dengan filter'
                      : 'Semua siswa memiliki performa yang baik!'}
                  </div>
                </div>
              ) : (
                <div className="student-list">
                  {needsAttention.map((student) => (
                    <div key={student.id} className="student-card attention">
                      <div className="student-avatar">
                        <div className="avatar-circle attention">
                          {getInitials(student.name)}
                        </div>
                      </div>
                      <div className="student-info">
                        <div className="student-name">{student.name}</div>
                        <div className="student-class">{student.class_name}</div>
                        <div className="student-stats">
                          <div className="stat-item">
                            <span className="stat-label">Rata-rata:</span>
                            <span className="stat-value warning">{student.average_score.toFixed(1)}</span>
                          </div>
                          <div className="stat-divider">•</div>
                          <div className="stat-item">
                            <span className="stat-label">Quiz:</span>
                            <span className="stat-value">{student.total_quizzes}</span>
                          </div>
                        </div>
                        <div className="attention-reason">
                          💡 Perlu dukungan tambahan dalam pembelajaran
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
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

        .teacher-leaderboard {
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

        .nav-icon:hover .icon-circle {
          background: #439bbf;
        }

        /* Icon color changes on hover - turns white */
        .logout-icon:hover img,
        .nav-icons-subgroup .nav-icon:nth-child(1):hover img,
        .nav-icons-subgroup .nav-icon:nth-child(2):hover img,
        .nav-icons-subgroup .nav-icon:nth-child(3):hover img {
          filter: brightness(0) invert(1);
        }

        /* My Class icon (third icon) - black by default */
        .nav-icons-subgroup .nav-icon:nth-child(3) .icon-img {
          filter: brightness(0);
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
          width: 972px;
          height: 750px;
          overflow: visible;
          padding-right: 10px;
        }

        /* HEADER CARD */
        .header-card {
          background-color: rgba(245, 245, 245, 0.8);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 24px 32px;
          margin-bottom: 16px;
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
          color: #439bbf;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 42px;
          font-weight: 700;
          margin: 0 0 8px 0;
          line-height: 1;
        }

        .page-subtitle {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          margin: 0;
        }

        /* FILTER CARD */
        .filter-card {
          background-color: rgba(245, 245, 245, 0.8);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 20px 24px;
          margin-bottom: 16px;
        }

        /* SEARCH BAR */
        .search-container {
          position: relative;
          margin-bottom: 16px;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #439bbf;
          pointer-events: none;
        }

        .search-input {
          width: 100%;
          padding: 12px 48px 12px 48px;
          border: 2px solid #439bbf;
          border-radius: 24px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          outline: none;
          transition: all 0.2s ease;
          background-color: white;
        }

        .search-input:focus {
          border-color: #4fb6e1;
          box-shadow: 0 0 0 3px rgba(79, 182, 225, 0.1);
        }

        .search-input::placeholder {
          color: #999;
        }

        .clear-search {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #999;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        .clear-search:hover {
          background-color: rgba(0, 0, 0, 0.05);
          color: #666;
        }

        /* CLASS FILTERS */
        .class-filters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .filter-chip {
          padding: 8px 16px;
          border: 2px solid #439bbf;
          border-radius: 20px;
          background-color: white;
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          font-weight: 500;
          color: #439bbf;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-chip:hover {
          background-color: rgba(67, 155, 191, 0.1);
          transform: translateY(-2px);
        }

        .filter-chip.active {
          background-color: #439bbf;
          color: white;
        }

        /* CONTENT GRID */
        .content-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          padding-bottom: 20px;
        }

        /* SECTION CARD */
        .section-card {
          background-color: rgba(245, 245, 245, 0.8);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 24px;
          height: 400px;
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 2px solid rgba(67, 155, 191, 0.2);
        }

        .header-icon {
          font-size: 32px;
          line-height: 1;
        }

        .header-icon-trophy {
          flex-shrink: 0;
        }

        .header-icon.warning {
          font-size: 28px;
        }

        .section-title {
          color: #000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          font-weight: 700;
          margin: 0;
        }

        /* EMPTY STATE */
        .empty-state {
          text-align: center;
          padding: 40px 20px;
        }

        .empty-icon {
          font-size: 64px;
          margin-bottom: 16px;
        }

        .empty-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 18px;
          font-weight: 600;
          color: #000;
          margin-bottom: 8px;
        }

        .empty-desc {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #666;
        }

        /* STUDENT LIST */
        .student-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-height: 240px;
          overflow-y: auto;
          padding-right: 8px;
        }

        .student-list::-webkit-scrollbar {
          width: 4px;
        }

        .student-list::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.05);
          border-radius: 2px;
        }

        .student-list::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.3);
          border-radius: 2px;
        }

        .student-list::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.5);
        }

        /* STUDENT CARD */
        .student-card {
          background-color: white;
          border-radius: 20px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.2s ease;
          position: relative;
        }

        .student-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .student-card.top {
          background: linear-gradient(135deg, #d5edf8 0%, #e8f6fc 100%);
        }

        .student-card.attention {
          background: linear-gradient(135deg, #f0e6e1 0%, #f8f1ee 100%);
        }

        .student-rank {
          flex-shrink: 0;
        }

        .rank-badge {
          font-size: 28px;
          line-height: 1;
        }

        .rank-badge-small {
          font-size: 20px;
        }

        .student-avatar {
          flex-shrink: 0;
        }

        .avatar-circle {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background-color: #4fb6e1;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-family: 'Inter', Helvetica;
          font-size: 24px;
          font-weight: 600;
        }

        .avatar-circle.attention {
          background-color: #f0ad4e;
        }

        .student-info {
          flex: 1;
        }

        .student-name {
          font-family: 'Work Sans', Helvetica;
          font-size: 18px;
          font-weight: 600;
          color: #000;
          margin-bottom: 4px;
        }

        .student-class {
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          color: #666;
          margin-bottom: 8px;
        }

        .student-stats {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .stat-item {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .stat-label {
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          color: #666;
        }

        .stat-value {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          color: #000;
        }

        .stat-value.success {
          color: #28a745;
        }

        .stat-value.warning {
          color: #dc3545;
        }

        .stat-divider {
          color: #ccc;
          font-size: 12px;
        }

        .attention-reason {
          margin-top: 8px;
          padding: 8px 12px;
          background-color: rgba(240, 173, 78, 0.1);
          border-radius: 12px;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          color: #856404;
        }
      `}</style>
    </>
  );
}