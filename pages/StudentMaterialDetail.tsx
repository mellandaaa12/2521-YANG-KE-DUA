import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { getMaterialById as getMaterialByIdSupabase, getClassById as getClassByIdSupabase } from '../services/supabase';
import FilePreview from '../components/FilePreview';

interface Material {
  id: string;
  title: string;
  description: string;
  content: string;
  file_url?: string;
  file_type?: string;
  created_at: string;
  class_name: string;
}

export default function StudentMaterialDetail() {
  const { materialId } = useParams();
  const navigate = useNavigate();
  const [material, setMaterial] = useState<Material | null>(null);
  const [loading, setLoading] = useState(true);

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

    loadMaterialDetail();
  }, [materialId, navigate]);

  const loadMaterialDetail = async () => {
    if (!materialId) return;

    try {
      setLoading(true);

      // Load material from Supabase
      const materialData = await getMaterialByIdSupabase(materialId);
      if (!materialData) {
        console.error('Material not found');
        navigate('/student/my-class');
        return;
      }

      // Get class info
      const classData = await getClassByIdSupabase(materialData.classId);

      const formattedMaterial: Material = {
        id: materialData.id,
        title: materialData.title,
        description: materialData.description,
        content: materialData.content,
        file_url: materialData.fileUrl || undefined,
        file_type: materialData.fileType || undefined,
        created_at: new Date(materialData.createdAt).toLocaleDateString('id-ID', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        }),
        class_name: classData?.name || 'Unknown Class'
      };

      setMaterial(formattedMaterial);
    } catch (error) {
      console.error('Error loading material:', error);
      navigate('/student/my-class');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const handleDownload = () => {
    if (material?.file_url) {
      console.log('📥 Attempting download:', {
        isBase64: material.file_url.startsWith('data:'),
        fileType: material.file_type,
        urlLength: material.file_url.length
      });
      
      if (material.file_url.startsWith('data:')) {
        // Download base64 file
        const link = document.createElement('a');
        link.href = material.file_url;
        link.download = `${material.title}.${material.file_type}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        console.log('✅ Base64 download triggered');
      } else {
        // Open URL in new tab
        window.open(material.file_url, '_blank');
        console.log('✅ URL opened in new tab');
      }
    }
  };

  if (loading) {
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
        <div style={{ color: 'white', fontSize: '24px' }}>Material not found</div>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard-as-student">
        {/* Background Image */}
        <img
          className="pixel-art-arcade-gam-o1Gvyb"
          src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/pixel-art-arcade-game-scene-with-trees-clouds-board-stones-flag-.png"
          alt="Background"
        />

        {/* Title Card */}
        <div className="frame-427319389-o1Gvyb">
          <div className="back-button" onClick={() => navigate(-1)}>
            ← Kembali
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
                  <FilePreview 
                    fileUrl={material.file_url}
                    fileType={material.file_type}
                    fileName={`${material.title}.${material.file_type}`}
                    onDownload={handleDownload}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Bar (Left Sidebar) */}
        <div className="nav-bar-o1Gvyb">
          <div className="nav-bar-student-VkKzcP">
            <div className="group-63-5lVmYO">
              {/* Logo */}
              <div className="logo-2522-PipMV9" onClick={() => navigate('/student/dashboard')}>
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
                  <div className="notification-cPE1Ob" onClick={() => navigate('/student/notifications')}>
                    <div className="ellipse-2"></div>
                    <img 
                      className="vuesaxoutlinenotification-bing-9micZG"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-notification-bing-5.svg"
                      alt="Notification"
                    />
                  </div>

                  <div className="notes-cPE1Ob" onClick={() => navigate('/student/notes')}>
                    <div className="ellipse-2"></div>
                    <img 
                      className="vuesaxoutlinestickynote-Ot3xCt"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/vuesax-outline-stickynote-8.svg"
                      alt="Notes"
                    />
                  </div>

                  <div className="course-Y4Qw4w smart-layers-pointers" onClick={() => navigate('/student/my-class')}>
                    <div className="ellipse-2" style={{ background: '#439bbf' }}></div>
                    <img 
                      className="e-learning-TTPWTM"
                      src="https://cdn.animaapp.com/projects/6912d090abb858259c35f7fd/releases/6912d1f7dbff7b865a70412f/img/e-learning.svg"
                      alt="My Class"
                      style={{ filter: 'brightness(0) invert(1)' }}
                    />
                  </div>

                  <div className="dashboard-cPE1Ob" onClick={() => navigate('/student/dashboard')}>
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
      </div>

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Pixelify+Sans:400,500,700|Work+Sans:400,500,600");

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .dashboard-as-student {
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
          width: 690px;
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
          width: 690px;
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

        /* Navigation Bar */
        .nav-bar-o1Gvyb {
          position: absolute;
          left: 120px;
          top: calc(50% - 374px);
          width: 168px;
          height: 749px;
          z-index: 20;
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
          box-shadow: 4px 4px 8px rgba(0, 0, 0, 0.2);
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
          transition: all 0.2s ease;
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
          transform: translate(0, -5px);
        }

        .logout-ZY3uxE:hover .ellipse-2,
        .notification-cPE1Ob:hover .ellipse-2,
        .notes-cPE1Ob:hover .ellipse-2,
        .course-Y4Qw4w:hover .ellipse-2,
        .dashboard-cPE1Ob:hover .ellipse-2 {
          background-color: #439bbf;
        }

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
          top: 0;
        }

        .notes-cPE1Ob {
          top: 89px;
        }

        .course-Y4Qw4w {
          top: 178px;
        }

        .dashboard-cPE1Ob {
          top: 267px;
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
          margin-bottom: 16px;
        }

        .file-preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .file-preview-title {
          color: #4fb6e1;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
        }

        .download-button {
          padding: 8px 16px;
          background: #4fb6e1;
          color: white;
          border: none;
          border-radius: 8px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .download-button:hover {
          background: #439bbf;
          transform: translateY(-2px);
        }

        .file-preview-container {
          width: 100%;
          height: 400px;
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          overflow: hidden;
        }

        .file-preview-container iframe {
          width: 100%;
          height: 100%;
          border: none;
        }

        .file-preview-container .pdf-viewer {
          width: 100%;
          height: 100%;
          border: none;
        }

        .file-preview-container .image-viewer {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .file-preview-container .unsupported-file {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #666;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          text-align: center;
        }

        .file-preview-container .unsupported-file div {
          margin-bottom: 10px;
        }

        .file-preview-container .unsupported-file .download-button {
          margin-top: 10px;
        }
      `}</style>
    </>
  );
}