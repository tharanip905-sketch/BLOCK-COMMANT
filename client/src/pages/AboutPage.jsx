import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Layers, ShieldCheck, Users } from 'lucide-react';
import { apiRequest } from '../api/client.js';

export default function AboutPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiRequest('/api/blogs/stats').then(setStats).catch(() => {});
  }, []);

  const benefits = [
    {
      icon: Layers,
      title: 'Cinematic Editorial Stage',
      desc: 'Distraction-free reading rooms with refined typography, glassmorphism surfaces, and custom cover art.'
    },
    {
      icon: Compass,
      title: 'Intentional Discovery',
      desc: 'Find stories across Technology, AI, Design, and Programming without noisy algorithmic outrage.'
    },
    {
      icon: Users,
      title: 'Threaded Community Dialogue',
      desc: 'Nested replies, likes, bookmarks, and dedicated author profiles build lasting reader relationships.'
    },
    {
      icon: ShieldCheck,
      title: 'Creator Ownership & Security',
      desc: 'Draft management, instant publishing, JWT authentication, and clean author-first controls.'
    }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="glass-card rounded-3xl p-8 sm:p-14">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF805F]">About BlogSphere</span>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight sm:text-5xl">
          Create. Share.{' '}
          <span className="bg-gradient-to-r from-[#FF805F] to-[#FF513F] bg-clip-text text-transparent">
            Connect.
          </span>
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[#AAB2C0]">
          BlogSphere is a modern publishing home crafted for independent thinkers, engineers, designers, and storytellers. Our mission is to give every thoughtful voice a luminous stage where long-form craft thrives.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#111B30]/70 p-6">
            <h2 className="font-display text-xl font-bold text-white">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#AAB2C0]">
              Empower creators worldwide to write deeply, publish effortlessly, and cultivate meaningful discussions with engaged readers—free from clutter.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111B30]/70 p-6">
            <h2 className="font-display text-xl font-bold text-white">Our Vision</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#AAB2C0]">
              Build the most atmospheric, respectful, and technically refined storytelling ecosystem on the web—where clarity and design amplify every idea.
            </p>
          </div>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="mb-6 font-display text-2xl font-bold">Platform Benefits</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="glass-card glass-interactive rounded-2xl p-6">
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-[#FF513F]/15 text-[#FF805F]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">{b.title}</h3>
                <p className="mt-2 text-sm text-[#AAB2C0]">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-14 glass-card rounded-3xl p-8 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-bold">Live Community Snapshot</h2>
            <p className="mt-1 text-sm text-[#AAB2C0]">
              {stats
                ? `${stats.publishedBlogs} published stories by ${stats.writers} writers with ${stats.totalComments} community comments.`
                : 'Connecting creators and readers every day.'}
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/explore" className="btn-glass">Explore Stories</Link>
            <Link to="/contact" className="btn-coral">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
