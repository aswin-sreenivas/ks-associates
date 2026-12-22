/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Centralized SEO Metadata, JSON-LD Schema & Analytics Readiness Manager
 */

import { AppRoute, getRoutePath, isValidPageRoute } from '../types/app';
import { COMPANY_INFO, ProjectItem } from '../data/company';
import { IS_STAGING, OFFICIAL_SITE_ORIGIN, TRACKING_CONFIG } from '../config/site';

export { IS_STAGING, OFFICIAL_SITE_ORIGIN, TRACKING_CONFIG };

export interface PageSeoConfig {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  breadcrumbName: string;
  type: string;
  canonicalPath?: string;
  project?: ProjectItem;
}

export const PAGE_SEO: Record<AppRoute, PageSeoConfig> = {
  home: {
    title: 'K S Associates, Feroke | Civil Contractors & Surveyors',
    description:
      'K S Associates in Feroke, Kozhikode (Calicut) — trusted civil contractors offering building construction, RCC works & Total Station land surveying in Kerala.',
    image: '/og-image.jpg',
    imageAlt: 'K S Associates – Building Construction & Land Surveying in Feroke, Kozhikode',
    breadcrumbName: 'Home',
    type: 'website',
  },
  about: {
    title: 'About K S Associates | Civil Engineers in Feroke, Calicut',
    description:
      'Learn about K S Associates, an engineering and construction company in Feroke, Kozhikode with certified RCC works and precision land surveying across Kerala.',
    image: '/og-image.jpg',
    imageAlt: 'About K S Associates – Civil Engineering & Surveying in Feroke, Kozhikode',
    breadcrumbName: 'About',
    type: 'website',
  },
  services: {
    title: 'Building Construction & Surveying | K S Associates Kozhikode',
    description:
      'Building construction services in Calicut, RCC structural contracting, Total Station surveying, and DGPS land surveying services in Kozhikode, Kerala.',
    image: '/og-construction.jpg',
    imageAlt: 'K S Associates – Building Construction & Total Station Surveying Services',
    breadcrumbName: 'Services',
    type: 'website',
  },
  projects: {
    title: 'Construction & Land Survey Projects | K S Associates Kerala',
    description:
      'Explore commercial complexes, residential villas, RCC subcontract works, and Total Station road survey projects in Feroke, Kozhikode, and Kerala.',
    image: '/og-projects.jpg',
    imageAlt: 'K S Associates – Construction Projects, CAD Plans & Survey Portfolio',
    breadcrumbName: 'Projects',
    type: 'website',
  },
  awards: {
    title: 'Certificates, Awards & Reviews | K S Associates Kozhikode',
    description:
      'Verified Selmec subcontract structural completion certificate, engineering awards, GST registration, and client reviews for K S Associates in Feroke, Calicut.',
    image: '/og-construction.jpg',
    imageAlt: 'K S Associates – Awards, Subcontract Certificates & Client Reviews',
    breadcrumbName: 'Awards',
    type: 'website',
  },
  gallery: {
    title: 'Architecture, CAD Plans & Survey Gallery | K S Associates',
    description:
      'View 3D exterior elevations, CAD working floor plans, RCC construction progress, and Total Station land survey fieldwork across Kozhikode and Kerala.',
    image: '/og-projects.jpg',
    imageAlt: 'K S Associates – 3D Elevations, CAD Floor Plans & Field Survey Gallery',
    breadcrumbName: 'Gallery',
    type: 'website',
  },
  contact: {
    title: 'Contact K S Associates | Feroke, Kozhikode (+91 99473 33150)',
    description:
      'Visit K S Associates at Farook Hospital Complex, Feroke, Calicut – 673631, Kerala or call +91 99473 33150 for construction and land surveying quotes.',
    image: '/og-surveying.jpg',
    imageAlt: 'Contact K S Associates Engineering Office in Feroke, Kozhikode',
    breadcrumbName: 'Contact',
    type: 'website',
  },
  admin: {
    title: 'Admin Portal | K S Associates',
    description:
      'Private management workspace for K S Associates administrators.',
    image: '/og-image.jpg',
    imageAlt: 'K S Associates – Engineering Construction & Surveying',
    breadcrumbName: 'Admin',
    type: 'website',
  },
  'not-found': {
    title: 'Page Not Found (404) | K S Associates',
    description:
      'The requested page could not be found on K S Associates – Civil Engineering, Construction & Land Surveying in Feroke, Kozhikode.',
    image: '/og-image.jpg',
    imageAlt: 'K S Associates – Engineering Construction & Surveying',
    breadcrumbName: 'Page Not Found',
    type: 'website',
  },
};

