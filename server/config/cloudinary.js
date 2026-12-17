import { v2 as cloudinary } from 'cloudinary';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const hasCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

/**
 * Uploads an image buffer to Cloudinary when configured,
 * or saves locally under /uploads/ when Cloudinary credentials are absent.
 */
export async function uploadImageAsset(file, folder = 'blogsphere') {
  if (!file || !file.buffer) {
    throw new Error('No image file provided.');
  }

  if (hasCloudinary) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (err, result) => {
          if (err) return reject(err);
          resolve({ url: result.secure_url, provider: 'cloudinary' });
        }
      );
      stream.end(file.buffer);
    });
  }

  const uploadsDir = path.resolve(process.cwd(), 'server', 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
  const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'].includes(ext) ? ext : '.png';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
  fs.writeFileSync(path.join(uploadsDir, filename), file.buffer);
  return { url: `/uploads/${filename}`, provider: 'local' };
}
