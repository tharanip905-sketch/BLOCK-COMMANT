import express from 'express';
import mongoose from 'mongoose';
import { Comment } from '../models/Comment.js';
import { Blog } from '../models/Blog.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Fetch all comments for a blog
router.get('/blog/:blogId', async (req, res) => {
  try {
    const { blogId } = req.params;
    if (!mongoose.isValidObjectId(blogId)) {
      return res.status(404).json({ error: 'Blog not found.' });
    }
    const comments = await Comment.find({ blogId })
      .sort({ createdAt: 1 })
      .populate('userId', 'username profileImage role')
      .lean();
    return res.json({ comments });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Add comment or reply (authentication required)
router.post('/blog/:blogId', requireAuth, async (req, res) => {
  try {
    const { blogId } = req.params;
    const content = String(req.body.content || '').trim();
    const parentCommentId = req.body.parentCommentId || null;

    if (!mongoose.isValidObjectId(blogId)) return res.status(404).json({ error: 'Blog not found.' });
    if (!content) return res.status(400).json({ error: 'Comment content cannot be empty.' });

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ error: 'Blog not found.' });

    if (parentCommentId) {
      if (!mongoose.isValidObjectId(parentCommentId)) {
        return res.status(400).json({ error: 'Invalid parent comment.' });
      }
      const parent = await Comment.findOne({ _id: parentCommentId, blogId });
      if (!parent) return res.status(404).json({ error: 'Parent comment not found.' });
    }

    const comment = await Comment.create({
      blogId,
      userId: req.user._id,
      content,
      parentCommentId: parentCommentId || null
    });

    const populated = await Comment.findById(comment._id)
      .populate('userId', 'username profileImage role')
      .lean();

    return res.status(201).json({ comment: populated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Edit own comment
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const content = String(req.body.content || '').trim();
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Comment not found.' });
    if (!content) return res.status(400).json({ error: 'Comment cannot be empty.' });

    const comment = await Comment.findById(id);
    if (!comment) return res.status(404).json({ error: 'Comment not found.' });

    if (String(comment.userId) !== String(req.user._id)) {
      return res.status(403).json({ error: 'You can only edit your own comments.' });
    }

    comment.content = content;
    await comment.save();
    const populated = await Comment.findById(comment._id)
      .populate('userId', 'username profileImage role')
      .lean();

    return res.json({ comment: populated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Delete own comment (or admin) + direct child replies
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Comment not found.' });

    const comment = await Comment.findById(id);
    if (!comment) return res.status(404).json({ error: 'Comment not found.' });

    if (String(comment.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You do not have permission to delete this comment.' });
    }

    await Comment.deleteMany({ $or: [{ _id: comment._id }, { parentCommentId: comment._id }] });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
