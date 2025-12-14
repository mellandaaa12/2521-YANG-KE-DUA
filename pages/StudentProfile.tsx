import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSession } from '../services/api';

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  role: string;
}

export default function StudentProfile() {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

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

    loadProfile();
  }, [navigate]);

  const loadProfile = () => {
    const session = getSession();
    if (!session || !session.user) return;

    setProfileData({
      name: session.user.name || '',
      email: session.user.email || '',
      phone: session.user.phone || '',
      role: 'student'
    });
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    navigate('/');
  };

  const getInitials = (name: string) => {
    if (!name) return 'A';
    const names = name.split(' ');
    return names[0].charAt(0).toUpperCase();
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-text">Loading Profile...</div>
        <style>{`
          .profile-loading {
            background-color: #4fb6e1;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .loading-text {
            color: white;
            font-family: 'Pixelify Sans', Helvetica;
            font-size: 24px;
            font-weight: 700;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="profile-as-teacher">
      {/* Background Image */}
      <img 
        className="pixel-art-arcade-gam-fTlRcx"
        src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/pixel-art-arcade-game-scene-with-trees-fence-thorns-clouds-stone.png"
        alt="Background"
      />

      {/* Profile Content */}
      <div className="frame-427319283-fTlRcx">
        <div className="frame-427319287-L0e9Fg">
          <div className="frame-427319286-kQMqW6">
            <div className="pengaturan-akun-IEdXiX"></div>
            
            <div className="edit-simpan-IEdXiX" onClick={() => navigate('/student/edit-profile')}>
              <img 
                className="vuesaxoutlineedit-Z0PggC"
                src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-edit-2.svg"
                alt="Edit Icon"
              />
              <div className="edit-Z0PggC">Edit</div>
            </div>

            <div className="akun-IEdXiX">
              {/* Nama Pengguna */}
              <div className="nama-pengguna-U5H0z6">
                <div className="frame-427319277-4cu8Cu">
                  <img 
                    className="vuesaxoutlineprofile-circle-28zTE3"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-profile-circle-1.svg"
                    alt="Profile Icon"
                  />
                  <div className="nama-pengguna-28zTE3">Nama Pengguna</div>
                </div>
                <div className="frame-427319232">
                  <div className="profile-value">{profileData?.name || '-'}</div>
                </div>
              </div>

              {/* E-Mail */}
              <div className="alamat-e-mail-U5H0z6">
                <div className="frame-427319278-y8MgDe">
                  <img 
                    className="vuesaxoutlinesms-zz4b4z"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-sms.svg"
                    alt="Email Icon"
                  />
                  <div className="e-mail-zz4b4z">E-Mail</div>
                </div>
                <div className="frame-427319232">
                  <div className="profile-value">{profileData?.email || '-'}</div>
                </div>
              </div>

              {/* Nomor Telepon */}
              <div className="nomor-telepon-U5H0z6">
                <div className="frame-427319279-mV4d5s">
                  <img 
                    className="vuesaxoutlinecall-If89U8"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-call.svg"
                    alt="Phone Icon"
                  />
                  <div className="nomor-telepon-If89U8">Nomor Telepon</div>
                </div>
                <div className="frame-427319232">
                  <div className="profile-value">{profileData?.phone || '-'}</div>
                </div>
              </div>

              {/* Kata Sandi */}
              <div className="kata-sandi-U5H0z6">
                <div className="frame-427319280-1x9Lha">
                  <img 
                    className="vuesaxoutlinekey-E4O1X0"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-key-1.svg"
                    alt="Password Icon"
                  />
                  <div className="kata-sandi-E4O1X0">Kata Sandi</div>
                </div>
                <div className="frame-427319232">
                  <div className="profile-value">*********</div>
                </div>
              </div>

              {/* Jenis Akun */}
              <div className="jenis-akun-U5H0z6">
                <div className="frame-427319281-SbfXZB">
                  <img 
                    className="vuesaxoutlinepeople-BLw6sh"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-people-1.svg"
                    alt="Account Type Icon"
                  />
                  <div className="jenis-akun-BLw6sh">Jenis Akun</div>
                </div>
                <div className="frame-427319232">
                  <div className="profile-value">student</div>
                </div>
              </div>
            </div>

            <div className="avatar-text-100-IEdXiX">
              <div className="a-Vz3KIy">{getInitials(profileData?.name || 'A')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="nav-bar-fTlRcx">
        <div className="nav-bar-student-lFEVEH">
          <div className="group-63-ECLbHa">
            {/* Logo */}
            <div className="logo-2522-qHxCfP" onClick={() => navigate('/')}>
              <img 
                className="puzzle_piece-yFxORC puzzle_piece"
                src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/puzzle-piece-24.svg"
                alt="Puzzle 1"
              />
              <img 
                className="puzzle_piece-H5N3tE puzzle_piece"
                src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/puzzle-piece-25.svg"
                alt="Puzzle 2"
              />
              <img 
                className="puzzle_piece-Z4AoxT puzzle_piece"
                src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/puzzle-piece-26.svg"
                alt="Puzzle 3"
              />
              <img 
                className="puzzle_piece-In9AIk puzzle_piece"
                src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/puzzle-piece-27.svg"
                alt="Puzzle 4"
              />
            </div>

            {/* Navigation Icons */}
            <div className="group-62-qHxCfP">
              <div className="logout-ZTyxZD nav-icon-wrapper" onClick={handleLogout} title="Logout">
                <div className="nav-icon-circle">
                  <img 
                    className="vuesaxoutlinelogout-6AZYgF"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-logout-5.svg"
                    alt="Logout"
                  />
                </div>
              </div>

              <div className="group-61-ZTyxZD">
                <div className="notification-arZqjr nav-icon-wrapper" onClick={() => navigate('/student/notifications')} title="Notification">
                  <div className="nav-icon-circle">
                    <img 
                      className="vuesaxoutlinenotification-bing-Ogn4pT"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-notification-bing-5.svg"
                      alt="Notification"
                    />
                  </div>
                </div>

                <div className="notes-arZqjr nav-icon-wrapper" onClick={() => navigate('/student/notes')} title="Notes">
                  <div className="nav-icon-circle">
                    <img 
                      className="vuesaxoutlinestickynote-N3HpQI"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-stickynote-4.svg"
                      alt="Notes"
                    />
                  </div>
                </div>

                <div className="course-arZqjr nav-icon-wrapper" onClick={() => navigate('/student/my-class')} title="Course">
                  <div className="nav-icon-circle">
                    <img 
                      className="e-learning-74xXop"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/e-learning-4.svg"
                      alt="Course"
                    />
                  </div>
                </div>

                <div 
                  className="dashboard-arZqjr nav-icon-wrapper" 
                  onClick={() => navigate('/student/dashboard')}
                  title="Dashboard"
                >
                  <div className="nav-icon-circle">
                    <img 
                      className="vuesaxoutlinehome-2-VhwVgx"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-home-2-3.svg"
                      alt="Dashboard"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Pixelify+Sans:400,500,700|Work+Sans:400,500,600|Inter:500");

        .profile-as-teacher {
          background-color: #4fb6e1;
          height: 900px;
          width: 1440px;
          overflow: hidden;
          position: relative;
          margin: 0 auto;
        }

        .pixel-art-arcade-gam-fTlRcx {
          position: absolute;
          bottom: 0;
          left: -2px;
          width: 1444px;
          height: 664px;
          object-fit: cover;
        }

        /* Profile Content */
        .frame-427319283-fTlRcx {
          position: absolute;
          left: calc(50% - 411px);
          top: calc(50% - 366px);
          width: 1010px;
          height: 733px;
          background: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 32px 44px;
          overflow: hidden;
        }

        .frame-427319287-L0e9Fg {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          gap: 20px;
        }

        .frame-427319286-kQMqW6 {
          display: flex;
          flex-direction: column;
          gap: 20px;
          width: 100%;
          position: relative;
        }

        .pengaturan-akun-IEdXiX {
          height: 44px;
        }

        .edit-simpan-IEdXiX {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px;
          background: #4fb6e1;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          width: fit-content;
        }

        .edit-simpan-IEdXiX:hover {
          transform: translateY(-5px);
          background: #439bbf;
        }

        .vuesaxoutlineedit-Z0PggC {
          width: 24px;
          height: 24px;
        }

        .edit-Z0PggC {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 20px;
          font-weight: 400;
          color: #dddddd;
          text-align: center;
          white-space: nowrap;
        }

        .akun-IEdXiX {
          display: flex;
          flex-direction: column;
          gap: 15px;
          padding: 24px;
          border: 1px solid #000000;
          border-radius: 20px;
          width: 100%;
        }

        .nama-pengguna-U5H0z6,
        .alamat-e-mail-U5H0z6,
        .nomor-telepon-U5H0z6,
        .kata-sandi-U5H0z6,
        .jenis-akun-U5H0z6 {
          display: flex;
          flex-direction: column;
          gap: 7px;
          width: 100%;
        }

        .frame-427319277-4cu8Cu,
        .frame-427319278-y8MgDe,
        .frame-427319279-mV4d5s,
        .frame-427319280-1x9Lha,
        .frame-427319281-SbfXZB {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .vuesaxoutlineprofile-circle-28zTE3,
        .vuesaxoutlinesms-zz4b4z,
        .vuesaxoutlinecall-If89U8,
        .vuesaxoutlinekey-E4O1X0,
        .vuesaxoutlinepeople-BLw6sh {
          width: 24px;
          height: 24px;
        }

        .nama-pengguna-28zTE3,
        .e-mail-zz4b4z,
        .nomor-telepon-If89U8,
        .kata-sandi-E4O1X0,
        .jenis-akun-BLw6sh {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 20px;
          font-weight: 400;
          color: #000000;
          white-space: nowrap;
        }

        .frame-427319232 {
          display: flex;
          align-items: center;
          padding: 27px 28px;
          border: 2px solid #888a90;
          border-radius: 10px;
          height: 40px;
          width: 100%;
          background: transparent;
        }

        .profile-value {
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
          color: #000000;
        }

        .avatar-text-100-IEdXiX {
          position: absolute;
          left: calc(50% - 50px);
          top: 14px;
          width: 100px;
          height: 100px;
          background: #14b9ff;
          border-radius: 50px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .a-Vz3KIy {
          font-family: 'Inter', Helvetica;
          font-size: 48px;
          font-weight: 500;
          color: #ffffff;
          line-height: 48px;
          text-align: center;
        }

        /* Navigation Bar */
        .nav-bar-fTlRcx {
          position: absolute;
          left: 120px;
          top: calc(50% - 374px);
          width: 168px;
          height: 749px;
        }

        .nav-bar-student-lFEVEH {
          display: inline-flex;
          align-items: center;
          background: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 40px;
          position: relative;
          top: calc(50% - 367px);
        }

        .group-63-ECLbHa {
          width: 88px;
          height: 653.68px;
          position: relative;
        }

        .logo-2522-qHxCfP {
          position: absolute;
          top: 0;
          left: calc(50% - 44px);
          width: 88px;
          height: 85px;
          box-shadow: 4px 4px 8px rgba(0, 0, 0, 0.2);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .logo-2522-qHxCfP:hover {
          transform: translateY(-5px);
        }

        .puzzle_piece {
          position: absolute;
        }

        .puzzle_piece-yFxORC {
          height: 45.91%;
          left: 13.39%;
          top: 0;
          width: 43.90%;
        }

        .puzzle_piece-H5N3tE {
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

        .group-62-qHxCfP {
          position: absolute;
          left: calc(50% - 33px);
          top: 133px;
          width: 66px;
          height: 521px;
        }

        .nav-icon-wrapper {
          width: 65px;
          height: 65px;
          cursor: pointer;
          transition: all 0.2s ease;
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .nav-icon-circle {
          width: 65px;
          height: 65px;
          background: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .nav-icon-wrapper:hover .nav-icon-circle {
          transform: translateY(-5px);
          background: #439bbf;
        }

        .nav-icon-wrapper:active .nav-icon-circle {
          background: #3a89a8;
        }

        .logout-ZTyxZD {
          left: calc(50% - 33px);
          top: 456px;
        }

        .group-61-ZTyxZD {
          position: absolute;
          left: 1px;
          top: 0;
          width: 65px;
          height: 356px;
        }

        .notification-arZqjr {
          left: 0;
          top: 0;
        }

        .notes-arZqjr {
          left: 0;
          top: 291px;
        }

        .course-arZqjr {
          left: 0;
          top: 202px;
        }

        .dashboard-arZqjr {
          left: 0;
          top: 113px;
        }

        .vuesaxoutlinelogout-6AZYgF,
        .vuesaxoutlinenotification-bing-Ogn4pT,
        .vuesaxoutlinestickynote-N3HpQI,
        .e-learning-74xXop,
        .vuesaxoutlinehome-2-VhwVgx {
          width: 35px;
          height: 35px;
          transition: all 0.2s ease;
        }

        .frame-427319384-AygtKN {
          display: flex;
          flex-direction: column;
          gap: 4px;
          align-items: center;
          width: 139px;
          cursor: pointer;
          transition: all 0.2s ease;
          pointer-events: auto;
        }

        .frame-427319384-AygtKN:hover {
          transform: translateY(-5px);
        }
      `}</style>
    </div>
  );
}
