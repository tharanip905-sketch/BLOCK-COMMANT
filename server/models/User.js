import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 2, maxlength: 40 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    profileImage: { type: String, default: '' },
    bio: { type: String, default: 'Storyteller on BlogSphere.', maxlength: 400 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    resetTokenHash: { type: String, default: null },
    resetTokenExpires: { type: Date, default: null }
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    _id: this._id,
    username: this.username,
    email: this.email,
    profileImage: this.profileImage,
    bio: this.bio,
    role: this.role,
    status: this.status,
    createdAt: this.createdAt
  };
};

export const User = mongoose.model('User', userSchema);
