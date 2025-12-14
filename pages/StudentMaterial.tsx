import { useEffect, useState } from 'react';
import React from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { getSession, clearSession } from '../services/api';
import { getMaterialById } from '../services/dataService';

interface Material {
  id: string;
  classId: string;
  teacherId: string;
  title: string;
  description: string;
  content: string;
  fileUrl?: string;
  fileType?: 'pdf' | 'ppt' | 'doc' | 'image';
  createdAt: string;
}

export default function StudentMaterial() {
  const navigate = useNavigate();
  const { materialId } = useParams();
  const location = useLocation();
  const classId = location.state?.classId;
  
  const [material, setMaterial] = useState<Material | null>(null);
  const [studentName, setStudentName] = useState('');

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

    setStudentName(session.user.name || 'Student');
    loadMaterial();
  }, [navigate, materialId]);

  const loadMaterial = async () => {
    if (!materialId) {
      console.error('Material ID not found');
      navigate(-1);
      return;
    }

    // Load material from Supabase
    const materialData = await getMaterialById(materialId);
    if (!materialData) {
      console.error('Material not found');
      navigate(-1);
      return;
    }
    // Adapt property names to match local Material interface
    setMaterial({
      id: materialData.id,
      classId: materialData.classId,
      teacherId: materialData.teacherId,
      title: materialData.title,
      description: materialData.description,
      content: materialData.content,
      fileUrl: materialData.fileUrl,
      fileType: materialData.fileType,
      createdAt: materialData.createdAt
    });
  };

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const handleDownload = () => {
    if (material?.fileUrl) {
      window.open(material.fileUrl, '_blank');
    }
  };

  const renderFileViewer = () => {
    if (!material?.fileUrl) return null;
    switch (material.fileType) {
      case 'pdf':
        return (
          <iframe
            src={material.fileUrl}
            className="pdf-viewer"
            title={material.title}
          />
        );
      case 'image':
        return (
          <img 
            src={material.fileUrl} 
            alt={material.title}
            className="image-viewer"
          />
        );
      case 'ppt':
      case 'doc':
        return (
          <iframe
            src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(material.fileUrl)}`}
            className="doc-viewer"
            title={material.title}
          />
        );
      default:
        return null;
    }
  };

  const renderContent = (content: string) => {
    const lines = content.trim().split('\n');
    const elements: React.ReactNode[] = [];
    
    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      if (trimmedLine.startsWith('# ')) {
        elements.push(<h1 key={index} className="content-h1">{trimmedLine.substring(2)}</h1>);
      } else if (trimmedLine.startsWith('## ')) {
        elements.push(<h2 key={index} className="content-h2">{trimmedLine.substring(3)}</h2>);
      } else if (trimmedLine.startsWith('### ')) {
        elements.push(<h3 key={index} className="content-h3">{trimmedLine.substring(4)}</h3>);
      } else if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**')) {
        elements.push(<p key={index} className="content-bold">{trimmedLine.substring(2, trimmedLine.length - 2)}</p>);
      } else if (trimmedLine.startsWith('- ')) {
        elements.push(<li key={index} className="content-li">{trimmedLine.substring(2)}</li>);
      } else if (trimmedLine.startsWith('---')) {
        elements.push(<hr key={index} className="content-hr" />);
      } else if (trimmedLine !== '') {
        elements.push(<p key={index} className="content-p">{line}</p>);
      }
    });
    
    return elements;
  };

  if (!material) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        background: '#4fb6e1',
        fontFamily: '"Pixelify Sans", Helvetica',
        color: 'white',
        fontSize: '24px'
      }}>
        Loading Material...
      </div>
    );
  }

  return (
    <>
      <div className="teacher-class-detail screen">
        {/* Background Image */}
        <img 
          className="vector-axLyb7"
          src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vector.png"
          alt="Vector"
        />

        {/* Left Sidebar Navigation */}
        <div className="nav-bar-axLyb7">
          <div className="nav-bar-student-OC6zso">
            <div className="group-63-zDsy38">
              <div className="logo-2523-vmEbM6" onClick={() => navigate('/student/dashboard')} style={{ cursor: 'pointer' }}>
                <img className="puzzle_piece-OjcPbq puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-24.svg" alt="puzzle_piece" />
                <img className="puzzle_piece-jDfJRH puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-25.svg" alt="puzzle_piece" />
                <img className="puzzle_piece-o10uWP puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-26.svg" alt="puzzle_piece" />
                <img className="puzzle_piece-nrx2ZD puzzle_piece" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-27.svg" alt="puzzle_piece" />
              </div>

              <div className="group-62-vmEbM6">
                <div className="logout-r0Wx3h smart-layers-pointers" onClick={handleLogout}>
                  <div className="ellipse-2-TDkdRC ellipse-2"></div>
                  <img className="vuesaxoutlinelogout-TDkdRC" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-logout-1.svg" alt="Logout" />
                </div>

                <div className="group-61-r0Wx3h">
                  <div className="notification-8uIbgO smart-layers-pointers" onClick={() => navigate('/student/notifications')}>
                    <div className="ellipse-2-lX62Zz smart-layers-pointers ellipse-2"></div>
                    <img className="vuesaxoutlinenotification-bing-lX62Zz" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-notification-bing-1.svg" alt="Notification" />
                  </div>

                  <div className="notes-8uIbgO smart-layers-pointers" onClick={() => navigate('/student/notes')}>
                    <div className="ellipse-2-ktuRGH ellipse-2"></div>
                    <img className="vuesaxoutlinestickynote-ktuRGH" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/vuesax-outline-stickynote-5.svg" alt="Notes" />
                  </div>

                  <div className="course-8uIbgO smart-layers-pointers" onClick={() => navigate('/student/my-class')}>
                    <div className="ellipse-2-21ILnx ellipse-2" style={{ backgroundColor: '#439bbf' }}></div>
                    <img className="e-learning-21ILnx" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/e-learning-3.svg" alt="My Class" />
                  </div>

                  <div className="dashboard-8uIbgO smart-layers-pointers" onClick={() => navigate('/student/dashboard')}>
                    <div className="ellipse-2-YxUzU5 ellipse-2"></div>
                    <img className="vuesaxoutlinehome-2-YxUzU5" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/vuesax-outline-home-2-8.svg" alt="Dashboard" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="main-content-area-material">
          {/* Header Card */}
          <div className="frame-427319389-axLyb7">
            <div className="frame-427319388-HwmJZx">
              <button className="back-button" onClick={() => navigate(-1)}>
                ← Kembali
              </button>
              <h1 className="every-lesson-builds-tomorrow-qlxwCy">{material.title}</h1>
              <p className="what-you-teach-today-qlxwCy">{material.description}</p>
            </div>
          </div>

          {/* File Viewer Card */}
          {material.fileUrl && (
            <div className="frame-427319425-axLyb7 viewer-card">
              <div className="viewer-header">
                <div className="file-info-inline">
                  <div className="viewer-title">📄 {material.fileUrl?.split('/').pop() || 'File'}</div>
                  <div className="file-type-badge">
                    {material.fileType?.toUpperCase() || 'PDF'}
                  </div>
                </div>
                <button className="download-button-inline" onClick={handleDownload}>
                  ⬇️ Download
                </button>
              </div>
              <div className="file-viewer">
                {renderFileViewer()}
              </div>
            </div>
          )}

          {/* Content Card */}
          <div className="frame-427319425-axLyb7 content-card">
            <div className="content-header">
              <div className="content-title">📖 Ringkasan Materi</div>
            </div>
            <div className="material-content-wrapper">
              {renderContent(material.content)}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Work+Sans:500,400,600|Inter:500|Pixelify+Sans:500,700,400|Roboto:400|VT323:400");

        * {
          box-sizing: border-box;
        }

        .screen {
          -webkit-font-smoothing: antialiased;
        }

        .teacher-class-detail {
          background-color: #4fb6e1;
          height: 900px;
          left: 0px;
          overflow: hidden;
          position: relative;
          top: 0px;
          width: 1440px;
          margin: 0 auto;
        }

        .vector-axLyb7 {
          background-color: transparent;
          bottom: 0px;
          height: 665px;
          left: calc(50.00% - 720px);
          position: absolute;
          width: 1440px;
        }

        /* LEFT SIDEBAR */
        .nav-bar-axLyb7 {
          background-color: transparent;
          height: 749px;
          left: 120px;
          position: absolute;
          top: calc(50.00% - 374px);
          width: 168px;
        }

        .nav-bar-student-OC6zso {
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

        .group-63-zDsy38 {
          background-color: transparent;
          height: 653.6796875px;
          position: relative;
          width: 88.00078582763672px;
        }

        .logo-2523-vmEbM6 {
          aspect-ratio: 1.039216;
          background-color: transparent;
          height: 85px;
          left: calc(50.00% - 44px);
          position: absolute;
          top: 0px;
          width: 88px;
        }

        .puzzle_piece {
          background-color: transparent;
          position: absolute;
        }

        .puzzle_piece-OjcPbq {
          height: 45.91%;
          left: 13.39%;
          top: 0px;
          width: 43.90%;
        }

        .puzzle_piece-jDfJRH {
          height: 47.47%;
          left: 0px;
          top: 38.43%;
          width: 45.40%;
        }

        .puzzle_piece-o10uWP {
          height: 44.18%;
          left: 50.02%;
          top: 6.65%;
          width: 49.25%;
        }

        .puzzle_piece-nrx2ZD {
          height: 47.47%;
          left: 36.84%;
          top: 52.53%;
          width: 43.90%;
        }

        .group-62-vmEbM6 {
          background-color: transparent;
          height: 521px;
          left: calc(50.00% - 33px);
          position: absolute;
          top: 133px;
          width: 66px;
        }

        .logout-r0Wx3h {
          background-color: transparent;
          cursor: pointer;
          height: 65px;
          left: calc(50.00% - 33px);
          pointer-events: auto;
          position: absolute;
          top: 456px;
          transition: all 0.2s ease;
          width: 65px;
        }

        .logout-r0Wx3h:hover {
          transform: translate(0, -5px);
        }

        .group-61-r0Wx3h {
          background-color: transparent;
          height: 356px;
          left: 1px;
          position: absolute;
          top: 0px;
          width: 65px;
        }

        .notification-8uIbgO,
        .notes-8uIbgO,
        .course-8uIbgO,
        .dashboard-8uIbgO {
          background-color: transparent;
          cursor: pointer;
          height: 65px;
          left: 0px;
          pointer-events: auto;
          position: absolute;
          transition: all 0.2s ease;
          width: 65px;
        }

        .notification-8uIbgO {
          top: 0px;
        }

        .notes-8uIbgO {
          top: 291px;
        }

        .course-8uIbgO {
          top: 202px;
        }

        .dashboard-8uIbgO {
          top: 113px;
        }

        .notification-8uIbgO:hover,
        .notes-8uIbgO:hover,
        .course-8uIbgO:hover,
        .dashboard-8uIbgO:hover {
          transform: translate(0, -5px);
        }

        .ellipse-2 {
          border-radius: 32.5px;
          height: 100%;
          left: 0px;
          position: absolute;
          top: 0px;
          width: 100%;
        }

        .ellipse-2-TDkdRC,
        .ellipse-2-lX62Zz,
        .ellipse-2-ktuRGH,
        .ellipse-2-21ILnx,
        .ellipse-2-YxUzU5 {
          background-color: #fcfcfc;
        }

        .notification-8uIbgO:hover .ellipse-2,
        .notes-8uIbgO:hover .ellipse-2,
        .course-8uIbgO:hover .ellipse-2,
        .dashboard-8uIbgO:hover .ellipse-2,
        .logout-r0Wx3h:hover .ellipse-2 {
          background-color: #439bbf;
        }

        .vuesaxoutlinelogout-TDkdRC,
        .vuesaxoutlinenotification-bing-lX62Zz,
        .vuesaxoutlinestickynote-ktuRGH,
        .vuesaxoutlinehome-2-YxUzU5 {
          background-color: transparent;
          height: 32.5px;
          position: absolute;
          width: 32.5px;
          transition: all 0.2s ease;
        }

        .vuesaxoutlinelogout-TDkdRC {
          left: 16.25px;
          top: 16.25px;
        }

        .vuesaxoutlinenotification-bing-lX62Zz {
          left: 17.25px;
          top: 16.25px;
        }

        .vuesaxoutlinestickynote-ktuRGH {
          left: 17.25px;
          top: 16.25px;
        }

        .vuesaxoutlinehome-2-YxUzU5 {
          left: 17.25px;
          top: 16.25px;
        }

        .notification-8uIbgO:hover .vuesaxoutlinenotification-bing-lX62Zz,
        .notes-8uIbgO:hover .vuesaxoutlinestickynote-ktuRGH,
        .dashboard-8uIbgO:hover .vuesaxoutlinehome-2-YxUzU5,
        .logout-r0Wx3h:hover .vuesaxoutlinelogout-TDkdRC {
          filter: brightness(0) invert(1);
        }

        .e-learning-21ILnx {
          background-color: transparent;
          height: 35px;
          left: 16.25px;
          position: absolute;
          top: 15px;
          width: 35px;
          filter: brightness(0) invert(1);
        }

        /* MAIN CONTENT AREA */
        .main-content-area-material {
          position: absolute;
          left: 324px;
          top: 75px;
          width: 980px;
          height: 750px;
          overflow-y: auto;
          overflow-x: hidden;
        }

        .main-content-area-material::-webkit-scrollbar {
          width: 8px;
        }

        .main-content-area-material::-webkit-scrollbar-track {
          background: transparent;
        }

        .main-content-area-material::-webkit-scrollbar-thumb {
          background: rgba(67, 155, 191, 0.4);
          border-radius: 4px;
        }

        .main-content-area-material::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 155, 191, 0.6);
        }

        .frame-427319389-axLyb7 {
          align-items: flex-start;
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 32px;
          position: relative;
          width: 100%;
          margin-bottom: 24px;
        }

        .frame-427319388-HwmJZx {
          align-items: flex-start;
          background-color: transparent;
          display: flex;
          flex-direction: column;
          gap: 10px;
          position: relative;
          width: 100%;
        }

        .back-button {
          background: transparent;
          border: none;
          color: #4fb6e1;
          font-family: "Work Sans", Helvetica;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
          transition: all 0.2s ease;
        }

        .back-button:hover {
          color: #439bbf;
          transform: translateX(-5px);
        }

        .every-lesson-builds-tomorrow-qlxwCy {
          background-color: transparent;
          color: #000000;
          font-family: "Pixelify Sans", Helvetica;
          font-size: 32px;
          font-weight: 700;
          letter-spacing: 0px;
          line-height: 38.4px;
          position: relative;
          text-align: left;
          width: fit-content;
          margin: 0;
        }

        .what-you-teach-today-qlxwCy {
          background-color: transparent;
          color: #000000;
          font-family: "Work Sans", Helvetica;
          font-size: 14px;
          font-weight: 400;
          letter-spacing: 0.00px;
          line-height: normal;
          position: relative;
          text-align: left;
          margin: 0;
        }

        .frame-427319425-axLyb7 {
          align-items: flex-start;
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 24px;
          position: relative;
          width: 100%;
          margin-bottom: 24px;
        }

        /* FILE VIEWER CARD */
        .viewer-card {
          min-height: 550px;
        }

        .viewer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          padding-bottom: 12px;
          border-bottom: 2px solid rgba(255, 255, 255, 0.3);
        }

        .file-info-inline {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .viewer-title {
          font-family: 'Work Sans', Helvetica;
          font-size: 16px;
          font-weight: 600;
          color: #000;
        }

        .file-type-badge {
          display: inline-block;
          background-color: #4fb6e1;
          color: white;
          padding: 4px 12px;
          border-radius: 12px;
          font-family: "Work Sans", Helvetica;
          font-size: 11px;
          font-weight: 600;
        }

        .download-button-inline {
          background-color: #4fb6e1;
          color: white;
          border: none;
          border-radius: 20px;
          padding: 8px 16px;
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .download-button-inline:hover {
          background-color: #439bbf;
          transform: translateY(-2px);
        }

        .file-viewer {
          width: 100%;
          height: 450px;
          background: white;
          border-radius: 16px;
          overflow: hidden;
        }

        .pdf-viewer,
        .doc-viewer {
          width: 100%;
          height: 100%;
          border: none;
        }

        .image-viewer {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        /* CONTENT CARD */
        .content-card {
          min-height: auto;
        }

        .content-header {
          width: 100%;
          padding-bottom: 12px;
          border-bottom: 2px solid rgba(255, 255, 255, 0.3);
        }

        .content-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 18px;
          font-weight: 600;
          color: #000;
        }

        .material-content-wrapper {
          width: 100%;
          padding: 20px;
          background: white;
          border-radius: 16px;
        }

        .content-h1 {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 28px;
          font-weight: 700;
          color: #000000;
          margin-bottom: 16px;
          margin-top: 0;
        }

        .content-h2 {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 22px;
          font-weight: 600;
          color: #4fb6e1;
          margin-bottom: 12px;
          margin-top: 24px;
        }

        .content-h3 {
          font-family: 'Work Sans', Helvetica;
          font-size: 18px;
          font-weight: 600;
          color: #000000;
          margin-bottom: 8px;
          margin-top: 16px;
        }

        .content-bold {
          font-family: 'Work Sans', Helvetica;
          font-size: 15px;
          font-weight: 700;
          color: #000000;
          margin-bottom: 12px;
          line-height: 1.6;
        }

        .content-li {
          font-family: 'Work Sans', Helvetica;
          font-size: 15px;
          color: #000000;
          margin-bottom: 8px;
          margin-left: 20px;
          line-height: 1.6;
        }

        .content-hr {
          border: none;
          border-top: 2px solid #e0e0e0;
          margin: 24px 0;
        }

        .content-p {
          font-family: 'Work Sans', Helvetica;
          font-size: 15px;
          color: #333333;
          margin-bottom: 12px;
          line-height: 1.6;
        }

        .smart-layers-pointers {
          pointer-events: auto;
        }
      `}</style>
    </>
  );
}