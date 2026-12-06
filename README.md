# Emergency Medical Fundraising Appeal — Vaishnavi Swapnil Shinge

Multilingual (**English**, **हिंदी**, **मराठी**) emergency medical fundraising website built for **Cloudflare Pages** and redirecting donations directly to the official ImpactGuru campaign: <http://impactguru.com/s/GVhdJM>.

## Routes
- `/` — English (default)
- `/en/` — English
- `/hi/` — Hindi (`हिंदी`)
- `/mr/` — Marathi (`मराठी`)

## Local Commands
```bash
npm run build      # Generates static site in dist/
npm run dev        # Builds and previews locally at http://127.0.0.1:4321/
npm run configure  # Guided setup to update campaign details, photos, or reports
```

## Cloudflare Deployment
- **Cloudflare Workers & Pages (Git Integration):**
  - **Build command:** `npm run build`
  - **Deploy command:** `npx wrangler deploy` (configured via `wrangler.toml` `[assets] directory = "./dist"`)
- **Cloudflare Pages (Direct Upload / Pages CLI):**
  - **Build output directory:** `dist` (or `npx wrangler pages deploy dist`)

See [HOW_TO_ADD_CONTENT.md](HOW_TO_ADD_CONTENT.md) for content and deployment details.
