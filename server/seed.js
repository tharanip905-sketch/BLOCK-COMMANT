import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { Category } from './models/Category.js';
import { Blog } from './models/Blog.js';
import { Comment } from './models/Comment.js';
import { Bookmark } from './models/Bookmark.js';

export function calcReadTime(content) {
  const words = String(content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  const adminHash = await bcrypt.hash('Admin@2026', 10);
  const writerHash = await bcrypt.hash('Writer@2026', 10);

  const [admin, marcus, aria, devon] = await User.create([
    {
      username: 'ElenaVance',
      email: 'admin@blogsphere.io',
      passwordHash: adminHash,
      bio: 'Editor-in-Chief & Platform Architect at BlogSphere. Championing long-form craft and luminous digital publishing.',
      role: 'admin',
      profileImage: '/covers/avatar-elena.svg'
    },
    {
      username: 'MarcusThorne',
      email: 'marcus@blogsphere.io',
      passwordHash: writerHash,
      bio: 'Principal Creative Technologist exploring WebGL shaders, glassmorphism physics, and tactile dark interfaces.',
      role: 'user',
      profileImage: '/covers/avatar-marcus.svg'
    },
    {
      username: 'AriaLin',
      email: 'aria@blogsphere.io',
      passwordHash: writerHash,
      bio: 'Design Director & Essayist focused on editorial typography, calm luxury software, and human-centered systems.',
      role: 'user',
      profileImage: '/covers/avatar-aria.svg'
    },
    {
      username: 'DevonKade',
      email: 'devon@blogsphere.io',
      passwordHash: writerHash,
      bio: 'Full-stack engineer and AI journalist writing about sustainable architectures and creative engineering.',
      role: 'user',
      profileImage: '/covers/avatar-devon.svg'
    }
  ]);

  const categoriesData = [
    { name: 'Technology', slug: 'technology', description: 'Deep dives into hardware, cloud systems, and emerging tech.', accentColor: '#FF513F' },
    { name: 'Programming', slug: 'programming', description: 'Clean code, algorithms, TypeScript, and software craftsmanship.', accentColor: '#FF805F' },
    { name: 'Artificial Intelligence', slug: 'artificial-intelligence', description: 'Applied ML, neural interfaces, and human-AI co-creation.', accentColor: '#A855F7' },
    { name: 'Web Development', slug: 'web-development', description: 'React, Node.js, WebGL, performance, and modern web standards.', accentColor: '#3B82F6' },
    { name: 'Design', slug: 'design', description: 'Glassmorphism, spatial UI, color theory, and editorial systems.', accentColor: '#EC4899' },
    { name: 'Education', slug: 'education', description: 'Tutorials, mental models, and lifelong learning guides.', accentColor: '#10B981' },
    { name: 'Business', slug: 'business', description: 'Creator economy, indie products, strategy, and leadership.', accentColor: '#F59E0B' },
    { name: 'Lifestyle', slug: 'lifestyle', description: 'Focus rituals, remote creativity, and intentional living.', accentColor: '#06B6D4' }
  ];

  const categories = await Category.create(categoriesData);
  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  const blogsData = [
    {
      title: 'Refracting Light: Designing Glassmorphism That Feels Physical',
      description: 'Why authentic depth comes from disciplined contrast, directional rim edges, and warm coral ambient light rather than heavy blur alone.',
      content: `## Beyond Frosted Rectangles

Most dark interfaces stop at placing a translucent panel over a gradient and calling it glass. Real optical glass behaves differently: it catches warm rim light on its leading edge, dims softly into deep midnight navy tones, and separates layers through disciplined contrast.

> "Light is not decoration on a dark canvas—it is the architecture that tells the eye where meaning lives."

### Three Principles of Tactile Depth

1. **Restrained Surface Opacity**: Keep glass panels near 8% luminance so typography stays crisp.
2. **Directional Rim Borders**: A subtle 1px border catching warm coral or cool white light anchors floating cards in space.
3. **Atmospheric Bleed**: Let one controlled focal glow—like coral ember against midnight navy—warm surrounding surfaces naturally.`,
      coverImage: '/covers/cover-glass.svg',
      category: catBySlug['design'],
      tags: ['glassmorphism', 'ui-craft', 'lighting', 'design-systems'],
      authorId: marcus._id,
      status: 'published',
      featured: true,
      likes: [admin._id, aria._id, devon._id, marcus._id],
      views: 1940
    },
    {
      title: 'Real-Time 3D Glass Spheres in the Browser Without Heavy Engines',
      description: 'How mathematical Fresnel approximations and layered shader caustics deliver 60fps 3D crystal reflections on any viewport.',
      content: `## Lightweight Physics for Expressive Web Heroes

Shipping a massive 3D bundle just to render an atmospheric hero centerpiece often penalizes initial load time. With raymarched signed distance fields and spherical Fresnel falloff, you achieve cinematic crystal reflections in a compact WebGL2 fragment shader.

### Core Fresnel Formula

\`\`\`glsl
float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.8);
vec3 coralRim = mix(navyCore, coralEmber, fresnel);
\`\`\`

Warm orange highlights at grazing angles paired with deep obsidian interior shadows create unmistakable volumetric presence.`,
      coverImage: '/covers/cover-caustics.svg',
      category: catBySlug['web-development'],
      tags: ['webgl', 'react', 'shaders', 'performance'],
      authorId: marcus._id,
      status: 'published',
      featured: true,
      likes: [admin._id, aria._id, devon._id],
      views: 2280
    },
    {
      title: 'Co-Authoring With Artificial Intelligence While Protecting Human Voice',
      description: 'Generative tools accelerate research and structure, yet lived perspective and moral clarity remain unmistakably human.',
      content: `## Voice Is the Scarce Resource

Whenever publishing software lowers the friction of producing fluent paragraphs, authentic human voice becomes exponentially more valuable. Readers sense within three lines whether an essay emerged from genuine curiosity or statistical averaging.

### A Framework for Intentional Writers

- Use AI tools to stress-test arguments and surface counter-examples.
- Never outsource your opening scene, lived anecdotes, or final conviction.
- Edit ruthlessly for cadence—read your draft aloud before publishing.`,
      coverImage: '/covers/cover-ai.svg',
      category: catBySlug['artificial-intelligence'],
      tags: ['ai', 'writing', 'ethics', 'creativity'],
      authorId: devon._id,
      status: 'published',
      featured: true,
      likes: [admin._id, marcus._id],
      views: 1510
    },
    {
      title: 'Production-Grade Node.js & MongoDB Patterns for Modern Content Platforms',
      description: 'Structuring Mongoose schemas, JWT authentication, rate limiting, and clean REST boundaries that scale gracefully.',
      content: `## Designing Reliable Publishing APIs

Behind every calm reading experience sits disciplined backend engineering: indexed text search, atomic like toggles, nested comment trees, and strict ownership enforcement on every mutation route.

### Essential Security Guardrails

- Always hash passwords with bcrypt and validate tokens server-side.
- Enforce author ownership before allowing edits or deletions.
- Rate-limit authentication endpoints to prevent credential stuffing.`,
      coverImage: '/covers/cover-dashboard.svg',
      category: catBySlug['programming'],
      tags: ['nodejs', 'mongodb', 'express', 'security'],
      authorId: devon._id,
      status: 'published',
      featured: false,
      likes: [marcus._id, aria._id],
      views: 1320
    },
    {
      title: 'Nocturnal Color Theory: Why Midnight Navy Beats Pure Black',
      description: 'Pairing #080F20 midnight shadows with #FF513F coral creates cinematic warmth without harsh OLED halation.',
      content: `## The Emotional Temperature of Shadow

Pure black flattens spatial hierarchy and creates stark halation against white text. Deep midnight navy carries atmospheric depth—it echoes dusk skies and precision anodized metal.

When warm coral and sunlit orange meet midnight navy, the complementary temperature split produces immediate focal drama.`,
      coverImage: '/covers/cover-color.svg',
      category: catBySlug['technology'],
      tags: ['color-theory', 'dark-mode', 'optics'],
      authorId: aria._id,
      status: 'published',
      featured: false,
      likes: [admin._id, marcus._id, devon._id],
      views: 1185
    },
    {
      title: 'Mastering Deep Focus: Rituals for Independent Creators',
      description: 'Practical daily cadences for turning fragmented hours into finished essays, products, and lasting creative momentum.',
      content: `## Protecting Your Morning Hours

Great writing rarely happens in the margins between notifications. By batching research in the afternoon and guarding ninety uninterrupted minutes each morning, independent writers double output without burnout.`,
      coverImage: '/covers/cover-lifestyle.svg',
      category: catBySlug['lifestyle'],
      tags: ['focus', 'habits', 'creativity'],
      authorId: aria._id,
      status: 'published',
      featured: false,
      likes: [admin._id],
      views: 890
    },
    {
      title: 'Building Creator Businesses That Outlast Social Algorithms',
      description: 'Why direct readership, curated discovery, and thoughtful community dialogue outperform viral spikes.',
      content: `## Ownership Over Virality

Healthy publishing platforms reward depth over outrage. When readers can bookmark favorites, follow voices across categories, and engage in respectful threaded replies, creators build durable audiences.`,
      coverImage: '/covers/cover-business.svg',
      category: catBySlug['business'],
      tags: ['creator-economy', 'strategy', 'publishing'],
      authorId: admin._id,
      status: 'published',
      featured: false,
      likes: [marcus._id, devon._id],
      views: 1050
    },
    {
      title: 'Mental Models for Learning Complex Technical Systems Quickly',
      description: 'A structured approach to reading documentation, building toy prototypes, and teaching concepts back in writing.',
      content: `## Write to Clarify Your Thinking

The fastest way to master any system—from distributed databases to shader pipelines—is to build a small working experiment and explain every trade-off clearly to another curious mind.`,
      coverImage: '/covers/cover-education.svg',
      category: catBySlug['education'],
      tags: ['learning', 'mental-models', 'engineering'],
      authorId: admin._id,
      status: 'published',
      featured: false,
      likes: [aria._id],
      views: 740
    },
    {
      title: 'Volumetric UI Shadows in Spatial Web Apps (Draft)',
      description: 'Early architectural notes on directional rim shadows for multi-layered dark glass panels.',
      content: `## Work in Progress\n\nExploring multi-layered directional lighting tokens for next-generation glass surfaces...`,
      coverImage: '/covers/cover-glass.svg',
      category: catBySlug['design'],
      tags: ['draft', 'shadows', 'spatial'],
      authorId: marcus._id,
      status: 'draft',
      featured: false,
      likes: [],
      views: 0
    }
  ];

  const createdBlogs = await Blog.create(
    blogsData.map((b) => ({ ...b, readTime: calcReadTime(b.content) }))
  );

  const rootComment = await Comment.create({
    blogId: createdBlogs[0]._id,
    userId: aria._id,
    content: 'The distinction between backdrop blur and directional rim light is spot on. That subtle 1px highlight changes everything.'
  });

  await Comment.create([
    {
      blogId: createdBlogs[0]._id,
      userId: marcus._id,
      parentCommentId: rootComment._id,
      content: 'Thank you Aria! Keeping surface opacity around 8% also preserves crisp legibility over vivid coral gradients.'
    },
    {
      blogId: createdBlogs[0]._id,
      userId: devon._id,
      content: 'Bookmarked this for our upcoming component library refresh.'
    },
    {
      blogId: createdBlogs[1]._id,
      userId: admin._id,
      content: '60fps raymarched glass without heavy engines makes the hero feel effortless.'
    }
  ]);

  await Bookmark.create([
    { userId: admin._id, blogId: createdBlogs[0]._id },
    { userId: marcus._id, blogId: createdBlogs[1]._id },
    { userId: aria._id, blogId: createdBlogs[2]._id }
  ]);
}
