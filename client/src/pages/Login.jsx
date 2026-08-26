import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, KeyRound } from 'lucide-react';

const Login = () => {
  const [emailOrId, setEmailOrId] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!emailOrId || !password) {
      setFormError('Please enter all fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const loggedUser = await login(emailOrId, password);
      if (loggedUser.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
    } catch (err) {
      setFormError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-darkBg flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[60%] rounded-full bg-brand-500/10 blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[60%] rounded-full bg-indigo-500/10 blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-400 items-center justify-center shadow-lg shadow-brand-500/20 mb-4">
            <KeyRound className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Welcome Back</h1>
          <p className="text-sm text-slate-400 mt-2">Manage your hostel details seamlessly</p>
        </div>

        {/* Login Form Card */}
        <div className="glass-card rounded-2xl p-8 shadow-xl">
          {formError && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email/ID Field */}
            <div>
              <label htmlFor="emailOrId" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Email Address or Student ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="emailOrId"
                  type="text"
                  placeholder="name@email.com or STU001"
                  value={emailOrId}
                  onChange={(e) => setEmailOrId(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all duration-200 text-sm font-medium"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => alert('Please contact the admin desk at warden@smarthostel.com to reset your password.')}
                  className="text-xs text-brand-400 hover:text-brand-300 font-semibold"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all duration-200 text-sm font-medium"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-brand-500/20 disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Login Securely</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Registration Redirect */}
          <div className="text-center mt-6 pt-6 border-t border-slate-700/50">
            <p className="text-sm text-slate-400">
              New Student?{' '}
              <Link to="/register" className="text-brand-400 hover:text-brand-300 font-bold">
                Create Account
              </Link>
            </p>
          </div>
        </div>

        {/* Demo Credentials for Fast Review */}
        <div className="mt-6 glass-card rounded-xl p-4 border border-brand-500/10 text-xs text-slate-400">
          <p className="font-bold text-slate-200 mb-1">Demo Credentials:</p>
          <p><span className="text-slate-300 font-semibold">Admin:</span> admin@smarthostel.com / AdminPass123!</p>
          <p><span className="text-slate-300 font-semibold">Student 1:</span> student1@smarthostel.com / StudentPass123!</p>
          <p><span className="text-slate-300 font-semibold">Student 2:</span> student2@smarthostel.com / StudentPass123!</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
