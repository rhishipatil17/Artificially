# Class Finder

A directory of local classes (fitness, music, study, languages and more). Instructors sign in and create listings. Visitors search by keyword, type of class and distance from a city or postal code, then message the instructor through a contact form.

**Stack:** Next.js 16 (App Router) · Neon Postgres + Drizzle ORM · Better Auth (email/password + Google) · Cloudflare R2 (photos) · Resend (email) · OpenStreetMap Nominatim (geocoding) · Tailwind CSS 4

## Features

- **Search** (`/classes`): keyword, category, and "within N km" of a typed place or the browser's current location. Results are sorted by distance. Every search has its own URL, so it can be shared.
- **Listings:** title, description, category, price (paid / free / contact), schedule, level, address, and up to 6 photos. Instructors choose whether the street address is public. If it isn't, visitors see only the city, and the map link is rounded to about 1 km.
- **Accounts:** email + password sign-up with email verification and password reset, plus Google sign-in. Accounts with the same email are linked.
- **Dashboard** (`/dashboard`): view, edit, publish/unpublish and delete your listings.
- **Contact form:** sends the message to the instructor by email with Reply-To set to the visitor, so the instructor's address stays private. It has a honeypot field to catch bots and a limit of 5 messages per IP per hour.

## Project layout

```
src/
  app/
    page.tsx                     home: search, categories, latest listings
    classes/page.tsx             search results + filters
    classes/[id]/page.tsx        listing detail + contact form
    dashboard/…                  my listings, new, edit (sign-in required)
    (auth)/…                     sign-in, sign-up, forgot/reset password
    actions/listings.ts          create / update / delete / publish (server actions)
    actions/inquiry.ts           contact form (server action)
    api/auth/[...all]/route.ts   Better Auth endpoints
    api/uploads/route.ts         presigned R2 upload URLs
  db/schema.ts                   all tables (auth + listing, inquiry, geocode_cache)
  lib/                           auth, email, r2, geocode, search, validation…
drizzle/                         SQL migrations
```

To change the site name, categories, distance options or photo limits, edit [`src/lib/site.ts`](src/lib/site.ts) and [`src/lib/categories.ts`](src/lib/categories.ts).

---

## 1. Local setup

You need **Node.js 20.9 or newer** (22 LTS recommended).

```bash
npm install
cp .env.example .env      # then fill it in, see below
npm run db:migrate        # creates the tables in Neon
npm run dev               # http://localhost:3000
```

In development you can leave `RESEND_API_KEY` empty. Verification, password-reset and contact emails are then printed in the terminal, and you can click the links from there.

## 2. Services to set up

### Neon Postgres
1. Create a project at neon.tech.
2. Copy the **pooled** connection string (its host contains `-pooler`) into `DATABASE_URL`.
3. Run `npm run db:migrate`.

After changing `src/db/schema.ts`, run `npm run db:generate` to create a new migration, then `npm run db:migrate`.

### Better Auth
- `BETTER_AUTH_SECRET`: generate one with `openssl rand -base64 32`.
- `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL`: your site's public URL (e.g. `https://classfinder.com`).

### Google sign-in
1. Google Cloud Console → APIs & Services → Credentials → **Create OAuth client ID** → Web application.
2. Authorized JavaScript origin: `https://yourdomain.com` (and `http://localhost:3000` for development).
3. Authorized redirect URI: `https://yourdomain.com/api/auth/callback/google` (and `http://localhost:3000/api/auth/callback/google`).
4. Put the ID and secret in `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`. The Google button only appears when both are set.

### Resend
1. Add and verify your domain in Resend (it gives you DNS records to add in Hostinger's DNS zone editor).
2. Create an API key → `RESEND_API_KEY`.
3. Set `EMAIL_FROM`, e.g. `"Class Finder <noreply@yourdomain.com>"`. It must use the verified domain.

### Cloudflare R2
1. Create a bucket → `R2_BUCKET`. Your account ID → `R2_ACCOUNT_ID`.
2. R2 → **Manage API tokens** → create a token with *Object Read & Write* on that bucket → `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY`.
3. Make the bucket publicly readable: enable the `r2.dev` subdomain, or better, connect a custom domain such as `images.yourdomain.com`. Put that URL in `NEXT_PUBLIC_R2_PUBLIC_URL`.
4. Bucket → Settings → **CORS policy**, so browsers can upload directly:
   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
       "AllowedMethods": ["PUT", "GET"],
       "AllowedHeaders": ["Content-Type"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

### Geocoding
Addresses and searched places are converted to coordinates with OpenStreetMap's free Nominatim service. Results are cached in the `geocode_cache` table, and requests are limited to 1 per second as Nominatim's policy requires.
- Set `GEOCODER_USER_AGENT` to identify your site, e.g. `"ClassFinder/1.0 (+https://yourdomain.com)"`.
- If all your classes are in one country, set `GEOCODER_COUNTRY_CODES` (e.g. `us`) to get more accurate matches.
- With heavy traffic, switch to a paid geocoder (Mapbox, Google, LocationIQ…) by replacing `fetchNominatim` in [`src/lib/geocode.ts`](src/lib/geocode.ts).

---

## 3. Deploying to Hostinger

`next.config.ts` uses `output: "standalone"`. `npm run build` produces a self-contained server in `.next/standalone/` with the static files already copied in, and `npm start` runs it.

> **Important:** `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_R2_PUBLIC_URL` are baked in at **build** time. Make sure they are set before running `npm run build`.

### Option A — Hostinger VPS (recommended)

On an Ubuntu VPS:

```bash
# Node 22 + PM2
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs nginx
sudo npm install -g pm2

# App
git clone <your-repo> /var/www/class-finder && cd /var/www/class-finder
cp .env.example .env && nano .env        # production values
npm ci
npm run db:migrate
npm run build
pm2 start ecosystem.config.cjs
pm2 save && pm2 startup                  # restart on reboot
```

Nginx reverse proxy (`/etc/nginx/sites-available/class-finder`):

```nginx
server {
    server_name yourdomain.com www.yourdomain.com;
    client_max_body_size 2m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/class-finder /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt-get install -y certbot python3-certbot-nginx && sudo certbot --nginx   # HTTPS
```

Point your domain's A record (Hostinger DNS) at the VPS IP.

To deploy updates: `git pull && npm ci && npm run db:migrate && npm run build && pm2 restart class-finder`

### Option B — Hostinger Web / Cloud hosting (managed Node.js app)

In hPanel, open **Websites → Add website → Node.js web app** and connect the GitHub repo, then set:

- **Framework preset:** Next.js
- **Root directory:** `Website` (the folder that contains `package.json`)
- **Node.js version:** 22
- **Build command:** `npm run build` (Hostinger starts the standalone server itself; no entry file needed)
- **Environment variables:** everything from `.env.example`, with production values. Add them *before* the first deploy: `NEXT_PUBLIC_*` values are baked in at build time, so changing them later needs a redeploy.

Pushing to the connected branch redeploys automatically. These plans have no SSH, so run database migrations from your own computer (`npm run db:migrate` with the production `DATABASE_URL` in your local `.env`). Set `DATABASE_POOL_MAX=5` on shared plans.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (standalone) |
| `npm start` | Run the production build |
| `npm run typecheck` | TypeScript check |
| `npm run db:generate` | Create a migration from schema changes |
| `npm run db:migrate` | Apply migrations |
| `npm run db:studio` | Browse the database |
