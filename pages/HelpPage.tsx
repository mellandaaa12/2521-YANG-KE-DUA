import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function HelpPage() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      question: 'Bagaimana cara mendaftar di Queez?',
      answer: 'Klik tombol "Get Started" di halaman utama, pilih peran Anda (Murid atau Guru), kemudian isi formulir pendaftaran dengan data yang diperlukan.'
    },
    {
      question: 'Apakah Queez gratis?',
      answer: 'Ya, Queez menyediakan fitur dasar secara gratis untuk guru dan murid. Fitur premium akan tersedia di masa mendatang.'
    },
    {
      question: 'Bagaimana sistem poin bekerja?',
      answer: 'Murid mendapatkan poin dengan menyelesaikan quiz, challenges, dan tugas. Poin dapat digunakan untuk unlock achievement dan naik level.'
    },
    {
      question: 'Bagaimana guru membuat quiz?',
      answer: 'Guru dapat masuk ke dashboard, pilih menu "Buat Quiz", kemudian tambahkan pertanyaan, jawaban, dan pengaturan quiz sesuai kebutuhan.'
    },
    {
      question: 'Apakah ada aplikasi mobile?',
      answer: 'Saat ini Queez tersedia dalam bentuk web responsive yang dapat diakses melalui browser mobile. Aplikasi mobile native sedang dalam pengembangan.'
    },
    {
      question: 'Bagaimana cara melacak progress murid?',
      answer: 'Guru dapat melihat dashboard analytics yang menampilkan progress setiap murid, termasuk quiz yang sudah dikerjakan, skor, dan aktivitas belajar.'
    },
  ];

  return (
    <div className="relative w-full min-w-[1440px] bg-[#4fb6e1] overflow-hidden">
      {/* Hero Section with Background */}
      <div className="relative w-full h-[500px] overflow-hidden">
        {/* Background Image */}
        <img 
          className="absolute left-0 top-0 w-full h-full object-cover opacity-30"
          src="https://cdn.animaapp.com/projects/68d512febc1885d9fec405d6/releases/68e28a4885977816656f9bef/img/2d-game-scenario-part-17-2.png" 
          alt="game scenario" 
        />
        
        {/* Birds Animation */}
        <div className="absolute top-0 left-0 w-full h-[500px] overflow-visible z-[1] pointer-events-none">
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
        
        {/* Logo */}
        <div 
          className="absolute top-[50px] left-[80px] flex items-center gap-[14px] cursor-pointer z-50"
          onClick={() => navigate('/')}
        >
          <div className="relative w-[70px] h-[67.36px]">
            <img
              className="absolute w-[30.69px] h-[30.85px] top-0 left-[9.37px]"
              src="https://cdn.animaapp.com/projects/68d512febc1885d9fec405d6/releases/68e28a4885977816656f9bef/img/puzzle-piece.svg"
              alt="puzzle"
            />
            <img
              className="absolute w-[29.25px] h-[31.92px] top-[25.81px] left-0"
              src="https://cdn.animaapp.com/projects/68d512febc1885d9fec405d6/releases/68e28a4885977816656f9bef/img/puzzle-piece-1.svg"
              alt="puzzle"
            />
            <img
              className="absolute w-[34.49px] h-[29.69px] top-[4.46px] left-[35.01px]"
              src="https://cdn.animaapp.com/projects/68d512febc1885d9fec405d6/releases/68e28a4885977816656f9bef/img/puzzle-piece-2.svg"
              alt="puzzle"
            />
            <img
              className="absolute w-[23.99px] h-[31.92px] top-[35.30px] left-[25.79px]"
              src="https://cdn.animaapp.com/projects/68d512febc1885d9fec405d6/releases/68e28a4885977816656f9bef/img/puzzle-piece-3.svg"
              alt="puzzle"
            />
          </div>
          <div
            style={{
              fontFamily: 'Pixelify Sans, Helvetica',
              fontSize: '33.6px',
              fontWeight: 500,
              color: '#ffffff',
              letterSpacing: '-0.67px',
            }}
          >
            Quezz
          </div>
        </div>

        {/* Navigation */}
        <div className="absolute top-[60px] right-[80px] flex items-center gap-[40px] z-50">
          <button
            onClick={() => navigate('/')}
            className="transition-all duration-200 hover:-translate-y-[5px] underline cursor-pointer bg-transparent border-none"
            style={{
              fontFamily: 'Pixelify Sans, Helvetica',
              fontSize: '20px',
              color: '#ffffff',
              letterSpacing: '-0.40px',
            }}
          >
            Home
          </button>
          <button
            onClick={() => navigate('/about')}
            className="transition-all duration-200 hover:-translate-y-[5px] underline cursor-pointer bg-transparent border-none"
            style={{
              fontFamily: 'Pixelify Sans, Helvetica',
              fontSize: '20px',
              color: '#ffffff',
              letterSpacing: '-0.40px',
            }}
          >
            About
          </button>
          <button
            onClick={() => navigate('/features')}
            className="transition-all duration-200 hover:-translate-y-[5px] underline cursor-pointer bg-transparent border-none"
            style={{
              fontFamily: 'Pixelify Sans, Helvetica',
              fontSize: '20px',
              color: '#ffffff',
              letterSpacing: '-0.40px',
            }}
          >
            Features
          </button>
          <button
            onClick={() => navigate('/login')}
            className="px-[32px] py-[12px] bg-white rounded-[50px] shadow-[0_4px_15px_rgba(0,0,0,0.2)] transition-all duration-200 hover:-translate-y-[5px] cursor-pointer border-none"
          >
            <div
              style={{
                fontFamily: 'Pixelify Sans, Helvetica',
                fontSize: '18px',
                fontWeight: 700,
                color: '#000000',
                letterSpacing: '-0.36px',
              }}
            >
              Log In
            </div>
          </button>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full pt-[80px]">
          <h1
            className="mb-[20px] text-center"
            style={{
              fontFamily: 'Pixelify Sans, Helvetica',
              fontSize: '72px',
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: '-1.44px',
              textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
            }}
          >
            Help & FAQ
          </h1>
          <p
            className="max-w-[700px] text-center px-[40px]"
            style={{
              fontFamily: 'Work Sans, Helvetica',
              fontSize: '20px',
              fontWeight: 400,
              color: '#ffffff',
              letterSpacing: '-0.40px',
              lineHeight: '1.6',
              textShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
            }}
          >
            Temukan jawaban untuk pertanyaan yang sering diajukan tentang Queez
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative w-full bg-white py-[80px]">
        <div className="max-w-[1100px] mx-auto px-[80px]">
          {/* FAQ List */}
          <div className="space-y-[24px] mb-[60px]">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-[20px] border-[3px] border-gray-200 overflow-hidden transition-all duration-300 hover:border-[#4fb6e1] hover:shadow-[0_5px_25px_rgba(79,182,225,0.2)]"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-[32px] py-[24px] flex justify-between items-center bg-white hover:bg-gray-50 transition-colors border-none cursor-pointer"
                >
                  <span
                    className="text-left"
                    style={{
                      fontFamily: 'Pixelify Sans, Helvetica',
                      fontWeight: 700,
                      fontSize: '22px',
                      color: '#2b2b56',
                      letterSpacing: '-0.44px',
                    }}
                  >
                    {faq.question}
                  </span>
                  <span
                    className="text-[#4fb6e1] text-[24px] transition-transform duration-200"
                    style={{ transform: openFaq === index ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  >
                    ▼
                  </span>
                </button>
                {openFaq === index && (
                  <div
                    className="px-[32px] py-[24px] bg-[#f0f9ff] border-t-[3px] border-gray-200"
                    style={{
                      fontFamily: 'Work Sans, Helvetica',
                      fontSize: '18px',
                      color: '#2b2b56',
                      lineHeight: '1.7',
                      letterSpacing: '-0.36px',
                    }}
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Contact Section */}
          <div className="bg-gradient-to-br from-[#4fb6e1] to-[#3a9cc9] rounded-[30px] p-[50px] shadow-[0_8px_30px_rgba(0,0,0,0.15)]">
            <h2
              className="text-center mb-[25px]"
              style={{
                fontFamily: 'Pixelify Sans, Helvetica',
                fontWeight: 700,
                fontSize: '40px',
                color: '#ffffff',
                letterSpacing: '-0.80px',
                textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
              }}
            >
              Masih Butuh Bantuan?
            </h2>
            <p
              className="text-center mb-[35px]"
              style={{
                fontFamily: 'Work Sans, Helvetica',
                fontSize: '18px',
                color: '#ffffff',
                letterSpacing: '-0.36px',
              }}
            >
              Tim support kami siap membantu Anda
            </p>
            <div className="flex items-center justify-center gap-[50px]">
              <div className="flex items-center gap-[12px]">
                <span style={{ fontSize: '28px' }}>📧</span>
                <div>
                  <div
                    style={{
                      fontFamily: 'Pixelify Sans, Helvetica',
                      fontWeight: 600,
                      fontSize: '14px',
                      color: '#ffffff',
                      letterSpacing: '-0.28px',
                      marginBottom: '4px',
                    }}
                  >
                    Email
                  </div>
                  <a
                    href="mailto:support@queez.com"
                    style={{
                      fontFamily: 'Work Sans, Helvetica',
                      fontSize: '16px',
                      color: '#ffffff',
                      textDecoration: 'underline',
                    }}
                  >
                    support@queez.com
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-[12px]">
                <span style={{ fontSize: '28px' }}>💬</span>
                <div>
                  <div
                    style={{
                      fontFamily: 'Pixelify Sans, Helvetica',
                      fontWeight: 600,
                      fontSize: '14px',
                      color: '#ffffff',
                      letterSpacing: '-0.28px',
                      marginBottom: '4px',
                    }}
                  >
                    WhatsApp
                  </div>
                  <div
                    style={{
                      fontFamily: 'Work Sans, Helvetica',
                      fontSize: '16px',
                      color: '#ffffff',
                    }}
                  >
                    +62 812-3456-7890
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-[12px]">
                <span style={{ fontSize: '28px' }}>⏰</span>
                <div>
                  <div
                    style={{
                      fontFamily: 'Pixelify Sans, Helvetica',
                      fontWeight: 600,
                      fontSize: '14px',
                      color: '#ffffff',
                      letterSpacing: '-0.28px',
                      marginBottom: '4px',
                    }}
                  >
                    Jam Operasional
                  </div>
                  <div
                    style={{
                      fontFamily: 'Work Sans, Helvetica',
                      fontSize: '16px',
                      color: '#ffffff',
                    }}
                  >
                    Senin - Jumat, 09:00 - 17:00 WIB
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative w-full h-[84px] bg-black flex items-center justify-center">
        <p
          style={{
            fontFamily: 'Work Sans, Helvetica',
            fontSize: '21px',
            fontWeight: 400,
            color: '#ffffff',
            letterSpacing: '0.13px',
          }}
        >
          <span>© 2025  Twentify</span>
          <span style={{ color: '#fd6f00', fontWeight: 700 }}> </span>
          <span>All Rights Reserved , Inc.</span>
        </p>
      </div>

      {/* CSS Keyframe Animation */}
      <style>{`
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
      `}</style>
    </div>
  );
}
