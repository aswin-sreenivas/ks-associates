/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Static Prerender Entry Point for Independent Page & Project HTML Generation
 */

import React from 'react';
import { renderToString } from 'react-dom/server';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SvgSprite } from './components/Icon';
import { AppRoute, VALID_PAGE_ROUTES } from './types/app';
import { CmsDataProvider } from './context/CmsDataContext';
import { PROJECTS, ProjectItem } from './data/company';
import {
  IS_STAGING,
  OFFICIAL_SITE_ORIGIN,
  buildPageJsonLd,
  getPageSeoConfig,
  getProjectSeoConfig,
  resolveAbsoluteAssetUrl,
} from './utils/seo';

const noop = () => {};

export { VALID_PAGE_ROUTES, IS_STAGING, OFFICIAL_SITE_ORIGIN, PROJECTS };

async function renderRouteHtml(route: AppRoute): Promise<string> {
  let routeElement: React.ReactElement;

  if (route === 'home') {
    const { Home } = await import('./pages/Home');
    routeElement = (
      <Home onNavigate={noop} onOpenProjectModal={noop} onOpenContactModal={noop} />
    );
  } else if (route === 'about') {
    const { About } = await import('./pages/About');
    routeElement = (
      <About onNavigate={noop} onOpenContactModal={noop} onOpenProjectModal={noop} />
    );
  } else if (route === 'services') {
    const { Services } = await import('./pages/Services');
    routeElement = <Services onNavigate={noop} onOpenContactModal={noop} />;
  } else if (route === 'projects') {
    const { Projects } = await import('./pages/Projects');
    routeElement = (
      <Projects onOpenProjectModal={noop} onOpenContactModal={noop} onNavigate={noop} />
    );
  } else if (route === 'awards') {
    const { Awards } = await import('./pages/Awards');
    routeElement = <Awards onNavigate={noop} onOpenContactModal={noop} />;
  } else if (route === 'gallery') {
    const { Gallery } = await import('./pages/Gallery');
    routeElement = (
      <Gallery onNavigate={noop} onOpenProjectModal={noop} onOpenContactModal={noop} />
    );
  } else if (route === 'contact') {
    const { Contact } = await import('./pages/Contact');
    routeElement = <Contact />;
  } else if (route === 'admin') {
    const { Admin } = await import('./pages/Admin');
    routeElement = <Admin onNavigate={noop} />;
  } else {
    const { NotFound } = await import('./pages/NotFound');
    routeElement = <NotFound onNavigate={noop} />;
  }

  return renderToString(
    <CmsDataProvider>
      <ErrorBoundary>
        <div className="ks-app-shell">
          <SvgSprite />
          <a href="#main-content" className="ks-skip-link">
            Skip to main content
          </a>
          <Navbar currentPage={route} onNavigate={noop} onOpenContactModal={noop} />
          <main id="main-content" tabIndex={-1} className="ks-main">
            {routeElement}
          </main>
          <Footer onNavigate={noop} />
          <WhatsAppButton />
        </div>
      </ErrorBoundary>
    </CmsDataProvider>
  );
}

export async function prerenderRoute(route: AppRoute) {
  const { config, canonicalUrl, absoluteImageUrl, robotsContent } = getPageSeoConfig(route);
  const jsonLd = buildPageJsonLd(route);
  const appHtml = await renderRouteHtml(route);

  return {
    route,
    appHtml,
    title: config.title,
    description: config.description,
    canonicalUrl,
    imageUrl: absoluteImageUrl,
    imageAlt: config.imageAlt,
    robotsContent,
    jsonLdString: JSON.stringify(jsonLd),
  };
}

export async function prerenderProjectRoute(project: ProjectItem) {
  const projectConfig = getProjectSeoConfig(project);
  const { canonicalUrl, robotsContent } = getPageSeoConfig(
    'projects',
    projectConfig.canonicalPath
  );
  const imageUrl = resolveAbsoluteAssetUrl(projectConfig.image);
  const jsonLd = buildPageJsonLd('projects', {
    canonicalUrl,
    title: projectConfig.title,
    description: projectConfig.description,
    imageUrl,
    project,
  });
  const appHtml = await renderRouteHtml('projects');

  return {
    route: 'projects' as AppRoute,
    projectId: project.id,
    appHtml,
    title: projectConfig.title,
    description: projectConfig.description,
    canonicalUrl,
    imageUrl,
    imageAlt: projectConfig.imageAlt,
    robotsContent,
    jsonLdString: JSON.stringify(jsonLd),
  };
}
