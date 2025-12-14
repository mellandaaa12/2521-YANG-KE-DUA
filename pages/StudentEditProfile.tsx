import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSession } from '../services/api';
import { syncUpdateUser } from '../services/dataSync';
import { toast } from 'sonner';

interface ProfileFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: string;
}

export default function StudentEditProfile() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<ProfileFormData>({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'student'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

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

    loadProfile();
  }, [navigate]);

  const loadProfile = () => {
    const session = getSession();
    if (!session || !session.user) return;

    setFormData({
      name: session.user.name || '',
      email: session.user.email || '',
      phone: session.user.phone || '',
      password: '',
      role: 'student'
    });
    setLoading(false);
  };

  const handleInputChange = (field: keyof ProfileFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      setAvatarFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const session = getSession();
      if (!session || !session.user) {
        toast.error('Session tidak ditemukan');
        return;
      }

      // Prepare updates
      const updates = {
        name: formData.name,
        phone: formData.phone,
        address: session.user.address || ''
      };

      // Update to Supabase
      const updatedUser = await syncUpdateUser(session.user.id, updates);
      
      if (!updatedUser) {
        throw new Error('Gagal update user di Supabase');
      }

      // Update session
      session.user.name = formData.name;
      session.user.phone = formData.phone;
      
      // Save updated session
      localStorage.setItem('auth_token', 'logged_in');
      localStorage.setItem('user_data', JSON.stringify(session.user));

      toast.success('Profile berhasil diperbarui!');

      // Navigate back to profile
      setTimeout(() => {
        navigate('/student/profile');
      }, 500);
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Gagal menyimpan profile. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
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
            
            <div 
              className="edit-simpan-IEdXiX" 
              onClick={handleSave}
              style={{ opacity: saving ? 0.5 : 1, pointerEvents: saving ? 'none' : 'auto' }}
            >
              <img 
                className="vuesaxoutlineedit-Z0PggC"
                src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c779191bcafa057206f9/img/vuesax-outline-archive.svg"
                alt="Save Icon"
              />
              <div className="edit-Z0PggC">{saving ? 'Menyimpan...' : 'Simpan'}</div>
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
                  <input
                    type="text"
                    className="edit-input"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Masukkan nama"
                  />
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
                  <input
                    type="email"
                    className="edit-input"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Masukkan email"
                  />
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
                  <input
                    type="tel"
                    className="edit-input"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="Masukkan nomor telepon"
                  />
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
                <div className="frame-427319232 password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="edit-input"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="Kosongkan jika tidak ingin mengubah"
                  />
                  <img
                    className="password-toggle-icon"
                    src={showPassword 
                      ? "https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-eye.svg"
                      : "https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-eye-slash.svg"
                    }
                    alt={showPassword ? "Hide" : "Show"}
                    onClick={() => setShowPassword(!showPassword)}
                  />
                </div>
              </div>

              {/* Jenis Akun - READONLY */}
              <div className="jenis-akun-U5H0z6">
                <div className="frame-427319281-SbfXZB">
                  <img 
                    className="vuesaxoutlinepeople-BLw6sh"
                    src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-people-1.svg"
                    alt="Account Type Icon"
                  />
                  <div className="jenis-akun-BLw6sh">Jenis Akun</div>
                </div>
                <div className="frame-427319232 readonly-field">
                  <div className="profile-value readonly">student</div>
                </div>
              </div>
            </div>

            <div className="avatar-text-100-IEdXiX" onClick={handleAvatarClick}>
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="avatar-image" />
              ) : (
                <div className="a-Vz3KIy">{getInitials(formData.name)}</div>
              )}
              <div className="avatar-upload-overlay">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M23 19C23 19.5304 22.7893 20.0391 22.4142 20.4142C22.0391 20.7893 21.5304 21 21 21H3C2.46957 21 1.96086 20.7893 1.58579 20.4142C1.21071 20.0391 1 19.5304 1 19V8C1 7.46957 1.21071 6.96086 1.58579 6.58579C1.96086 6.21071 2.46957 6 3 6H7L9 3H15L17 6H21C21.5304 6 22.0391 6.21071 22.4142 6.58579C22.7893 6.96086 23 7.46957 23 8V19Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ display: 'none' }}
            />
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="nav-bar-fTlRcx">
        <div className="nav-bar-student-lFEVEH">
          <div className="group-63-ECLbHa">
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
                <div className="notification-r2u6Nr nav-icon-wrapper" onClick={() => navigate('/student/notifications')} title="Notification">
                  <div className="nav-icon-circle">
                    <img 
                      className="vuesaxoutlinenotification-bing-XW9Jhs"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-notification-bing-5.svg"
                      alt="Notification"
                    />
                  </div>
                </div>

                <div className="notes-r2u6Nr nav-icon-wrapper" onClick={() => navigate('/student/notes')} title="Notes">
                  <div className="nav-icon-circle">
                    <img 
                      className="vuesaxoutlinestickynote-WKB05t"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/vuesax-outline-stickynote-4.svg"
                      alt="Notes"
                    />
                  </div>
                </div>

                <div className="course-r2u6Nr nav-icon-wrapper" onClick={() => navigate('/student/my-class')} title="Course">
                  <div className="nav-icon-circle">
                    <img 
                      className="e-learning-l3Wepb"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6913c330bc79cc38d989c435/img/e-learning-4.svg"
                      alt="Course"
                    />
                  </div>
                </div>

                <div 
                  className="dashboard-r2u6Nr nav-icon-wrapper" 
                  onClick={() => navigate('/student/dashboard')}
                  title="Dashboard"
                >
                  <div className="nav-icon-circle">
                    <img 
                      className="vuesaxoutlinehome-2-hfcz5N"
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
          left: 0;
          width: 1444px;
          height: 664px;
          object-fit: cover;
        }

        .frame-427319283-fTlRcx {
          position: absolute;
          left: calc(50% - 396px);
          top: calc(50% - 364px);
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
          width: 100%;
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
          background: white;
          position: relative;
        }

        .frame-427319232.readonly-field {
          background: #f5f5f5;
          cursor: not-allowed;
        }

        .frame-427319232.password-field {
          padding-right: 50px;
        }

        .edit-input {
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
          color: #000000;
          border: none;
          outline: none;
          background: transparent;
          width: 100%;
          padding: 0;
        }

        .edit-input::placeholder {
          color: #888a90;
          opacity: 0.6;
        }

        .profile-value {
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          font-weight: 400;
          color: #000000;
        }

        .profile-value.readonly {
          color: #666666;
        }

        .password-toggle-icon {
          position: absolute;
          right: 15px;
          top: 50%;
          transform: translateY(-50%);
          width: 24px;
          height: 24px;
          cursor: pointer;
          opacity: 0.6;
          transition: opacity 0.2s ease;
        }

        .password-toggle-icon:hover {
          opacity: 1;
        }

        .avatar-text-100-IEdXiX {
          position: absolute;
          left: calc(50% - 50px);
          top: 14px;
          width: 100px;
          height: 100px;
          background: linear-gradient(0deg, rgba(255, 255, 255, 0.49) 0%, rgba(255, 255, 255, 0.49) 100%), 
                      linear-gradient(0deg, rgba(20, 255, 165, 1) 0%, rgba(20, 255, 165, 1) 100%);
          border-radius: 50px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .avatar-text-100-IEdXiX:hover {
          transform: scale(1.05);
        }

        .avatar-text-100-IEdXiX:hover .avatar-upload-overlay {
          opacity: 1;
        }

        .avatar-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .a-Vz3KIy {
          font-family: 'Inter', Helvetica;
          font-size: 48px;
          font-weight: 500;
          color: #ffffff;
          line-height: 48px;
          text-align: center;
          z-index: 1;
        }

        .avatar-upload-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s ease;
          z-index: 2;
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

        .notification-r2u6Nr {
          left: 0;
          top: 0;
        }

        .notes-r2u6Nr {
          left: 0;
          top: 291px;
        }

        .course-r2u6Nr {
          left: 0;
          top: 202px;
        }

        .dashboard-r2u6Nr {
          left: 0;
          top: 113px;
        }

        .vuesaxoutlinelogout-6AZYgF,
        .vuesaxoutlinenotification-bing-XW9Jhs,
        .vuesaxoutlinestickynote-WKB05t,
        .e-learning-l3Wepb,
        .vuesaxoutlinehome-2-hfcz5N {
          width: 35px;
          height: 35px;
          transition: all 0.2s ease;
        }
      `}</style>
    </div>
  );
}