import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Heart, MessageSquare } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import BlogCard from '../components/BlogCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function TrendingPage() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/blogs/trending')
      .then(setData)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) return <LoadingSpinner label="Calculating trending rankings..." />;

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FF513F]">
          <Flame className="h-4 w-4" /> Real-Time Leaderboard
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold">Trending Blogs</h1>
        <p className="mt-2 text-[#AAB2C0]">Ranked from live views, likes, and community comments.</p>
      </div>

      <section>
        <h2 className="mb-6 font-display text-2xl font-bold">Popular Articles</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(data?.popular || []).map((b) => <BlogCard key={b._id} blog={b} />)}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold">
            <Heart className="h-5 w-5 text-[#FF513F]" /> Most Liked Posts
          </h2>
          <div className="space-y-3">
            {(data?.mostLiked || []).map((b) => (
              <Link
                key={b._id}
                to={`/blog/${b._id}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#111B30]/60 p-4 transition hover:border-[#FF513F]/45"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-white">{b.title}</div>
                  <div className="text-xs text-[#AAB2C0]">by {b.authorId?.username}</div>
                </div>
                <span className="shrink-0 rounded-full bg-[#FF513F]/20 px-3 py-1 text-xs font-bold text-[#ffb09c]">
                  {b.likesCount} likes
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold">
            <MessageSquare className="h-5 w-5 text-[#FF805F]" /> Most Commented Posts
          </h2>
          <div className="space-y-3">
            {(data?.mostCommented || []).map((b) => (
              <Link
                key={b._id}
                to={`/blog/${b._id}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#111B30]/60 p-4 transition hover:border-[#FF805F]/45"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-white">{b.title}</div>
                  <div className="text-xs text-[#AAB2C0]">by {b.authorId?.username}</div>
                </div>
                <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
                  {b.commentsCount} comments
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-5 font-display text-2xl font-bold">Trending Categories</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.trendingCategories || []).map((c) => (
            <Link
              key={c._id}
              to={`/explore?category=${encodeURIComponent(c.slug)}`}
              className="glass-card glass-interactive rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold">{c.name}</span>
                <span className="text-xs text-[#FF805F]">{Number(c.totalViews).toLocaleString()} views</span>
              </div>
              <p className="mt-1.5 text-xs text-[#AAB2C0]">{c.postCount} published posts</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-5 font-display text-2xl font-bold">Popular Authors</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(data?.popularAuthors || []).map((a) => (
            <Link key={a._id} to={`/author/${a._id}`} className="glass-card glass-interactive rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <img
                  src={a.profileImage || '/covers/avatar-marcus.svg'}
                  alt={a.username}
                  className="h-12 w-12 rounded-full border border-white/20 object-cover"
                />
                <div>
                  <div className="font-bold text-white">{a.username}</div>
                  <div className="text-xs text-[#FF805F]">{a.postsCount} stories</div>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-xs text-[#AAB2C0]">{a.bio}</p>
              <div className="mt-4 flex justify-between border-t border-white/10 pt-3 text-xs text-[#AAB2C0]">
                <span>{Number(a.totalViews).toLocaleString()} reads</span>
                <span>{a.totalLikes} likes</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
