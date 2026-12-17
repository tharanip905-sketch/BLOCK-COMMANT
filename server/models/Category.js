import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    accentColor: { type: String, default: '#FF513F' }
  },
  { timestamps: true }
);

export const Category = mongoose.model('Category', categorySchema);
