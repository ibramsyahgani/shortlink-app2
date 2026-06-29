# ShortLink — URL Shortener Platform

A production-ready shortlink management platform built with **Next.js 15**, **Cloudflare D1**, **Drizzle ORM**, and **Shadcn UI**.

---

## ✨ Features

| Category | Features |
|---|---|
| **Auth** | HttpOnly JWT session, middleware protection, dummy credentials (swappable) |
| **Links** | Create, read, update, delete, bulk-delete, status toggle |
| **Search** | Search by slug or URL; filter by status and date range |
| **Sort & Paginate** | Sort by any column; configurable page size |
| **Redirect** | HTTP 302 redirect with click counter + analytics logging |
| **Analytics** | Total clicks, top 10 links, clicks-by-date chart, recent activity |
| **QR Code** | Auto-generated QR for every link, downloadable as PNG |
| **Export** | One-click CSV export of all links |
| **Copy** | Copy short URL with toast feedback |
| **UI** | Dark mode, skeleton loading, empty/error states, responsive |
| **Security** | Rate limiting, input sanitization, Zod validation, secure headers |

---

## 🗂 Folder Structure

```
shortlink-app/
├── app/
│   ├── (auth)/login/          # Login page
│   ├── (dashboard)/           # Protected pages
│   │   ├── dashboard/         # Home dashboard
│   │   ├── links/             # CRUD page
│   │   ├── analytics/         # Analytics page
│   │   └── settings/          # Settings page
│   ├── api/
│   │   ├── login/             # POST /api/login
│   │   ├── logout/            # POST /api/logout
│   │   ├── links/             # GET/POST/DELETE /api/links
│   │   │   └── [id]/          # GET/PUT/DELETE /api/links/:id
│   │   └── analytics/         # GET /api/analytics
│   └── [slug]/                # Redirect handler
├── components/
│   ├── ui/                    # Shadcn primitives
│   ├── dashboard/             # Shell, Sidebar, Header, StatCard
│   ├── links/                 # Table, FormDialog, DeleteDialog, QR
│   └── analytics/             # Chart, TopLinks, RecentActivity
├── db/
│   ├── index.ts               # Drizzle factory
│   └── schema/index.ts        # Table definitions + types
├── drizzle/
│   └── 0000_init.sql          # Initial migration
├── lib/
│   ├── auth.ts                # JWT helpers + dummy user
│   ├── d1.ts                  # D1 binding accessor
│   ├── utils.ts               # Slug gen, CSV, rate limit, etc.
│   └── validations.ts         # Zod schemas
├── types/index.ts             # Shared TypeScript types
├── middleware.ts              # Route protection
├── drizzle.config.ts          # Drizzle Kit config
└── wrangler.toml              # Cloudflare local dev config
```

---

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/your-org/shortlink-app.git
cd shortlink-app
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_BASE_URL=http://localhost:3000
JWT_SECRET=your-super-secret-key
```

### 3. Create Cloudflare D1 Database

```bash
# Install Wrangler globally (if not installed)
npm install -g wrangler

# Log in to Cloudflare
wrangler login

# Create the D1 database
wrangler d1 create shortlink-db
```

Copy the `database_id` from the output and paste it into `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "shortlink-db"
database_id = "your-database-id-here"
```

### 4. Run Database Migration

```bash
# Apply migrations to local D1 (for development)
wrangler d1 execute shortlink-db --local --file=./drizzle/0000_init.sql

# Apply migrations to remote D1 (for production)
wrangler d1 execute shortlink-db --remote --file=./drizzle/0000_init.sql
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Login credentials:**
- Email: `admin@example.com`
- Password: `admin123`

> ⚠️ For local development, the D1 binding is injected by `wrangler dev`.
> If running plain `next dev`, the app won't connect to D1 — use `wrangler pages dev` instead:
> ```bash
> npx wrangler pages dev .next --d1=DB
> ```

---

## ☁️ Deploy to Vercel + Cloudflare D1

### Step 1: Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### Step 2: Import into Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repo
3. Framework preset: **Next.js**

### Step 3: Set Environment Variables in Vercel

In Vercel → Project → Settings → Environment Variables, add:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_BASE_URL` | `https://your-domain.vercel.app` |
| `JWT_SECRET` | A strong random string |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare account ID |
| `CLOUDFLARE_DATABASE_ID` | Your D1 database ID |
| `CLOUDFLARE_D1_TOKEN` | A Cloudflare API token with D1 permissions |

### Step 4: Connect D1 to Vercel

Cloudflare D1 is a Cloudflare-native database. To use it on Vercel, use the **D1 HTTP API** (via `drizzle-orm/d1-http`):

Update `db/index.ts` for HTTP driver:

```typescript
import { drizzle } from "drizzle-orm/d1-http";
import * as schema from "./schema";

export function getDb() {
  return drizzle({
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
    databaseId: process.env.CLOUDFLARE_DATABASE_ID!,
    token: process.env.CLOUDFLARE_D1_TOKEN!,
    schema,
  });
}
```

Then update `lib/d1.ts` to call `getDb()` without arguments:

```typescript
import { getDb } from "@/db";
export function getDatabase() {
  return getDb();
}
```

