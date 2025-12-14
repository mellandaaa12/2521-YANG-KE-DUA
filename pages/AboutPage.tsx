import { useNavigate } from 'react-router-dom';

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="ABOUT">
      <img
        className="blank-night-sky"
        src="https://c.animaapp.com/meTsGCXk/img/blank-night-sky-background-scene-with-pines-forest-1308-47290-1.png"
        alt="background"
      />
      <img
        className="img"
        src="https://c.animaapp.com/meTsGCXk/img/blank-night-sky-background-scene-with-pines-forest-1308-47290-1.png"
        alt="background"
      />
      <img
        className="blank-night-sky-2"
        src="https://c.animaapp.com/meTsGCXk/img/blank-night-sky-background-scene-with-pines-forest-1308-47290-1.png"
        alt="background"
      />
      <img className="element-game-scenario" src="https://c.animaapp.com/meTsGCXk/img/2d-game-scenario-part-17-2.png" alt="game scenario" />
      
      {/* Birds Animation */}
      <div className="absolute top-0 left-0 w-full h-[900px] overflow-visible z-[1] pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="bird"
            style={{
              position: 'absolute',
              width: '4px',
              height: '4px',
              background: '#2b2b56',
              boxShadow: '3px 0 0 0 #2b2b56, -3px 0 0 0 #2b2b56, 0 -3px 0 0 #2b2b56',
              animation: 'fly-right linear infinite',
              top: `${[8, 15, 25, 35, 45, 55, 65, 12, 38, 58, 70, 80][i]}%`,
              animationDuration: `${[16, 22, 14, 19, 24, 18, 21, 15, 23, 17, 20, 25][i]}s`,
              animationDelay: `${[-2, -8, -5, -12, -3, -10, -6, -15, -1, -9, -4, -11][i]}s`
            }}
          />
        ))}
      </div>
      
      <div className="nav-bar">
        <div className="opsi-navbar">
          <div className="div" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>Home</div>
          <div className="div" onClick={() => navigate('/features')} style={{ cursor: 'pointer' }}>Features</div>
          <div className="div" onClick={() => navigate('/help')} style={{ cursor: 'pointer' }}>Help</div>
        </div>
        <div className="log-in" onClick={() => navigate('/login')} style={{ cursor: 'pointer' }}>
          <div className="text-wrapper">Log In</div>
        </div>
      </div>

      <div className="frame">
        <p className="about">
          <span className="span">About </span> 
          <span className="text-wrapper-2">2521</span>
        </p>
        <div className="text-wrapper-3">Twentify Learning</div>
      </div>

      <img className="group" src="https://c.animaapp.com/meTsGCXk/img/group-56-3.png" alt="group" />
      
      <div className="rectangle"></div>
      
      <div className="frame-2">
        <div className="text-wrapper-4">OUR VALUES</div>
        <div className="frame-3">
          <div className="frame-4">
            <img className="innovation" src="https://c.animaapp.com/meTsGCXk/img/innovation-6186297-1@2x.png" alt="innovation" />
            <div className="text-wrapper-5">Innovation</div>
          </div>
          <div className="frame-4">
            <img className="innovation" src="https://c.animaapp.com/meTsGCXk/img/innovation-6186297-1-1@2x.png" alt="collaboration" />
            <div className="text-wrapper-6">Collaboration</div>
          </div>
          <div className="frame-4">
            <img className="innovation" src="https://c.animaapp.com/meTsGCXk/img/innovation-6186297-1-2@2x.png" alt="convenience" />
            <div className="text-wrapper-5">Convience</div>
          </div>
          <div className="frame-4">
            <img className="innovation" src="https://c.animaapp.com/meTsGCXk/img/innovation-6186297-1-3@2x.png" alt="involvement" />
            <div className="text-wrapper-5">Involvement</div>
          </div>
        </div>
      </div>

      <div className="div-2">
        <p className="redefining-digital">
          Redefining digital learning with interactive <br />tools and personal productivity features
        </p>
        <p className="element-atau-twentify">
          <span className="text-wrapper-7">2521</span>
          <span className="text-wrapper-8">, atau </span>
          <span className="text-wrapper-7">Twentify Learning</span>
          <span className="text-wrapper-8">
            , adalah aplikasi pendidikan modern yang dirancang untuk mendukung interaksi guru dan siswa secara efisien.
            Berbeda dengan platform tradisional seperti Google Classroom, 2521 menghadirkan fitur notes seperti
            Notion untuk mencatat materi dan leaderboard untuk memotivasi siswa. Semua ini ada dalam satu platform yang
            intuitif dan mudah digunakan, sehingga belajar menjadi lebih interaktif, terstruktur, dan
            menyenangkan.
          </span>
        </p>
      </div>

      <div className="element-twentify-all-wrapper">
        <p className="element-twentify-all">
          <span className="text-wrapper-9">© 2025&nbsp;&nbsp;Twentify</span>
          <span className="text-wrapper-10">&nbsp;</span>
          <span className="text-wrapper-9">All Rights Reserved , Inc.</span>
        </p>
      </div>

      <div className="rectangle-2"></div>
      
      <p className="p">Meet Our Team Of Creators, Designer, and Word Class-Problem Solver</p>
      
      <div className="frame-5">
        <div className="text-wrapper-11">OUR MISSION</div>
        <p className="text-wrapper-12">
          Visi kami adalah menjadi platform pembelajaran digital unggulan, di mana guru dan siswa dapat belajar,
          berkolaborasi, dan mencapai tujuan bersama secara optimal.
        </p>
      </div>

      <div className="frame-6">
        <div className="text-wrapper-11">OUR VISION</div>
        <p className="text-wrapper-12">
          Visi kami adalah menjadi platform pembelajaran digital unggulan, di mana guru dan siswa dapat belajar,
          berkolaborasi, dan mencapai tujuan bersama secara optimal.
        </p>
      </div>

      <div className="frame-7">
        <div className="frame-8">
          <img className="rectangle-3" src="https://c.animaapp.com/meTsGCXk/img/rectangle-12103@2x.png" alt="Mellanda" />
          <div className="frame-9">
            <div className="text-wrapper-13">Mellanda Kurniawati</div>
            <div className="text-wrapper-14">CEO</div>
          </div>
        </div>
        <div className="frame-8">
          <img className="rectangle-3" src="https://c.animaapp.com/meTsGCXk/img/rectangle-12103-1@2x.png" alt="Eka" />
          <div className="frame-9">
            <div className="text-wrapper-15">Eka Yunizar Zaimatus</div>
            <div className="text-wrapper-14">CTO</div>
          </div>
        </div>
        <div className="frame-8">
          <img className="rectangle-3" src="https://c.animaapp.com/meTsGCXk/img/rectangle-12103-2@2x.png" alt="Rani" />
          <div className="frame-9">
            <div className="text-wrapper-16">Rani Nur Rahmawati</div>
            <div className="text-wrapper-14">CPO</div>
          </div>
        </div>
      </div>

      <img className="group-2" src="https://c.animaapp.com/meTsGCXk/img/group@2x.png" alt="decoration" />
      <img className="group-3" src="https://c.animaapp.com/meTsGCXk/img/group-2@2x.png" alt="decoration" />
      
      <div className="logo-queez" onClick={() => navigate('/')}>
        <div className="logo">
          <img className="puzzle-piece" src="https://c.animaapp.com/meTsGCXk/img/puzzle-piece.svg" alt="puzzle" />
          <img className="puzzle-piece-2" src="https://c.animaapp.com/meTsGCXk/img/puzzle-piece-1.svg" alt="puzzle" />
          <img className="puzzle-piece-3" src="https://c.animaapp.com/meTsGCXk/img/puzzle-piece-2.svg" alt="puzzle" />
          <img className="puzzle-piece-4" src="https://c.animaapp.com/meTsGCXk/img/puzzle-piece-3.svg" alt="puzzle" />
        </div>
        <div className="text-wrapper-17">Quezz</div>
      </div>

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Pixelify+Sans:500,700,400|VT323:400|Work+Sans:400,600");

        @keyframes fly-right {
          0% {
            transform: translateX(-10vw) scaleX(1);
          }
          49% {
            transform: translateX(110vw) scaleX(1);
          }
          50% {
            transform: translateX(110vw) scaleX(-1);
          }
          99% {
            transform: translateX(-10vw) scaleX(-1);
          }
          100% {
            transform: translateX(-10vw) scaleX(1);
          }
        }

        .ABOUT {
          background-color: #4fb6e1;
          overflow: hidden;
          width: 100%;
          min-width: 1440px;
          height: 3321px;
          position: relative;
        }

        .ABOUT .blank-night-sky {
          position: absolute;
          top: 2477px;
          left: 1207px;
          width: 638px;
          height: 762px;
          aspect-ratio: 0.84;
          object-fit: cover;
        }

        .ABOUT .img {
          top: 2477px;
          left: 637px;
          position: absolute;
          width: 638px;
          height: 762px;
          aspect-ratio: 0.84;
          object-fit: cover;
        }

        .ABOUT .blank-night-sky-2 {
          top: 2475px;
          left: -1px;
          position: absolute;
          width: 638px;
          height: 762px;
          aspect-ratio: 0.84;
          object-fit: cover;
        }

        .ABOUT .element-game-scenario {
          position: absolute;
          top: 245px;
          left: 0;
          width: 1453px;
          height: 669px;
          aspect-ratio: 2.17;
          object-fit: cover;
        }

        .ABOUT .nav-bar {
          position: absolute;
          top: calc(50.00% - 1540px);
          left: calc(50.00% + 191px);
          width: 408px;
          height: 38px;
        }

        .ABOUT .log-in {
          display: flex;
          width: 106px;
          height: 38px;
          align-items: center;
          justify-content: center;
          gap: 7.5px;
          padding: 9.75px 31.5px;
          position: absolute;
          top: calc(50.00% - 19px);
          left: calc(50.00% + 98px);
          background-color: #ffffff;
          border-radius: 37.5px;
          box-shadow: 0px 3px 6px #00000040;
          transition: all 0.2s ease;
          cursor: pointer;
        }

        .ABOUT .log-in:hover {
          transform: translate(0, -5px);
        }

        .ABOUT .text-wrapper {
          position: relative;
          width: fit-content;
          margin-top: -0.38px;
          margin-left: -0.25px;
          margin-right: -0.25px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 700;
          color: #000000;
          font-size: 15px;
          text-align: center;
          letter-spacing: -0.30px;
          line-height: normal;
          white-space: nowrap;
        }

        .ABOUT .opsi-navbar {
          display: flex;
          width: 242px;
          height: 22px;
          align-items: center;
          gap: 37.5px;
          position: absolute;
          top: calc(50.00% - 11px);
          left: calc(50.00% - 204px);
        }

        .ABOUT .div {
          position: relative;
          width: fit-content;
          margin-top: -0.88px;
          transition: all 0.2s ease;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 400;
          color: #ffffff;
          font-size: 18px;
          text-align: center;
          letter-spacing: -0.36px;
          line-height: normal;
          text-decoration: underline;
          cursor: pointer;
        }

        .ABOUT .div:hover {
          transform: translate(0, -5px);
        }

        .ABOUT .frame {
          display: flex;
          flex-direction: column;
          width: 825px;
          align-items: center;
          gap: 15px;
          position: absolute;
          top: 361px;
          left: 301px;
        }

        .ABOUT .about {
          position: relative;
          align-self: stretch;
          margin-top: -1.00px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 400;
          color: #2b2b56;
          font-size: 64px;
          text-align: center;
          letter-spacing: -1.28px;
          line-height: normal;
        }

        .ABOUT .span {
          font-weight: 700;
          letter-spacing: -0.82px;
        }

        .ABOUT .text-wrapper-2 {
          font-family: "VT323", Helvetica;
          letter-spacing: -0.82px;
        }

        .ABOUT .text-wrapper-3 {
          position: relative;
          align-self: stretch;
          font-family: "Work Sans", Helvetica;
          font-weight: 600;
          color: #000000;
          font-size: 20px;
          text-align: center;
          letter-spacing: -0.40px;
          line-height: normal;
        }

        .ABOUT .group {
          position: absolute;
          width: 100.35%;
          height: 23.22%;
          top: 4.25%;
          left: 0;
          aspect-ratio: 1.88;
          object-fit: cover;
        }

        .ABOUT .rectangle {
          position: absolute;
          top: 903px;
          left: -7px;
          width: 1447px;
          height: 956px;
          background-color: #ffffff;
        }

        .ABOUT .frame-2 {
          width: 53.82%;
          height: 8.04%;
          align-items: center;
          gap: 60px;
          position: absolute;
          top: 26.38%;
          left: 21.74%;
          display: flex;
          flex-direction: column;
        }

        .ABOUT .text-wrapper-4 {
          align-self: stretch;
          color: #71dce2;
          position: relative;
          margin-top: -1.00px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 700;
          font-size: 64px;
          text-align: center;
          letter-spacing: -1.28px;
          line-height: normal;
        }

        .ABOUT .frame-3 {
          display: flex;
          align-items: center;
          gap: 125px;
          position: relative;
          align-self: stretch;
          width: 100%;
          flex: 0 0 auto;
        }

        .ABOUT .frame-4 {
          display: flex;
          flex-direction: column;
          width: 100px;
          align-items: center;
          gap: 11px;
          position: relative;
        }

        .ABOUT .innovation {
          position: relative;
          align-self: stretch;
          width: 100%;
          aspect-ratio: 1;
          object-fit: cover;
        }

        .ABOUT .text-wrapper-5 {
          position: relative;
          align-self: stretch;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 500;
          color: #000000;
          font-size: 16px;
          text-align: center;
          letter-spacing: -0.32px;
          line-height: normal;
        }

        .ABOUT .text-wrapper-6 {
          position: relative;
          width: 190px;
          margin-left: -45.00px;
          margin-right: -45.00px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 500;
          color: #000000;
          font-size: 16px;
          text-align: center;
          letter-spacing: -0.32px;
          line-height: normal;
        }

        .ABOUT .div-2 {
          position: absolute;
          top: calc(50.00% - 444px);
          left: calc(50.00% - 491px);
          width: 975px;
          height: 426px;
          display: flex;
          flex-direction: column;
          gap: 29px;
          background-color: #ffffff;
          border-radius: 50px;
          overflow: hidden;
          border: 5px solid;
          border-color: #000000;
        }

        .ABOUT .redefining-digital {
          margin-left: 115px;
          width: 745px;
          height: 86px;
          margin-top: 80px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 700;
          color: #2b2b56;
          font-size: 36px;
          text-align: center;
          letter-spacing: -0.72px;
          line-height: normal;
        }

        .ABOUT .element-atau-twentify {
          margin-left: 62px;
          width: 851px;
          height: 138px;
          font-family: "Work Sans", Helvetica;
          font-weight: 400;
          color: #000000;
          font-size: 20px;
          text-align: center;
          letter-spacing: -0.40px;
          line-height: normal;
        }

        .ABOUT .text-wrapper-7 {
          font-weight: 500;
          letter-spacing: -0.08px;
        }

        .ABOUT .text-wrapper-8 {
          letter-spacing: -0.08px;
        }

        .ABOUT .element-twentify-all-wrapper {
          display: flex;
          width: 1440px;
          height: 84px;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 26px 482px;
          position: absolute;
          top: 3237px;
          left: 0;
          background-color: #000000;
        }

        .ABOUT .element-twentify-all {
          position: relative;
          width: 513px;
          margin-left: -18.50px;
          margin-right: -18.50px;
          font-family: "Work Sans", Helvetica;
          font-weight: 400;
          color: transparent;
          font-size: 21px;
          letter-spacing: 0.63px;
          line-height: normal;
        }

        .ABOUT .text-wrapper-9 {
          color: #ffffff;
          letter-spacing: 0.13px;
        }

        .ABOUT .text-wrapper-10 {
          font-weight: 700;
          color: #fd6f00;
          letter-spacing: 0.13px;
        }

        .ABOUT .rectangle-2 {
          position: absolute;
          top: 1856px;
          left: 0;
          width: 1440px;
          height: 654px;
          background-color: #01060c;
        }

        .ABOUT .p {
          position: absolute;
          top: calc(50.00% + 648px);
          left: calc(50.00% - 456px);
          width: 912px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 500;
          color: #ffffff;
          font-size: 48px;
          text-align: center;
          letter-spacing: -0.96px;
          line-height: normal;
        }

        .ABOUT .frame-5 {
          display: flex;
          flex-direction: column;
          width: 727px;
          height: 434px;
          align-items: center;
          gap: 39px;
          padding: 92px 66px;
          position: absolute;
          top: 1743px;
          left: 713px;
          background-color: #c29377;
          border-radius: 50px;
        }

        .ABOUT .text-wrapper-11 {
          width: fit-content;
          color: #ffffff;
          position: relative;
          margin-top: -1.00px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 700;
          font-size: 64px;
          text-align: center;
          letter-spacing: -1.28px;
          line-height: normal;
        }

        .ABOUT .text-wrapper-12 {
          position: relative;
          width: 543px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 400;
          color: #000000;
          font-size: 20px;
          text-align: center;
          letter-spacing: -0.40px;
          line-height: normal;
        }

        .ABOUT .frame-6 {
          display: flex;
          flex-direction: column;
          width: 713px;
          height: 434px;
          align-items: center;
          gap: 39px;
          padding: 92px 66px;
          position: absolute;
          top: 1743px;
          left: 0;
          background-color: #e6e6e6;
          border-radius: 50px;
        }

        .ABOUT .frame-7 {
          display: flex;
          flex-wrap: wrap;
          width: 1200px;
          align-items: flex-start;
          gap: 0px 24px;
          position: absolute;
          top: 2475px;
          left: 148px;
        }

        .ABOUT .frame-8 {
          width: 384px;
          height: 567px;
          align-items: flex-start;
          gap: 22px;
          position: relative;
          display: flex;
          flex-direction: column;
        }

        .ABOUT .rectangle-3 {
          position: relative;
          align-self: stretch;
          width: 100%;
          height: 487px;
          object-fit: cover;
        }

        .ABOUT .frame-9 {
          display: flex;
          flex-direction: column;
          width: 231px;
          align-items: flex-start;
          gap: 2px;
          position: relative;
          flex: 0 0 auto;
          margin-bottom: -2.00px;
        }

        .ABOUT .text-wrapper-13 {
          position: relative;
          align-self: stretch;
          margin-top: -1.00px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 500;
          color: #ffffff;
          font-size: 24px;
          text-align: center;
          letter-spacing: -0.48px;
          line-height: normal;
        }

        .ABOUT .text-wrapper-14 {
          position: relative;
          align-self: stretch;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 500;
          color: #ffffff;
          font-size: 24px;
          letter-spacing: -0.48px;
          line-height: normal;
        }

        .ABOUT .text-wrapper-15 {
          position: relative;
          width: 266px;
          margin-top: -1.00px;
          margin-right: -35.00px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 500;
          color: #ffffff;
          font-size: 24px;
          letter-spacing: -0.48px;
          line-height: normal;
        }

        .ABOUT .text-wrapper-16 {
          position: relative;
          width: 243px;
          margin-top: -1.00px;
          margin-right: -12.00px;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 500;
          color: #ffffff;
          font-size: 24px;
          letter-spacing: -0.48px;
          line-height: normal;
        }

        .ABOUT .group-2 {
          width: 19.17%;
          height: 4.25%;
          top: 46.64%;
          left: 0;
          aspect-ratio: 1.97;
          position: absolute;
          object-fit: cover;
        }

        .ABOUT .group-3 {
          width: 17.92%;
          height: 4.49%;
          top: 33.85%;
          left: 82.22%;
          aspect-ratio: 1.74;
          position: absolute;
          object-fit: cover;
        }

        .ABOUT .logo-queez {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          position: absolute;
          top: 111px;
          left: 129px;
          cursor: pointer;
        }

        .ABOUT .logo {
          position: relative;
          width: 70px;
          height: 67.36px;
          aspect-ratio: 1.04;
        }

        .ABOUT .puzzle-piece {
          position: absolute;
          width: 34.27%;
          height: 35.72%;
          top: 0;
          left: 13.39%;
        }

        .ABOUT .puzzle-piece-2 {
          position: absolute;
          width: 41.78%;
          height: 43.55%;
          top: 32.54%;
          left: 0;
        }

        .ABOUT .puzzle-piece-3 {
          position: absolute;
          width: 49.27%;
          height: 43.57%;
          top: 5.87%;
          left: 49.52%;
        }

        .ABOUT .puzzle-piece-4 {
          position: absolute;
          width: 34.27%;
          height: 43.55%;
          top: 46.60%;
          left: 36.84%;
        }

        .ABOUT .text-wrapper-17 {
          position: relative;
          width: fit-content;
          font-family: "Pixelify Sans", Helvetica;
          font-weight: 500;
          color: #ffffff;
          font-size: 33.6px;
          text-align: center;
          letter-spacing: -0.67px;
          line-height: normal;
          white-space: nowrap;
        }
      `}</style>
    </div>
  );
}
