import express from 'express';
import { ContactMessage, NewsletterSubscriber } from '../models/ContactMessage.js';

const router = express.Router();

router.post('/contact', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const subject = String(req.body.subject || '').trim();
    const message = String(req.body.message || '').trim();

    if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
    if (subject.length < 3) return res.status(400).json({ error: 'Please enter a subject.' });
    if (message.length < 10) return res.status(400).json({ error: 'Message must be at least 10 characters.' });

    const saved = await ContactMessage.create({ name, email, subject, message });
    return res.status(201).json({ ok: true, id: saved._id, message: 'Message received! Our team will get back to you shortly.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/newsletter', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      return res.json({ ok: true, message: 'You are already subscribed to BlogSphere.' });
    }
    await NewsletterSubscriber.create({ email });
    return res.status(201).json({ ok: true, message: 'Subscribed! Welcome to BlogSphere Weekly.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
