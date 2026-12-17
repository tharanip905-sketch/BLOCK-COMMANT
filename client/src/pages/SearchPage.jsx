import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import BlogCard from '../components/BlogCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'latest');
  const [categories, setCategories] = useState([]);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest('/api/categories').then((r) => setCategories(r.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (query.trim()) qs.set('search', query.trim());
    if (category !== 'all') qs.set('category', category);
    qs.set('sort', sort);
    qs.set('limit', '18');

    apiRequest(`/api/blogs?${qs.toString()}`)
      .then((res) => {
        setResults(res.blogs || []);
        setTotal(res.total || 0);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [query, category, sort, showToast]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (query.trim()) next.q = query.trim();
    if (category !== 'all') next.category = category;
    if (sort !== 'latest') next.sort = sort;
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Instant Discovery</span>
        <h1 className="mt-1 font-display text-4xl font-bold">Search Results</h1>
      </div>

      <form onSubmit={handleSubmit} className="glass-card mb-8 grid gap-3 rounded-3xl p-5 md:grid-cols-[1fr_200px_180px_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#AAB2C0]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, content, tags, or author..."
            className="input-glass pl-11"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-glass">
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-glass">
          <option value="latest">Latest</option>
          <option value="popular">Most Viewed</option>
          <option value="most_liked">Most Liked</option>
        </select>
        <button type="submit" className="btn-coral">Search</button>
      </form>

      <div className="mb-6 flex items-center justify-between text-sm text-[#AAB2C0]">
        <span>
          Found <strong className="text-white">{total}</strong> {total === 1 ? 'result' : 'results'}
          {query.trim() ? ` for "${query.trim()}"` : ''}
        </span>
      </div>

      {loading ? (
        <LoadingSpinner label="Searching database..." />
      ) : results.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center">
          <h2 className="font-display text-xl font-bold">No matching stories found</h2>
          <p className="mt-2 text-sm text-[#AAB2C0]">
            Try searching another keyword, author username, or reset your category filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {results.map((b) => <BlogCard key={b._id} blog={b} />)}
        </div>
      )}
    </div>
  );
}
