# Beyond the Code — Marawan Alaa

A personal full-stack developer portfolio and CMS built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **GSAP + ScrollTrigger**, **Motion for React**, and **Supabase** (PostgreSQL, Authentication, and Storage).

## Features

- **Editorial Portfolio (`/`):**
  - Hero with monumental typography, parallax sculpture artwork, availability indicator, and magnetic CTAs.
  - About Me editorial layout (academic background, technical philosophy, building approach).
  - Technical Skills Index across 6 categories without fake proficiency percentages.
  - Selected Projects showcase with category filtering and dedicated case-study pages (`/projects/[slug]`).
  - Education, Experience, Training, Courses, Activities, and Certificates timeline.
  - Beyond the Code numbered editorial spread.
  - Validated Contact Form (`POST /api/contact`) with honeypot spam protection and rate limiting.
  - Dark Mode (`#0A0A0A`), Light Mode (`#F3F0E8`), and System Preference switching.
  - Subtle desktop-only custom cursor and `prefers-reduced-motion` support.
- **Protected Admin CMS (`/admin`):**
  - Real server-side authentication (`Supabase Auth` when configured, or `scrypt`-hashed password + HMAC-signed `httpOnly` cookie in local mode).
  - Full CRUD for Profile & About, Beyond the Code, Projects & Project Galleries, Skills & Categories, Education, Experience, Certificates, Social Links, Contact Messages inbox, and Site Settings / SEO.
  - Real authenticated image upload (`POST /api/admin/upload`) with MIME type & size validation.
  - Live counts only — zero fabricated analytics.

## Backend Modes

1. **Supabase Mode (Production):**
   Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`, then run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor. All reads, writes, authentication, and image uploads automatically use Supabase PostgreSQL, Auth, and Storage.
2. **Local Persistent Store Mode (Default when Supabase env vars are absent):**
   Data persists atomically to `data/portfolio.db.json` (auto-seeded on first request with editable content for Marawan Alaa), uploaded images save to `public/uploads/`, and admin credentials are initialized on first visit to `/admin/login` (hashed with `scrypt` in `data/admin-auth.json`) or configured via `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Visit `http://localhost:3000` for the public portfolio and `http://localhost:3000/admin` for the Admin CMS.

## Production Build

```bash
npm run build
npm run start
```

## Security Notes

- Never commit `.env.local`, `data/admin-auth.json`, or real credentials to Git.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` in client components.
- All admin mutations verify the server session via `requireAdminSession()` and validate inputs with Zod.
- Row Level Security (RLS) policies are defined in `supabase/migrations/001_initial_schema.sql`.
