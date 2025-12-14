import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="relative bg-[#4fb6e1] min-w-[1440px] w-full h-[900px] overflow-hidden">
      <img
        className="absolute top-[329px] left-0 w-[1440px] h-[571px] object-cover"
        src="https://c.animaapp.com/bovVvUY8/img/frame-427319226.png"
        alt="Background"
      />
      <p className="absolute top-[465px] left-[122px] text-white text-[20px] tracking-[-0.40px]" style={{ fontFamily: 'Work Sans, Helvetica' }}>
        Satu platform yang menghubungkan guru dan murid <br />menuju tujuan belajar bersama.
      </p>
      <div className="absolute top-[117px] left-[783px] w-[521px] h-[51px] flex gap-[56px]">
        <div className="inline-flex mt-[17px] w-[323px] h-[29px] items-center gap-[50px]">
          <Link to="/about" className="relative w-fit -mt-[1px] text-white text-[24px] text-center tracking-[-0.48px] underline transition-all duration-200 hover:-translate-y-[5px]" style={{ fontFamily: 'Pixelify Sans, Helvetica' }}>
            About
          </Link>
          <Link to="/features" className="relative w-fit -mt-[1px] text-white text-[24px] text-center tracking-[-0.48px] underline transition-all duration-200 hover:-translate-y-[5px] cursor-pointer" style={{ fontFamily: 'Pixelify Sans, Helvetica' }}>
            Features
          </Link>
          <Link to="/help" className="relative w-fit -mt-[1px] text-white text-[24px] text-center tracking-[-0.48px] underline transition-all duration-200 hover:-translate-y-[5px]" style={{ fontFamily: 'Pixelify Sans, Helvetica' }}>
            Help
          </Link>
        </div>
        <Link to="/login" className="flex w-[142px] h-[51px] items-center justify-center gap-[10px] px-[42px] py-[13px] bg-white rounded-[50px] shadow-[0px_4px_8px_#00000040] transition-all duration-200 hover:-translate-y-[5px] hover:bg-[rgba(140,177,193,0.5)]">
          <div className="relative w-fit -mt-[0.50px] text-black text-[20px] text-center tracking-[-0.40px] whitespace-nowrap" style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 700 }}>
            Log In
          </div>
        </Link>
      </div>
      <div className="absolute top-0 left-0 w-full h-[400px] overflow-visible z-0 pointer-events-none">
        {[...Array(10)].map((_, i) => (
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
              top: `${[10, 25, 40, 55, 70, 15, 45, 75, 30, 60][i]}%`,
              animationDuration: `${[15, 20, 12, 18, 22, 19, 14, 25, 16, 13][i]}s`,
              animationDelay: `${[-5, -2, -10, 0, -7, -12, -8, -1, -15, -4][i]}s`
            }}
          />
        ))}
      </div>
      <p
        className="absolute top-[288px] left-[120px] text-[#2b2b56] text-[40px] tracking-[-0.80px] z-[2]"
        style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 700 }}
      >
        "Two Roles. Five Steps Ahead. <br />Two Ways to Learn. One Shared Goal."
      </p>
      <div className="absolute top-[597px] left-[120px] z-[2] transition-all duration-200 hover:-translate-y-[5px]">
        <Link to="/page-as">
          <button className="flex w-[200px] h-[60px] items-center justify-center gap-[10px] px-[24px] py-[15px] bg-[#fcfcfc] rounded-[50px] shadow-[0px_4px_8px_#00000040] cursor-pointer border-none transition-all duration-200 hover:-translate-y-[5px] hover:bg-[rgba(140,177,193,0.5)]">
            <div className="relative w-fit text-black text-[20px] text-center tracking-[-0.40px] whitespace-nowrap" style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 700 }}>
              Get Started
            </div>
          </button>
        </Link>
      </div>
      <div className="absolute top-[597px] left-[349px] z-[2] transition-all duration-200 hover:-translate-y-[5px]">
        <Link to="/about">
          <button className="flex w-[200px] h-[60px] items-center justify-center gap-[10px] px-[24px] py-[15px] bg-[#fcfcfc] rounded-[50px] shadow-[0px_4px_8px_#00000040] cursor-pointer border-none transition-all duration-200 hover:-translate-y-[5px] hover:bg-[rgba(140,177,193,0.5)]">
            <div className="relative w-fit text-black text-[20px] text-center tracking-[-0.40px] whitespace-nowrap" style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 700 }}>
              Learn More
            </div>
          </button>
        </Link>
      </div>
      <div className="absolute top-[96px] left-[122px] inline-flex items-center gap-[14px] z-[2]">
        <div className="relative w-[70px] h-[67.36px]">
          <img className="absolute w-[34.27%] h-[35.72%] top-0 left-[13.39%]" src="https://c.animaapp.com/bovVvUY8/img/puzzle-piece.svg" alt="Puzzle 1" />
          <img className="absolute w-[41.78%] h-[43.55%] top-[38.33%] left-0" src="https://c.animaapp.com/bovVvUY8/img/puzzle-piece-1.svg" alt="Puzzle 2" />
          <img className="absolute w-[49.27%] h-[43.57%] top-[6.63%] left-[50.03%]" src="https://c.animaapp.com/bovVvUY8/img/puzzle-piece-2.svg" alt="Puzzle 3" />
          <img className="absolute w-[34.27%] h-[43.55%] top-[52.40%] left-[36.84%]" src="https://c.animaapp.com/bovVvUY8/img/puzzle-piece-3.svg" alt="Puzzle 4" />
        </div>
        <div className="relative w-fit text-white text-[33.6px] text-center tracking-[-0.67px] whitespace-nowrap" style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 500 }}>
          Queez
        </div>
      </div>
      <style>{`
        @keyframes fly-right {
          0% { transform: translateX(-10vw) scaleX(1); }
          49% { transform: translateX(110vw) scaleX(1); }
          50% { transform: translateX(110vw) scaleX(-1); }
          99% { transform: translateX(-10vw) scaleX(-1); }
          100% { transform: translateX(-10vw) scaleX(1); }
        }
      `}</style>
    </div>
  );
}
