import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiRequest, formatDate } from '../api/client.js';
import BlogCard from '../components/BlogCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AuthorProfilePage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/api/users/author/${id}`)
      .then(setData)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  if (loading) return <LoadingSpinner label="Loading author profile..." />;
  if (!data?.author) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="glass-card rounded-3xl p-10">Author profile not found.</div>
      </div>
    );
  }

  const { author, blogs, totalPosts, totalLikes, totalViews } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="glass-card mb-12 flex flex-col items-start justify-between gap-6 rounded-3xl p-8 md:flex-row md:items-center">
        <div className="flex items-center gap-5">
          <img
            src={author.profileImage || '/covers/avatar-marcus.svg'}
            alt={author.username}
            className="h-20 w-20 rounded-full border-2 border-[#FF513F]/60 object-cover"
          />
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">BlogSphere Author</span>
            <h1 className="mt-1 font-display text-3xl font-bold">{author.username}</h1>
            <p className="mt-1 max-w-xl text-sm text-[#AAB2C0]">{author.bio}</p>
            <p className="mt-2 text-xs text-[#AAB2C0]">Member since {formatDate(author.createdAt)}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="rounded-2xl border border-white/10 bg-[#111B30]/70 px-5 py-3">
            <div className="font-display text-2xl font-bold text-white">{totalPosts}</div>
            <div className="text-xs text-[#AAB2C0]">Posts</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111B30]/70 px-5 py-3">
            <div className="font-display text-2xl font-bold text-white">{totalLikes}</div>
            <div className="text-xs text-[#AAB2C0]">Likes</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111B30]/70 px-5 py-3">
            <div className="font-display text-2xl font-bold text-white">{Number(totalViews).toLocaleString()}</div>
            <div className="text-xs text-[#AAB2C0]">Reads</div>
          </div>
        </div>
      </div>

      <h2 className="mb-6 font-display text-2xl font-bold">Published Articles by {author.username}</h2>
      {blogs.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center text-[#AAB2C0]">
          This author has not published any stories yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
        </div>
      )}
    </div>
  );
}
