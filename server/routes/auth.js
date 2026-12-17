import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { User } from '../models/User.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';

const router = express.Router();

function setAuthCookie(res, token, rememberMe) {
  const maxAge = (rememberMe ? 30 : 7) * 86400 * 1000;
  res.cookie('bs_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge
  });
}

router.post('/register', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirmPassword ?? password);

    if (username.length < 2 || username.length > 40) {
      return res.status(400).json({ error: 'Username must be between 2 and 40 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(409).json({ error: 'That username is already taken.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      email,
      passwordHash,
      profileImage: '/covers/avatar-marcus.svg',
      bio: 'Creator and storyteller on BlogSphere.'
    });

    const token = signAuthToken(user._id, false);
    setAuthCookie(res, token, false);
    return res.status(201).json({ token, user: user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const rememberMe = Boolean(req.body.rememberMe);

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Your account has been suspended.' });
    }

    const token = signAuthToken(user._id, rememberMe);
    setAuthCookie(res, token, rememberMe);
    return res.json({ token, user: user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Login failed.' });
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('bs_token');
  return res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user.toSafeObject() });
});

router.post('/forgot-password', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Do not leak account existence, still return clean confirmation
      return res.json({
        ok: true,
        message: 'If an account matches that email, a password recovery link has been generated.'
      });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetTokenHash = tokenHash;
    user.resetTokenExpires = new Date(Date.now() + 3600 * 1000);
    await user.save();

    return res.json({
      ok: true,
      message: 'Password recovery instructions generated. Use the reset link below to choose a new password.',
      resetUrl: `/reset-password?token=${rawToken}`
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Could not process password recovery.' });
  }
});

router.get('/verify-reset-token/:token', async (req, res) => {
  try {
    const rawToken = String(req.params.token || '').trim();
    if (!rawToken) return res.status(400).json({ valid: false, error: 'Missing token.' });

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const user = await User.findOne({
      resetTokenHash: tokenHash,
      resetTokenExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ valid: false, error: 'Reset token is invalid or has expired.' });
    }
    return res.json({ valid: true, email: user.email });
  } catch {
    return res.status(500).json({ valid: false, error: 'Failed to validate token.' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const rawToken = String(req.body.token || '').trim();
    const newPassword = String(req.body.newPassword || '');
    const confirmPassword = String(req.body.confirmPassword ?? newPassword);

    if (!rawToken) return res.status(400).json({ error: 'Reset token is required.' });
    if (newPassword.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    if (newPassword !== confirmPassword) return res.status(400).json({ error: 'Passwords do not match.' });

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const user = await User.findOne({
      resetTokenHash: tokenHash,
      resetTokenExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Reset token is invalid or has expired.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetTokenHash = null;
    user.resetTokenExpires = null;
    await user.save();

    return res.json({ ok: true, message: 'Your password has been updated. You may now sign in.' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Password reset failed.' });
  }
});

export default router;
