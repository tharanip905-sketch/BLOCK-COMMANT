import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Eye } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import MarkdownContent from '../components/MarkdownContent.jsx';

const PRESET_COVERS = [
  '/covers/cover-glass.svg',
  '/covers/cover-caustics.svg',
  '/covers/cover-ai.svg',
  '/covers/cover-dashboard.svg',
  '/covers/cover-color.svg',
  '/covers/cover-lifestyle.svg',
  '/covers/cover-business.svg',
  '/covers/cover-education.svg'
];

export default function CreateBlogPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [coverImage, setCoverImage] = useState(PRESET_COVERS[0]);
  const [previewMode, setPreviewMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest('/api/categories').then((res) => {
      const cats = res.categories || [];
      setCategories(cats);
      if (cats.length) setCategory(cats[0]._id);
    });
  }, []);

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiRequest('/api/upload', { method: 'POST', body: fd });
      setCoverImage(res.url);
      showToast('Cover image uploaded!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (status) => {
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/blogs', {
        method: 'POST',
        body: { title, description, content, category, tags, coverImage, status }
      });
      showToast(status === 'draft' ? 'Saved as draft' : 'Blog published!', 'success');
      navigate(status === 'draft' ? '/my-posts' : `/blog/${res.blog._id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="glass-card rounded-3xl p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Writer Studio</span>
            <h1 className="mt-1 font-display text-3xl font-bold">Create Blog</h1>
          </div>
          <button type="button" onClick={() => setPreviewMode((v) => !v)} className="btn-glass px-4 py-2 text-xs">
            <Eye className="h-4 w-4" /> {previewMode ? 'Edit Mode' : 'Preview Story'}
          </button>
        </div>

        {previewMode ? (
          <div className="space-y-6">
            <img src={coverImage} alt={title} className="aspect-[16/8.5] w-full rounded-2xl object-cover" />
            <h2 className="font-display text-3xl font-bold">{title || 'Untitled Story'}</h2>
            <p className="text-[#AAB2C0]">{description}</p>
            <MarkdownContent content={content || '*No content written yet.*'} />
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit('published');
            }}
            className="space-y-5"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Blog Title</label>
              <input
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a compelling headline..."
                className="input-glass"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Short Description</label>
              <input
                type="text"
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="One-sentence hook for readers..."
                className="input-glass"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-glass">
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="design, react, glassmorphism"
                  className="input-glass"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#AAB2C0]">Cover Image</label>
              <div className="flex flex-wrap items-center gap-4">
                <img src={coverImage} alt="Cover preview" className="h-20 w-32 rounded-xl border border-white/15 object-cover" />
                <label className="btn-glass cursor-pointer px-4 py-2 text-xs">
                  <Upload className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload Image'}
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                </label>
                <select value={coverImage} onChange={(e) => setCoverImage(e.target.value)} className="input-glass max-w-xs py-2 text-xs">
                  {PRESET_COVERS.map((c) => <option key={c} value={c}>{c.split('/').pop()}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">
                Article Content (Markdown &amp; Rich Formatting)
              </label>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {[
                  { label: 'H2', ins: '\n## Heading\n' },
                  { label: 'Bold', ins: '**bold text**' },
                  { label: 'Quote', ins: '\n> Quote here\n' },
                  { label: 'Code', ins: '\n```js\nconsole.log("BlogSphere");\n```\n' },
                  { label: 'List', ins: '\n- Point one\n- Point two\n' }
                ].map((tool) => (
                  <button
                    key={tool.label}
                    type="button"
                    onClick={() => setContent((c) => c + tool.ins)}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-[#AAB2C0] hover:text-white"
                  >
                    + {tool.label}
                  </button>
                ))}
              </div>
              <textarea
                required
                minLength={20}
                rows={12}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your full story here..."
                className="input-glass font-mono text-sm"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button type="button" disabled={submitting} onClick={() => handleSubmit('draft')} className="btn-glass">
                Save Draft
              </button>
              <button type="submit" disabled={submitting} className="btn-coral">
                {submitting ? 'Publishing...' : 'Publish Blog'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
