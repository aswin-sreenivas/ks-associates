/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Corporate Website Application Root
 */

import React, { useState, useEffect, useCallback, Suspense, lazy, startTransition } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PROJECTS, ProjectItem } from './data/company';
import {
  AppRoute,
  PageRoute,
  ServiceCategory,
  getAdminRoutePath,
  getRoutePath,
  parseProjectIdFromPathname,
  parseRouteFromLocation,
} from './types/app';
import { Icon, SvgSprite } from './components/Icon';
import { updatePageSeo } from './utils/seo';
import { getLoadedPageComponent, preloadPageComponent } from './utils/pageLoader';
import { CmsDataProvider, useCmsData } from './context/CmsDataContext';

const SpeedInsights = (_props: { route?: string }) => null;

const RELOAD_GUARD_KEY = 'ks_chunk_reload_at';

function lazyWithRecovery<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(() =>
    factory().catch((error) => {
      if (typeof window !== 'undefined') {
        try {
          const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
          if (Date.now() - last > 8000) {
            window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
            window.location.reload();
            return new Promise<{ default: T }>(() => {});
          }
        } catch {
          // Ignore storage access errors in private iframes
        }
      }
      throw error;
    })
  );
}

const Home = lazyWithRecovery(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const About = lazyWithRecovery(() => import('./pages/About').then((m) => ({ default: m.About })));
const Services = lazyWithRecovery(() =>
  import('./pages/Services').then((m) => ({ default: m.Services }))
);
const Projects = lazyWithRecovery(() =>
  import('./pages/Projects').then((m) => ({ default: m.Projects }))
);
const Awards = lazyWithRecovery(() => import('./pages/Awards').then((m) => ({ default: m.Awards })));
const Gallery = lazyWithRecovery(() =>
  import('./pages/Gallery').then((m) => ({ default: m.Gallery }))
);
const Contact = lazyWithRecovery(() =>
  import('./pages/Contact').then((m) => ({ default: m.Contact }))
);
const Admin = lazyWithRecovery(() => import('./pages/Admin').then((m) => ({ default: m.Admin })));
const NotFound = lazyWithRecovery(() =>
  import('./pages/NotFound').then((m) => ({ default: m.NotFound }))
);
const ProjectLightbox = lazyWithRecovery(() =>
  import('./components/ProjectLightbox').then((m) => ({ default: m.ProjectLightbox }))
);
const ContactModal = lazyWithRecovery(() =>
  import('./components/ContactModal').then((m) => ({ default: m.ContactModal }))
);

function resolveInitialLocation(
  availableProjects: readonly ProjectItem[] = PROJECTS
): { route: AppRoute; project: ProjectItem | null } {
  if (typeof window === 'undefined') {
    return { route: 'home', project: null };
  }
  const projectSlug = parseProjectIdFromPathname(window.location.pathname);
  if (projectSlug) {
    const matched = availableProjects.find((p) => p.id === projectSlug);
    if (matched) {
      return { route: 'projects', project: matched };
    }
    return { route: 'not-found', project: null };
  }
  return {
    route: parseRouteFromLocation(window.location.pathname, window.location.hash),
    project: null,
  };
}

function scrollToSectionWithRetry(sectionId: string, attemptsLeft = 10) {
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (attemptsLeft > 0) {
    window.setTimeout(() => scrollToSectionWithRetry(sectionId, attemptsLeft - 1), 80);
  }
}

function AppContent() {
  const { projects, isAdminUser, authReady } = useCmsData();
  const [initialState] = useState(() => resolveInitialLocation(PROJECTS));
  const [currentPage, setCurrentPage] = useState<AppRoute>(initialState.route);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(initialState.project);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactDefaultService, setContactDefaultService] = useState<ServiceCategory | ''>('');
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Resolve deep-linked custom CMS project URLs after CMS sync
  useEffect(() => {
    if (typeof window === 'undefined' || selectedProject) return;
    const projectSlug = parseProjectIdFromPathname(window.location.pathname);
    if (!projectSlug) return;
    const matched = projects.find((p) => p.id === projectSlug);
    if (matched) {
      startTransition(() => {
        setCurrentPage('projects');
        setSelectedProject(matched);
      });
    }
  }, [projects, selectedProject]);

  // Synchronize browser history (popstate) and hash changes
  useEffect(() => {
    const applyRouteState = (next: { route: AppRoute; project: ProjectItem | null }) => {
      startTransition(() => {
        setCurrentPage(next.route);
        setSelectedProject(next.project);
      });

      const hashId = window.location.hash.replace(/^#/, '');
      if (next.route === 'services' && hashId) {
        scrollToSectionWithRetry(hashId);
      }
    };

    const syncRoute = () => {
      const next = resolveInitialLocation(projects);
      if (!getLoadedPageComponent(next.route)) {
        void preloadPageComponent(next.route).then((loaded) => {
          if (loaded) {
            applyRouteState(next);
            return;
          }
          try {
            const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
            if (Date.now() - last > 8000) {
              window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
              window.location.reload();
              return;
            }
          } catch {
            // Fall through to state transition
          }
          applyRouteState(next);
        });
        return;
      }
      applyRouteState(next);
    };

    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, [projects]);

  // Dynamically update document title, canonical URL, robots directives, OG & Twitter metadata
  useEffect(() => {
    if (selectedProject) {
      updatePageSeo('projects', {
        title: `${selectedProject.title} | Architectural Project – K S Associates`,
        description: selectedProject.description,
        image: selectedProject.image,
      });
    } else {
      updatePageSeo(currentPage);
    }
  }, [currentPage, selectedProject]);

  // Synchronize /admin/login <-> /admin/ based on server session status
  useEffect(() => {
    if (typeof window === 'undefined' || currentPage !== 'admin' || !authReady) return;
    const expectedPath = getAdminRoutePath(isAdminUser);
    const normalizedCurrent = window.location.pathname.replace(/\/+$/, '') || '/';
    const normalizedExpected = expectedPath.replace(/\/+$/, '') || '/';
    if (normalizedCurrent !== normalizedExpected) {
      try {
        window.history.replaceState(null, '', expectedPath);
      } catch {
        // Ignore history restrictions in sandboxed frames
      }
    }
  }, [currentPage, isAdminUser, authReady]);

  // Back to top scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigate = useCallback(
    (page: AppRoute, hashSection?: string) => {
      const resolveTargetPath = () => {
        if (page === 'admin' && !hashSection) {
          return getAdminRoutePath(isAdminUser);
        }
        return getRoutePath(page, hashSection);
      };

      const commitNavigation = () => {
        startTransition(() => {
          setSelectedProject(null);
          setCurrentPage(page);
        });
        const targetPath = resolveTargetPath();
        const currentFull = `${window.location.pathname}${window.location.hash}`;

        if (currentFull !== targetPath) {
          try {
            window.history.pushState(null, '', targetPath);
          } catch {
            window.location.hash = hashSection || page;
          }
        }

        if (hashSection) {
          scrollToSectionWithRetry(hashSection);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      };

      if (!getLoadedPageComponent(page)) {
        void preloadPageComponent(page).then((loaded) => {
          if (loaded) {
            commitNavigation();
            return;
          }
          const targetPath = resolveTargetPath();
          try {
            const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
            if (Date.now() - last > 8000) {
              window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
              window.location.assign(targetPath);
              return;
            }
          } catch {
            // Fall through to SPA state update
          }
          commitNavigation();
        });
        return;
      }

      commitNavigation();
    },
    [isAdminUser]
  );

  // Hidden Admin Keyboard Shortcut (Ctrl+Shift+A / Cmd+Shift+A)
  useEffect(() => {
    const handleAdminShortcut = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      if (
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleNavigate('admin');
      }
    };
    window.addEventListener('keydown', handleAdminShortcut);
    return () => window.removeEventListener('keydown', handleAdminShortcut);
  }, [handleNavigate]);

  const handleOpenContactModal = useCallback((service?: ServiceCategory) => {
    setContactDefaultService(service || '');
    setIsContactModalOpen(true);
  }, []);

  const handleCloseContactModal = useCallback(() => {
    setIsContactModalOpen(false);
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setSelectedProject(null);
    if (parseProjectIdFromPathname(window.location.pathname)) {
      try {
        window.history.pushState(null, '', getRoutePath('projects'));
      } catch {
        // Ignore history errors in restricted frames
      }
    }
  }, []);

  const handleEnquireFromLightbox = useCallback(
    (project: ProjectItem) => {
      setSelectedProject(null);
      if (project.category === 'survey') {
        setContactDefaultService('Survey');
      } else {
        setContactDefaultService('Construction');
      }
      handleNavigate('contact');
    },
    [handleNavigate]
  );

  const handleScrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Lightbox project index cycling
  const handleNextProject = useCallback(() => {
    setSelectedProject((current) => {
      if (!current || projects.length === 0) return null;
      const currentIndex = projects.findIndex((p) => p.id === current.id);
      if (currentIndex === -1) return projects[0];
      return projects[(currentIndex + 1) % projects.length];
    });
  }, [projects]);

  const handlePrevProject = useCallback(() => {
    setSelectedProject((current) => {
      if (!current || projects.length === 0) return null;
      const currentIndex = projects.findIndex((p) => p.id === current.id);
      if (currentIndex === -1) return projects[0];
      return projects[(currentIndex - 1 + projects.length) % projects.length];
    });
  }, [projects]);

  return (
    <ErrorBoundary>
      <div className="ks-app-shell">
        <SvgSprite />
        <a href="#main-content" className="ks-skip-link">
          Skip to main content
        </a>

        <Navbar
          currentPage={currentPage}
          onNavigate={handleNavigate as (page: PageRoute, hashSection?: string) => void}
          onOpenContactModal={() => handleOpenContactModal()}
        />

        <main id="main-content" tabIndex={-1} className="ks-main">
          {(() => {
            const PreloadedHome = getLoadedPageComponent('home');
            const PreloadedAbout = getLoadedPageComponent('about');
            const PreloadedServices = getLoadedPageComponent('services');
            const PreloadedProjects = getLoadedPageComponent('projects');
            const PreloadedAwards = getLoadedPageComponent('awards');
            const PreloadedGallery = getLoadedPageComponent('gallery');
            const PreloadedContact = getLoadedPageComponent('contact');
            const PreloadedAdmin = getLoadedPageComponent('admin');
            const PreloadedNotFound = getLoadedPageComponent('not-found');

            if (currentPage === 'home' && PreloadedHome) {
              return (
                <PreloadedHome
                  onNavigate={handleNavigate}
                  onOpenProjectModal={setSelectedProject}
                  onOpenContactModal={handleOpenContactModal}
                />
              );
            }
            if (currentPage === 'about' && PreloadedAbout) {
              return (
                <PreloadedAbout
                  onNavigate={handleNavigate}
                  onOpenContactModal={handleOpenContactModal}
                  onOpenProjectModal={setSelectedProject}
                />
              );
            }
            if (currentPage === 'services' && PreloadedServices) {
              return (
                <PreloadedServices
                  onNavigate={handleNavigate}
                  onOpenContactModal={handleOpenContactModal}
                />
              );
            }
            if (currentPage === 'projects' && PreloadedProjects) {
              return (
                <PreloadedProjects
                  onOpenProjectModal={setSelectedProject}
                  onOpenContactModal={() => handleOpenContactModal()}
                  onNavigate={handleNavigate}
                />
              );
            }
            if (currentPage === 'awards' && PreloadedAwards) {
              return (
                <PreloadedAwards
                  onNavigate={handleNavigate}
                  onOpenContactModal={handleOpenContactModal}
                />
              );
            }
            if (currentPage === 'gallery' && PreloadedGallery) {
              return (
                <PreloadedGallery
                  onNavigate={handleNavigate}
                  onOpenProjectModal={setSelectedProject}
                  onOpenContactModal={handleOpenContactModal}
                />
              );
            }
            if (currentPage === 'contact' && PreloadedContact) {
              return <PreloadedContact />;
            }
            if (currentPage === 'admin' && PreloadedAdmin) {
              return <PreloadedAdmin onNavigate={handleNavigate} />;
            }
            if (currentPage === 'not-found' && PreloadedNotFound) {
              return <PreloadedNotFound onNavigate={handleNavigate} />;
            }

            return (
              <Suspense
                fallback={
                  <div className="min-h-[85vh] pt-40 pb-24 text-center text-xs uppercase tracking-widest text-[#595B53]">
                    Loading Section...
                  </div>
                }
              >
                {currentPage === 'home' && (
                  <Home
                    onNavigate={handleNavigate}
                    onOpenProjectModal={setSelectedProject}
                    onOpenContactModal={handleOpenContactModal}
                  />
                )}
                {currentPage === 'about' && (
                  <About
                    onNavigate={handleNavigate}
                    onOpenContactModal={handleOpenContactModal}
                    onOpenProjectModal={setSelectedProject}
                  />
                )}
                {currentPage === 'services' && (
                  <Services
                    onNavigate={handleNavigate}
                    onOpenContactModal={handleOpenContactModal}
                  />
                )}
                {currentPage === 'projects' && (
                  <Projects
                    onOpenProjectModal={setSelectedProject}
                    onOpenContactModal={() => handleOpenContactModal()}
                    onNavigate={handleNavigate}
                  />
                )}
                {currentPage === 'awards' && (
                  <Awards
                    onNavigate={handleNavigate}
                    onOpenContactModal={handleOpenContactModal}
                  />
                )}
                {currentPage === 'gallery' && (
                  <Gallery
                    onNavigate={handleNavigate}
                    onOpenProjectModal={setSelectedProject}
                    onOpenContactModal={handleOpenContactModal}
                  />
                )}
                {currentPage === 'contact' && <Contact />}
                {currentPage === 'admin' && <Admin onNavigate={handleNavigate} />}
                {currentPage === 'not-found' && <NotFound onNavigate={handleNavigate} />}
              </Suspense>
            );
          })()}
        </main>

        {/* Corporate Footer */}
        <Footer onNavigate={handleNavigate} />

        {/* Floating WhatsApp Action Button */}
        <WhatsAppButton />

        {/* Back to Top Button */}
        {showBackToTop && (
          <button
            type="button"
            onClick={handleScrollToTop}
            className="ks-back-top"
            aria-label="Back to top"
            title="Back to top"
          >
            <Icon name="arrow-up" className="ks-icon ks-icon--md" />
          </button>
        )}

        {/* Interactive Project Lightbox with Drawings & Plan Sheets */}
        {selectedProject && (
          <Suspense fallback={null}>
            <ProjectLightbox
              project={selectedProject}
              onClose={handleCloseLightbox}
              onNavigateNext={handleNextProject}
              onNavigatePrev={handlePrevProject}
              onEnquireProject={handleEnquireFromLightbox}
            />
          </Suspense>
        )}

        {/* Global Quick Contact & Consultation Modal */}
        {isContactModalOpen && (
          <Suspense fallback={null}>
            <ContactModal
              isOpen={isContactModalOpen}
              onClose={handleCloseContactModal}
              defaultService={contactDefaultService}
            />
          </Suspense>
        )}
        {/* Vercel Speed Insights (React / Vite) */}
        <SpeedInsights
          route={currentPage === 'not-found' ? '/404' : getRoutePath(currentPage)}
        />
      </div>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <CmsDataProvider>
      <AppContent />
    </CmsDataProvider>
  );
}
