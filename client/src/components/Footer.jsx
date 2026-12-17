import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Footer() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/newsletter', { method: 'POST', body: { email } });
      showToast(res.message || 'Subscribed to BlogSphere!', 'success');
      setEmail('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="mt-20 border-t border-white/10 bg-gradient-to-b from-[#111B30]/40 to-[#080F20] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-bold">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#FF805F] to-[#FF513F] shadow-[0_0_20px_rgba(255,81,63,0.45)]">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white/90" />
              </span>
              <span>
                Blog<span className="text-[#FF805F]">Sphere</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#AAB2C0]">
              Create. Share. Connect. A dark-luxury publishing studio crafted for modern storytellers and curious minds.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">Discover</h4>
            <ul className="space-y-2 text-sm text-[#AAB2C0]">
              <li><Link to="/explore" className="hover:text-[#FF805F]">Explore Blogs</Link></li>
              <li><Link to="/categories" className="hover:text-[#FF805F]">Categories</Link></li>
              <li><Link to="/trending" className="hover:text-[#FF805F]">Trending Stories</Link></li>
              <li><Link to="/search" className="hover:text-[#FF805F]">Search</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">Studio &amp; Support</h4>
            <ul className="space-y-2 text-sm text-[#AAB2C0]">
              <li><Link to="/dashboard" className="hover:text-[#FF805F]">User Dashboard</Link></li>
              <li><Link to="/my-posts" className="hover:text-[#FF805F]">My Posts</Link></li>
              <li><Link to="/create-blog" className="hover:text-[#FF805F]">Create Blog</Link></li>
              <li><Link to="/about" className="hover:text-[#FF805F]">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#FF805F]">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">Newsletter</h4>
            <p className="mb-3 text-sm text-[#AAB2C0]">
              Get weekly curated essays and creator highlights delivered to your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-glass py-2.5 text-sm"
              />
              <button type="submit" disabled={submitting} className="btn-coral shrink-0 px-4 py-2.5 text-sm">
                {submitting ? '...' : 'Join'}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#AAB2C0]">
          <span>&copy; {new Date().getFullYear()} BlogSphere. Create. Share. Connect.</span>
          <span>Powered by React, Express, MongoDB &amp; Glassmorphism.</span>
        </div>
      </div>
    </footer>
  );
}
