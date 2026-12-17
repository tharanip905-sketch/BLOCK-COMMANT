import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, ArrowRight } from 'lucide-react';
import { formatDate } from '../api/client.js';

export default function BlogCard({ blog }) {
  const author = blog.authorId || {};
  const category = blog.category || {};

  return (
    <article className="glass-card glass-interactive flex flex-col overflow-hidden rounded-3xl">
      <Link to={`/blog/${blog._id}`} className="relative aspect-[16/10] overflow-hidden bg-[#111B30]">
        <img
          src={blog.coverImage || '/covers/cover-glass.svg'}
          alt={blog.title}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-[#080F20]/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
          {category.name || 'Editorial'}
        </span>
        {blog.featured && (
          <span className="absolute right-3.5 top-3.5 rounded-full bg-gradient-to-r from-[#FF513F] to-[#FF805F] px-3 py-1 text-xs font-bold text-white shadow-lg">
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <Link to={`/blog/${blog._id}`} className="group">
          <h3 className="font-display text-xl font-bold leading-snug text-[#F5F5F5] transition-colors group-hover:text-[#FF805F]">
            {blog.title}
          </h3>
        </Link>

        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-[#AAB2C0]">
          {blog.description}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <Link to={`/author/${author._id || ''}`} className="flex min-w-0 items-center gap-2.5">
            <img
              src={author.profileImage || '/covers/avatar-marcus.svg'}
              alt={author.username || 'Author'}
              className="h-9 w-9 shrink-0 rounded-full border border-white/20 object-cover"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-white">{author.username || 'Creator'}</div>
              <div className="text-xs text-[#AAB2C0]">
                {formatDate(blog.createdAt)} · {blog.readTime || 4} min
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1 text-xs text-[#AAB2C0] sm:inline-flex">
              <Heart className="h-3.5 w-3.5 text-[#FF513F]" /> {blog.likesCount ?? blog.likes?.length ?? 0}
            </span>
            <span className="hidden items-center gap-1 text-xs text-[#AAB2C0] sm:inline-flex">
              <MessageSquare className="h-3.5 w-3.5 text-[#FF805F]" /> {blog.commentsCount ?? 0}
            </span>
            <Link
              to={`/blog/${blog._id}`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#FF805F] transition hover:text-white"
            >
              Read More <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
