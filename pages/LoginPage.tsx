import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL, supabaseClient } from '../utils/supabase/client';

const supabase = supabaseClient;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [seedStatus, setSeedStatus] = useState<'idle' | 'seeding' | 'seeded'>('idle');

  // Auto-seed demo users on component mount
  useEffect(() => {
    const autoSeed = async () => {
      try {
        setSeedStatus('seeding');
        console.log('🌱 Attempting auto-setup on page load...');

        // Skip function calls since we're using table-based auth now
        // The accounts should be seeded directly in the database
        console.log('ℹ️ Using table-based auth - skipping function calls');
        setSeedStatus('seeded'); // Assume accounts exist for table-based auth

      } catch (error) {
        console.log('Account check error (might be first time):', error);
        setSeedStatus('idle'); // Show button if check fails
      }
    };

    autoSeed();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      console.log('🔐 Starting login with email:', username);

      // Use AuthContext login - pass username as email and get role
      const role = await login(username, password);

      console.log('✅ Login successful, role:', role);

      // Navigate immediately based on role
      if (role === 'student') {
        navigate('/student/dashboard');
      } else if (role === 'teacher') {
        navigate('/teacher/dashboard');
      }

    } catch (err: any) {
      console.error('❌ Login error:', err);

      // Improve error message
      let errorMessage = err.message || 'Login failed. Please check your credentials.';

      // If error message mentions "Setup Akun Default", make it more prominent
      if (errorMessage.includes('Setup Akun Default')) {
        errorMessage = '⚠️ ' + errorMessage;
      }

      setError(errorMessage);
      setTimeout(() => setError(''), 15000); // Show longer
      setIsLoading(false);
    }
  };

  // Manual force seed function - disabled for table-based auth
  const handleManualSetup = async () => {
    alert('ℹ️ TABLE-BASED AUTH MODE\n\n' +
          'Setup akun demo tidak diperlukan lagi.\n' +
          'Akun sudah harus ada di database table `users`.\n\n' +
          'Credentials default:\n' +
          '👨‍🏫 Guru: guru@queez.com / password123\n' +
          '👨‍🎓 Murid: murid@queez.com / password123\n\n' +
          'Jika akun belum ada, silakan seed database secara manual.');
  };

  // Debug: Check account status - disabled for table-based auth
  const handleDebugCheck = async () => {
    alert('ℹ️ TABLE-BASED AUTH MODE\n\n' +
          'Debug check tidak tersedia.\n' +
          'Silakan cek database table `users` secara manual.\n\n' +
          'Expected accounts:\n' +
          '👨‍🏫 guru@queez.com / password123\n' +
          '👨‍🎓 murid@queez.com / password123');
  };



  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="relative bg-[#4fb6e1] min-h-screen w-full overflow-hidden flex items-center justify-center">
      {/* Background Image */}
      <img 
        className="absolute bottom-0 left-0 w-full h-[60%] object-cover opacity-50"
        src="https://c.animaapp.com/bovVvUY8/img/frame-427319226.png"
        alt="Background"
      />

      {/* Birds Animation */}
      <div className="absolute top-0 left-0 w-full h-full overflow-visible z-0 pointer-events-none">
        {[...Array(8)].map((_, i) => (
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
              top: `${[10, 30, 50, 70, 20, 60, 40, 80][i]}%`,
              animationDuration: `${[18, 22, 15, 20, 25, 17, 19, 23][i]}s`,
              animationDelay: `${[-3, -8, -1, -12, -5, -10, -15, -2][i]}s`
            }}
          />
        ))}
      </div>

      {/* Login Card */}
      <div className="relative z-10 bg-white rounded-[50px] shadow-[15px_15px_15px_rgba(72,112,170,0.3)] h-[680px] w-[588px]">{/* Increased height from 610 to 680 */}
        {/* Title */}
        <h1
          className="text-[#2b2b56] text-[40px] h-auto left-[67px] tracking-[-0.80px] absolute text-center top-[53px] w-[454px]"
          style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 700 }}
        >
          LOGIN
        </h1>

        {/* Welcome Text */}
        <p
          className="bg-transparent text-[#4fb6e1] text-[20px] h-auto left-[113px] tracking-[-0.40px] leading-normal absolute text-center top-[110px] w-[362px]"
          style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 500 }}
        >
          Welcome back! Ready to continue your journey with Queez?
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="items-start bg-transparent flex flex-col gap-[15px] left-[67px] absolute top-[200px] w-[454px]">
            {/* Username/Email Input */}
            <div className="items-start self-stretch bg-transparent flex flex-col gap-[8px] justify-center overflow-hidden relative w-full">
              <div
                className="self-stretch tracking-[0.00px] -mt-[1px] relative text-left text-[#2b2b56] text-[14px]"
                style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
              >
                Username/ Email
              </div>
              <div className="items-center self-stretch bg-white border-2 border-[#4fb6e1] rounded-[8px] flex gap-[4px] h-[45px] px-[12px] py-[10px] relative w-full">
                <input
                  className="flex-1 bg-transparent text-[#2b2b56] text-[14px] h-[20px] tracking-[0.00px] leading-normal outline-none w-full placeholder-gray-400"
                  style={{ fontFamily: 'Pixelify Sans, Helvetica', border: 'none' }}
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ex. guru@queez.com"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="items-start self-stretch bg-transparent flex flex-col gap-[8px] justify-center overflow-hidden relative w-full">
              <div
                className="self-stretch tracking-[0.00px] -mt-[1px] relative text-left text-[#2b2b56] text-[14px]"
                style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
              >
                Password
              </div>
              <div className="items-center self-stretch bg-white border-2 border-[#4fb6e1] rounded-[8px] flex gap-[4px] h-[45px] px-[12px] py-[10px] relative w-full">
                <input
                  className="flex-1 bg-transparent text-[#2b2b56] text-[14px] h-[20px] tracking-[0.00px] leading-normal outline-none placeholder-gray-400"
                  style={{ fontFamily: 'Pixelify Sans, Helvetica', border: 'none', width: 'calc(100% - 30px)' }}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                />
                <span
                  className="cursor-pointer text-[20px] select-none transition-transform duration-200 hover:scale-110"
                  onClick={togglePasswordVisibility}
                >
                  {showPassword ? '👁️' : '🙈'}
                </span>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="absolute left-[67px] top-[520px] w-[454px] bg-red-50 border-2 border-red-400 rounded-lg p-3">
              <p className="text-red-700 text-[13px] text-center mb-2" style={{ fontFamily: 'Work Sans, Helvetica' }}>
                {error}
              </p>
              {(error.includes('Setup Akun Default') || error.includes('Account not found')) && (
                <button
                  onClick={() => navigate('/check-accounts')}
                  className="w-full bg-purple-500 text-white py-2 px-4 rounded-lg hover:bg-purple-600 transition text-[12px]"
                  style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 600 }}
                >
                  🔧 Setup Akun Default
                </button>
              )}
            </div>
          )}

          {/* Forgot Password */}
          <div className="items-center bg-transparent inline-flex gap-[10px] justify-center left-[192px] absolute top-[390px]">
            <div
              className="items-center flex justify-center tracking-[0.00px] -mt-[1px] relative text-left w-fit text-[#4fb6e1] text-[14px]"
              style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
            >
              Forgot password?
            </div>
          </div>

          {/* Reset Link */}
          <div className="items-center bg-transparent cursor-pointer inline-flex gap-[10px] justify-center left-[329px] pointer-events-auto absolute top-[390px] transition-all duration-200 hover:-translate-y-[5px]">
            <div
              className="items-center cursor-pointer flex justify-center tracking-[0.00px] -mt-[1px] pointer-events-auto relative text-left underline w-fit text-[#2b2b56] text-[14px]"
              style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 700 }}
            >
              Reset here
            </div>
          </div>

          {/* Login Button */}
          <div className="items-center bg-[#4fb6e1] rounded-[50px] shadow-[0px_4px_4px_rgba(79,182,225,0.4)] cursor-pointer flex gap-[10px] h-[71px] justify-center left-[168px] px-[58px] py-[17px] pointer-events-auto absolute top-[438px] transition-all duration-200 hover:-translate-y-[5px] hover:bg-[#3a9cc9] w-[253px]">
            <button
              type="submit"
              className="bg-transparent text-white text-[24px] tracking-[0.00px] leading-normal relative text-left w-fit cursor-pointer border-none"
              style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 700 }}
              disabled={isLoading}
            >
              {isLoading ? 'Loading...' : 'LOGIN'}
            </button>
          </div>
        </form>

        {/* Register Link */}
        <p
          className="bg-transparent h-auto left-[146px] tracking-[0.00px] leading-[20px] absolute text-center top-[606px] whitespace-nowrap w-[219px] text-[#2b2b56] text-[14px]"
          style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
        >
          Don't have a Queez account yet?
        </p>
        <Link
          to="/page-as"
          className="bg-transparent text-[#4fb6e1] cursor-pointer h-auto left-[368px] tracking-[0.00px] leading-[20px] pointer-events-auto absolute text-center underline top-[606px] transition-all duration-200 hover:-translate-y-[5px] whitespace-nowrap w-[99px] text-[14px]"
          style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 600 }}
        >
          Register Here
        </Link>
      </div>

      <style>{`
        @keyframes fly-right {
          0% { transform: translateX(-10vw) scaleX(1); }
          49% { transform: translateX(110vw) scaleX(1); }
          50% { transform: translateX(110vw) scaleX(-1); }
          99% { transform: translateX(-10vw) scaleX(-1); }
          100% { transform: translateX(-10vw) scaleX(1); }
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
      `}</style>
    </div>
  );
}