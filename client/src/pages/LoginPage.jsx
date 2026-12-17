import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password, rememberMe);
      showToast(`Welcome back, ${user.username}!`, 'success');
      navigate(user.role === 'admin' && redirectTo === '/admin' ? '/admin' : redirectTo);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-160px)] max-w-md items-center px-4 py-14">
      <div className="glass-card w-full rounded-3xl p-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Welcome Back</span>
        <h1 className="mt-1 font-display text-3xl font-bold">Sign In</h1>
        <p className="mt-1 text-sm text-[#AAB2C0]">Access your writer studio and saved library.</p>

        {error && (
          <div className="mt-4 rounded-xl border border-[#FF513F]/50 bg-[#FF513F]/15 p-3 text-xs text-[#ffb4ab]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@blogsphere.io"
              className="input-glass"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-glass pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#AAB2C0] hover:text-white"
                aria-label="Toggle password visibility"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-[#AAB2C0]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#FF513F]"
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="font-semibold text-[#FF805F] hover:text-white">
              Forgot password?
            </Link>
          </div>

          <button type="submit" disabled={submitting} className="btn-coral w-full">
            {submitting ? 'Signing In...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-4 text-xs text-[#AAB2C0]">
          <div className="mb-2 font-semibold text-white">Demo Credentials:</div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('marcus@blogsphere.io');
                setPassword('Writer@2026');
              }}
              className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20"
            >
              Writer Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@blogsphere.io');
                setPassword('Admin@2026');
              }}
              className="rounded-full bg-[#FF513F]/20 px-3 py-1.5 text-[#ffb09c] hover:bg-[#FF513F]/30"
            >
              Admin Demo
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-[#AAB2C0]">
          New to BlogSphere?{' '}
          <Link to="/register" className="font-semibold text-[#FF805F] hover:text-white">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
