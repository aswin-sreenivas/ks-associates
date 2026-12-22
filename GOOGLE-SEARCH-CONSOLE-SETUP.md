# Google Search Console, Bing Webmaster & GA4 Setup Guide

This guide explains how to connect **K S Associates** (`https://www.ksassociatesengineering.com/`) to Google Search Console, Bing Webmaster Tools, and Google Analytics 4, and how to migrate smoothly when your permanent custom domain is connected.

---

## 1. Current Active SEO Endpoints

Once deployed on Vercel (`https://www.ksassociatesengineering.com/`):
- **Robots File:** `https://www.ksassociatesengineering.com/robots.txt`
- **XML Sitemap:** `https://www.ksassociatesengineering.com/sitemap.xml`
- **Primary Indexed Pages:**
  - `https://www.ksassociatesengineering.com/`
  - `https://www.ksassociatesengineering.com/about/`
  - `https://www.ksassociatesengineering.com/services/`
  - `https://www.ksassociatesengineering.com/projects/`
  - `https://www.ksassociatesengineering.com/awards/`
  - `https://www.ksassociatesengineering.com/gallery/`
  - `https://www.ksassociatesengineering.com/contact/`
  - Plus dedicated canonical project pages (`/projects/<project-id>/`) listed in `sitemap.xml`.
- **Private / Unindexed Paths:** `/admin/` and `/api/` are explicitly disallowed in `robots.txt` and excluded from `sitemap.xml`. Error pages (`/404.html`) carry `noindex, nofollow`.

---

## 2. Configure Verification & Analytics Environment Variables (Optional, Zero Hardcoded IDs)

The application already reads optional verification and analytics variables from `src/config/site.ts` and injects them automatically at runtime when set in Vercel:

1. In your **Vercel Project Dashboard → Settings → Environment Variables**, add whichever IDs you have created:
   - `VITE_SITE_URL` = `https://www.ksassociatesengineering.com` (update later when you connect your custom domain)
   - `VITE_GSC_VERIFICATION` = `<your Google Search Console meta verification content token>`
   - `VITE_BING_VERIFICATION` = `<your Bing Webmaster msvalidate.01 token>`
   - `VITE_GA_MEASUREMENT_ID` = `G-XXXXXXXXXX` (your real Google Analytics 4 Measurement ID)
2. Redeploy on Vercel so Vite bundles those `VITE_*` variables into the static build.

> When these variables are left blank, the site cleanly skips injecting verification tags and analytics scripts—no placeholder or fake tracking IDs are ever loaded.

---

## 3. Google Search Console Setup (`https://www.ksassociatesengineering.com`)

1. Open [Google Search Console](https://search.google.com/search-console).
2. Click **Add Property** → select **URL prefix** and enter:  
   `https://www.ksassociatesengineering.com/`
3. Verify ownership using **HTML tag**:
   - Copy ONLY the `content="..."` value from Google's `<meta name="google-site-verification" content="...">` snippet.
   - Save it as `VITE_GSC_VERIFICATION` in Vercel Environment Variables and trigger a redeploy.
   - Return to Search Console and click **Verify**.
4. Submit your sitemap:
   - Open **Indexing → Sitemaps**.
   - Enter `sitemap.xml` (full URL: `https://www.ksassociatesengineering.com/sitemap.xml`) and click **Submit**.
5. Request priority indexing:
   - Use **URL Inspection** to inspect and click **Request Indexing** for:
     - `https://www.ksassociatesengineering.com/`
     - `https://www.ksassociatesengineering.com/services/`
     - `https://www.ksassociatesengineering.com/projects/`
     - `https://www.ksassociatesengineering.com/contact/`
6. Validate Schema.org Rich Results:
   - Test `https://www.ksassociatesengineering.com/` and `https://www.ksassociatesengineering.com/services/` using [Google Rich Results Test](https://search.google.com/test/rich-results) and [Schema.org Validator](https://validator.schema.org/).

---

## 4. Bing Webmaster Tools Setup

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters/).
2. You can either **Import directly from Google Search Console** (fastest after GSC is verified), or verify via HTML meta tag (`VITE_BING_VERIFICATION`).
3. Confirm `https://www.ksassociatesengineering.com/sitemap.xml` appears under **Sitemaps**.

---

## 5. Google Analytics 4 (GA4) Setup

1. In [Google Analytics](https://analytics.google.com/), create a **Web Data Stream** pointing to `https://www.ksassociatesengineering.com`.
2. Copy your **Measurement ID** (format: `G-XXXXXXXXXX`).
3. Set `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in Vercel Environment Variables and redeploy.
4. Note: `src/utils/seo.ts` automatically fires SPA `page_view` events on every client-side route navigation (`Home`, `Services`, `Projects`, individual project lightboxes, `Contact`, etc.) without double-counting initial load.

---

## 6. How to Switch to Another Custom Domain Later

Domain configuration is centralized so migrating from `https://www.ksassociatesengineering.com` to another domain takes one update + one rebuild:

1. **Connect your custom domain in Vercel:** Project Settings → Domains (configure DNS `A` / `CNAME` records as instructed by Vercel and redirect the secondary `www` or `.vercel.app` domain cleanly inside Vercel once your permanent domain is active).
2. **Update the centralized site origin:**
   - Open `/src/config/site.ts` and change `DEFAULT_SITE_ORIGIN` from `'https://www.ksassociatesengineering.com'` to `'https://your-permanent-domain.com'` (no trailing slash), **and** update `VITE_SITE_URL` in Vercel Environment Variables if set.
   - Also update the static fallback domain strings in `/index.html` (or keep `VITE_SITE_URL` / `DEFAULT_SITE_ORIGIN` aligned before running `npm run build`).
3. **Regenerate all SEO assets automatically:**
   - Run `npm run build` (which runs `scripts/prerender.mjs`).
   - This automatically regenerates `/public/sitemap.xml`, `/public/robots.txt`, `/dist/sitemap.xml`, `/dist/robots.txt`, and every prerendered HTML page's canonical URL, `og:url`, `og:image`, and JSON-LD structured data with your permanent domain.
4. **Add & submit the new domain in Google Search Console & Bing Webmaster Tools** and submit the updated `sitemap.xml`.
