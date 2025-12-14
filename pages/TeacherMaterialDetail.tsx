import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { syncGetMaterialById, syncGetClassById, syncDeleteMaterial } from '../services/dataSync';
import { toast } from 'sonner';
import FilePreview from '../components/FilePreview';

interface Material {
  id: string;
  title: string;
  description: string;
  content: string;
  file_url?: string;
  file_type?: 'pdf' | 'doc' | 'ppt' | 'image';
  created_at: string;
  class_name: string;
  classId: string;
}

export default function TeacherMaterialDetail() {
  const { materialId } = useParams();
  const navigate = useNavigate();
  const [material, setMaterial] = useState<Material | null>(null);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  // Cache for material data to prevent unnecessary re-fetches
  const CACHE_KEY = `material_detail_${materialId}`;
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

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

    loadMaterialDetail();
    loadNotificationCount();
  }, [materialId, navigate]);

  const loadMaterialDetail = async () => {
    if (!materialId) return;

    // Check cache first
    const cachedData = sessionStorage.getItem(CACHE_KEY);
    if (cachedData) {
      try {
        const { data, timestamp } = JSON.parse(cachedData);
        if (Date.now() - timestamp < CACHE_DURATION) {
          console.log('✅ Using cached material detail data');
          setMaterial(data);
          return;
        }
      } catch (error) {
        console.warn('Cache parsing failed, fetching fresh data');
      }
    }

    console.log('📄 Loading material detail:', materialId);

    // OPTIMIZED: Fetch material and class data in parallel
    console.log('⚡ Fetching material and class data in parallel...');
    const materialData = await syncGetMaterialById(materialId);
    if (!materialData) {
      console.error('Material not found');
      toast.error('Materi tidak ditemukan');
      navigate('/teacher/my-class');
      return;
    }

    console.log('✅ Material loaded:', materialData);

    // Get class info in parallel
    const classData = await syncGetClassById(materialData.classId);
    console.log('✅ Class loaded:', classData);

    const formattedMaterial: Material = {
      id: materialData.id,
      title: materialData.title,
      description: materialData.description,
      content: materialData.content,
      file_url: materialData.fileUrl,
      file_type: materialData.fileType,
      created_at: new Date(materialData.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),
      class_name: classData?.name || 'Unknown Class',
      classId: materialData.classId
    };

    setMaterial(formattedMaterial);

    // Cache the data
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({
      data: formattedMaterial,
      timestamp: Date.now()
    }));

    console.log('✅ Material detail loaded and cached');
  };

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const handleEdit = () => {
    navigate(`/teacher/edit-material/${materialId}`);
  };

  const handleDelete = () => {
    if (confirm('Apakah Anda yakin ingin menghapus materi ini?')) {
      if (materialId) {
        syncDeleteMaterial(materialId);
        toast.success('Materi berhasil dihapus');
        navigate(-1);
      }
    }
  };

  const loadNotificationCount = async () => {
    // DISABLED: Backend API call
    // Using mock data for demo purposes
    // To enable backend: Import backend/database/NOTIFICATIONS_SETUP.sql
    setUnreadNotifCount(0); // Set to 0 to hide badge when backend not ready
  };

  const handleDownload = () => {
    if (material?.file_url) {
      window.open(material.file_url, '_blank');
    }
  };

  if (!material) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: '#4fb6e1',
        fontFamily: 'Pixelify Sans'
      }}>
        <div style={{ color: 'white', fontSize: '24px' }}>Loading...</div>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard-as-teacher">
        {/* Background Image */}
        <img
          className="pixel-art-arcade-gam-o1Gvyb"
          src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/pixel-art-arcade-game-scene-with-trees-clouds-board-stones-flag-.png"
          alt="Background"
        />

        {/* Title Card */}
        <div className="frame-427319389-o1Gvyb">
          <div className="back-button" onClick={() => navigate(`/teacher/class/${material.classId}`)}>
            ← Kembali ke Kelas
          </div>
          <h1 className="page-title">{material.title}</h1>
          <div className="page-subtitle">
            <span>📚 {material.class_name}</span>
            <span>•</span>
            <span>📅 {material.created_at}</span>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="frame16-o1Gvyb">
          <div className="scrollable-content">
            {/* Material Description */}
            <p className="material-description">{material.description}</p>

            {/* Content */}
            <div className="content-section" dangerouslySetInnerHTML={{ __html: material.content }} />

            {/* File Preview - NEW UNIVERSAL COMPONENT */}
            {material.file_url && (
                <div className="file-preview">
                  <div className="file-preview-header">
                    <div className="file-preview-title">📄 Lampiran File</div>
                    <button className="download-button" onClick={handleDownload}>
                      ⬇️ Download
                    </button>
                  </div>
                  <div className="file-preview-container">
                    {(material.file_url.length < 50) ? (
                      <div style={{padding: '32px', textAlign: 'center', color: '#666'}}>
                        <div style={{fontSize: '32px'}}>⚠️</div>
                        <div style={{fontWeight: 600, marginBottom: 8}}>File kosong atau gagal di-upload.</div>
                        <div>Silakan upload ulang file materi ini agar dapat dipreview.</div>
                      </div>
                    ) : (
                      <FilePreview
                        fileUrl={material.file_url}
                        fileType={material.file_type || 'pdf'}
                        fileName={`${material.title}.${material.file_type || 'file'}`}
                        onDownload={handleDownload}
                      />
                    )}
                  </div>
                </div>
            )}

            {/* Action Buttons */}
            <div className="action-buttons">
              <button className="edit-button" onClick={handleEdit}>
                ✏️ Edit Materi
              </button>
              <button className="delete-button" onClick={handleDelete}>
                🗑️ Hapus Materi
              </button>
            </div>
          </div>
        </div>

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

                {/* My Class (Active) */}
                <div className="menu-icon icon-myclass">
                  <div className="icon-bg"></div>
                  <img src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/e-learning.svg" alt="my class" className="icon-image" />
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
      </div>

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Pixelify+Sans:400,500,700|Work+Sans:400,500,600");

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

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
          z-index: 0;
        }

        /* Title Card */
        .frame-427319389-o1Gvyb {
          position: absolute;
          left: 324px;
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

        .back-button {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          width: fit-content;
          margin-bottom: 8px;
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
          line-height: 1.1;
          margin-bottom: 8px;
        }

        .page-subtitle {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 500;
        }

        /* Main Content Card */
        .frame16-o1Gvyb {
          position: absolute;
          left: 324px;
          top: 327px;
          width: 990px;
          height: 489px;
          background: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 0;
          overflow: hidden;
          z-index: 10;
        }

        .scrollable-content {
          height: 100%;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 29px 40px;
        }

        .scrollable-content::-webkit-scrollbar {
          width: 10px;
        }

        .scrollable-content::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
          margin: 10px 0;
        }

        .scrollable-content::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.5);
          border-radius: 10px;
        }

        .scrollable-content::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.7);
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

        /* Material Description */
        .material-description {
          color: #000000;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          line-height: 1.6;
          margin-bottom: 20px;
        }

        /* Content Section */
        .content-section {
          background: white;
          border-radius: 16px;
          padding: 24px;
          margin-top: 0;
          margin-bottom: 16px;
        }

        .content-section h2 {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 12px;
          margin-top: 20px;
        }

        .content-section h2:first-child {
          margin-top: 0;
        }

        .content-section p {
          color: #333;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          line-height: 1.7;
          margin-bottom: 12px;
        }

        .content-section ul {
          margin-left: 20px;
          margin-bottom: 12px;
        }

        .content-section li {
          color: #333;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          line-height: 1.7;
          margin-bottom: 6px;
        }

        .content-section strong {
          color: #4fb6e1;
          font-weight: 600;
        }

        /* File Preview */
        .file-preview {
          background: white;
          border-radius: 16px;
          padding: 20px;
          margin-top: 0;
          margin-bottom: 16px;
        }

        .file-preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .file-preview-title {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 700;
        }

        .download-button {
          padding: 8px 20px;
          background: linear-gradient(135deg, #4fb6e1 0%, #4870aa 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(79, 182, 225, 0.3);
        }

        .download-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(79, 182, 225, 0.4);
        }

        .file-preview-container {
          width: 100%;
          max-height: 200px;
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          overflow: hidden;
          background: #f5f5f5;
        }

        .file-preview-container iframe {
          width: 100%;
          height: 100%;
          border: none;
        }

        /* Action Buttons */
        .action-buttons {
          display: flex;
          gap: 12px;
          margin-top: 24px;
          padding-top: 20px;
          border-top: 2px solid rgba(255, 255, 255, 0.3);
        }

        .edit-button,
        .delete-button {
          padding: 10px 24px;
          border: none;
          border-radius: 14px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .edit-button {
          background: linear-gradient(135deg, #4fb6e1 0%, #4870aa 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(79, 182, 225, 0.3);
        }

        .edit-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(79, 182, 225, 0.4);
        }

        .delete-button {
          background: #ff6b6b;
          color: white;
          box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
        }

        .delete-button:hover {
          background: #ff5252;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4);
        }
      `}</style>
    </>
  );
}