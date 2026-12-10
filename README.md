# K S Associates — Engineering Construction & Surveying

Corporate website and private SQLite-backed CMS portal for **KS Associates Engineering Construction and Survey** (*"Building Trust. Creating Landmarks."*), based in Feroke, Calicut, Kerala.

---

## Overview

A full-stack, SSR-prerendered, SEO-optimized corporate web application showcasing K S Associates' civil engineering, construction, land surveying, and 3D architectural visualization services, plus a password-protected administrator workspace at `/admin/`.

### Key Features

- **Corporate Brand Identity**: Deep Olive Green (`#343A24`), Muted Gold (`#C6A65B`), Warm Ivory (`#F5F4EF`), and Dark Charcoal (`#292B27`) palette with official logo assets.
- **Multi-Section Portfolio & Project Lightbox**: Interactive project archive featuring 3D architectural renders, site plans, floor plans, and zoomable drawing inspection.
- **Direct Client Enquiry Channels**: Click-to-call and direct WhatsApp consultation desk (`+91 99473 33150`).
- **Private CMS Portal (`/admin/`)**: Express + SQLite (`node:sqlite`) backend for managing project statuses, new projects, certificates/awards, and gallery photos via Bearer token authentication.
- **Local & Technical SEO**: Pre-rendered static HTML routes, Open Graph & Twitter cards, `robots.txt`, `sitemap.xml`, and Schema.org `GeneralContractor` / `LocalBusiness` structured data.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, custom inline SVG sprite (`Icon.tsx`)
- **Backend & Persistence**: Node.js (`node:sqlite`), Express 5, Vite 8 (dev middleware + production static/SSR build)
- **QA & Auditing**: Playwright (`scripts/qa-verify.mjs`), Lighthouse (`scripts/qa-lighthouse.mjs`)

---

## Environment Variables

Configure optional secrets in environment variables (see `.env.example`):

- `ADMIN_USERNAME` — Predefined administrator login username
- `ADMIN_PASSWORD` — Predefined administrator login password
- `SESSION_SECRET` — Optional HMAC secret for signing session tokens (generated automatically if omitted)
- `CMS_DB_PATH` — Optional SQLite database file path (defaults to `data/cms.db`)

---

## Local Development & Verification

```bash
# 1. Install dependencies
npm install

# 2. Start development server (http://localhost:3000)
npm run dev

# 3. Type-check
npm run lint

# 4. Build production bundle & SSR prerendered pages
npm run build

# 5. Start production Express server
npm start

# 6. Run automated Playwright QA suite
npm test
```

## Database Backup

Live CMS records and claimed credentials (if not set via environment secrets) are stored in SQLite (`data/cms.db` by default). Back up `data/cms.db` regularly before server migrations.
