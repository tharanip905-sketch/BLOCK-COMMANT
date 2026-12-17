# BlogSphere — 19-Page Full-Stack Blogging Platform

**Tagline:** Create. Share. Connect.

BlogSphere is a dark-luxury, glassmorphic 19-page full-stack blogging platform built with **React, Vite, Tailwind CSS, Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, and Cloudinary**.

## Design Tokens
- Primary background: `#080F20`
- Secondary background: `#111B30`
- Coral red: `#FF513F`
- Warm orange: `#FF805F`
- White: `#F5F5F5`
- Muted text: `#AAB2C0`
- Glass cards: `rgba(255, 255, 255, 0.08)`

## All 19 Pages & Routes
1. `/` — Home (Hero, 3D glass sphere, featured, latest, trending, stats, newsletter)
2. `/about` — About Us
3. `/explore` — Explore Blogs (search, category filters, sorting, pagination)
4. `/categories` — Categories (Technology, Programming, Artificial Intelligence, Web Development, Design, Education, Business, Lifestyle)
5. `/trending` — Trending Blogs (popular, most liked, most commented, trending categories, popular authors)
6. `/search` — Search Results
7. `/blog/:id` — Blog Details + Comment System (add, edit, delete, nested replies, likes, bookmarks, share)
8. `/author/:id` — Author Profile
9. `/contact` — Contact Us
10. `/register` — Register
11. `/login` — Login
12. `/forgot-password` — Forgot Password
13. `/reset-password` — Reset Password
14. `/profile` — User Profile (image upload, bio, password change)
15. `/dashboard` — User Dashboard
16. `/my-posts` — My Posts (published/draft management)
17. `/create-blog` — Create Blog (editor, cover upload, preview, save draft/publish)
18. `/edit-blog/:id` — Edit Blog (author-only)
19. `/admin` — Admin Dashboard (admin-only management of users, blogs, comments, categories)

## Setup
1. Copy `.env.example` to `.env` and fill in your `MONGODB_URI`, `JWT_SECRET`, and optional `CLOUDINARY_*` credentials.
   - If `MONGODB_URI` is left as the placeholder or omitted, the server automatically starts a persistent local `MongoMemoryServer` instance for local testing.
   - If `CLOUDINARY_*` variables are omitted, uploaded images are saved locally under `server/uploads/`.
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Build client & run server:
   ```bash
   npm run build:client
   npm start
   ```
   Or run in development mode:
   ```bash
   npm run dev:server
   npm run dev:client
   ```

## Demo Accounts
- **Writer:** `marcus@blogsphere.io` / `Writer@2026`
- **Admin:** `admin@blogsphere.io` / `Admin@2026`
