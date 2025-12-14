import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';

interface Notification {
  id: string;
  type: 'assignment' | 'material' | 'deadline';
  title: string;
  message: string;
  className: string;
  time: string;
  isRead: boolean;
}

export default function StudentNotifications() {
  const navigate = useNavigate();
  const [studentName, setStudentName] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'assignment' | 'material' | 'deadline'>('all');

  useEffect(() => {
    // Check authentication
    const session = getSession();
    
    if (!session || !session.user) {
      console.log('❌ No session found, redirecting to login');
      navigate('/login');
      return;
    }

    if (session.user.role !== 'student') {
      console.log('❌ User is not student, redirecting');
      navigate('/teacher/dashboard');
      return;
    }

    setStudentName(session.user.name || 'Student');
    loadNotifications();
  }, [navigate]);

  const loadNotifications = () => {
    // Mock notifications untuk siswa
    const mockNotifications: Notification[] = [
      {
        id: '1',
        type: 'deadline',
        title: 'Tenggat Tugas Mendekat',
        message: 'Tugas "Quiz Matematika BAB 1" akan berakhir dalam 2 hari',
        className: 'Matematika Kelas 10',
        time: '2 jam yang lalu',
        isRead: false
      },
      {
        id: '2',
        type: 'material',
        title: 'Materi Baru Tersedia',
        message: 'Guru telah mengupload materi "Pengenalan Fisika Kuantum"',
        className: 'Fisika Kelas 11',
        time: '5 jam yang lalu',
        isRead: false
      },
      {
        id: '3',
        type: 'assignment',
        title: 'Tugas Baru',
        message: 'Guru telah menambahkan tugas "Esai Bahasa Indonesia"',
        className: 'Bahasa Indonesia',
        time: '1 hari yang lalu',
        isRead: true
      },
      {
        id: '4',
        type: 'deadline',
        title: 'Tenggat Tugas Mendekat',
        message: 'Tugas "Praktikum Kimia" akan berakhir dalam 1 hari',
        className: 'Kimia Kelas 11',
        time: '1 hari yang lalu',
        isRead: true
      },
      {
        id: '5',
        type: 'material',
        title: 'Materi Baru Tersedia',
        message: 'Guru telah mengupload materi "Sejarah Perang Dunia II"',
        className: 'Sejarah',
        time: '2 hari yang lalu',
        isRead: true
      }
    ];

    setNotifications(mockNotifications);
  };

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    setNotifications(prev => 
      prev.map(n => 
        n.id === notification.id ? { ...n, isRead: true } : n
      )
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'assignment':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 7V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V7C3 4 4.5 2 8 2H16C19.5 2 21 4 21 7Z" stroke="#4fb6e1" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14.5 4.5V6.5C14.5 7.6 15.4 8.5 16.5 8.5H18.5" stroke="#4fb6e1" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8 13H12" stroke="#4fb6e1" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8 17H16" stroke="#4fb6e1" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      case 'material':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22 16.7399V4.66994C22 3.46994 21.02 2.57994 19.83 2.67994H19.77C17.67 2.85994 14.48 3.92994 12.7 5.04994L12.53 5.15994C12.24 5.33994 11.76 5.33994 11.47 5.15994L11.22 5.00994C9.44 3.89994 6.26 2.83994 4.16 2.66994C2.97 2.56994 2 3.46994 2 4.65994V16.7399C2 17.6999 2.78 18.5999 3.74 18.7199L4.03 18.7599C6.2 19.0499 9.55 20.1499 11.47 21.1999L11.51 21.2199C11.78 21.3699 12.21 21.3699 12.47 21.2199C14.39 20.1599 17.75 19.0499 19.93 18.7599L20.26 18.7199C21.22 18.5999 22 17.6999 22 16.7399Z" stroke="#00cc88" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 5.48999V20.49" stroke="#00cc88" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7.75 8.48999H5.5" stroke="#00cc88" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8.5 11.49H5.5" stroke="#00cc88" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      case 'deadline':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#ff6b6b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 8V12" stroke="#ff6b6b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 16H12.01" stroke="#ff6b6b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      default:
        return null;
    }
  };

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === filter);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .student-notifications-container {
          background-color: #4fb6e1;
          height: 900px;
          position: relative;
          overflow: hidden;
          width: 1440px;
          margin: 0 auto;
        }

        /* Background Vector */
        .background-vector {
          background-image: url('https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/vector.png');
          background-size: cover;
          height: 73.78%;
          left: 0;
          position: absolute;
          top: 26.22%;
          width: 100%;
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

        .notification-badge {
          position: absolute;
          top: 8px;
          right: 8px;
          background: #ff4444;
          color: white;
          border-radius: 10px;
          padding: 2px 6px;
          font-size: 10px;
          font-family: 'Work Sans', Helvetica;
          font-weight: 700;
          min-width: 18px;
          text-align: center;
        }

        .icon-notification { top: 0; left: 1px; }
        .icon-dashboard { top: 113px; left: 1px; }
        .icon-dashboard .icon-bg {
          background: #ffffff;
        }

        .icon-dashboard .icon-image {
          filter: brightness(0);
        }

        .icon-dashboard .icon-image path {
          stroke: #000000;
        }
        .icon-myclass { top: 202px; left: 1px; }
        .icon-notes { top: 291px; left: 1px; }
        .icon-logout { top: 456px; left: calc(50% - 33px); }

        /* Main Content Area */
        .main-content {
          position: absolute;
          left: 324px;
          top: 84px;
          width: 990px;
          z-index: 10;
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

        /* Filter Tabs */
        .filter-tabs {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
        }

        .filter-tab {
          padding: 12px 24px;
          background-color: rgba(245, 245, 245, 0.7);
          border: none;
          border-radius: 16px;
          color: #666666;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 4px 4px 4px rgba(0, 0, 0, 0.1);
        }

        .filter-tab.active {
          background-color: #4fb6e1;
          color: #ffffff;
        }

        .filter-tab:hover {
          transform: translateY(-2px);
          box-shadow: 4px 6px 8px rgba(0, 0, 0, 0.15);
        }

        /* Notifications List */
        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-height: 560px;
          overflow-y: auto;
          padding-right: 8px;
        }

        .notifications-list::-webkit-scrollbar {
          width: 8px;
        }

        .notifications-list::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
        }

        .notifications-list::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.5);
          border-radius: 10px;
        }

        .notifications-list::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.8);
        }

        .notification-card {
          background-color: rgba(245, 245, 245, 0.9);
          border-radius: 16px;
          padding: 20px;
          box-shadow: 4px 4px 4px rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          gap: 16px;
          position: relative;
        }

        .notification-card.unread {
          background-color: rgba(255, 255, 255, 0.95);
          border-left: 4px solid #4fb6e1;
        }

        .notification-card:hover {
          transform: translateY(-3px);
          box-shadow: 4px 8px 12px rgba(0, 0, 0, 0.15);
        }

        .notification-icon {
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .notification-content {
          flex: 1;
        }

        .notification-title {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 8px;
          line-height: 1.3;
        }

        .notification-message {
          color: #333333;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          margin-bottom: 8px;
          line-height: 1.5;
        }

        .notification-meta {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .notification-class {
          color: #4fb6e1;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 600;
        }

        .notification-time {
          color: #999999;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
        }

        .unread-indicator {
          position: absolute;
          top: 20px;
          right: 20px;
          width: 10px;
          height: 10px;
          background: #4fb6e1;
          border-radius: 50%;
        }

        /* Empty State */
        .empty-state {
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 60px 40px;
          text-align: center;
        }

        .empty-state-text {
          color: #439bbf;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 12px;
          line-height: 1.3;
        }

        .empty-state-subtext {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          line-height: 1.5;
        }
      `}</style>

      <div className="student-notifications-container">
        {/* Background */}
        <div className="background-vector"></div>

        {/* Left Sidebar */}
        <div className="left-sidebar">
          <div className="sidebar-container">
            <div className="sidebar-content">
              {/* Logo */}
              <div className="logo-container" onClick={() => navigate('/student/dashboard')}>
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-24.svg" alt="logo" style={{ position: 'absolute', height: '45.91%', left: '13.39%', top: '0', width: '43.90%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-25.svg" alt="logo" style={{ position: 'absolute', height: '47.47%', left: '0', top: '38.43%', width: '45.40%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6915a865c0422bf1a4a5dd75/img/puzzle-piece-26.svg" alt="logo" style={{ position: 'absolute', height: '44.18%', left: '50.02%', top: '6.65%', width: '49.25%' }} />
                <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/puzzle-piece-27.svg" alt="logo" style={{ position: 'absolute', height: '47.47%', left: '36.84%', top: '52.53%', width: '43.90%' }} />
              </div>

              {/* Menu Items */}
              <div className="menu-items">
                {/* Notification (Active) */}
                <div className="menu-icon icon-notification">
                  <div className="icon-bg active"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ filter: 'brightness(0) invert(1)' }}>
                    <path d="M12.02 2.91003C8.71003 2.91003 6.02003 5.60003 6.02003 8.91003V11.8C6.02003 12.41 5.76003 13.34 5.45003 13.86L4.30003 15.77C3.59003 16.95 4.08003 18.26 5.38003 18.7C9.69003 20.14 14.34 20.14 18.65 18.7C19.86 18.3 20.39 16.87 19.73 15.77L18.58 13.86C18.28 13.34 18.02 12.41 18.02 11.8V8.91003C18.02 5.61003 15.32 2.91003 12.02 2.91003Z" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round"/>
                    <path d="M13.87 3.19994C13.56 3.10994 13.24 3.03994 12.91 2.99994C11.95 2.87994 11.03 2.94994 10.17 3.19994C10.46 2.45994 11.18 1.93994 12.02 1.93994C12.86 1.93994 13.58 2.45994 13.87 3.19994Z" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15.02 19.0601C15.02 20.7101 13.67 22.0601 12.02 22.0601C11.2 22.0601 10.44 21.7201 9.90002 21.1801C9.36002 20.6401 9.02002 19.8801 9.02002 19.0601" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10"/>
                  </svg>
                  {unreadCount > 0 && <div className="notification-badge">{unreadCount}</div>}
                </div>

                {/* Dashboard */}
                <div className="menu-icon icon-dashboard" onClick={() => navigate('/student/dashboard')}>
                  <div className="icon-bg"></div>
                  <svg className="icon-image" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.02 2.84003L3.63 7.04003C2.73 7.74003 2 9.23003 2 10.36V17.77C2 20.09 3.89 21.99 6.21 21.99H17.79C20.11 21.99 22 20.09 22 17.78V10.5C22 9.29003 21.19 7.74003 20.2 7.05003L14.02 2.72003C12.62 1.74003 10.37 1.79003 9.02 2.84003Z" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 17.99V14.99" stroke="#292D32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

                {/* My Class */}
                <div className="menu-icon icon-myclass" onClick={() => navigate('/student/my-class')}>
                  <div className="icon-bg"></div>
                  <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/e-learning.svg" alt="my class" style={{ position: 'absolute', height: '53.85%', left: '23.08%', top: '23.08%', width: '53.85%' }} />
                </div>

                {/* Notes */}
                <div className="menu-icon icon-notes" onClick={() => navigate('/student/notes')}>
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
        <div className="main-content">
          {/* Header */}
          <div className="header-card">
            <h1 className="header-title">Notifikasi</h1>
            <p className="header-subtitle">
              {unreadCount > 0 
                ? `Kamu memiliki ${unreadCount} notifikasi yang belum dibaca` 
                : 'Semua notifikasi sudah dibaca'}
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="filter-tabs">
            <button 
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Semua
            </button>
            <button 
              className={`filter-tab ${filter === 'assignment' ? 'active' : ''}`}
              onClick={() => setFilter('assignment')}
            >
              Tugas Baru
            </button>
            <button 
              className={`filter-tab ${filter === 'material' ? 'active' : ''}`}
              onClick={() => setFilter('material')}
            >
              Materi Baru
            </button>
            <button 
              className={`filter-tab ${filter === 'deadline' ? 'active' : ''}`}
              onClick={() => setFilter('deadline')}
            >
              Tenggat Waktu
            </button>
          </div>

          {/* Notifications List */}
          {filteredNotifications.length > 0 ? (
            <div className="notifications-list">
              {filteredNotifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className={`notification-card ${!notification.isRead ? 'unread' : ''}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-icon">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="notification-content">
                    <h3 className="notification-title">{notification.title}</h3>
                    <p className="notification-message">{notification.message}</p>
                    <div className="notification-meta">
                      <span className="notification-class">{notification.className}</span>
                      <span className="notification-time">{notification.time}</span>
                    </div>
                  </div>
                  {!notification.isRead && <div className="unread-indicator"></div>}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty-state-text">Tidak ada notifikasi</p>
              <p className="empty-state-subtext">
                Notifikasi akan muncul di sini ketika ada tugas baru, materi baru, atau tenggat waktu yang mendekat
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}