export function getRobotsDirective(route: AppRoute): string {
  if (IS_STAGING || route === 'not-found' || route === 'admin') {
    return 'noindex, nofollow';
  }
  return 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
}

export function resolveAbsoluteAssetUrl(assetPath: string): string {
  if (!assetPath) {
    return `${OFFICIAL_SITE_ORIGIN}/og-image.jpg`;
  }
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://') || assetPath.startsWith('data:')) {
    return assetPath;
  }
  return `${OFFICIAL_SITE_ORIGIN}${assetPath.startsWith('/') ? assetPath : `/${assetPath}`}`;
}

export function getProjectSeoConfig(project: ProjectItem): PageSeoConfig {
  const shortLocation = project.location.split(',')[0].trim();
  return {
    title: `${project.title} | ${shortLocation} – K S Associates`,
    description: project.description,
    image: project.image || '/og-projects.jpg',
    imageAlt: `${project.title} in ${project.location} — ${project.projectType} by K S Associates`,
    breadcrumbName: project.title,
    type: 'website',
    canonicalPath: `/projects/${project.id}/`,
    project,
  };
}

export function getPageSeoConfig(
  pageKey: string,
  customCanonicalPath?: string
): {
  route: AppRoute;
  config: PageSeoConfig;
  canonicalUrl: string;
  absoluteImageUrl: string;
  robotsContent: string;
} {
  const route: AppRoute =
    pageKey === 'not-found'
      ? 'not-found'
      : pageKey === 'admin'
        ? 'admin'
        : isValidPageRoute(pageKey)
          ? pageKey
          : 'home';

  const config = PAGE_SEO[route];
  const rawPath = customCanonicalPath
    ? customCanonicalPath.startsWith('/')
      ? customCanonicalPath
      : `/${customCanonicalPath}`
    : route === 'not-found'
      ? '/'
      : getRoutePath(route);
  const canonicalUrl = `${OFFICIAL_SITE_ORIGIN}${rawPath}`;
  const absoluteImageUrl = resolveAbsoluteAssetUrl(config.image);

  return {
    route,
    config,
    canonicalUrl,
    absoluteImageUrl,
    robotsContent: getRobotsDirective(route),
  };
}

export interface JsonLdOptions {
  canonicalUrl?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  project?: ProjectItem;
}

