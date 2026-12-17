import express from 'express';
import { Category } from '../models/Category.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const categories = await Category.aggregate([
      {
        $lookup: {
          from: 'blogs',
          localField: '_id',
          foreignField: 'category',
          pipeline: [{ $match: { status: 'published' } }],
          as: 'publishedBlogs'
        }
      },
      {
        $project: {
          name: 1,
          slug: 1,
          description: 1,
          accentColor: 1,
          postCount: { $size: '$publishedBlogs' }
        }
      },
      { $sort: { name: 1 } }
    ]);
    return res.json({ categories });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
