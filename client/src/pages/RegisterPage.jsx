import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }

    setSubmitting(true);
    try {
      const user = await register(form.username, form.email, form.password, form.confirmPassword);
      showToast(`Welcome to BlogSphere, ${user.username}!`, 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-160px)] max-w-md items-center px-4 py-14">
      <div className="glass-card w-full rounded-3xl p-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Join BlogSphere</span>
        <h1 className="mt-1 font-display text-3xl font-bold">Create Account</h1>
        <p className="mt-1 text-sm text-[#AAB2C0]">Start sharing your stories with the world.</p>

        {error && (
          <div className="mt-4 rounded-xl border border-[#FF513F]/50 bg-[#FF513F]/15 p-3 text-xs text-[#ffb4ab]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Username</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="CreativeWriter"
              className="input-glass"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="input-glass"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="input-glass"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Confirm Password</label>
            <input
              type="password"
              required
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Repeat password"
              className="input-glass"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-coral w-full">
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#AAB2C0]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#FF805F] hover:text-white">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
