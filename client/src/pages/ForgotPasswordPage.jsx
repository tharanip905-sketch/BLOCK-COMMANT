import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const res = await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: { email }
      });
      setResult(res);
      showToast('Recovery request processed', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-160px)] max-w-md items-center px-4 py-14">
      <div className="glass-card w-full rounded-3xl p-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Account Recovery</span>
        <h1 className="mt-1 font-display text-3xl font-bold">Forgot Password</h1>
        <p className="mt-1 text-sm text-[#AAB2C0]">
          Enter your registered email address to request a secure password reset token.
        </p>

        {result && (
          <div className="mt-4 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-xs text-emerald-200">
            <p>{result.message}</p>
            {result.resetUrl && (
              <Link
                to={result.resetUrl}
                className="mt-2 inline-block font-semibold text-[#FF805F] underline"
              >
                Open Reset Password Page →
              </Link>
            )}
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
          <button type="submit" disabled={submitting} className="btn-coral w-full">
            {submitting ? 'Sending Request...' : 'Send Recovery Link'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#AAB2C0]">
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-[#FF805F] hover:text-white">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
