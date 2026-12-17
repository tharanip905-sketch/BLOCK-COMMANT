import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiRequest('/api/upload', { method: 'POST', body: fd });
      setProfileImage(res.url);
      showToast('Profile image uploaded!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest('/api/users/profile', {
        method: 'PUT',
        body: {
          username,
          bio,
          profileImage,
          ...(newPassword ? { currentPassword, newPassword } : {})
        }
      });
      setUser(res.user);
      setCurrentPassword('');
      setNewPassword('');
      showToast('Profile changes saved!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="glass-card rounded-3xl p-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Account Settings</span>
        <h1 className="mt-1 font-display text-3xl font-bold">User Profile</h1>

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center gap-5">
            <img
              src={profileImage || '/covers/avatar-marcus.svg'}
              alt={username}
              className="h-20 w-20 rounded-full border-2 border-[#FF513F]/50 object-cover"
            />
            <label className="btn-glass cursor-pointer px-4 py-2 text-sm">
              <Upload className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload Profile Image'}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Username</label>
              <input
                type="text"
                required
                minLength={2}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-glass"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Email (Read Only)</label>
              <input type="email" value={user?.email || ''} disabled className="input-glass opacity-65" />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="input-glass"
            />
          </div>

          <div className="border-t border-white/10 pt-5">
            <h2 className="mb-3 font-display text-lg font-bold">Change Password (Optional)</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-glass"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">New Password</label>
                <input
                  type="password"
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-glass"
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-coral">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
