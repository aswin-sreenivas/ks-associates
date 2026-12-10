/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Modular Admin CMS Portal (/admin/login & /admin/)
 */

import React, { useEffect, useRef, useState } from 'react';
import { AppRoute } from '../types/app';
import { ProjectItem } from '../data/company';
import { useCmsData } from '../context/CmsDataContext';
import { CmsApiError } from '../services/cmsService';
import { Icon, IconName } from '../components/Icon';
import { ProjectLightbox } from '../components/ProjectLightbox';
import { AdminSection, ConfirmDialogState, ToastMessage } from '../admin/types';
import { AdminLoginView } from '../admin/components/AdminLoginView';
import { AdminDashboardOverview } from '../admin/components/AdminDashboardOverview';
import { AdminProjectManager } from '../admin/components/AdminProjectManager';
import { AdminGalleryManager } from '../admin/components/AdminGalleryManager';
import { AdminAwardsManager } from '../admin/components/AdminAwardsManager';
import { ConfirmDialog } from '../admin/components/ConfirmDialog';

interface AdminProps {
  onNavigate: (page: AppRoute, hashSection?: string) => void;
}

const LAST_SECTION_STORAGE_KEY = 'ks_admin_last_section';

function loadSavedSection(): AdminSection {
  if (typeof window === 'undefined') return 'dashboard';
  try {
    const saved = window.localStorage.getItem(LAST_SECTION_STORAGE_KEY);
    if (
      saved === 'dashboard' ||
      saved === 'projects' ||
      saved === 'gallery' ||
      saved === 'awards'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'dashboard';
}

export const Admin: React.FC<AdminProps> = ({ onNavigate }) => {
  const {
    projects,
    awards,
    galleryItems,
    cmsProjectIds,
    cmsAwardIds,
    cmsGalleryIds,
    deletedProjectIds,
    deletedAwardIds,
    deletedGalleryIds,
    cmsAwardsRaw,
    authReady,
    authMode,
    needsSetup,
    ephemeralStorage,
    blobStorageEnabled,
    unavailableReason,
    adminToken,
    adminUsername,
    isAdminUser,
    authError,
    isLoadingCms,
    loginAdmin,
    setupFirstRunAdmin,
    signOutAdmin,
    refreshAdminStatus,
    refreshCmsData,
  } = useCmsData();

  useEffect(() => {
    void refreshAdminStatus();
  }, [refreshAdminStatus]);

  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const [activeSection, setActiveSection] = useState<AdminSection>(() => loadSavedSection());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openAddProjectCounter, setOpenAddProjectCounter] = useState(0);
  const [editTargetProject, setEditTargetProject] = useState<ProjectItem | null>(null);
  const [dashboardPreviewProject, setDashboardPreviewProject] = useState<ProjectItem | null>(null);

  const [feedback, setFeedback] = useState<ToastMessage | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);

  const handleSelectSection = (section: AdminSection) => {
    setMobileMenuOpen(false);
    if (section === 'add-project') {
      setActiveSection('projects');
      setOpenAddProjectCounter((c) => c + 1);
      try {
        window.localStorage.setItem(LAST_SECTION_STORAGE_KEY, 'projects');
      } catch {
        // Ignore storage errors
      }
      return;
    }

    setActiveSection(section);
    try {
      window.localStorage.setItem(LAST_SECTION_STORAGE_KEY, section);
    } catch {
      // Ignore storage errors
    }
  };

  const showToast = (type: ToastMessage['type'], text: string) => {
    setFeedback({ type, text });
    if (type === 'error') {
      window.requestAnimationFrame(() => {
        feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  };

  const handleActionError = (err: unknown, fallbackMessage: string) => {
    if (err instanceof CmsApiError && err.status === 401) {
      void refreshAdminStatus();
    }
    showToast('error', err instanceof Error ? err.message : fallbackMessage);
  };

  // ==================== SESSION CHECKING & LOGIN SCREEN ====================
  if (!authReady) {
    return (
      <div className="ks-page-wrap">
        <div className="corporate-container py-24 text-center space-y-3">
          <p className="text-sm font-medium text-[#343A24]">Checking administrator session...</p>
        </div>
      </div>
    );
  }

  if (!isAdminUser) {
    return (
      <AdminLoginView
        authMode={authMode}
        needsSetup={needsSetup}
        ephemeralStorage={ephemeralStorage}
        unavailableReason={unavailableReason}
        authError={authError}
        onLogin={loginAdmin}
        onSetupFirstRun={setupFirstRunAdmin}
        onNavigate={onNavigate}
      />
    );
  }

  // ==================== AUTHENTICATED ADMIN CMS SHELL ====================
  const sidebarItems: ReadonlyArray<{
    id: AdminSection;
    label: string;
    icon: IconName;
    count?: number;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    { id: 'projects', label: 'Manage Projects', icon: 'building', count: projects.length },
    { id: 'add-project', label: 'Add New Project', icon: 'plus' },
    { id: 'gallery', label: 'Gallery Management', icon: 'layers', count: galleryItems.length },
    { id: 'awards', label: 'Certificates & Awards', icon: 'award', count: awards.length },
  ];

  const sectionSubtitle =
    activeSection === 'dashboard'
      ? 'Portfolio Overview & Quick Actions'
      : activeSection === 'projects'
        ? 'Manage Projects, Galleries & Statuses'
        : activeSection === 'gallery'
          ? 'Multi-Photo Upload & Gallery Management'
          : 'Documented Certificates, Awards & Letters';

  return (
    <div className="ks-page-wrap">
      {/* Compact Brand Header */}
      <section className="ks-page-header mb-8">
        <div className="corporate-container flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light">
              Authenticated Office Session · {adminUsername}
            </span>
            <h1 className="ks-page-header__title">Content &amp; Project Manager</h1>
            <p className="ks-page-header__desc">{sectionSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={isLoadingCms || isBusy}
              onClick={() => void refreshCmsData()}
              className="ks-btn ks-btn--ghost-light"
            >
              <Icon name="refresh" className="ks-icon" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="ks-btn ks-btn--ghost-light"
            >
              View Live Site
              <Icon name="arrow-up-right" />
            </button>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="ks-btn ks-btn--gold"
            >
              <Icon name="log-out" className="ks-icon" />
              Sign Out
            </button>
          </div>
        </div>
      </section>

      <div className="corporate-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Mobile Navigation Toggle */}
          <div className="lg:hidden flex items-center justify-between bg-white border border-[#292B27]/15 rounded-[2px] p-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#343A24]">
              Admin Navigation
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              className="min-h-[40px] px-3 py-1.5 bg-[#343A24] text-[#C6A65B] rounded-[2px] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Icon name={mobileMenuOpen ? 'x' : 'menu'} className="w-4 h-4" />
              <span>{mobileMenuOpen ? 'Close Menu' : 'Menu'}</span>
            </button>
          </div>

          {/* Corporate Sidebar */}
          <aside
            aria-label="Admin Dashboard Navigation"
            className={`lg:col-span-3 bg-white border border-[#292B27]/12 rounded-[2px] overflow-hidden ${
              mobileMenuOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="px-4 py-3.5 bg-[#343A24] text-white border-b border-[#C6A65B]/25">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C6A65B]">
                KS Associates CMS
              </p>
              <p className="text-xs text-white/80 truncate mt-0.5">
                Signed in as {adminUsername}
              </p>
            </div>

            <nav className="p-2 space-y-1">
              {sidebarItems.map((item) => {
                const isActive =
                  activeSection === item.id ||
                  (item.id === 'projects' && activeSection === 'add-project');
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectSection(item.id)}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-[2px] text-left text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                      isActive
                        ? 'bg-[#343A24] text-[#C6A65B]'
                        : 'text-[#292B27] hover:bg-[#F5F4EF]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon name={item.icon} className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span
                        className={`font-numeric text-[11px] px-1.5 py-0.5 rounded-[2px] ${
                          isActive
                            ? 'bg-white/15 text-[#C6A65B]'
                            : 'bg-[#ECEAE2] text-[#4A4D46]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="pt-2 mt-2 border-t border-[#292B27]/10">
                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[2px] text-left text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] flex items-center gap-2.5 transition-colors"
                >
                  <Icon name="log-out" className="w-4 h-4 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Main Content Workspace */}
          <div className="lg:col-span-9 space-y-6 min-w-0">
            {/* Global Toast / Feedback Banner */}
            <div ref={feedbackRef}>
              {feedback && (
                <div
                  role="status"
                  className={`p-4 rounded-[2px] border flex items-center justify-between gap-4 text-xs sm:text-sm ${
                    feedback.type === 'success'
                      ? 'bg-[#F0FDF4] border-[#15803D]/30 text-[#166534]'
                      : 'bg-[#FEF2F2] border-[#DC2626]/30 text-[#991B1B]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      name={feedback.type === 'success' ? 'check-circle' : 'shield-check'}
                      className="ks-icon ks-icon--md shrink-0"
                    />
                    <span>{feedback.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    className="text-xs font-semibold underline shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>

            {activeSection === 'dashboard' && (
              <AdminDashboardOverview
                projects={projects}
                galleryItems={galleryItems}
                awards={awards}
                blobStorageEnabled={blobStorageEnabled}
                ephemeralStorage={ephemeralStorage}
                cmsProjectIds={cmsProjectIds}
                onNavigateSection={handleSelectSection}
                onEditProject={(project) => {
                  setEditTargetProject(project);
                  setActiveSection('projects');
                }}
                onPreviewProject={(project) => setDashboardPreviewProject(project)}
              />
            )}

            {(activeSection === 'projects' || activeSection === 'add-project') && (
              <AdminProjectManager
                projects={projects}
                cmsProjectIds={cmsProjectIds}
                deletedProjectIds={deletedProjectIds}
                adminToken={adminToken}
                isBusy={isBusy}
                setIsBusy={setIsBusy}
                forceOpenNewTrigger={openAddProjectCounter}
                editTargetProject={editTargetProject}
                onClearEditTarget={() => setEditTargetProject(null)}
                onRefreshCms={refreshCmsData}
                onToast={showToast}
                onError={handleActionError}
                onRequestConfirm={setConfirmDialog}
              />
            )}

            {activeSection === 'gallery' && (
              <AdminGalleryManager
                galleryItems={galleryItems}
                projects={projects}
                cmsGalleryIds={cmsGalleryIds}
                deletedGalleryIds={deletedGalleryIds}
                adminToken={adminToken}
                isBusy={isBusy}
                setIsBusy={setIsBusy}
                onRefreshCms={refreshCmsData}
                onToast={showToast}
                onError={handleActionError}
                onRequestConfirm={setConfirmDialog}
              />
            )}

            {activeSection === 'awards' && (
              <AdminAwardsManager
                awards={awards}
                cmsAwardIds={cmsAwardIds}
                deletedAwardIds={deletedAwardIds}
                cmsAwardsRaw={cmsAwardsRaw}
                adminToken={adminToken}
                isBusy={isBusy}
                setIsBusy={setIsBusy}
                onRefreshCms={refreshCmsData}
                onToast={showToast}
                onError={handleActionError}
                onRequestConfirm={setConfirmDialog}
              />
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Dialog for Project, Gallery & Award Deletions */}
      <ConfirmDialog
        dialog={confirmDialog}
        isBusy={isBusy}
        onClose={() => setConfirmDialog(null)}
      />

      {/* Preview Modal triggered from Dashboard Recent Projects */}
      <ProjectLightbox
        project={dashboardPreviewProject}
        onClose={() => setDashboardPreviewProject(null)}
      />
    </div>
  );
};
