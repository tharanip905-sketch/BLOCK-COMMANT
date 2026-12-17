import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PenSquare, FileText, MessageSquare, Heart, BookOpen, Settings } from 'lucide-react';
import { apiRequest, formatDate } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/users/dashboard')
      .then(setData)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) return <LoadingSpinner label="Loading your creator studio..." />;

  const stats = data?.stats || { totalPublished: 0, totalDrafts: 0, totalComments: 0, totalLikes: 0 };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Creator Studio</span>
          <h1 className="mt-1 font-display text-3xl font-bold">Welcome back, {user?.username}</h1>
          <p className="mt-1 text-sm text-[#AAB2C0]">Monitor your published stories, drafts, likes, and reader conversations.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/my-posts" className="btn-glass px-5 py-2.5 text-sm">
            <FileText className="h-4 w-4" /> My Posts
          </Link>
          <Link to="/profile" className="btn-glass px-5 py-2.5 text-sm">
            <Settings className="h-4 w-4" /> Profile
          </Link>
          <Link to="/create-blog" className="btn-coral px-5 py-2.5 text-sm">
            <PenSquare className="h-4 w-4" /> Quick Create Post
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between text-[#FF805F]">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#AAB2C0]">Published Posts</span>
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{stats.totalPublished}</div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#AAB2C0]">Drafts</span>
            <FileText className="h-5 w-5" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{stats.totalDrafts}</div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between text-[#FF513F]">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#AAB2C0]">Total Likes</span>
            <Heart className="h-5 w-5" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{stats.totalLikes}</div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between text-sky-400">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#AAB2C0]">Comments</span>
            <MessageSquare className="h-5 w-5" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{stats.totalComments}</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-3xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Recent Posts</h2>
            <Link to="/my-posts" className="text-xs font-semibold text-[#FF805F] hover:text-white">Manage All →</Link>
          </div>
          {(data?.recentPosts || []).length === 0 ? (
            <p className="py-6 text-sm text-[#AAB2C0]">You haven't created any stories yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentPosts.map((p) => (
                <div key={p._id} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#111B30]/60 p-4">
                  <div className="min-w-0">
                    <Link to={`/blog/${p._id}`} className="block truncate font-semibold hover:text-[#FF805F]">
                      {p.title}
                    </Link>
                    <span className="text-xs text-[#AAB2C0]">{formatDate(p.updatedAt)} · {p.views} views</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.status === 'published' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                      {p.status}
                    </span>
                    <Link to={`/edit-blog/${p._id}`} className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20">
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-4 font-display text-xl font-bold">Recent Activity</h2>
          {(data?.recentActivity || []).length === 0 ? (
            <p className="py-6 text-sm text-[#AAB2C0]">No recent reader comments on your posts yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentActivity.map((act) => (
                <div key={act._id} className="rounded-2xl border border-white/10 bg-[#111B30]/60 p-4">
                  <div className="flex items-center justify-between text-xs text-[#AAB2C0]">
                    <span className="font-semibold text-white">{act.userId?.username}</span>
                    <span>{formatDate(act.createdAt)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-[#E2E6EF]">{act.content}</p>
                  <Link to={`/blog/${act.blogId?._id}`} className="mt-1 inline-block text-xs text-[#FF805F] hover:underline">
                    On: {act.blogId?.title}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
