import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Flame, Clock, BookOpen, Users, Eye } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import Hero3DCanvas from '../components/Hero3DCanvas.jsx';
import BlogCard from '../components/BlogCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function HomePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    Promise.all([
      apiRequest('/api/blogs/stats'),
      apiRequest('/api/blogs?featured=true&limit=3'),
      apiRequest('/api/blogs?sort=latest&limit=3'),
      apiRequest('/api/blogs?sort=trending&limit=3')
    ])
      .then(([s, f, l, t]) => {
        setStats(s);
        setFeatured(f.blogs || []);
        setLatest(l.blogs || []);
        setTrending(t.blogs || []);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const submitNewsletter = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/newsletter', { method: 'POST', body: { email: newsletterEmail } });
      showToast(res.message, 'success');
      setNewsletterEmail('');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="mx-auto flex min-h-[calc(100vh-74px)] max-w-7xl flex-col justify-between gap-10 px-4 py-10 sm:px-6 lg:py-14">
        <div className="my-auto grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#FF805F]/35 bg-[#FF513F]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#ffb09c]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF513F]" /> Create. Share. Connect.
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
              Every Story Deserves{' '}
              <span className="bg-gradient-to-r from-[#F5F5F5] via-[#FF805F] to-[#FF513F] bg-clip-text text-transparent">
                A Spotlight.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#AAB2C0] sm:text-lg">
              Publish luminous long-form essays, discover deep technical craft, and connect with creators across the globe inside a distraction-free dark luxury studio.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/explore" className="btn-coral">
                Explore Stories <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to={user ? '/create-blog' : '/register'} className="btn-glass">
                Start Writing
              </Link>
            </div>
          </div>

          <div className="relative h-[360px] sm:h-[460px] lg:h-[520px]">
            <div className="pointer-events-none absolute inset-10 rounded-full bg-radial from-[#FF513F]/30 to-transparent blur-3xl" />
            <Hero3DCanvas />
          </div>
        </div>

        {/* Live Community Statistics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="glass-card flex items-center justify-between rounded-2xl px-6 py-5">
            <div>
              <div className="font-display text-3xl font-bold text-white">
                {stats ? stats.publishedBlogs.toLocaleString() : '—'}
              </div>
              <div className="text-sm text-[#AAB2C0]">Published Stories</div>
            </div>
            <BookOpen className="h-7 w-7 text-[#FF513F]" />
          </div>
          <div className="glass-card flex items-center justify-between rounded-2xl px-6 py-5">
            <div>
              <div className="font-display text-3xl font-bold text-white">
                {stats ? stats.writers.toLocaleString() : '—'}
              </div>
              <div className="text-sm text-[#AAB2C0]">Active Writers</div>
            </div>
            <Users className="h-7 w-7 text-[#FF805F]" />
          </div>
          <div className="glass-card flex items-center justify-between rounded-2xl px-6 py-5">
            <div>
              <div className="font-display text-3xl font-bold text-white">
                {stats ? stats.totalViews.toLocaleString() : '—'}
              </div>
              <div className="text-sm text-[#AAB2C0]">Total Story Reads</div>
            </div>
            <Eye className="h-7 w-7 text-[#FF513F]" />
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading spotlight stories..." />
      ) : (
        <>
          {/* Featured Articles */}
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Editorial Picks</span>
                <h2 className="mt-1 font-display text-3xl font-bold">Featured Articles</h2>
              </div>
              <Link to="/explore" className="btn-glass px-5 py-2 text-sm">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((b) => <BlogCard key={b._id} blog={b} />)}
            </div>
          </section>

          {/* Latest Blogs */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">
                  <Clock className="h-3.5 w-3.5" /> Fresh Off The Press
                </span>
                <h2 className="mt-1 font-display text-3xl font-bold">Latest Blogs</h2>
              </div>
              <Link to="/explore?sort=latest" className="text-sm font-semibold text-[#FF805F] hover:text-white">
                Explore Latest →
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latest.map((b) => <BlogCard key={b._id} blog={b} />)}
            </div>
          </section>

          {/* Trending Stories */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FF513F]">
                  <Flame className="h-3.5 w-3.5" /> Most Read Now
                </span>
                <h2 className="mt-1 font-display text-3xl font-bold">Trending Stories</h2>
              </div>
              <Link to="/trending" className="text-sm font-semibold text-[#FF805F] hover:text-white">
                See Full Rankings →
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {trending.map((b) => <BlogCard key={b._id} blog={b} />)}
            </div>
          </section>
        </>
      )}

      {/* Newsletter Section */}
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="glass-card relative overflow-hidden rounded-3xl p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#FF513F]/25 blur-3xl" />
          <div className="relative z-10 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Weekly Dispatch</span>
            <h2 className="mt-2 font-display text-3xl font-bold">Stay Ahead of the Next Great Idea</h2>
            <p className="mt-3 text-[#AAB2C0]">
              Join readers receiving our curated digest of technology, design, programming, and human-centered essays.
            </p>
            <form onSubmit={submitNewsletter} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="input-glass"
              />
              <button type="submit" className="btn-coral shrink-0">Subscribe</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
