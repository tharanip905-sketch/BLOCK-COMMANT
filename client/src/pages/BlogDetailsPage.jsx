import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Bookmark, Share2, MessageSquare, Pencil, Trash2, Reply } from 'lucide-react';
import { apiRequest, formatDate } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import MarkdownContent from '../components/MarkdownContent.jsx';
import BlogCard from '../components/BlogCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function BlogDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([apiRequest(`/api/blogs/${id}`), apiRequest(`/api/comments/blog/${id}`)])
      .then(([bRes, cRes]) => {
        setBlog(bRes.blog);
        setRelated(bRes.related || []);
        setComments(cRes.comments || []);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const toggleLike = async () => {
    if (!user) return navigate('/login');
    try {
      const res = await apiRequest(`/api/blogs/${id}/like`, { method: 'POST' });
      setBlog((prev) => ({ ...prev, isLiked: res.liked, likesCount: res.likesCount }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleBookmark = async () => {
    if (!user) return navigate('/login');
    try {
      const res = await apiRequest(`/api/blogs/${id}/bookmark`, { method: 'POST' });
      setBlog((prev) => ({ ...prev, isBookmarked: res.bookmarked }));
      showToast(res.bookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Story link copied to clipboard!', 'success');
    } catch {
      showToast('Share URL ready in your browser address bar.', 'info');
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!newComment.trim()) return;
    try {
      const res = await apiRequest(`/api/comments/blog/${id}`, {
        method: 'POST',
        body: { content: newComment.trim() }
      });
      setComments((prev) => [...prev, res.comment]);
      setNewComment('');
      showToast('Comment added', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const submitReply = async (parentId) => {
    if (!user) return navigate('/login');
    if (!replyText.trim()) return;
    try {
      const res = await apiRequest(`/api/comments/blog/${id}`, {
        method: 'POST',
        body: { content: replyText.trim(), parentCommentId: parentId }
      });
      setComments((prev) => [...prev, res.comment]);
      setReplyTo(null);
      setReplyText('');
      showToast('Reply posted', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const saveEditComment = async (commentId) => {
    if (!editText.trim()) return;
    try {
      const res = await apiRequest(`/api/comments/${commentId}`, {
        method: 'PUT',
        body: { content: editText.trim() }
      });
      setComments((prev) => prev.map((c) => (c._id === commentId ? res.comment : c)));
      setEditingId(null);
      showToast('Comment updated', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteComment = async (commentId) => {
    try {
      await apiRequest(`/api/comments/${commentId}`, { method: 'DELETE' });
      setComments((prev) => prev.filter((c) => c._id !== commentId && c.parentCommentId !== commentId));
      showToast('Comment deleted', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Opening story..." />;
  if (!blog) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="glass-card rounded-3xl p-10">Story not found.</div>
      </div>
    );
  }

  const byParent = new Map();
  comments.forEach((c) => {
    const key = c.parentCommentId ? String(c.parentCommentId) : 'root';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(c);
  });

  const renderCommentNode = (c) => {
    const isOwner = user && String(user._id) === String(c.userId?._id || c.userId);
    const canDelete = isOwner || user?.role === 'admin';
    const children = byParent.get(String(c._id)) || [];

    return (
      <div key={c._id} className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <img
              src={c.userId?.profileImage || '/covers/avatar-marcus.svg'}
              alt={c.userId?.username || 'User'}
              className="h-9 w-9 rounded-full border border-white/20 object-cover"
            />
            <div>
              <div className="text-sm font-semibold text-white">{c.userId?.username || 'Member'}</div>
              <div className="text-xs text-[#AAB2C0]">{formatDate(c.createdAt)}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={() => {
                  setReplyTo(replyTo === c._id ? null : c._id);
                  setReplyText('');
                }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#AAB2C0] hover:bg-white/10 hover:text-white"
              >
                <Reply className="h-3.5 w-3.5" /> Reply
              </button>
            )}
            {isOwner && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(c._id);
                  setEditText(c.content);
                }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#AAB2C0] hover:bg-white/10 hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => deleteComment(c._id)}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#ff8f82] hover:bg-[#FF513F]/20"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            )}
          </div>
        </div>

        {editingId === c._id ? (
          <div className="mt-3 space-y-2">
            <textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="input-glass text-sm" rows={2} />
            <div className="flex gap-2">
              <button type="button" onClick={() => saveEditComment(c._id)} className="btn-coral px-4 py-1.5 text-xs">
                Save
              </button>
              <button type="button" onClick={() => setEditingId(null)} className="btn-glass px-4 py-1.5 text-xs">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-[#E2E6EF]">{c.content}</p>
        )}

        {replyTo === c._id && (
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your reply..."
              className="input-glass py-2 text-sm"
            />
            <button type="button" onClick={() => submitReply(c._id)} className="btn-coral px-4 py-2 text-xs">
              Reply
            </button>
          </div>
        )}

        {children.length > 0 && (
          <div className="mt-4 space-y-3 border-l border-[#FF805F]/35 pl-4">
            {children.map(renderCommentNode)}
          </div>
        )}
      </div>
    );
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <img
        src={blog.coverImage || '/covers/cover-glass.svg'}
        alt={blog.title}
        className="mb-8 aspect-[16/8.5] w-full rounded-3xl border border-white/15 object-cover shadow-2xl"
      />

      <div className="flex flex-wrap items-center gap-3 text-sm text-[#AAB2C0]">
        <span className="rounded-full border border-[#FF513F]/35 bg-[#FF513F]/15 px-3.5 py-1 text-xs font-semibold text-[#ffb09c]">
          {blog.category?.name || 'Editorial'}
        </span>
        <span>{formatDate(blog.createdAt)}</span>
        <span>·</span>
        <span>{blog.readTime || 4} min read</span>
        <span>·</span>
        <span>{blog.views} views</span>
      </div>

      <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-5xl">{blog.title}</h1>
      <p className="mt-3 text-lg text-[#AAB2C0]">{blog.description}</p>

      <div className="glass-card my-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <Link to={`/author/${blog.authorId?._id}`} className="flex items-center gap-3">
          <img
            src={blog.authorId?.profileImage || '/covers/avatar-marcus.svg'}
            alt={blog.authorId?.username}
            className="h-12 w-12 rounded-full border border-white/20 object-cover"
          />
          <div>
            <div className="font-bold text-white">{blog.authorId?.username}</div>
            <div className="text-xs text-[#AAB2C0]">View author profile</div>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLike}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              blog.isLiked ? 'border-[#FF513F] bg-[#FF513F]/20 text-white' : 'border-white/15 bg-white/5 text-[#AAB2C0] hover:text-white'
            }`}
          >
            <Heart className="h-4 w-4" /> {blog.likesCount || 0}
          </button>
          <button
            type="button"
            onClick={toggleBookmark}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              blog.isBookmarked ? 'border-[#FF805F] bg-[#FF805F]/20 text-white' : 'border-white/15 bg-white/5 text-[#AAB2C0] hover:text-white'
            }`}
          >
            <Bookmark className="h-4 w-4" /> {blog.isBookmarked ? 'Saved' : 'Bookmark'}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-[#AAB2C0] transition hover:text-white"
          >
            <Share2 className="h-4 w-4" /> Share
          </button>
        </div>
      </div>

      <MarkdownContent content={blog.content} />

      {blog.tags?.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {blog.tags.map((tag) => (
            <Link
              key={tag}
              to={`/search?q=${encodeURIComponent(tag)}`}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-[#AAB2C0] hover:text-white"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      {/* Comment System */}
      <section className="mt-14 border-t border-white/10 pt-10">
        <h2 className="mb-6 flex items-center gap-2 font-display text-2xl font-bold">
          <MessageSquare className="h-6 w-6 text-[#FF805F]" /> Comments ({comments.length})
        </h2>

        {user ? (
          <form onSubmit={submitComment} className="glass-card mb-6 rounded-2xl p-5">
            <textarea
              required
              rows={3}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your perspective on this story..."
              className="input-glass"
            />
            <div className="mt-3 flex justify-end">
              <button type="submit" className="btn-coral px-5 py-2 text-sm">Post Comment</button>
            </div>
          </form>
        ) : (
          <div className="glass-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
            <span className="text-sm text-[#AAB2C0]">Sign in to join the discussion, reply, and manage your comments.</span>
            <Link to="/login" className="btn-coral px-5 py-2 text-sm">Login to Comment</Link>
          </div>
        )}

        <div className="space-y-4">
          {(byParent.get('root') || []).length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#AAB2C0]">
              No comments yet. Be the first to respond.
            </div>
          ) : (
            (byParent.get('root') || []).map(renderCommentNode)
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-bold">Related Articles</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => <BlogCard key={r._id} blog={r} />)}
          </div>
        </section>
      )}
    </article>
  );
}
