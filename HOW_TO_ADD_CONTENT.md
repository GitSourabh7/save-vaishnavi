# How to Add Her Photos, Medical Reports & ImpactGuru Link (and Deploy to Cloudflare Pages)

## Option A — Fast Guided Setup (Recommended)
Run the interactive setup script in PowerShell:

```powershell
npm run configure
```

It asks for:
1. Your **official ImpactGuru campaign URL**
2. Your **Cloudflare site URL** (e.g. `https://your-site.pages.dev` — needed for WhatsApp link previews & `hreflang`)
3. Child's verified details (name, age, medical condition, hospital, treatment estimate)
4. Paths to her **photos** and **original medical reports** (copies them automatically into `content/photos/` and `content/documents/` and rebuilds `dist/`).

---

## Option B — Manual Setup in 3 Steps

### 1. Add Her Photos
Copy `.jpg`, `.jpeg`, `.png`, or `.webp` photos into `content/photos/` (example: `her-photo.jpg`).

### 2. Add Her Original Medical Reports & Hospital Estimates
Copy original `.pdf`, `.jpg`, `.jpeg`, `.png`, or `.webp` files into `content/documents/` (example: `hospital-estimate.pdf`, `diagnosis-report.jpg`).
- Never alter or translate the original document files themselves.
- You can optionally provide translated summaries in `translatedSummary` (the website automatically labels them as translated summaries).

### 3. Update `campaign.config.json`
Fill in `impactguruUrl`, `siteUrl`, `child`, `medical`, `fundraising`, `familyContact`, `photos`, and `documents`:

```json
{
  "siteUrl": "https://your-campaign.pages.dev",
  "impactguruUrl": "https://www.impactguru.com/fundraiser/...",
  "photos": [
    {
      "file": "her-photo.jpg",
      "alt": {
        "en": "Photograph of [Name]",
        "hi": "[नाम] की तस्वीर",
        "mr": "[नाव] चे छायाचित्र"
      },
      "caption": {
        "en": "",
        "hi": "",
        "mr": ""
      }
    }
  ],
  "documents": [
    {
      "file": "hospital-estimate.pdf",
      "originalLanguage": "English",
      "issuedBy": {
        "en": "Hospital Name",
        "hi": "अस्पताल का नाम",
        "mr": "रुग्णालयाचे नाव"
      },
      "date": "2026-12-01",
      "title": {
        "en": "Official Hospital Treatment Estimate",
        "hi": "अस्पताल का आधिकारिक इलाज खर्च अनुमान",
        "mr": "अधिकृत रुग्णालय उपचार खर्च अंदाजपत्रक"
      },
      "translatedSummary": {
        "en": "Summary matching the exact hospital estimate.",
        "hi": "अस्पताल के अनुमान के अनुसार सारांश।",
        "mr": "रुग्णालयाच्या अंदाजपत्रकानुसार सारांश."
      }
    }
  ]
}
```

Then rebuild:

```powershell
npm run build
```

Preview locally:

```powershell
npm run dev
```

---

## Deploying to Cloudflare Pages

### Method 1: Git Integration (Cloudflare Dashboard)
- **Framework preset**: `None`
- **Build command**: `npm run build`
- **Build output directory**: `dist`

### Method 2: Direct Upload (`dist/` folder) or Wrangler CLI
1. Run `npm run build`
2. Upload the `dist/` folder directly in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Direct Upload**, OR run:
   ```powershell
   npx wrangler pages deploy dist
   ```
