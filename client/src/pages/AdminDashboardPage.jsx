import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, BookOpen, MessageSquare, FolderTree, Shield } from 'lucide-react';
import { apiRequest, formatDate } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('users');
  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [comments, setComments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState({ name: '', description: '', accentColor: '#FF513F' });
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([
      apiRequest('/api/admin/overview'),
      apiRequest('/api/admin/users'),
      apiRequest('/api/admin/blogs'),
      apiRequest('/api/admin/comments'),
      apiRequest('/api/categories')
    ])
      .then(([ov, us, bl, cm, ct]) => {
        setMetrics(ov.metrics);
        setUsers(us.users || []);
        setBlogs(bl.blogs || []);
        setComments(cm.comments || []);
        setCategories(ct.categories || []);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateUser = async (id, patch) => {
    try {
      await apiRequest(`/api/admin/users/${id}`, { method: 'PATCH', body: patch });
      showToast('User updated', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete user and all their posts?')) return;
    try {
      await apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' });
      showToast('User deleted', 'info');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const updateBlog = async (id, patch) => {
    try {
      await apiRequest(`/api/admin/blogs/${id}`, { method: 'PATCH', body: patch });
      showToast('Blog updated', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteBlog = async (id) => {
    if (!window.confirm('Delete this blog permanently?')) return;
    try {
      await apiRequest(`/api/admin/blogs/${id}`, { method: 'DELETE' });
      showToast('Blog deleted', 'info');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteComment = async (id) => {
    try {
      await apiRequest(`/api/admin/comments/${id}`, { method: 'DELETE' });
      showToast('Comment removed', 'info');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/categories', { method: 'POST', body: newCat });
      setNewCat({ name: '', description: '', accentColor: '#FF513F' });
      showToast('Category added', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Delete category?')) return;
    try {
      await apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' });
      showToast('Category removed', 'info');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading admin console..." />;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FF513F]">
            <Shield className="h-3.5 w-3.5" /> Protected Admin Access
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold">Admin Dashboard</h1>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex justify-between text-xs uppercase text-[#AAB2C0]">
            <span>Total Users</span> <Users className="h-4 w-4 text-[#FF805F]" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{metrics?.totalUsers || 0}</div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <div className="flex justify-between text-xs uppercase text-[#AAB2C0]">
            <span>Total Blogs</span> <BookOpen className="h-4 w-4 text-[#FF513F]" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{metrics?.totalBlogs || 0}</div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <div className="flex justify-between text-xs uppercase text-[#AAB2C0]">
            <span>Published Posts</span> <BookOpen className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{metrics?.totalPublished || 0}</div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <div className="flex justify-between text-xs uppercase text-[#AAB2C0]">
            <span>Total Comments</span> <MessageSquare className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{metrics?.totalComments || 0}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'users', label: 'User Management' },
          { id: 'blogs', label: 'Blog Management' },
          { id: 'comments', label: 'Comment Management' },
          { id: 'categories', label: 'Manage Categories' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              tab === t.id ? 'bg-gradient-to-r from-[#FF513F] to-[#FF805F] text-white' : 'bg-white/5 text-[#AAB2C0] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="glass-card overflow-x-auto rounded-3xl p-6">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-[#AAB2C0]">
              <tr>
                <th className="py-3 pr-4">Username</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Posts</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3 pr-4 font-semibold">{u.username}</td>
                  <td className="py-3 pr-4 text-[#AAB2C0]">{u.email}</td>
                  <td className="py-3 pr-4">{u.role}</td>
                  <td className="py-3 pr-4">{u.status}</td>
                  <td className="py-3 pr-4">{u.postsCount}</td>
                  <td className="flex flex-wrap gap-2 py-3">
                    <button
                      type="button"
                      onClick={() => updateUser(u._id, { role: u.role === 'admin' ? 'user' : 'admin' })}
                      className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20"
                    >
                      {u.role === 'admin' ? 'Set User' : 'Set Admin'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateUser(u._id, { status: u.status === 'active' ? 'suspended' : 'active' })}
                      className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20"
                    >
                      {u.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteUser(u._id)}
                      className="rounded-full bg-[#FF513F]/20 px-3 py-1 text-xs text-[#ffb09c]"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'blogs' && (
        <div className="glass-card overflow-x-auto rounded-3xl p-6">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-[#AAB2C0]">
              <tr>
                <th className="py-3 pr-4">Title</th>
                <th className="py-3 pr-4">Author</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Featured</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {blogs.map((b) => (
                <tr key={b._id}>
                  <td className="py-3 pr-4 font-semibold">
                    <Link to={`/blog/${b._id}`} className="hover:text-[#FF805F]">{b.title}</Link>
                  </td>
                  <td className="py-3 pr-4 text-[#AAB2C0]">{b.authorId?.username}</td>
                  <td className="py-3 pr-4">{b.status}</td>
                  <td className="py-3 pr-4">{b.featured ? '★ Featured' : 'Standard'}</td>
                  <td className="flex flex-wrap gap-2 py-3">
                    <button
                      type="button"
                      onClick={() => updateBlog(b._id, { featured: !b.featured })}
                      className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20"
                    >
                      {b.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBlog(b._id, { status: b.status === 'published' ? 'draft' : 'published' })}
                      className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20"
                    >
                      {b.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBlog(b._id)}
                      className="rounded-full bg-[#FF513F]/20 px-3 py-1 text-xs text-[#ffb09c]"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'comments' && (
        <div className="glass-card overflow-x-auto rounded-3xl p-6">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-[#AAB2C0]">
              <tr>
                <th className="py-3 pr-4">User</th>
                <th className="py-3 pr-4">Comment</th>
                <th className="py-3 pr-4">Blog</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {comments.map((c) => (
                <tr key={c._id}>
                  <td className="py-3 pr-4 font-semibold">{c.userId?.username}</td>
                  <td className="max-w-md py-3 pr-4 text-[#AAB2C0]">{c.content}</td>
                  <td className="py-3 pr-4 text-[#FF805F]">{c.blogId?.title}</td>
                  <td className="py-3 pr-4 text-xs text-[#AAB2C0]">{formatDate(c.createdAt)}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => deleteComment(c._id)}
                      className="rounded-full bg-[#FF513F]/20 px-3 py-1 text-xs text-[#ffb09c]"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'categories' && (
        <div className="glass-card space-y-6 rounded-3xl p-6">
          <form onSubmit={addCategory} className="grid gap-3 md:grid-cols-[1fr_1.5fr_auto_auto]">
            <input
              type="text"
              required
              value={newCat.name}
              onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
              placeholder="New category name"
              className="input-glass"
            />
            <input
              type="text"
              value={newCat.description}
              onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
              placeholder="Short description"
              className="input-glass"
            />
            <input
              type="color"
              value={newCat.accentColor}
              onChange={(e) => setNewCat({ ...newCat, accentColor: e.target.value })}
              className="h-12 w-14 cursor-pointer rounded-xl bg-transparent"
            />
            <button type="submit" className="btn-coral px-5 py-2.5 text-sm">
              <FolderTree className="h-4 w-4" /> Add Category
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <div key={c._id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#111B30]/70 p-4">
                <div>
                  <div className="font-semibold text-white">{c.name}</div>
                  <div className="text-xs text-[#AAB2C0]">{c.postCount} posts</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCategory(c._id)}
                  className="rounded-full bg-[#FF513F]/20 px-3 py-1 text-xs text-[#ffb09c]"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
