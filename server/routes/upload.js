import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { uploadImageMiddleware } from '../middleware/upload.js';
import { uploadImageAsset } from '../config/cloudinary.js';

const router = express.Router();

router.post('/', requireAuth, uploadImageMiddleware.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Please choose an image file to upload.' });
    const uploaded = await uploadImageAsset(req.file);
    return res.status(201).json(uploaded);
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Image upload failed.' });
  }
});

export default router;
