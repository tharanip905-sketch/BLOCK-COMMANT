import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { apiRequest, formatDate } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function MyPostsPage() {
  const { showToast } = useToast();
  const [blogs, setBlogs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);

  const loadPosts = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (statusFilter !== 'all') qs.set('status', statusFilter);
    qs.set('sort', sort);
    apiRequest(`/api/blogs/my?${qs.toString()}`)
      .then((res) => setBlogs(res.blogs || []))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [statusFilter, sort, showToast]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await apiRequest(`/api/blogs/${id}`, { method: 'DELETE' });
      showToast('Post deleted', 'info');
      loadPosts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Manage Library</span>
          <h1 className="mt-1 font-display text-4xl font-bold">My Posts</h1>
        </div>
        <Link to="/create-blog" className="btn-coral px-5 py-2.5 text-sm">
          <Plus className="h-4 w-4" /> Create Blog
        </Link>
      </div>

      <div className="glass-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
        <div className="flex gap-2">
          {['all', 'published', 'draft'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === st ? 'bg-gradient-to-r from-[#FF513F] to-[#FF805F] text-white' : 'bg-white/5 text-[#AAB2C0] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-glass w-44 py-2 text-xs">
          <option value="newest">Newest Updated</option>
          <option value="oldest">Oldest Updated</option>
          <option value="views">Most Viewed</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your posts..." />
      ) : blogs.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center text-[#AAB2C0]">
          No posts found for this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {blogs.map((b) => (
            <div key={b._id} className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 md:flex-row md:items-center">
              <div className="flex items-center gap-4">
                <img
                  src={b.coverImage || '/covers/cover-glass.svg'}
                  alt={b.title}
                  className="h-16 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${b.status === 'published' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                      {b.status}
                    </span>
                    <span className="text-xs text-[#AAB2C0]">{b.category?.name}</span>
                  </div>
                  <h2 className="mt-1 font-display text-lg font-bold text-white">{b.title}</h2>
                  <p className="text-xs text-[#AAB2C0]">
                    Updated {formatDate(b.updatedAt)} · {b.views} views · {b.likesCount || 0} likes
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/blog/${b._id}`} className="btn-glass px-3.5 py-2 text-xs">
                  <Eye className="h-3.5 w-3.5" /> View
                </Link>
                <Link to={`/edit-blog/${b._id}`} className="btn-glass px-3.5 py-2 text-xs">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(b._id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FF513F]/35 bg-[#FF513F]/15 px-3.5 py-2 text-xs font-semibold text-[#ffb09c] hover:bg-[#FF513F]/25"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
