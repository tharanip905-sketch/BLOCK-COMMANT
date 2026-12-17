import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const token = searchParams.get('token') || '';

  const [checking, setChecking] = useState(true);
  const [validToken, setValidToken] = useState(false);
  const [error, setError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Missing password reset token.');
      setChecking(false);
      return;
    }
    apiRequest(`/api/auth/verify-reset-token/${encodeURIComponent(token)}`)
      .then((res) => setValidToken(Boolean(res.valid)))
      .catch((err) => setError(err.message))
      .finally(() => setChecking(false));
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) return setError('Password must be at least 6 characters.');
    if (newPassword !== confirmPassword) return setError('Passwords do not match.');

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: { token, newPassword, confirmPassword }
      });
      showToast(res.message, 'success');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) return <LoadingSpinner label="Validating reset token..." />;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-160px)] max-w-md items-center px-4 py-14">
      <div className="glass-card w-full rounded-3xl p-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Security</span>
        <h1 className="mt-1 font-display text-3xl font-bold">Reset Password</h1>

        {!validToken ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#FF513F]/50 bg-[#FF513F]/15 p-4 text-sm text-[#ffb4ab]">
              {error || 'This reset token is invalid or expired.'}
            </div>
            <Link to="/forgot-password" className="btn-coral w-full">
              Request New Reset Link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-[#FF513F]/50 bg-[#FF513F]/15 p-3 text-xs text-[#ffb4ab]">
                {error}
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-glass"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-glass"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-coral w-full">
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
