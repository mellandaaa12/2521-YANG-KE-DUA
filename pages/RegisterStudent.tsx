import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterStudent() {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    institution: '',
    educationLevel: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Password match validation
    if (name === 'confirmPassword' || name === 'password') {
      const pwd = name === 'password' ? value : formData.password;
      const confirmPwd = name === 'confirmPassword' ? value : formData.confirmPassword;
      
      if (confirmPwd === '') {
        setPasswordMatch('');
      } else if (pwd === confirmPwd) {
        setPasswordMatch('✓ Passwords match');
      } else {
        setPasswordMatch('✗ Passwords do not match');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Password dan konfirmasi password tidak sama!');
      setIsLoading(false);
      setTimeout(() => setError(''), 10000);
      return;
    }

    if (formData.password.length < 8) {
      setError('Password harus minimal 8 karakter!');
      setIsLoading(false);
      setTimeout(() => setError(''), 10000);
      return;
    }

    try {
      // Poin 31: Register returns role for redirect
      const role = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: 'student',
        institution: formData.institution,
        level: formData.educationLevel
      });
      
      // Redirect based on role returned
      if (role === 'student') {
        navigate('/student/dashboard');
      } else {
        navigate('/dashboard-student'); // Fallback
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat registrasi');
      setTimeout(() => setError(''), 10000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative bg-[#4fb6e1] min-h-screen w-full min-w-[1440px] overflow-hidden flex items-center justify-center">
      {/* Background Image */}
      <img 
        className="absolute bottom-0 left-0 w-full h-[60%] object-cover opacity-50"
        src="https://c.animaapp.com/bovVvUY8/img/frame-427319226.png"
        alt="Background"
      />

      {/* Birds Animation */}
      <div className="absolute top-0 left-0 w-full h-full overflow-visible z-[1] pointer-events-none">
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

      {/* Form Container - Card Putih */}
      <div className="register-student relative z-10">
        <div className="form-container-student">
          {/* Title */}
          <h1 className="form-title">REGISTER AS STUDENT</h1>

          {/* Welcome Text */}
          <p className="welcome-text">
            Join us and start your learning journey!
          </p>

          {/* Error Alert */}
          {error && (
            <div className="alert alert-error">
              <span className="text-[20px]">❌</span>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} autoComplete="off" className="form-fields">
            {/* Name Input */}
            <div className="input-field">
              <label className="field-label">Full Name</label>
              <div className="textfield">
                <input
                  className="field-input"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="ex. Jane Doe"
                  required
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="input-field">
              <label className="field-label">Email</label>
              <div className="textfield">
                <input
                  className="field-input"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ex. jane@email.com"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="input-field">
              <label className="field-label">Password</label>
              <div className="textfield">
                <input
                  className="field-input"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  required
                />
                <span 
                  className="eye-icon"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁️' : '🙈'}
                </span>
              </div>
              <div className="field-info">Minimum 8 characters required</div>
            </div>

            {/* Confirm Password Input */}
            <div className="input-field">
              <label className="field-label">Confirm Password</label>
              <div className="textfield">
                <input
                  className="field-input"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm Password"
                  required
                />
                <span 
                  className="eye-icon"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? '👁️' : '🙈'}
                </span>
              </div>
              <div className={`field-info ${passwordMatch.includes('✓') ? 'success' : passwordMatch.includes('✗') ? 'error' : ''}`}>
                {passwordMatch}
              </div>
            </div>

            {/* Institution and Education Level Row */}
            <div className="flex gap-[15px]">
              {/* Institution Input */}
              <div className="input-field flex-1">
                <label className="field-label">Institution/School Name</label>
                <div className="textfield">
                  <input
                    className="field-input"
                    type="text"
                    name="institution"
                    value={formData.institution}
                    onChange={handleChange}
                    placeholder="Optional"
                  />
                </div>
              </div>

              {/* Education Level Select */}
              <div className="input-field flex-1">
                <label className="field-label">Education Level</label>
                <div className="textfield select-field">
                  <select
                    className="field-input"
                    name="educationLevel"
                    value={formData.educationLevel}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Level</option>
                    <option value="SD">SD (Elementary)</option>
                    <option value="SMP">SMP (Middle School)</option>
                    <option value="SMA">SMA (High School)</option>
                    <option value="Kuliah">Kuliah (University)</option>
                  </select>
                  <span className="arrow-icon">▼</span>
                </div>
              </div>
            </div>

            <button type="submit" className="register-button-student" disabled={isLoading}>
              <span style={{ textAlign: 'center', display: 'block' }}>
                {isLoading ? 'Loading...' : 'REGISTER'}
              </span>
            </button>
          </form>

          {/* Login Link */}
          <p className="login-link">
            Already have an account?{' '}
            <Link to="/login" className="login-link-text">
              Login Here
            </Link>
          </p>
        </div>
      </div>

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

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }

        .register-student {
          min-height: auto;
          width: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
        }

        .form-container-student {
          background-color: #ffffff;
          border-radius: 50px;
          box-shadow: 15px 15px 15px rgba(0, 0, 0, 0.2);
          width: 588px;
          padding: 50px 67px 70px;
        }

        .form-title {
          color: #4870aa;
          font-family: "Pixelify Sans", Helvetica;
          font-size: 40px;
          font-weight: 700;
          letter-spacing: -0.8px;
          text-align: center;
          margin-bottom: 15px;
        }

        .welcome-text {
          color: #999999;
          font-family: "Pixelify Sans", Helvetica;
          font-size: 16px;
          font-weight: 500;
          letter-spacing: -0.32px;
          text-align: center;
          margin-bottom: 30px;
        }

        .alert {
          padding: 15px 25px;
          border-radius: 12px;
          margin-bottom: 20px;
          font-family: 'Work Sans', Helvetica;
          font-size: 15px;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .alert-error {
          background-color: #ff4444;
          color: white;
          box-shadow: 0 4px 15px rgba(255, 68, 68, 0.4);
          animation: shake 0.3s ease;
        }

        .form-fields {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .input-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
        }

        .field-label {
          color: #000000;
          font-family: "Pixelify Sans", Helvetica;
          font-size: 14px;
          font-weight: 400;
        }

        .textfield {
          display: flex;
          align-items: center;
          background-color: transparent;
          border: 1px solid #000000;
          border-radius: 8px;
          padding: 10px 12px;
          height: 45px;
          position: relative;
        }

        .field-input {
          flex: 1;
          border: none;
          background: transparent;
          color: #000000;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
          outline: none;
          width: 100%;
        }

        .field-input::placeholder {
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 400;
        }

        .select-field {
          padding-right: 40px;
          cursor: pointer;
        }

        .select-field select {
          appearance: none;
          -webkit-appearance: none;
          -moz-appearance: none;
          cursor: pointer;
          padding-right: 30px;
        }

        .eye-icon,
        .arrow-icon {
          width: 22px;
          height: 22px;
          cursor: pointer;
          flex-shrink: 0;
          margin-left: 8px;
          transition: opacity 0.2s ease, transform 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          user-select: none;
        }

        .eye-icon:hover {
          transform: scale(1.1);
        }

        .arrow-icon {
          position: absolute;
          right: 12px;
          pointer-events: auto;
          cursor: pointer;
          font-size: 14px;
          color: #000000;
        }

        .field-info {
          color: #666666;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          font-weight: 400;
          line-height: 20px;
          min-height: 20px;
        }

        .field-info.success {
          color: #00c853;
        }

        .field-info.error {
          color: #ff1744;
        }

        .register-button-student {
          background-color: #4870aa;
          border: none;
          border-radius: 50px;
          box-shadow: 0px 4px 4px rgba(72, 112, 170, 0.25);
          color: #ffffff;
          font-family: "Pixelify Sans", Helvetica;
          font-size: 24px;
          font-weight: 700;
          height: 71px;
          width: 253px;
          margin: 30px auto 0;
          display: block;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .register-button-student:hover {
          transform: translateY(-5px);
          box-shadow: 0px 8px 8px rgba(72, 112, 170, 0.25);
          background-color: #3a5a8a;
        }

        .register-button-student:active {
          transform: translateY(-2px);
          background-color: #325080;
          box-shadow: 0px 4px 4px rgba(72, 112, 170, 0.25);
        }

        .register-button-student:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .login-link {
          text-align: center;
          margin-top: 20px;
          font-family: "Pixelify Sans", Helvetica;
          font-size: 14px;
          color: #000000;
        }

        .login-link-text {
          color: #4870aa;
          font-weight: 600;
          cursor: pointer;
          text-decoration: underline;
          transition: all 0.2s ease;
        }

        .login-link-text:hover {
          opacity: 0.8;
        }
      `}</style>
    </div>
  );
}