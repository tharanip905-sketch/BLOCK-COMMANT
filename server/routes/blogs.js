import express from 'express';
import mongoose from 'mongoose';
import { Blog } from '../models/Blog.js';
import { Category } from '../models/Category.js';
import { Comment } from '../models/Comment.js';
import { Bookmark } from '../models/Bookmark.js';
import { User } from '../models/User.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { calcReadTime } from '../seed.js';

const router = express.Router();

async function hydrateBlogs(blogs, currentUserId = null) {
  if (!blogs.length) return [];
  const blogIds = blogs.map((b) => b._id);

  const commentCounts = await Comment.aggregate([
    { $match: { blogId: { $in: blogIds } } },
    { $group: { _id: '$blogId', count: { $sum: 1 } } }
  ]);
  const countMap = new Map(commentCounts.map((c) => [String(c._id), c.count]));

  let bookmarkedSet = new Set();
  if (currentUserId) {
    const bookmarks = await Bookmark.find({ userId: currentUserId, blogId: { $in: blogIds } }).lean();
    bookmarkedSet = new Set(bookmarks.map((bk) => String(bk.blogId)));
  }

  return blogs.map((b) => {
    const obj = b.toObject ? b.toObject() : b;
    const likesArr = Array.isArray(obj.likes) ? obj.likes : [];
    return {
      ...obj,
      likesCount: likesArr.length,
      commentsCount: countMap.get(String(obj._id)) || 0,
      isLiked: currentUserId ? likesArr.some((id) => String(id) === String(currentUserId)) : false,
      isBookmarked: bookmarkedSet.has(String(obj._id))
    };
  });
}

