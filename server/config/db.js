import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

/**
 * Connects to MongoDB Atlas via MONGODB_URI.
 * If MONGODB_URI is missing or points to the placeholder template,
 * starts a persistent local MongoMemoryServer instance so localhost works out-of-the-box.
 */
export async function connectDatabase() {
  const envUri = (process.env.MONGODB_URI || '').trim();
  const isPlaceholder = !envUri || envUri.includes('<username>') || envUri.includes('<cluster>');

  let uri = envUri;
  if (isPlaceholder) {
    const dbPath = path.resolve(process.cwd(), 'server', 'data', 'mongo');
    fs.mkdirSync(dbPath, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
        dbName: 'blogsphere',
        launchTimeout: 60000
      }
    });
    uri = memoryServer.getUri('blogsphere');
    console.log('MONGODB_URI not configured; running persistent local MongoDB instance at', dbPath);
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
}