export function buildPageJsonLd(
  pageKey: AppRoute,
  options?: JsonLdOptions
): Record<string, unknown> {
  const base = getPageSeoConfig(pageKey);
  const canonicalUrl = options?.canonicalUrl || base.canonicalUrl;
  const pageTitle = options?.title || base.config.title;
  const pageDescription = options?.description || base.config.description;
  const pageImageUrl = options?.imageUrl || base.absoluteImageUrl;

  const orgId = `${OFFICIAL_SITE_ORIGIN}/#organization`;
  const websiteId = `${OFFICIAL_SITE_ORIGIN}/#website`;
  const webpageId = `${canonicalUrl}#webpage`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;

  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${OFFICIAL_SITE_ORIGIN}/`,
    },
  ];

  if (options?.project) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Projects',
      item: `${OFFICIAL_SITE_ORIGIN}/projects/`,
    });
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: options.project.title,
      item: canonicalUrl,
    });
  } else if (pageKey !== 'home' && pageKey !== 'not-found') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: base.config.breadcrumbName,
      item: canonicalUrl,
    });
  }

  const serviceAreas = [
    { '@type': 'City', name: 'Feroke' },
    { '@type': 'City', name: 'Kozhikode' },
    { '@type': 'City', name: 'Calicut' },
    { '@type': 'City', name: 'Malappuram' },
    { '@type': 'State', name: 'Kerala' },
  ];

  const graphNodes: Array<Record<string, unknown>> = [
    {
      '@type': ['GeneralContractor', 'LocalBusiness', 'Organization'],
      '@id': orgId,
      name: COMPANY_INFO.name,
      alternateName: [
        'KS Associates',
        'KS Associates Feroke',
        'K S Associates Feroke',
        'KS Associates Engineering',
        'KS Associates Engineering Construction and Survey',
      ],
      legalName: COMPANY_INFO.fullName,
      slogan: COMPANY_INFO.tagline,
      url: `${OFFICIAL_SITE_ORIGIN}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${OFFICIAL_SITE_ORIGIN}/assets/aistudio/Dark_Olive_Compass_Engineering_Logo_4658eaa5.png`,
      },
      image: [
        `${OFFICIAL_SITE_ORIGIN}/og-image.jpg`,
        `${OFFICIAL_SITE_ORIGIN}/og-construction.jpg`,
        `${OFFICIAL_SITE_ORIGIN}/og-surveying.jpg`,
      ],
      description:
        'Civil engineering contractors and land surveyors in Feroke, Kozhikode providing building construction services in Calicut, RCC structural works, and Total Station and DGPS land surveying across Kerala.',
      telephone: COMPANY_INFO.phone,
      email: COMPANY_INFO.email,
      taxID: COMPANY_INFO.gstin,
      hasMap: COMPANY_INFO.mapUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress: `${COMPANY_INFO.address.line1}, ${COMPANY_INFO.address.landmark}, ${COMPANY_INFO.address.postOffice}`,
        addressLocality: 'Feroke, Calicut',
        addressRegion: COMPANY_INFO.address.state,
        postalCode: COMPANY_INFO.address.pincode,
        addressCountry: 'IN',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: COMPANY_INFO.coordinates.lat,
        longitude: COMPANY_INFO.coordinates.lng,
      },
      areaServed: serviceAreas,
      knowsAbout: [
        'Building Construction Services',
        'RCC Structural Contracting',
        'Total Station Land Surveying',
        'DGPS Surveying Services',
        'Topographical and Contour Mapping',
        'Highway and Route Surveying',
        'Architectural CAD Floor Planning',
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: COMPANY_INFO.phone,
        email: COMPANY_INFO.email,
        contactType: 'customer service',
        areaServed: 'IN-KL',
        availableLanguage: ['English', 'Malayalam'],
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '09:00',
          closes: '18:00',
        },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${OFFICIAL_SITE_ORIGIN}/`,
      name: COMPANY_INFO.name,
      alternateName: ['KS Associates', 'KS Associates Feroke', 'K S Associates Feroke'],
      publisher: { '@id': orgId },
      inLanguage: 'en-IN',
    },
    {
      '@type': 'WebPage',
      '@id': webpageId,
      url: canonicalUrl,
      name: pageTitle,
      description: pageDescription,
      isPartOf: { '@id': websiteId },
      about: { '@id': orgId },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: pageImageUrl,
      },
      breadcrumb: { '@id': breadcrumbId },
      inLanguage: 'en-IN',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: breadcrumbItems,
    },
  ];

  if (pageKey === 'home' || pageKey === 'services') {
    graphNodes.push(
      {
        '@type': 'Service',
        '@id': `${OFFICIAL_SITE_ORIGIN}/services/#construction-service`,
        name: 'Building Construction & RCC Structural Contracting',
        serviceType: 'Building Construction & Civil Contracting',
        url: `${OFFICIAL_SITE_ORIGIN}/services/#construction`,
        description:
          'Turnkey residential, villa, and commercial building construction services in Calicut alongside certified RCC structural subcontracting across Kozhikode and Kerala.',
        provider: { '@id': orgId },
        areaServed: serviceAreas,
      },
      {
        '@type': 'Service',
        '@id': `${OFFICIAL_SITE_ORIGIN}/services/#surveying-service`,
        name: 'Total Station & DGPS Land Surveying Services',
        serviceType: 'Land Surveying & Topographical Mapping',
        url: `${OFFICIAL_SITE_ORIGIN}/services/#survey`,
        description:
          'Total Station surveying in Kerala, DGPS surveying services, boundary demarcation, contour mapping, highway route surveys, and pile/column setting-out in Kozhikode.',
        provider: { '@id': orgId },
        areaServed: serviceAreas,
      }
    );
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graphNodes,
  };
}

