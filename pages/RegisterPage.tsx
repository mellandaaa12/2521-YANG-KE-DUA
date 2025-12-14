import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student' as 'student' | 'teacher',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Password tidak cocok');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });

      // Poin 31: Redirect sesuai role setelah register
      if (!response.success) {
        setError(response.message || 'Registrasi gagal');
        return;
      }

      // Redirect berdasarkan role
      if (formData.role === 'student') {
        navigate('/student/dashboard');
      } else {
        navigate('/teacher/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Registrasi gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative bg-[#4fb6e1] min-h-screen w-full flex items-center justify-center overflow-hidden py-12">
      {/* Background Image */}
      <img 
        className="absolute bottom-0 left-0 w-full h-[60%] object-cover opacity-50"
        src="https://c.animaapp.com/bovVvUY8/img/frame-427319226.png"
        alt="Background"
      />

      {/* Register Card */}
      <div className="relative z-10 bg-white rounded-[30px] shadow-[0px_8px_24px_rgba(0,0,0,0.15)] p-12 w-[480px]">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-6">
          <div className="relative w-[50px] h-[48px]">
            <img 
              className="absolute w-[34.27%] h-[35.72%] top-0 left-[13.39%]"
              src="https://c.animaapp.com/bovVvUY8/img/puzzle-piece.svg"
              alt="Puzzle 1"
            />
            <img 
              className="absolute w-[41.78%] h-[43.55%] top-[38.33%] left-0"
              src="https://c.animaapp.com/bovVvUY8/img/puzzle-piece-1.svg"
              alt="Puzzle 2"
            />
            <img 
              className="absolute w-[49.27%] h-[43.57%] top-[6.63%] left-[50.03%]"
              src="https://c.animaapp.com/bovVvUY8/img/puzzle-piece-2.svg"
              alt="Puzzle 3"
            />
            <img 
              className="absolute w-[34.27%] h-[43.55%] top-[52.40%] left-[36.84%]"
              src="https://c.animaapp.com/bovVvUY8/img/puzzle-piece-3.svg"
              alt="Puzzle 4"
            />
          </div>
          <div 
            className="text-[#4fb6e1] text-[28px] tracking-[-0.56px]"
            style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 500 }}
          >
            Queez
          </div>
        </Link>

        <h1 
          className="text-center text-[#2b2b56] text-[32px] mb-2"
          style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 700 }}
        >
          Daftar Akun
        </h1>
        <p 
          className="text-center text-gray-600 mb-6"
          style={{ fontFamily: 'Work Sans, Helvetica' }}
        >
          Bergabunglah dengan Queez sekarang!
        </p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <div className="mb-4">
            <label 
              className="block text-[#2b2b56] mb-2"
              style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
            >
              Nama Lengkap
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-[15px] border-2 border-gray-300 focus:border-[#4fb6e1] focus:outline-none transition-colors"
              placeholder="Nama Anda"
              required
              style={{ fontFamily: 'Work Sans, Helvetica' }}
            />
          </div>

          <div className="mb-4">
            <label 
              className="block text-[#2b2b56] mb-2"
              style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
            >
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-[15px] border-2 border-gray-300 focus:border-[#4fb6e1] focus:outline-none transition-colors"
              placeholder="nama@email.com"
              required
              style={{ fontFamily: 'Work Sans, Helvetica' }}
            />
          </div>

          <div className="mb-4">
            <label 
              className="block text-[#2b2b56] mb-2"
              style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
            >
              Daftar Sebagai
            </label>
            <div className="flex gap-4">
              <label className="flex-1 cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value="student"
                  checked={formData.role === 'student'}
                  onChange={(e) => setFormData({ ...formData, role: 'student' })}
                  className="hidden peer"
                />
                <div className="px-4 py-3 rounded-[15px] border-2 border-gray-300 peer-checked:border-[#4fb6e1] peer-checked:bg-[#4fb6e1] peer-checked:text-white text-center transition-all"
                  style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
                >
                  Murid
                </div>
              </label>
              <label className="flex-1 cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value="teacher"
                  checked={formData.role === 'teacher'}
                  onChange={(e) => setFormData({ ...formData, role: 'teacher' })}
                  className="hidden peer"
                />
                <div className="px-4 py-3 rounded-[15px] border-2 border-gray-300 peer-checked:border-[#4fb6e1] peer-checked:bg-[#4fb6e1] peer-checked:text-white text-center transition-all"
                  style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
                >
                  Guru
                </div>
              </label>
            </div>
          </div>

          <div className="mb-4">
            <label 
              className="block text-[#2b2b56] mb-2"
              style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
            >
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 rounded-[15px] border-2 border-gray-300 focus:border-[#4fb6e1] focus:outline-none transition-colors"
              placeholder="Minimal 6 karakter"
              required
              style={{ fontFamily: 'Work Sans, Helvetica' }}
            />
          </div>

          <div className="mb-6">
            <label 
              className="block text-[#2b2b56] mb-2"
              style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
            >
              Konfirmasi Password
            </label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="w-full px-4 py-3 rounded-[15px] border-2 border-gray-300 focus:border-[#4fb6e1] focus:outline-none transition-colors"
              placeholder="Ulangi password"
              required
              style={{ fontFamily: 'Work Sans, Helvetica' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#4fb6e1] text-white py-3 rounded-[50px] shadow-[0px_4px_8px_rgba(0,0,0,0.25)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0px_6px_12px_rgba(0,0,0,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ fontFamily: 'Pixelify Sans, Helvetica', fontWeight: 700 }}
          >
            {loading ? 'Loading...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p style={{ fontFamily: 'Work Sans, Helvetica' }}>
            Sudah punya akun?{' '}
            <Link 
              to="/login" 
              className="text-[#4fb6e1] underline hover:text-[#3a9cc9]"
              style={{ fontFamily: 'Pixelify Sans, Helvetica' }}
            >
              Log In
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center">
          <Link 
            to="/" 
            className="text-gray-600 hover:text-[#4fb6e1] transition-colors"
            style={{ fontFamily: 'Work Sans, Helvetica' }}
          >
            ← Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}