/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Centralized Deployment, Domain & Search Console Configuration
 *
 * HOW TO SWITCH TO YOUR PERMANENT CUSTOM DOMAIN LATER:
 * 1. Update `DEFAULT_SITE_ORIGIN` below (e.g. 'https://your-permanent-domain.com' with no trailing slash),
 *    or set `VITE_SITE_URL` in your Vercel Environment Variables.
 * 2. Run `npm run build` so `public/sitemap.xml`, `public/robots.txt`, and all prerendered pages
 *    regenerate canonical URLs, Open Graph URLs, and JSON-LD structured data automatically.
 */

export const DEFAULT_SITE_ORIGIN = 'https://www.ksassociatesengineering.com';

function normalizeOrigin(rawUrl: string | undefined): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return DEFAULT_SITE_ORIGIN;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.protocol}//${parsed.host}`;
    }
  } catch {
    // Fall back to DEFAULT_SITE_ORIGIN if VITE_SITE_URL is malformed
  }
  return DEFAULT_SITE_ORIGIN;
}

const configuredSiteUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL) ||
  (typeof process !== 'undefined' ? process.env?.VITE_SITE_URL : undefined);

export const OFFICIAL_SITE_ORIGIN = normalizeOrigin(configuredSiteUrl);

/**
 * Toggle to `false` once ready for public Google / Bing indexing.
 * While `true`, every prerendered page outputs `noindex, nofollow` and `robots.txt` disallows all crawlers.
 */
export const IS_STAGING = false;

/**
 * Optional Search Console, Bing Webmaster & GA4 measurement tokens injected only when configured
 * via Vercel / Vite environment variables (no placeholder or fake tracking IDs).
 */
export const TRACKING_CONFIG = {
  gaMeasurementId: (
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GA_MEASUREMENT_ID) ||
    ''
  ).trim(),
  googleSiteVerification: (
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GSC_VERIFICATION) ||
    ''
  ).trim(),
  bingSiteVerification: (
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_BING_VERIFICATION) ||
    ''
  ).trim(),
} as const;
