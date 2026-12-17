import express from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Blog } from '../models/Blog.js';
import { Comment } from '../models/Comment.js';
import { Category } from '../models/Category.js';
import { Bookmark } from '../models/Bookmark.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/overview', async (_req, res) => {
  try {
    const [totalUsers, totalBlogs, totalPublished, totalComments, totalMessages] = await Promise.all([
      User.countDocuments(),
      Blog.countDocuments(),
      Blog.countDocuments({ status: 'published' }),
      Comment.countDocuments(),
      ContactMessage.countDocuments()
    ]);

    return res.json({
      metrics: { totalUsers, totalBlogs, totalPublished, totalComments, totalMessages }
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/users', async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select('-passwordHash -resetTokenHash').lean();
    const counts = await Blog.aggregate([{ $group: { _id: '$authorId', count: { $sum: 1 } } }]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    return res.json({
      users: users.map((u) => ({ ...u, postsCount: countMap.get(String(u._id)) || 0 }))
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'User not found.' });
    const target = await User.findById(id);
    if (!target) return res.status(404).json({ error: 'User not found.' });

    if (String(target._id) === String(req.user._id) && (req.body.role === 'user' || req.body.status === 'suspended')) {
      return res.status(400).json({ error: 'You cannot demote or suspend your own admin account.' });
    }

    if (req.body.role === 'admin' || req.body.role === 'user') target.role = req.body.role;
    if (req.body.status === 'active' || req.body.status === 'suspended') target.status = req.body.status;
    await target.save();
    return res.json({ user: target.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'User not found.' });
    if (String(id) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot delete your own active admin account.' });
    }
    const userBlogs = await Blog.find({ authorId: id }).select('_id').lean();
    const blogIds = userBlogs.map((b) => b._id);
    await Comment.deleteMany({ $or: [{ userId: id }, { blogId: { $in: blogIds } }] });
    await Bookmark.deleteMany({ $or: [{ userId: id }, { blogId: { $in: blogIds } }] });
    await Blog.deleteMany({ authorId: id });
    await User.findByIdAndDelete(id);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/blogs', async (_req, res) => {
  try {
    const blogs = await Blog.find()
      .sort({ createdAt: -1 })
      .populate('category', 'name slug')
      .populate('authorId', 'username email')
      .lean();
    return res.json({ blogs });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/blogs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Blog not found.' });
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ error: 'Blog not found.' });

    if (typeof req.body.featured === 'boolean') blog.featured = req.body.featured;
    if (req.body.status === 'published' || req.body.status === 'draft') blog.status = req.body.status;
    await blog.save();
    return res.json({ blog });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/blogs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Blog not found.' });
    await Comment.deleteMany({ blogId: id });
    await Bookmark.deleteMany({ blogId: id });
    await Blog.findByIdAndDelete(id);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/comments', async (_req, res) => {
  try {
    const comments = await Comment.find()
      .sort({ createdAt: -1 })
      .populate('userId', 'username email')
      .populate('blogId', 'title')
      .lean();
    return res.json({ comments });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/comments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Comment not found.' });
    await Comment.deleteMany({ $or: [{ _id: id }, { parentCommentId: id }] });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/categories', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const description = String(req.body.description || '').trim();
    const accentColor = String(req.body.accentColor || '#FF513F').trim();
    if (name.length < 2) return res.status(400).json({ error: 'Category name must be at least 2 characters.' });

    const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
    const exists = await Category.findOne({ $or: [{ name }, { slug }] });
    if (exists) return res.status(409).json({ error: 'Category already exists.' });

    const cat = await Category.create({ name, slug, description, accentColor });
    return res.status(201).json({ category: cat });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Category not found.' });
    await Category.findByIdAndDelete(id);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
