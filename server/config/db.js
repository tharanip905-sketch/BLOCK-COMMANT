import mongoose from 'mongoose';

/**
 * Connects to MongoDB Atlas via MONGODB_URI (or local MongoDB at 127.0.0.1:27017).
 */
export async function connectDatabase() {
  const envUri = (process.env.MONGODB_URI || '').trim();
  const isPlaceholder = !envUri || envUri.includes('<username>') || envUri.includes('<cluster>');
  const uri = isPlaceholder ? 'mongodb://127.0.0.1:27017/blogsphere' : envUri;

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