### Step 5: Run Remote Migration

```bash
# Set these in your terminal
export CLOUDFLARE_ACCOUNT_ID=...
export CLOUDFLARE_DATABASE_ID=...
export CLOUDFLARE_D1_TOKEN=...

npm run db:migrate
```

Or use the Wrangler CLI:

```bash
wrangler d1 execute shortlink-db --remote --file=./drizzle/0000_init.sql
```

### Step 6: Deploy

```bash
vercel --prod
```

---

## 🗄 Database Schema

### `users`
| Column | Type | Notes |
|--------|------|-------|
| `id` | INTEGER PK | Auto-increment |
| `email` | TEXT UNIQUE | Login email |
| `password` | TEXT | Plain-text for demo; use bcrypt in prod |
| `name` | TEXT | Display name |
| `created_at` | TEXT | ISO datetime |

### `links`
| Column | Type | Notes |
|--------|------|-------|
| `id` | INTEGER PK | Auto-increment |
| `original_url` | TEXT | Full destination URL |
| `slug` | TEXT UNIQUE | Short identifier (a-z, A-Z, 0-9, -) |
| `clicks` | INTEGER | Total click count |
| `status` | TEXT | `active` or `inactive` |
| `created_at` | TEXT | ISO datetime |
| `updated_at` | TEXT | ISO datetime |

### `click_logs`
| Column | Type | Notes |
|--------|------|-------|
| `id` | INTEGER PK | Auto-increment |
| `link_id` | INTEGER FK | References `links.id` (cascade delete) |
| `ip_address` | TEXT | Visitor IP |
| `user_agent` | TEXT | Browser/device string |
| `country` | TEXT | From `cf-ipcountry` header |
| `referer` | TEXT | HTTP Referer header |
| `created_at` | TEXT | ISO datetime |

---

## 🔌 API Reference

### Authentication

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/login` | Login → sets `shortlink_session` cookie |
| POST | `/api/logout` | Logout → clears session cookie |

### Links

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/links` | List links (paginated, filterable) |
| POST | `/api/links` | Create a new link |
| GET | `/api/links/:id` | Get single link |
| PUT | `/api/links/:id` | Update link |
| DELETE | `/api/links/:id` | Delete single link |
| DELETE | `/api/links` | Bulk delete (body: `{ids: number[]}`) |

#### GET /api/links Query Parameters

| Param | Default | Description |
|-------|---------|-------------|
| `page` | `1` | Page number |
| `pageSize` | `10` | Items per page (max 100) |
| `search` | - | Search slug or URL |
| `status` | `all` | `active`, `inactive`, or `all` |
| `sortBy` | `createdAt` | `createdAt`, `updatedAt`, `clicks`, `slug` |
| `sortOrder` | `desc` | `asc` or `desc` |
| `dateFrom` | - | Filter from date (YYYY-MM-DD) |
| `dateTo` | - | Filter to date (YYYY-MM-DD) |

### Analytics

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/analytics` | Full analytics summary |

### Redirect

| Method | Path | Description |
|--------|------|-------------|
| GET | `/:slug` | Redirects to original URL (302) |

---

## 🔐 Replacing Authentication

The dummy auth is isolated to `lib/auth.ts`. To replace with a real provider:

### Auth.js (NextAuth)

```bash
npm install next-auth
```

Update `lib/auth.ts` to use NextAuth's `getServerSession()` and replace `getSession()` calls.

### Clerk

```bash
npm install @clerk/nextjs
```

Wrap the app with `ClerkProvider` and use `auth()` from `@clerk/nextjs/server`.

### Custom JWT / DB users

Replace `DUMMY_USER` and `verifyPassword()` in `lib/auth.ts` with a real DB lookup and bcrypt comparison:

```typescript
import bcrypt from "bcryptjs";

// In POST /api/login:
const user = await db.query.users.findFirst({ where: eq(users.email, email) });
if (!user || !(await bcrypt.compare(password, user.password))) {
  return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 });
}
```

---

## 🛠 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:migrate` | Apply migrations |
| `npm run db:push` | Push schema directly (no migration file) |
| `npm run db:studio` | Open Drizzle Studio |

---

## 🔧 Troubleshooting

**`D1 database binding not found`**
→ Run via `wrangler pages dev` or `wrangler dev` so the `DB` binding is injected.

**`Slug already in use`**
→ Choose a different custom slug, or leave it blank for auto-generation.

**Login always fails**
→ Verify `JWT_SECRET` is set. In dev it defaults to `dev-secret-change-in-production`.

**QR code not rendering**
→ The `qrcode` package renders to a `<canvas>`. Make sure JavaScript is enabled.

**CSV export is empty**
→ Check that your account has links. The export fetches up to 10,000 rows.

---

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + Shadcn UI |
| Database | Cloudflare D1 (SQLite) |
| ORM | Drizzle ORM |
| Auth | jose (JWT) + HttpOnly cookies |
| Validation | Zod |
| Charts | Recharts |
| QR Codes | qrcode |
| Toasts | Sonner |
| Dark Mode | next-themes |
| Deployment | Vercel |

---

## 📄 License

MIT
