import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function EditBlogPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [status, setStatus] = useState('published');
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([apiRequest('/api/categories'), apiRequest(`/api/blogs/${id}?noView=1`)])
      .then(([cRes, bRes]) => {
        setCategories(cRes.categories || []);
        const b = bRes.blog;
        if (String(b.authorId?._id || b.authorId) !== String(user?._id)) {
          setForbidden(true);
          return;
        }
        setTitle(b.title);
        setDescription(b.description);
        setContent(b.content);
        setCategory(b.category?._id || b.category || '');
        setTags((b.tags || []).join(', '));
        setCoverImage(b.coverImage || '');
        setStatus(b.status || 'published');
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, user, showToast]);

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiRequest('/api/upload', { method: 'POST', body: fd });
      setCoverImage(res.url);
      showToast('Cover image replaced!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSave = async (nextStatus) => {
    setSaving(true);
    try {
      await apiRequest(`/api/blogs/${id}`, {
        method: 'PUT',
        body: { title, description, content, category, tags, coverImage, status: nextStatus }
      });
      showToast('Changes saved!', 'success');
      navigate(`/blog/${id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading blog details..." />;
  if (forbidden) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="glass-card rounded-3xl p-10">
          <h1 className="font-display text-2xl font-bold">Access Restricted</h1>
          <p className="mt-2 text-sm text-[#AAB2C0]">Only the original author can edit this post.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="glass-card rounded-3xl p-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Edit Story</span>
        <h1 className="mt-1 mb-6 font-display text-3xl font-bold">Edit Blog</h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave(status);
          }}
          className="space-y-5"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Blog Title</label>
            <input type="text" required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} className="input-glass" />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Description</label>
            <input type="text" required minLength={10} value={description} onChange={(e) => setDescription(e.target.value)} className="input-glass" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-glass">
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Tags</label>
              <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} className="input-glass" />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-[#AAB2C0]">Cover Image</label>
            <div className="flex flex-wrap items-center gap-4">
              <img src={coverImage || '/covers/cover-glass.svg'} alt="Cover" className="h-20 w-32 rounded-xl object-cover" />
              <label className="btn-glass cursor-pointer px-4 py-2 text-xs">
                <Upload className="h-4 w-4" /> Replace Cover Image
                <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Article Content</label>
            <textarea required minLength={20} rows={12} value={content} onChange={(e) => setContent(e.target.value)} className="input-glass font-mono text-sm" />
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" disabled={saving} onClick={() => handleSave('draft')} className="btn-glass">
              Save as Draft
            </button>
            <button type="button" disabled={saving} onClick={() => handleSave('published')} className="btn-coral">
              {saving ? 'Saving...' : 'Update Published Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
