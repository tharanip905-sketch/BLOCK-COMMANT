import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import BlogCard from '../components/BlogCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'latest');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/categories').then((r) => setCategories(r.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (search.trim()) qs.set('search', search.trim());
    if (category && category !== 'all') qs.set('category', category);
    qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('limit', '6');

    apiRequest(`/api/blogs?${qs.toString()}`)
      .then((res) => {
        setBlogs(res.blogs || []);
        setTotalPages(res.totalPages || 1);
        setTotal(res.total || 0);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [search, category, sort, page, showToast]);

  const applyFilter = (nextCat, nextSort, nextPage = 1) => {
    setCategory(nextCat);
    setSort(nextSort);
    setPage(nextPage);
    const next = {};
    if (search.trim()) next.search = search.trim();
    if (nextCat !== 'all') next.category = nextCat;
    if (nextSort !== 'latest') next.sort = nextSort;
    if (nextPage > 1) next.page = String(nextPage);
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Library</span>
        <h1 className="mt-1 font-display text-4xl font-bold">Explore Blogs</h1>
        <p className="mt-2 text-[#AAB2C0]">Browse {total} published stories across all disciplines.</p>
      </div>

      <div className="glass-card mb-8 space-y-4 rounded-3xl p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#AAB2C0]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search titles, tags, or topics..."
              className="input-glass rounded-full pl-11"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => applyFilter(category, e.target.value, 1)}
            className="input-glass md:w-48"
          >
            <option value="latest">Latest First</option>
            <option value="popular">Most Viewed</option>
            <option value="most_liked">Most Liked</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyFilter('all', sort, 1)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              category === 'all' ? 'bg-gradient-to-r from-[#FF513F] to-[#FF805F] text-white' : 'bg-white/5 text-[#AAB2C0] hover:text-white'
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => applyFilter(c.slug, sort, 1)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                category === c.slug ? 'bg-gradient-to-r from-[#FF513F] to-[#FF805F] text-white' : 'bg-white/5 text-[#AAB2C0] hover:text-white'
              }`}
            >
              {c.name} ({c.postCount})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Fetching published articles..." />
      ) : blogs.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center text-[#AAB2C0]">
          No published stories match your current filters.
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => applyFilter(category, sort, page - 1)}
                className="btn-glass px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-[#AAB2C0]">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => applyFilter(category, sort, page + 1)}
                className="btn-glass px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
