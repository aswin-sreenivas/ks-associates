/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Synchronous Route Component Registry & Resilient Preloader
 */

import type { ComponentType } from 'react';
import { AppRoute, PageRoute, ServiceCategory } from '../types/app';
import { ProjectItem } from '../data/company';

export interface HomeModuleProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenProjectModal: (project: ProjectItem) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
}

export interface AboutModuleProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
  onOpenProjectModal?: (project: ProjectItem) => void;
}

export interface ServicesModuleProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
}

export interface ProjectsModuleProps {
  onOpenProjectModal: (project: ProjectItem) => void;
  onOpenContactModal: () => void;
  onNavigate?: (page: PageRoute, hashSection?: string) => void;
}

export interface AwardsModuleProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
}

export interface GalleryModuleProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenProjectModal: (project: ProjectItem) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
}

export interface AdminModuleProps {
  onNavigate: (page: AppRoute, hashSection?: string) => void;
}

export interface NotFoundModuleProps {
  onNavigate?: (page: PageRoute) => void;
}

type RegistryRouteKey = AppRoute;

const loadedComponents: Partial<{
  home: ComponentType<HomeModuleProps>;
  about: ComponentType<AboutModuleProps>;
  services: ComponentType<ServicesModuleProps>;
  projects: ComponentType<ProjectsModuleProps>;
  awards: ComponentType<AwardsModuleProps>;
  gallery: ComponentType<GalleryModuleProps>;
  contact: ComponentType<Record<string, never>>;
  admin: ComponentType<AdminModuleProps>;
  'not-found': ComponentType<NotFoundModuleProps>;
}> = {};

const pendingLoads = new Map<RegistryRouteKey, Promise<boolean>>();

const ROUTE_PAGE_FILE: Record<RegistryRouteKey, string> = {
  home: 'Home',
  about: 'About',
  services: 'Services',
  projects: 'Projects',
  awards: 'Awards',
  gallery: 'Gallery',
  contact: 'Contact',
  admin: 'Admin',
  'not-found': 'NotFound',
};

const ROUTE_EXPORT_NAME: Record<RegistryRouteKey, string> = {
  home: 'Home',
  about: 'About',
  services: 'Services',
  projects: 'Projects',
  awards: 'Awards',
  gallery: 'Gallery',
  contact: 'Contact',
  admin: 'Admin',
  'not-found': 'NotFound',
};

export function getLoadedPageComponent<K extends RegistryRouteKey>(route: K) {
  return loadedComponents[route];
}

function loadRouteStatic(route: RegistryRouteKey): Promise<void> {
  if (route === 'home') {
    return import('../pages/Home').then((m) => {
      loadedComponents.home = m.Home;
    });
  }
  if (route === 'about') {
    return import('../pages/About').then((m) => {
      loadedComponents.about = m.About;
    });
  }
  if (route === 'services') {
    return import('../pages/Services').then((m) => {
      loadedComponents.services = m.Services;
    });
  }
  if (route === 'projects') {
    return import('../pages/Projects').then((m) => {
      loadedComponents.projects = m.Projects;
    });
  }
  if (route === 'awards') {
    return import('../pages/Awards').then((m) => {
      loadedComponents.awards = m.Awards;
    });
  }
  if (route === 'gallery') {
    return import('../pages/Gallery').then((m) => {
      loadedComponents.gallery = m.Gallery;
    });
  }
  if (route === 'contact') {
    return import('../pages/Contact').then((m) => {
      loadedComponents.contact = m.Contact;
    });
  }
  if (route === 'admin') {
    return import('../pages/Admin').then((m) => {
      loadedComponents.admin = m.Admin;
    });
  }
  return import('../pages/NotFound').then((m) => {
    loadedComponents['not-found'] = m.NotFound;
  });
}

async function retryDevModuleImport(route: RegistryRouteKey): Promise<boolean> {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return false;
  }
  const fileName = ROUTE_PAGE_FILE[route];
  const exportName = ROUTE_EXPORT_NAME[route];
  try {
    await new Promise((resolve) => window.setTimeout(resolve, 250));
    const retryUrl = `/src/pages/${fileName}.tsx?retry=${Date.now()}`;
    const mod = (await import(/* @vite-ignore */ retryUrl)) as Record<string, unknown>;
    const comp = mod[exportName];
    if (typeof comp === 'function' || (typeof comp === 'object' && comp !== null)) {
      (loadedComponents as Record<string, unknown>)[route] = comp;
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function preloadPageComponent(route: AppRoute): Promise<boolean> {
  if (loadedComponents[route]) {
    return Promise.resolve(true);
  }

  const existing = pendingLoads.get(route);
  if (existing) {
    return existing;
  }

  const loader = loadRouteStatic(route)
    .then(() => true)
    .catch(async () => retryDevModuleImport(route))
    .finally(() => {
      pendingLoads.delete(route);
    });

  pendingLoads.set(route, loader);
  return loader;
}