// Public live platform statistics (real DB counts)
router.get('/stats', async (_req, res) => {
  try {
    const [publishedBlogs, totalUsers, totalComments, writersAgg, viewsAgg] = await Promise.all([
      Blog.countDocuments({ status: 'published' }),
      User.countDocuments({ status: 'active' }),
      Comment.countDocuments(),
      Blog.distinct('authorId', { status: 'published' }),
      Blog.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: null, totalViews: { $sum: '$views' }, totalLikes: { $sum: { $size: '$likes' } } } }
      ])
    ]);

    return res.json({
      publishedBlogs,
      writers: writersAgg.length,
      readers: totalUsers,
      totalComments,
      totalViews: viewsAgg[0]?.totalViews || 0,
      totalLikes: viewsAgg[0]?.totalLikes || 0
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Trending page aggregation (real DB data)
router.get('/trending', optionalAuth, async (req, res) => {
  try {
    const allPublished = await Blog.find({ status: 'published' })
      .populate('category', 'name slug accentColor')
      .populate('authorId', 'username profileImage bio')
      .lean();

    const hydrated = await hydrateBlogs(allPublished, req.user?._id);

    const popular = [...hydrated]
      .sort((a, b) => (b.views + b.likesCount * 40 + b.commentsCount * 30) - (a.views + a.likesCount * 40 + a.commentsCount * 30))
      .slice(0, 6);

    const mostLiked = [...hydrated]
      .sort((a, b) => b.likesCount - a.likesCount || b.views - a.views)
      .slice(0, 4);

    const mostCommented = [...hydrated]
      .sort((a, b) => b.commentsCount - a.commentsCount || b.views - a.views)
      .slice(0, 4);

    const trendingCategories = await Category.aggregate([
      {
        $lookup: {
          from: 'blogs',
          localField: '_id',
          foreignField: 'category',
          pipeline: [{ $match: { status: 'published' } }],
          as: 'blogs'
        }
      },
      {
        $project: {
          name: 1,
          slug: 1,
          accentColor: 1,
          description: 1,
          postCount: { $size: '$blogs' },
          totalViews: { $sum: '$blogs.views' }
        }
      },
      { $sort: { totalViews: -1, postCount: -1 } },
      { $limit: 6 }
    ]);

    const popularAuthors = await Blog.aggregate([
      { $match: { status: 'published' } },
      {
        $group: {
          _id: '$authorId',
          postsCount: { $sum: 1 },
          totalViews: { $sum: '$views' },
          totalLikes: { $sum: { $size: '$likes' } }
        }
      },
      { $sort: { totalViews: -1, totalLikes: -1 } },
      { $limit: 6 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'author'
        }
      },
      { $unwind: '$author' },
      {
        $project: {
          _id: '$author._id',
          username: '$author.username',
          profileImage: '$author.profileImage',
          bio: '$author.bio',
          postsCount: 1,
          totalViews: 1,
          totalLikes: 1
        }
      }
    ]);

    return res.json({ popular, mostLiked, mostCommented, trendingCategories, popularAuthors });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Authenticated user's own blogs (published & drafts)
router.get('/my', requireAuth, async (req, res) => {
  try {
    const status = req.query.status;
    const sort = req.query.sort || 'newest';
    const filter = { authorId: req.user._id };
    if (status === 'published' || status === 'draft') filter.status = status;

    let sortObj = { updatedAt: -1 };
    if (sort === 'oldest') sortObj = { updatedAt: 1 };
    if (sort === 'views') sortObj = { views: -1 };

    const blogs = await Blog.find(filter)
      .sort(sortObj)
      .populate('category', 'name slug accentColor')
      .populate('authorId', 'username profileImage')
      .lean();

    const hydrated = await hydrateBlogs(blogs, req.user._id);
    return res.json({ blogs: hydrated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Authenticated user's bookmarked blogs
router.get('/saved', requireAuth, async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    const ids = bookmarks.map((b) => b.blogId);
    const blogs = await Blog.find({ _id: { $in: ids }, status: 'published' })
      .populate('category', 'name slug accentColor')
      .populate('authorId', 'username profileImage')
      .lean();
    const hydrated = await hydrateBlogs(blogs, req.user._id);
    return res.json({ blogs: hydrated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Explore / Search / Filter / Paginate published blogs
router.get('/', optionalAuth, async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const categorySlug = String(req.query.category || '').trim();
    const authorId = String(req.query.authorId || '').trim();
    const sort = String(req.query.sort || 'latest');
    const featured = req.query.featured === 'true' || req.query.featured === '1';
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(48, Math.max(1, Number(req.query.limit || 9)));

    const filter = { status: 'published' };
    if (featured) filter.featured = true;

    if (categorySlug && categorySlug !== 'all') {
      const cat = await Category.findOne({ slug: categorySlug });
      if (cat) filter.category = cat._id;
      else return res.json({ blogs: [], total: 0, page, totalPages: 1 });
    }

    if (authorId && mongoose.isValidObjectId(authorId)) {
      filter.authorId = authorId;
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const matchingUsers = await User.find({ username: regex }).select('_id').lean();
      const authorIds = matchingUsers.map((u) => u._id);
      filter.$or = [
        { title: regex },
        { description: regex },
        { content: regex },
        { tags: regex },
        ...(authorIds.length ? [{ authorId: { $in: authorIds } }] : [])
      ];
    }

    let sortSpec = { createdAt: -1 };
    if (sort === 'oldest') sortSpec = { createdAt: 1 };
    if (sort === 'popular' || sort === 'trending') sortSpec = { views: -1, createdAt: -1 };

    const total = await Blog.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    let blogs = await Blog.find(filter)
      .sort(sortSpec)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('category', 'name slug accentColor')
      .populate('authorId', 'username profileImage bio')
      .lean();

    const hydrated = await hydrateBlogs(blogs, req.user?._id);
    if (sort === 'most_liked') {
      hydrated.sort((a, b) => b.likesCount - a.likesCount);
    }

    return res.json({ blogs: hydrated, total, page, totalPages });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Single blog details + related articles
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'Blog post not found.' });
    }

    const blog = await Blog.findById(id)
      .populate('category', 'name slug accentColor')
      .populate('authorId', 'username profileImage bio createdAt');

    if (!blog) return res.status(404).json({ error: 'Blog post not found.' });

    const isOwnerOrAdmin =
      req.user &&
      (String(blog.authorId._id) === String(req.user._id) || req.user.role === 'admin');

    if (blog.status !== 'published' && !isOwnerOrAdmin) {
      return res.status(403).json({ error: 'This draft is private.' });
    }

    if (blog.status === 'published' && req.query.noView !== '1') {
      blog.views += 1;
      await blog.save();
    }

    const [hydrated] = await hydrateBlogs([blog], req.user?._id);

    const relatedRaw = await Blog.find({
      _id: { $ne: blog._id },
      status: 'published',
      category: blog.category._id
    })
      .sort({ views: -1 })
      .limit(3)
      .populate('category', 'name slug accentColor')
      .populate('authorId', 'username profileImage')
      .lean();

    const related = await hydrateBlogs(relatedRaw, req.user?._id);
    return res.json({ blog: hydrated, related });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Create blog (authenticated)
router.post('/', requireAuth, async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const description = String(req.body.description || '').trim();
    const content = String(req.body.content || '').trim();
    const coverImage = String(req.body.coverImage || '/covers/cover-glass.svg').trim();
    const categoryId = req.body.category;
    const status = req.body.status === 'draft' ? 'draft' : 'published';
    const rawTags = Array.isArray(req.body.tags)
      ? req.body.tags
      : String(req.body.tags || '').split(',');
    const tags = rawTags.map((t) => String(t).trim()).filter(Boolean);

    if (title.length < 3) return res.status(400).json({ error: 'Title must be at least 3 characters.' });
    if (description.length < 10) return res.status(400).json({ error: 'Description must be at least 10 characters.' });
    if (content.length < 20) return res.status(400).json({ error: 'Article content must be at least 20 characters.' });
    if (!mongoose.isValidObjectId(categoryId)) {
      return res.status(400).json({ error: 'Please select a valid category.' });
    }

    const blog = await Blog.create({
      title,
      description,
      content,
      coverImage,
      category: categoryId,
      tags,
      authorId: req.user._id,
      status,
      readTime: calcReadTime(content)
    });

    const populated = await Blog.findById(blog._id)
      .populate('category', 'name slug accentColor')
      .populate('authorId', 'username profileImage');

    return res.status(201).json({ blog: populated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Edit blog (original author only, per PAGE 18 requirement)
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Blog post not found.' });

    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ error: 'Blog post not found.' });

    if (String(blog.authorId) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the original author can edit this post.' });
    }

    const title = String(req.body.title ?? blog.title).trim();
    const description = String(req.body.description ?? blog.description).trim();
    const content = String(req.body.content ?? blog.content).trim();
    const coverImage = String(req.body.coverImage ?? blog.coverImage).trim();
    const status = req.body.status === 'draft' || req.body.status === 'published' ? req.body.status : blog.status;
    const category = req.body.category && mongoose.isValidObjectId(req.body.category) ? req.body.category : blog.category;
    const tags =
      req.body.tags !== undefined
        ? (Array.isArray(req.body.tags) ? req.body.tags : String(req.body.tags).split(','))
            .map((t) => String(t).trim())
            .filter(Boolean)
        : blog.tags;

    if (title.length < 3) return res.status(400).json({ error: 'Title must be at least 3 characters.' });
    if (description.length < 10) return res.status(400).json({ error: 'Description must be at least 10 characters.' });
    if (content.length < 20) return res.status(400).json({ error: 'Content must be at least 20 characters.' });

    blog.title = title;
    blog.description = description;
    blog.content = content;
    blog.coverImage = coverImage;
    blog.category = category;
    blog.tags = tags;
    blog.status = status;
    blog.readTime = calcReadTime(content);
    await blog.save();

    return res.json({ blog });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Delete blog (author or admin)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Blog post not found.' });

    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ error: 'Blog post not found.' });

    if (String(blog.authorId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You do not have permission to delete this post.' });
    }

    await Comment.deleteMany({ blogId: blog._id });
    await Bookmark.deleteMany({ blogId: blog._id });
    await blog.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Toggle like
router.post('/:id/like', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Blog post not found.' });
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ error: 'Blog post not found.' });

    const idx = blog.likes.findIndex((uid) => String(uid) === String(req.user._id));
    let liked = false;
    if (idx >= 0) {
      blog.likes.splice(idx, 1);
    } else {
      blog.likes.push(req.user._id);
      liked = true;
    }
    await blog.save();
    return res.json({ liked, likesCount: blog.likes.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Toggle bookmark
router.post('/:id/bookmark', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Blog post not found.' });
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ error: 'Blog post not found.' });

    const existing = await Bookmark.findOne({ userId: req.user._id, blogId: blog._id });
    let bookmarked = false;
    if (existing) {
      await existing.deleteOne();
    } else {
      await Bookmark.create({ userId: req.user._id, blogId: blog._id });
      bookmarked = true;
    }
    return res.json({ bookmarked });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
