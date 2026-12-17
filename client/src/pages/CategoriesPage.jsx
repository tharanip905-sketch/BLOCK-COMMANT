import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import BlogCard from '../components/BlogCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function CategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [activeSlug, setActiveSlug] = useState('');
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(false);

  useEffect(() => {
    apiRequest('/api/categories')
      .then((res) => {
        const list = res.categories || [];
        setCategories(list);
        if (list.length > 0) setActiveSlug(list[0].slug);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  useEffect(() => {
    if (!activeSlug) return;
    setLoadingPosts(true);
    apiRequest(`/api/blogs?category=${encodeURIComponent(activeSlug)}&limit=12`)
      .then((res) => setBlogs(res.blogs || []))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoadingPosts(false));
  }, [activeSlug, showToast]);

  if (loading) return <LoadingSpinner label="Loading categories..." />;

  const activeCategory = categories.find((c) => c.slug === activeSlug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Curated Disciplines</span>
        <h1 className="mt-1 font-display text-4xl font-bold">Categories</h1>
        <p className="mt-2 text-[#AAB2C0]">
          Select any category below to inspect its published articles.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((c) => {
          const isActive = c.slug === activeSlug;
          return (
            <button
              key={c._id}
              type="button"
              onClick={() => setActiveSlug(c.slug)}
              className={`glass-card glass-interactive rounded-2xl p-5 text-left ${
                isActive ? 'border-[#FF513F] bg-[#FF513F]/15' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: c.accentColor || '#FF513F', boxShadow: `0 0 12px ${c.accentColor || '#FF513F'}` }}
                />
                <span className="text-xs text-[#AAB2C0]">{c.postCount} posts</span>
              </div>
              <h2 className="mt-3 font-display text-lg font-bold text-white">{c.name}</h2>
              <p className="mt-1 line-clamp-2 text-xs text-[#AAB2C0]">{c.description}</p>
            </button>
          );
        })}
      </div>

      <section className="mt-12">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-bold">
            {activeCategory ? `${activeCategory.name} Articles` : 'Category Articles'}
          </h2>
          <span className="text-sm text-[#AAB2C0]">{blogs.length} stories</span>
        </div>

        {loadingPosts ? (
          <LoadingSpinner label="Loading category stories..." />
        ) : blogs.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center text-[#AAB2C0]">
            No published articles in this category yet.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
          </div>
        )}
      </section>
    </div>
  );
}