function setMetaTag(selector: string, attribute: 'content', value: string) {
  let element = document.querySelector(selector) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    if (selector.startsWith('meta[name="')) {
      const name = selector.slice(11, -2);
      element.setAttribute('name', name);
    } else if (selector.startsWith('meta[property="')) {
      const property = selector.slice(15, -2);
      element.setAttribute('property', property);
    }
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

function setCanonicalTag(url: string) {
  let element = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', url);
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __ksTrackingInitialized?: boolean;
  }
}

const VALID_GA4_ID = /^G-[A-Z0-9]+$/i;
const VALID_VERIFICATION_TOKEN = /^[a-zA-Z0-9._-]{8,128}$/;

export function initSearchAndAnalyticsReadiness(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (window.__ksTrackingInitialized) return;
  window.__ksTrackingInitialized = true;

  if (VALID_VERIFICATION_TOKEN.test(TRACKING_CONFIG.googleSiteVerification)) {
    setMetaTag(
      'meta[name="google-site-verification"]',
      'content',
      TRACKING_CONFIG.googleSiteVerification
    );
  }

  if (VALID_VERIFICATION_TOKEN.test(TRACKING_CONFIG.bingSiteVerification)) {
    setMetaTag('meta[name="msvalidate.01"]', 'content', TRACKING_CONFIG.bingSiteVerification);
  }

  if (VALID_GA4_ID.test(TRACKING_CONFIG.gaMeasurementId)) {
    const gaId = TRACKING_CONFIG.gaMeasurementId;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { send_page_view: false });

    if (!document.querySelector(`script[data-ks-ga="${gaId}"]`)) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      script.setAttribute('data-ks-ga', gaId);
      document.head.appendChild(script);
    }
  }
}

export function trackPageView(pageUrl: string, pageTitle: string): void {
  if (typeof window === 'undefined') return;
  if (!VALID_GA4_ID.test(TRACKING_CONFIG.gaMeasurementId)) return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_location: pageUrl,
      page_title: pageTitle,
    });
  }
}

export function updatePageSeo(pageKey: string, customConfig?: Partial<PageSeoConfig>) {
  const {
    route,
    config: baseConfig,
    canonicalUrl,
    absoluteImageUrl,
    robotsContent,
  } = getPageSeoConfig(pageKey, customConfig?.canonicalPath);
  const config = { ...baseConfig, ...customConfig };

  document.title = config.title;
  setMetaTag('meta[name="description"]', 'content', config.description);
  setMetaTag('meta[name="robots"]', 'content', robotsContent);
  setMetaTag('meta[name="googlebot"]', 'content', robotsContent);
  setMetaTag('meta[name="bingbot"]', 'content', robotsContent);

  setMetaTag('meta[property="og:title"]', 'content', config.title);
  setMetaTag('meta[property="og:description"]', 'content', config.description);
  setMetaTag('meta[property="og:type"]', 'content', config.type || 'website');

  const resolvedImageUrl = customConfig?.image
    ? resolveAbsoluteAssetUrl(customConfig.image)
    : absoluteImageUrl;

  setMetaTag('meta[property="og:image"]', 'content', resolvedImageUrl);
  setMetaTag('meta[property="og:image:secure_url"]', 'content', resolvedImageUrl);
  setMetaTag('meta[property="og:image:alt"]', 'content', config.imageAlt);
  setMetaTag('meta[name="twitter:image"]', 'content', resolvedImageUrl);
  setMetaTag('meta[name="twitter:image:alt"]', 'content', config.imageAlt);

  setCanonicalTag(canonicalUrl);
  setMetaTag('meta[property="og:url"]', 'content', canonicalUrl);

  setMetaTag('meta[name="twitter:title"]', 'content', config.title);
  setMetaTag('meta[name="twitter:description"]', 'content', config.description);

  const jsonLdScript = document.getElementById('structured-data-jsonld');
  if (jsonLdScript) {
    jsonLdScript.textContent = JSON.stringify(
      buildPageJsonLd(route, {
        canonicalUrl,
        title: config.title,
        description: config.description,
        imageUrl: resolvedImageUrl,
        project: customConfig?.project,
      })
    );
  }

  trackPageView(canonicalUrl, config.title);
}
