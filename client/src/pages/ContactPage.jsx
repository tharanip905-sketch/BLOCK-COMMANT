import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await apiRequest('/api/contact', { method: 'POST', body: form });
      setStatusMsg(res.message);
      showToast(res.message, 'success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="glass-card rounded-3xl p-8 sm:p-10">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">Get In Touch</span>
        <h1 className="mt-1 font-display text-4xl font-bold">Contact Us</h1>
        <p className="mt-2 text-sm text-[#AAB2C0]">
          Have feedback, partnership inquiries, or creator support questions? Send us a message directly.
        </p>

        {statusMsg && (
          <div className="mt-5 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Your Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Doe"
                className="input-glass"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-glass"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Subject</label>
            <input
              type="text"
              required
              minLength={3}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="How can we help?"
              className="input-glass"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AAB2C0]">Message</label>
            <textarea
              required
              minLength={10}
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Write your message..."
              className="input-glass"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-coral">
            <Send className="h-4 w-4" /> {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
