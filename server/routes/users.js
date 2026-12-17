import express from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Blog } from '../models/Blog.js';
import { Comment } from '../models/Comment.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Authenticated user dashboard summary
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const myBlogs = await Blog.find({ authorId: req.user._id })
      .sort({ updatedAt: -1 })
      .populate('category', 'name slug accentColor')
      .lean();

    const blogIds = myBlogs.map((b) => b._id);
    const totalPublished = myBlogs.filter((b) => b.status === 'published').length;
    const totalDrafts = myBlogs.filter((b) => b.status === 'draft').length;
    const totalLikes = myBlogs.reduce((sum, b) => sum + (b.likes?.length || 0), 0);
    const totalViews = myBlogs.reduce((sum, b) => sum + (b.views || 0), 0);
    const totalComments = await Comment.countDocuments({ blogId: { $in: blogIds } });

    const recentComments = await Comment.find({ blogId: { $in: blogIds } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('userId', 'username profileImage')
      .populate('blogId', 'title')
      .lean();

    return res.json({
      stats: { totalPublished, totalDrafts, totalComments, totalLikes, totalViews },
      recentPosts: myBlogs.slice(0, 5),
      recentActivity: recentComments
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Update user profile & password
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const user = req.user;
    const username = String(req.body.username ?? user.username).trim();
    const bio = String(req.body.bio ?? user.bio).trim();
    const profileImage = String(req.body.profileImage ?? user.profileImage).trim();
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');

    if (username.length < 2 || username.length > 40) {
      return res.status(400).json({ error: 'Username must be between 2 and 40 characters.' });
    }

    if (username !== user.username) {
      const taken = await User.findOne({ username, _id: { $ne: user._id } });
      if (taken) return res.status(409).json({ error: 'That username is already taken.' });
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters.' });
      }
      if (!currentPassword) {
        return res.status(400).json({ error: 'Please enter your current password to change it.' });
      }
      const ok = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!ok) return res.status(401).json({ error: 'Current password is incorrect.' });
      user.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    user.username = username;
    user.bio = bio;
    user.profileImage = profileImage;
    await user.save();

    return res.json({ user: user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Public author profile + published posts
router.get('/author/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'Author not found.' });
    }
    const author = await User.findById(id).select('username bio profileImage role createdAt');
    if (!author) return res.status(404).json({ error: 'Author not found.' });

    const blogs = await Blog.find({ authorId: author._id, status: 'published' })
      .sort({ createdAt: -1 })
      .populate('category', 'name slug accentColor')
      .populate('authorId', 'username profileImage')
      .lean();

    const blogIds = blogs.map((b) => b._id);
    const commentCounts = await Comment.aggregate([
      { $match: { blogId: { $in: blogIds } } },
      { $group: { _id: '$blogId', count: { $sum: 1 } } }
    ]);
    const map = new Map(commentCounts.map((c) => [String(c._id), c.count]));

    const hydrated = blogs.map((b) => ({
      ...b,
      likesCount: b.likes?.length || 0,
      commentsCount: map.get(String(b._id)) || 0
    }));

    const totalLikes = hydrated.reduce((acc, b) => acc + b.likesCount, 0);
    const totalViews = hydrated.reduce((acc, b) => acc + (b.views || 0), 0);

    return res.json({
      author,
      blogs: hydrated,
      totalPosts: hydrated.length,
      totalLikes,
      totalViews
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
