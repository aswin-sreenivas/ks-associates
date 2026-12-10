/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Shared Application Route & Service Types
 */

export type PageRoute = 'home' | 'about' | 'services' | 'projects' | 'awards' | 'gallery' | 'contact';
export type AppRoute = PageRoute | 'admin' | 'not-found';

export type ServiceCategory = 'Construction' | 'Survey';
export type ServiceSectionId = 'construction' | 'survey';

export const VALID_PAGE_ROUTES: readonly PageRoute[] = [
  'home',
  'about',
  'services',
  'projects',
  'awards',
  'gallery',
  'contact',
] as const;

export const ROUTE_PATHS: Record<PageRoute, string> = {
  home: '/',
  about: '/about/',
  services: '/services/',
  projects: '/projects/',
  awards: '/awards/',
  gallery: '/gallery/',
  contact: '/contact/',
};

export function isValidPageRoute(value: string): value is PageRoute {
  return (VALID_PAGE_ROUTES as readonly string[]).includes(value);
}

export function getAdminRoutePath(isAuthenticated: boolean): string {
  return isAuthenticated ? '/admin/' : '/admin/login';
}

export function getRoutePath(route: AppRoute, hashSection?: string): string {
  const basePath =
    route === 'admin' ? '/admin/' : route === 'not-found' ? '/' : ROUTE_PATHS[route];
  if (!hashSection) return basePath;
  const normalizedHash = hashSection.startsWith('#') ? hashSection : `#${hashSection}`;
  return `${basePath}${normalizedHash}`;
}

export function parseProjectIdFromPathname(pathname: string): string | null {
  const segments = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  if (segments.length === 2 && segments[0].toLowerCase() === 'projects') {
    return segments[1];
  }
  return null;
}

export function parseRouteFromLocation(pathname: string, hash: string): AppRoute {
  const segments = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);

  if (segments.length === 0) {
    const hashSegment = hash.replace(/^#\/?/, '').split('?')[0].split('/')[0].toLowerCase();
    if (hashSegment === 'admin') {
      return 'admin';
    }
    if (isValidPageRoute(hashSegment)) {
      return hashSegment;
    }
    return 'home';
  }

  const firstSegment = segments[0].toLowerCase();

  if (firstSegment === 'admin') {
    const subSegment = segments[1]?.toLowerCase();
    if (segments.length === 1 || (segments.length === 2 && (subSegment === 'login' || subSegment === 'dashboard'))) {
      return 'admin';
    }
    return 'not-found';
  }

  if (firstSegment === 'projects' && segments.length <= 2) {
    return 'projects';
  }

  if (segments.length === 1 && isValidPageRoute(firstSegment)) {
    return firstSegment;
  }

  return 'not-found';
}
