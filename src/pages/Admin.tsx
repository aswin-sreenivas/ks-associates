/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Hidden Admin Login & Portfolio Content Manager
 */

import React, { useMemo, useRef, useState } from 'react';
import { AppRoute } from '../types/app';
import {
  AwardCertificateItem,
  CERTIFICATES_AND_AWARDS,
  PROJECTS,
  ProjectItem,
  SCROLL_CLIENTS_AND_AWARDS,
} from '../data/company';
import { useCmsData } from '../context/CmsDataContext';
import {
  CmsApiError,
  compressImageFileForCms,
  deleteCmsAward,
  deleteCmsGalleryPhoto,
  deleteCmsProjectOverride,
  restoreCmsCollection,
  saveCmsAward,
  saveCmsGalleryPhoto,
  saveCmsProject,
  updateCmsProjectStatus,
} from '../services/cmsService';
import { GalleryItem, buildBuiltInGalleryItems } from '../utils/galleryData';
import { Icon } from '../components/Icon';
import defaultConstructionImg from '@/src/assets/optimized/ks_construction_rcc.webp';
import defaultSurveyImg from '@/src/assets/optimized/ks_surveying_site.webp';
import defaultVillaImg from '@/src/assets/optimized/ks_hero_render.webp';
import defaultCertImg from '@/src/assets/optimized/selmec_certificate_2026_thumb.webp';

interface AdminProps {
  onNavigate: (page: AppRoute, hashSection?: string) => void;
}

type AdminTab = 'projects' | 'awards' | 'gallery';

const PROJECT_TYPES: ProjectItem['projectType'][] = [
  'Commercial Building',
  'Apartment Building',
  'Residential Building',
  'Villa Project',
  'Structural Works',
  'Road Survey & Works',
];

const PROJECT_STATUSES: ProjectItem['status'][] = [
  'Ongoing',
  'Upcoming',
  'Completed',
  'Proposed',
];

const PRESET_PROJECT_PHOTOS = [
  { label: 'Residential Villa Exterior', url: defaultVillaImg },
  { label: 'RCC Structural Construction', url: defaultConstructionImg },
  { label: 'Land Surveying Fieldwork', url: defaultSurveyImg },
  { label: '2026 Certificate Preview', url: defaultCertImg },
] as const;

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

  React.useEffect(() => {
    void refreshAdminStatus();
  }, [refreshAdminStatus]);

  const builtInProjectIds = useMemo(() => new Set(PROJECTS.map((p) => p.id)), []);
  const builtInAwardIds = useMemo(() => new Set(CERTIFICATES_AND_AWARDS.map((a) => a.id)), []);
  const builtInGalleryIds = useMemo(
    () => new Set(buildBuiltInGalleryItems(projects).map((g) => g.id)),
    [projects]
  );

  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const formContainerRef = useRef<HTMLFormElement | null>(null);

  const scrollToForm = () => {
    window.requestAnimationFrame(() => {
      formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [isBusy, setIsBusy] = useState(false);

  // Admin Login / First-Run Claim State
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localAuthError, setLocalAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  React.useEffect(() => {
    if (!needsSetup) {
      setConfirmPasswordInput('');
    }
  }, [needsSetup]);

  // Project Form State
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState({
    title: '',
    projectType: 'Residential Building' as ProjectItem['projectType'],
    category: 'construction' as ProjectItem['category'],
    status: 'Ongoing' as ProjectItem['status'],
    location: 'Feroke, Kozhikode, Kerala',
    clientName: '',
    clientSector: 'Private Residential',
    totalArea: '',
    image: defaultVillaImg as string,
    description: '',
    verified: true,
  });

  // Award / Certificate Form State
  const [showAwardForm, setShowAwardForm] = useState(false);
  const [editingAwardId, setEditingAwardId] = useState<string | null>(null);
  const [awardForm, setAwardForm] = useState({
    category: 'certificate' as 'award' | 'certificate' | 'testimonial',
    referenceCode: '',
    title: '',
    issuer: '',
    issuerNote: '',
    recipient: 'K S Associates',
    date: '2026',
    location: 'Kozhikode, Kerala',
    domain: '',
    image: defaultCertImg as string,
    pdfUrl: '',
    summary: '',
    quote: '',
    showInScroll: true,
  });

  // Gallery Form State
  const [showGalleryForm, setShowGalleryForm] = useState(false);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'fieldwork' as 'elevations' | 'plans' | 'fieldwork',
    categoryLabel: 'Site Supervision',
    location: 'Feroke, Calicut, Kerala',
    caption: '',
    image: defaultConstructionImg as string,
    linkedProjectId: '',
  });

  const showToast = (type: 'success' | 'error', text: string) => {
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

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q) ||
        p.client.name.toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  const filteredAwards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return awards;
    return awards.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.issuer.toLowerCase().includes(q) ||
        a.referenceCode.toLowerCase().includes(q)
    );
  }, [awards, searchQuery]);

  const filteredGallery = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return galleryItems;
    return galleryItems.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.categoryLabel.toLowerCase().includes(q) ||
        g.location.toLowerCase().includes(q)
    );
  }, [galleryItems, searchQuery]);

  const handleImageUpload = async (
    file: File | undefined,
    onResult: (dataUrl: string) => void
  ) => {
    if (!file) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      const compressed = await compressImageFileForCms(file);
      onResult(compressed);
      showToast('success', 'Photo optimized and ready to save.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setIsBusy(false);
    }
  };

  // --- Project Actions ---
  const openNewProjectForm = () => {
    setEditingProjectId(null);
    setProjectForm({
      title: '',
      projectType: 'Residential Building',
      category: 'construction',
      status: 'Ongoing',
      location: 'Feroke, Kozhikode, Kerala',
      clientName: '',
      clientSector: 'Private Residential',
      totalArea: '',
      image: defaultVillaImg,
      description: '',
      verified: true,
    });
    setShowProjectForm(true);
    scrollToForm();
  };

  const openEditProjectForm = (project: ProjectItem) => {
    setEditingProjectId(project.id);
    setProjectForm({
      title: project.title,
      projectType: project.projectType,
      category: project.category,
      status: project.status,
      location: project.location,
      clientName: project.client.name,
      clientSector: project.client.sector,
      totalArea: project.totalArea || '',
      image: project.image,
      description: project.description,
      verified: project.verified,
    });
    setShowProjectForm(true);
    scrollToForm();
  };

  const handleQuickStatusChange = async (
    project: ProjectItem,
    nextStatus: ProjectItem['status']
  ) => {
    if (!isAdminUser) return;
    if (project.status === nextStatus) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      await updateCmsProjectStatus(adminToken || '', project, nextStatus);
      await refreshCmsData();
      showToast('success', `"${project.title}" updated to ${nextStatus}.`);
    } catch (err) {
      handleActionError(err, 'Could not update project status.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminUser) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      await saveCmsProject(adminToken || '', {
        id: editingProjectId || undefined,
        ...projectForm,
      });
      await refreshCmsData();
      setShowProjectForm(false);
      setEditingProjectId(null);
      showToast('success', editingProjectId ? 'Project updated and published.' : 'New project published.');
    } catch (err) {
      handleActionError(err, 'Could not save project.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteProject = async (projectId: string, resetOnly = false) => {
    if (!isAdminUser) return;
    const isBuiltIn = builtInProjectIds.has(projectId);
    if (resetOnly && !cmsProjectIds.has(projectId)) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      await deleteCmsProjectOverride(adminToken || '', projectId, {
        hideBuiltIn: isBuiltIn && !resetOnly,
        resetOnly,
      });
      if (editingProjectId === projectId) {
        setShowProjectForm(false);
        setEditingProjectId(null);
      }
      await refreshCmsData();
      showToast(
        'success',
        resetOnly
          ? 'Project restored to built-in default.'
          : 'Project entry removed from live CMS records.'
      );
    } catch (err) {
      handleActionError(err, 'Could not delete project.');
    } finally {
      setIsBusy(false);
    }
  };

  // --- Award Actions ---
  const openNewAwardForm = () => {
    setEditingAwardId(null);
    setAwardForm({
      category: 'certificate',
      referenceCode: `CERT-KS-${new Date().getFullYear()}`,
      title: '',
      issuer: '',
      issuerNote: '',
      recipient: 'K S Associates',
      date: String(new Date().getFullYear()),
      location: 'Kozhikode, Kerala',
      domain: '',
      image: defaultCertImg,
      pdfUrl: '',
      summary: '',
      quote: '',
      showInScroll: true,
    });
    setShowAwardForm(true);
    scrollToForm();
  };

  const openEditAwardForm = (item: AwardCertificateItem) => {
    const raw = cmsAwardsRaw.get(item.id);
    setEditingAwardId(item.id);
    setAwardForm({
      category:
        item.category === 'award' || item.category === 'testimonial'
          ? item.category
          : 'certificate',
      referenceCode: item.referenceCode,
      title: item.title,
      issuer: item.issuer,
      issuerNote: item.issuerNote || '',
      recipient: item.recipient,
      date: item.date,
      location: item.location,
      domain: item.domain,
      image: item.image,
      pdfUrl: item.pdfUrl || '',
      summary: item.summary,
      quote: item.quote || '',
      showInScroll: raw
        ? raw.showInScroll
        : SCROLL_CLIENTS_AND_AWARDS.some((s) => s.id === item.id),
    });
    setShowAwardForm(true);
    scrollToForm();
  };

  const handleAwardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminUser) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      await saveCmsAward(adminToken || '', {
        id: editingAwardId || undefined,
        ...awardForm,
      });
      await refreshCmsData();
      setShowAwardForm(false);
      setEditingAwardId(null);
      showToast(
        'success',
        editingAwardId ? 'Certificate / award updated.' : 'New certificate / award published.'
      );
    } catch (err) {
      handleActionError(err, 'Could not save certificate.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteAward = async (awardId: string, resetOnly = false) => {
    if (!isAdminUser) return;
    const isBuiltIn = builtInAwardIds.has(awardId);
    if (resetOnly && !cmsAwardIds.has(awardId)) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      await deleteCmsAward(adminToken || '', awardId, {
        hideBuiltIn: isBuiltIn && !resetOnly,
        resetOnly,
      });
      if (editingAwardId === awardId) {
        setShowAwardForm(false);
        setEditingAwardId(null);
      }
      await refreshCmsData();
      showToast(
        'success',
        resetOnly ? 'Record restored to built-in default.' : 'Certificate / award record deleted.'
      );
    } catch (err) {
      handleActionError(err, 'Could not delete record.');
    } finally {
      setIsBusy(false);
    }
  };

  // --- Gallery Actions ---
  const openNewGalleryForm = () => {
    setEditingGalleryId(null);
    setGalleryForm({
      title: '',
      category: 'fieldwork',
      categoryLabel: 'Site Supervision',
      location: 'Feroke, Calicut, Kerala',
      caption: '',
      image: defaultConstructionImg,
      linkedProjectId: projects[0]?.id || '',
    });
    setShowGalleryForm(true);
    scrollToForm();
  };

  const openEditGalleryForm = (item: GalleryItem) => {
    setEditingGalleryId(item.id);
    setGalleryForm({
      title: item.title,
      category: item.category,
      categoryLabel: item.categoryLabel,
      location: item.location,
      caption: item.caption,
      image: item.image,
      linkedProjectId: item.linkedProjectId || '',
    });
    setShowGalleryForm(true);
    scrollToForm();
  };

  const handleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminUser) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      await saveCmsGalleryPhoto(adminToken || '', {
        id: editingGalleryId || undefined,
        ...galleryForm,
      });
      await refreshCmsData();
      setShowGalleryForm(false);
      setEditingGalleryId(null);
      showToast(
        'success',
        editingGalleryId ? 'Gallery photo updated.' : 'New photo published to Gallery.'
      );
    } catch (err) {
      handleActionError(err, 'Could not save gallery photo.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteGallery = async (photoId: string, resetOnly = false) => {
    if (!isAdminUser) return;
    const isBuiltIn = !cmsGalleryIds.has(photoId) || builtInGalleryIds.has(photoId);
    if (resetOnly && !cmsGalleryIds.has(photoId)) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      await deleteCmsGalleryPhoto(adminToken || '', photoId, {
        hideBuiltIn: isBuiltIn && !resetOnly,
        resetOnly,
      });
      if (editingGalleryId === photoId) {
        setShowGalleryForm(false);
        setEditingGalleryId(null);
      }
      await refreshCmsData();
      showToast(
        'success',
        resetOnly ? 'Gallery photo restored to built-in plate.' : 'Gallery photo removed.'
      );
    } catch (err) {
      handleActionError(err, 'Could not delete photo.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleRestoreDefaults = async (collection: 'projects' | 'awards' | 'gallery') => {
    if (!isAdminUser) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      await restoreCmsCollection(adminToken || '', collection);
      await refreshCmsData();
      showToast('success', `Removed built-in ${collection} restored.`);
    } catch (err) {
      handleActionError(err, `Could not restore ${collection}.`);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalAuthError(null);
    const trimmedUser = usernameInput.trim();
    if (!trimmedUser) {
      setLocalAuthError('Please enter the administrator username.');
      return;
    }
    if (!passwordInput) {
      setLocalAuthError('Please enter the administrator password.');
      return;
    }

    if (needsSetup) {
      if (passwordInput.length < 8) {
        setLocalAuthError('Create a password with at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setLocalAuthError('Password and confirmation do not match.');
        return;
      }
    }

    setIsAuthenticating(true);
    try {
      const ok = needsSetup
        ? await setupFirstRunAdmin(trimmedUser, passwordInput)
        : await loginAdmin(trimmedUser, passwordInput);
      if (ok) {
        setPasswordInput('');
        setConfirmPasswordInput('');
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  // ==================== LOGIN / GATE SCREEN ====================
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
    const combinedAuthError = localAuthError || authError;
    return (
      <div className="ks-page-wrap">
        <section className="ks-page-header mb-12">
          <div className="corporate-container">
            <div className="ks-page-header__inner">
              <span className="ks-kicker ks-kicker--light">Private Office Workspace</span>
              <h1 className="ks-page-header__title">K S Associates · Admin Login</h1>
              <p className="ks-page-header__desc">
                Sign in with your administrator username and password to update project statuses, publish new projects, upload certificates, and add site photographs.
              </p>
            </div>
          </div>
        </section>

        <div className="corporate-container">
          <div className="max-w-lg mx-auto bg-white border border-[#292B27]/15 rounded-[2px] p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-[#292B27]/10">
              <div className="w-11 h-11 rounded-[2px] bg-[#343A24] text-[#C6A65B] flex items-center justify-center shrink-0">
                <Icon name="lock" className="ks-icon ks-icon--lg" />
              </div>
              <div>
                <h2 className="text-lg font-heading font-semibold text-[#343A24]">
                  {needsSetup ? 'First-Run Administrator Setup' : 'Administrator Sign-In'}
                </h2>
                <p className="text-xs text-[#595B53]">
                  {needsSetup
                    ? 'Set your initial portal username and password'
                    : 'Sign in with your configured office credentials'}
                </p>
              </div>
            </div>

            {combinedAuthError && (
              <div
                role="alert"
                className="p-3.5 rounded-[2px] border border-[#DC2626]/30 bg-[#FEF2F2] text-xs text-[#991B1B] leading-relaxed"
              >
                {combinedAuthError}
              </div>
            )}

            {authMode === 'unavailable' && (
              <div
                role="status"
                className="p-3.5 rounded-[2px] border border-[#C6A65B]/45 bg-[#FAF8F2] text-xs text-[#4A4D46] leading-relaxed space-y-1.5"
              >
                <p>
                  Live server authentication is available when running with the full-stack Node backend (`npm run dev` or `npm start`) or deployed with Vercel Node 22.x API functions.
                </p>
                {unavailableReason && (
                  <p className="font-mono text-[11px] text-[#7D6326]">{unavailableReason}</p>
                )}
              </div>
            )}

            {needsSetup && (
              <div className="p-3.5 rounded-[2px] border border-[#343A24]/15 bg-[#F5F4EF] text-xs text-[#343A24] leading-relaxed space-y-1.5">
                <p>
                  No predefined admin credentials were detected in server environment secrets yet. Create the initial administrator username and password below to claim this workspace, or configure{' '}
                  <code className="font-mono">ADMIN_USERNAME</code> and{' '}
                  <code className="font-mono">ADMIN_PASSWORD</code> in environment variables.
                </p>
                {ephemeralStorage && (
                  <p className="text-[#7D6326]">
                    Running on Vercel serverless storage: set{' '}
                    <code className="font-mono">ADMIN_USERNAME</code>,{' '}
                    <code className="font-mono">ADMIN_PASSWORD</code>, and{' '}
                    <code className="font-mono">SESSION_SECRET</code> in Vercel Project Settings &rarr; Environment Variables so your login persists across deployments and instances.
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                <span>Username</span>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  required
                  minLength={3}
                  maxLength={64}
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
                />
              </label>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#292B27]">
                  <label htmlFor="admin-password-input">
                    {needsSetup ? 'Create Password (min. 8 characters)' : 'Password'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-[11px] font-medium text-[#595B53] hover:text-[#292B27] underline"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  required
                  minLength={needsSetup ? 8 : 1}
                  maxLength={128}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={needsSetup ? 'Create strong password' : 'Enter admin password'}
                  className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
                />
              </div>

              {needsSetup && (
                <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                  <span>Confirm Password</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
                  />
                </label>
              )}

              <button
                type="submit"
                disabled={isAuthenticating || authMode === 'unavailable'}
                className="ks-btn ks-btn--gold w-full justify-center"
              >
                <Icon name="shield-check" className="ks-icon ks-icon--md" />
                {isAuthenticating
                  ? 'Verifying...'
                  : needsSetup
                    ? 'Save Admin Credentials & Sign In'
                    : 'Sign In to Admin Portal'}
              </button>
            </form>

            <div className="pt-4 border-t border-[#292B27]/10 flex items-center justify-between text-xs text-[#595B53]">
              <span>Protected Admin Portal</span>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="ks-link-action"
              >
                Back to Website
                <Icon name="arrow-right" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== AUTHENTICATED ADMIN WORKSPACE ====================
  return (
    <div className="ks-page-wrap">
      <section className="ks-page-header mb-10">
        <div className="corporate-container flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light">
              Authenticated Office Session · {adminUsername}
            </span>
            <h1 className="ks-page-header__title">Content &amp; Project Manager</h1>
            <p className="ks-page-header__desc">
              Update project progress statuses, publish new projects, upload certificates &amp; awards, and add engineering gallery photographs.
            </p>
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

      <div className="corporate-container space-y-8">
        {/* Feedback Banner */}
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

        {/* Section Tabs + Search + Primary Add Button */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#292B27]/12">
          <div role="tablist" aria-label="Manage website sections" className="ks-tab-bar">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'projects'}
              onClick={() => {
                setActiveTab('projects');
                setSearchQuery('');
              }}
              className={`ks-tab-btn ${activeTab === 'projects' ? 'ks-tab-btn--active' : ''}`}
            >
              Projects &amp; Status
              <span className="ks-tab-count">({projects.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'awards'}
              onClick={() => {
                setActiveTab('awards');
                setSearchQuery('');
              }}
              className={`ks-tab-btn ${activeTab === 'awards' ? 'ks-tab-btn--active' : ''}`}
            >
              Certificates &amp; Awards
              <span className="ks-tab-count">({awards.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'gallery'}
              onClick={() => {
                setActiveTab('gallery');
                setSearchQuery('');
              }}
              className={`ks-tab-btn ${activeTab === 'gallery' ? 'ks-tab-btn--active' : ''}`}
            >
              Gallery Photos
              <span className="ks-tab-count">({galleryItems.length})</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              aria-label={`Search ${activeTab}`}
              className="min-h-[44px] px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
            />

            {activeTab === 'projects' && deletedProjectIds.size > 0 && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleRestoreDefaults('projects')}
                className="ks-btn ks-btn--subtle shrink-0"
              >
                Restore Removed ({deletedProjectIds.size})
              </button>
            )}
            {activeTab === 'awards' && deletedAwardIds.size > 0 && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleRestoreDefaults('awards')}
                className="ks-btn ks-btn--subtle shrink-0"
              >
                Restore Removed ({deletedAwardIds.size})
              </button>
            )}
            {activeTab === 'gallery' && deletedGalleryIds.size > 0 && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleRestoreDefaults('gallery')}
                className="ks-btn ks-btn--subtle shrink-0"
              >
                Restore Removed ({deletedGalleryIds.size})
              </button>
            )}

            {activeTab === 'projects' && (
              <button
                type="button"
                onClick={openNewProjectForm}
                className="ks-btn ks-btn--olive shrink-0"
              >
                <Icon name="plus" className="ks-icon" />
                Add Project
              </button>
            )}
            {activeTab === 'awards' && (
              <button
                type="button"
                onClick={openNewAwardForm}
                className="ks-btn ks-btn--olive shrink-0"
              >
                <Icon name="plus" className="ks-icon" />
                Add Certificate / Award
              </button>
            )}
            {activeTab === 'gallery' && (
              <button
                type="button"
                onClick={openNewGalleryForm}
                className="ks-btn ks-btn--olive shrink-0"
              >
                <Icon name="plus" className="ks-icon" />
                Add Gallery Photo
              </button>
            )}
          </div>
        </div>

        {/* ==================== TAB 1: PROJECTS ==================== */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            {showProjectForm && (
              <form
                ref={formContainerRef}
                onSubmit={handleProjectSubmit}
                className="bg-white border border-[#343A24]/25 rounded-[2px] p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#292B27]/10">
                  <div>
                    <h2 className="text-xl font-heading font-semibold text-[#343A24]">
                      {editingProjectId ? 'Edit Project Details' : 'Add New Project'}
                    </h2>
                    <p className="text-xs text-[#595B53]">
                      Updates appear immediately on Homepage, Projects, and Gallery pages.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProjectForm(false);
                      setEditingProjectId(null);
                    }}
                    className="ks-btn ks-btn--subtle"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Project Title *</span>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={projectForm.title}
                      onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                      placeholder="e.g., Commercial Complex at Feroke"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Project Type *</span>
                    <select
                      value={projectForm.projectType}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          projectType: e.target.value as ProjectItem['projectType'],
                        })
                      }
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
                    >
                      {PROJECT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Status / State *</span>
                    <select
                      value={projectForm.status}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          status: e.target.value as ProjectItem['status'],
                        })
                      }
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
                    >
                      {PROJECT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Division *</span>
                    <select
                      value={projectForm.category}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          category: e.target.value as ProjectItem['category'],
                        })
                      }
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
                    >
                      <option value="construction">Construction</option>
                      <option value="survey">Survey</option>
                    </select>
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Location *</span>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={projectForm.location}
                      onChange={(e) => setProjectForm({ ...projectForm, location: e.target.value })}
                      placeholder="e.g., Feroke, Kozhikode, Kerala"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Built-up Area / Scope Metric</span>
                    <input
                      type="text"
                      maxLength={80}
                      value={projectForm.totalArea}
                      onChange={(e) => setProjectForm({ ...projectForm, totalArea: e.target.value })}
                      placeholder="e.g., 2,450 sqft or 12 km"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Client / Organization Name *</span>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={projectForm.clientName}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, clientName: e.target.value })
                      }
                      placeholder="e.g., Royal Group Developments"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Client Sector *</span>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={projectForm.clientSector}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, clientSector: e.target.value })
                      }
                      placeholder="e.g., Commercial Retail"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-8 space-y-3">
                    <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                      <span>Cover Photo URL or Upload Image *</span>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          required
                          value={projectForm.image}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, image: e.target.value })
                          }
                          placeholder="Paste image URL or upload file"
                          className="flex-1 min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                        />
                        <label className="ks-btn ks-btn--subtle cursor-pointer shrink-0">
                          <Icon name="upload" className="ks-icon" />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              void handleImageUpload(e.target.files?.[0], (url) =>
                                setProjectForm((prev) => ({ ...prev, image: url }))
                              );
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                    </label>

                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="text-[#595B53] self-center">Quick Presets:</span>
                      {PRESET_PROJECT_PHOTOS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setProjectForm({ ...projectForm, image: preset.url })}
                          className="px-2.5 py-1.5 border border-[#292B27]/15 rounded-[2px] text-[#343A24] hover:bg-[#F5F4EF]"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                      <span>Engineering Scope Description *</span>
                      <textarea
                        required
                        rows={3}
                        maxLength={1500}
                        value={projectForm.description}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, description: e.target.value })
                        }
                        placeholder="Describe structural work, CAD plans, or surveying scope..."
                        className="w-full px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                      />
                    </label>
                  </div>

                  <div className="lg:col-span-4 space-y-2">
                    <span className="text-xs font-semibold text-[#292B27] block">
                      Cover Preview
                    </span>
                    <div className="aspect-[16/10] bg-[#242918] rounded-[2px] overflow-hidden border border-[#292B27]/15">
                      <img
                        src={projectForm.image}
                        alt="Project cover preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#292B27]/10">
                  <label className="inline-flex items-center gap-2 text-xs text-[#292B27] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={projectForm.verified}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, verified: e.target.checked })
                      }
                    />
                    <span>Mark drawings / works as Verified</span>
                  </label>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="ks-btn ks-btn--olive"
                  >
                    {isBusy
                      ? 'Saving...'
                      : editingProjectId
                        ? 'Save Project Changes'
                        : 'Publish New Project'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {filteredProjects.map((project) => {
                const isCustomOrOverridden = cmsProjectIds.has(project.id);
                return (
                  <article
                    key={project.id}
                    className="bg-white border border-[#292B27]/12 rounded-[2px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start sm:items-center gap-4 min-w-0">
                      <img
                        src={project.thumbnailWebp || project.image}
                        alt={project.title}
                        className="w-20 h-14 object-cover rounded-[2px] border border-[#292B27]/10 shrink-0 bg-[#242918]"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7D6326] font-semibold uppercase tracking-wider">
                          <span>{project.projectType}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          {isCustomOrOverridden && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#15803D]">Live CMS</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-heading font-semibold text-base text-[#292B27] truncate">
                          {project.title}
                        </h3>
                        <p className="text-xs text-[#595B53] truncate">
                          {project.client.name} · {project.location}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <label className="flex items-center gap-2 text-xs text-[#4A4D46]">
                        <span className="font-semibold">State:</span>
                        <select
                          aria-label={`Change status for ${project.title}`}
                          disabled={isBusy}
                          value={project.status}
                          onChange={(e) =>
                            void handleQuickStatusChange(
                              project,
                              e.target.value as ProjectItem['status']
                            )
                          }
                          className="min-h-[40px] px-2.5 py-1.5 border border-[#292B27]/20 rounded-[2px] bg-[#F5F4EF] text-[#292B27] font-semibold text-xs"
                        >
                          {PROJECT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>

                      <button
                        type="button"
                        onClick={() => openEditProjectForm(project)}
                        className="ks-btn ks-btn--subtle"
                      >
                        <Icon name="edit" className="ks-icon" />
                        Edit
                      </button>

                      {isCustomOrOverridden && builtInProjectIds.has(project.id) && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteProject(project.id, true)}
                          className="ks-btn ks-btn--subtle"
                          title="Reset edits back to built-in default"
                        >
                          Reset
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteProject(project.id)}
                        className="min-h-[44px] px-3 py-2 border border-[#DC2626]/25 text-[#991B1B] hover:bg-[#FEF2F2] rounded-[2px] text-xs font-semibold inline-flex items-center gap-1.5"
                        title="Remove project from website"
                      >
                        <Icon name="trash" className="ks-icon" />
                        Remove
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: CERTIFICATES & AWARDS ==================== */}
        {activeTab === 'awards' && (
          <div className="space-y-6">
            {showAwardForm && (
              <form
                ref={formContainerRef}
                onSubmit={handleAwardSubmit}
                className="bg-white border border-[#343A24]/25 rounded-[2px] p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#292B27]/10">
                  <div>
                    <h2 className="text-xl font-heading font-semibold text-[#343A24]">
                      {editingAwardId
                        ? 'Edit Certificate / Award'
                        : 'Add New Certificate, Award or Review'}
                    </h2>
                    <p className="text-xs text-[#595B53]">
                      Published directly to the Awards &amp; Credentials page (and Homepage marquee if selected).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAwardForm(false);
                      setEditingAwardId(null);
                    }}
                    className="ks-btn ks-btn--subtle"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Record Type *</span>
                    <select
                      value={awardForm.category}
                      onChange={(e) =>
                        setAwardForm({
                          ...awardForm,
                          category: e.target.value as 'award' | 'certificate' | 'testimonial',
                        })
                      }
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
                    >
                      <option value="certificate">Certificate</option>
                      <option value="award">Award</option>
                      <option value="testimonial">Client Review / Testimonial</option>
                    </select>
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Reference Code *</span>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={awardForm.referenceCode}
                      onChange={(e) =>
                        setAwardForm({ ...awardForm, referenceCode: e.target.value })
                      }
                      placeholder="e.g., CERT-KS-2026"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Issue Date / Period *</span>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={awardForm.date}
                      onChange={(e) => setAwardForm({ ...awardForm, date: e.target.value })}
                      placeholder="e.g., 30 April 2026"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27] md:col-span-2">
                    <span>Certificate / Award Title *</span>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={awardForm.title}
                      onChange={(e) => setAwardForm({ ...awardForm, title: e.target.value })}
                      placeholder="e.g., Structural Completion Certificate"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Location *</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={awardForm.location}
                      onChange={(e) => setAwardForm({ ...awardForm, location: e.target.value })}
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Issuing Authority / Client Name *</span>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={awardForm.issuer}
                      onChange={(e) => setAwardForm({ ...awardForm, issuer: e.target.value })}
                      placeholder="e.g., Selmec Engineering Construction"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Authority / Role Subtitle</span>
                    <input
                      type="text"
                      maxLength={160}
                      value={awardForm.issuerNote}
                      onChange={(e) => setAwardForm({ ...awardForm, issuerNote: e.target.value })}
                      placeholder="e.g., ISO 9001:2015 EPC Firm"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Project / Scope Domain *</span>
                    <input
                      type="text"
                      required
                      maxLength={180}
                      value={awardForm.domain}
                      onChange={(e) => setAwardForm({ ...awardForm, domain: e.target.value })}
                      placeholder="e.g., RCC Structural Works"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-8 space-y-3">
                    <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                      <span>Certificate Photo URL or Upload Scan *</span>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          required
                          value={awardForm.image}
                          onChange={(e) => setAwardForm({ ...awardForm, image: e.target.value })}
                          className="flex-1 min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                        />
                        <label className="ks-btn ks-btn--subtle cursor-pointer shrink-0">
                          <Icon name="upload" className="ks-icon" />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              void handleImageUpload(e.target.files?.[0], (url) =>
                                setAwardForm((prev) => ({ ...prev, image: url }))
                              );
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                    </label>

                    <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                      <span>Optional PDF URL</span>
                      <input
                        type="text"
                        maxLength={2048}
                        value={awardForm.pdfUrl}
                        onChange={(e) => setAwardForm({ ...awardForm, pdfUrl: e.target.value })}
                        placeholder="https://... or /assets/..."
                        className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                      />
                    </label>

                    <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                      <span>Summary *</span>
                      <textarea
                        required
                        rows={3}
                        maxLength={1500}
                        value={awardForm.summary}
                        onChange={(e) => setAwardForm({ ...awardForm, summary: e.target.value })}
                        placeholder="Describe certified engineering works or recognition..."
                        className="w-full px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                      />
                    </label>

                    {awardForm.category === 'testimonial' && (
                      <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                        <span>Client Quote</span>
                        <textarea
                          rows={2}
                          maxLength={1000}
                          value={awardForm.quote}
                          onChange={(e) => setAwardForm({ ...awardForm, quote: e.target.value })}
                          className="w-full px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                        />
                      </label>
                    )}
                  </div>

                  <div className="lg:col-span-4 space-y-2">
                    <span className="text-xs font-semibold text-[#292B27] block">
                      Preview
                    </span>
                    <div className="aspect-[16/10] bg-[#242918] rounded-[2px] overflow-hidden border border-[#292B27]/15">
                      <img
                        src={awardForm.image}
                        alt="Certificate preview"
                        className="w-full h-full object-contain bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#292B27]/10">
                  <label className="inline-flex items-center gap-2 text-xs text-[#292B27] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={awardForm.showInScroll}
                      onChange={(e) =>
                        setAwardForm({ ...awardForm, showInScroll: e.target.checked })
                      }
                    />
                    <span>Feature in Homepage Clients &amp; Awards scroll</span>
                  </label>

                  <button type="submit" disabled={isBusy} className="ks-btn ks-btn--olive">
                    {isBusy
                      ? 'Saving...'
                      : editingAwardId
                        ? 'Save Changes'
                        : 'Publish Certificate / Award'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {filteredAwards.map((item) => {
                const isCustomOrOverridden = cmsAwardIds.has(item.id);
                return (
                  <article
                    key={item.id}
                    className="bg-white border border-[#292B27]/12 rounded-[2px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start sm:items-center gap-4 min-w-0">
                      <img
                        src={item.thumbnailWebp || item.image}
                        alt={item.title}
                        className="w-20 h-14 object-cover rounded-[2px] border border-[#292B27]/10 shrink-0 bg-[#242918]"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7D6326] font-semibold uppercase tracking-wider">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-numeric">{item.referenceCode}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.date}</span>
                          {isCustomOrOverridden && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#15803D]">Live CMS</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-heading font-semibold text-base text-[#292B27] truncate">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#595B53] truncate">
                          {item.issuer} · {item.location}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditAwardForm(item)}
                        className="ks-btn ks-btn--subtle"
                      >
                        <Icon name="edit" className="ks-icon" />
                        Edit
                      </button>
                      {isCustomOrOverridden && builtInAwardIds.has(item.id) && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteAward(item.id, true)}
                          className="ks-btn ks-btn--subtle"
                          title="Reset edits back to built-in default"
                        >
                          Reset
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteAward(item.id)}
                        className="min-h-[44px] px-3 py-2 border border-[#DC2626]/25 text-[#991B1B] hover:bg-[#FEF2F2] rounded-[2px] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Icon name="trash" className="ks-icon" />
                        Remove
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: GALLERY PHOTOS ==================== */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            {showGalleryForm && (
              <form
                ref={formContainerRef}
                onSubmit={handleGallerySubmit}
                className="bg-white border border-[#343A24]/25 rounded-[2px] p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#292B27]/10">
                  <div>
                    <h2 className="text-xl font-heading font-semibold text-[#343A24]">
                      {editingGalleryId ? 'Edit Gallery Photo' : 'Add New Gallery Photo'}
                    </h2>
                    <p className="text-xs text-[#595B53]">
                      Photos are automatically sized for fast mobile &amp; desktop viewing.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGalleryForm(false);
                      setEditingGalleryId(null);
                    }}
                    className="ks-btn ks-btn--subtle"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Photo Title *</span>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={galleryForm.title}
                      onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                      placeholder="e.g., Feroke Commercial Slab Pouring"
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Gallery Section *</span>
                    <select
                      value={galleryForm.category}
                      onChange={(e) => {
                        const cat = e.target.value as 'elevations' | 'plans' | 'fieldwork';
                        const defaultLabel =
                          cat === 'elevations'
                            ? '3D Elevation'
                            : cat === 'plans'
                              ? 'CAD Floor Plan'
                              : 'Site Execution';
                        setGalleryForm({
                          ...galleryForm,
                          category: cat,
                          categoryLabel: defaultLabel,
                        });
                      }}
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
                    >
                      <option value="fieldwork">Site &amp; Survey Fieldwork</option>
                      <option value="elevations">3D Elevations</option>
                      <option value="plans">CAD &amp; Site Plans</option>
                    </select>
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Display Label *</span>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={galleryForm.categoryLabel}
                      onChange={(e) =>
                        setGalleryForm({ ...galleryForm, categoryLabel: e.target.value })
                      }
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
                    <span>Location *</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={galleryForm.location}
                      onChange={(e) => setGalleryForm({ ...galleryForm, location: e.target.value })}
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-semibold text-[#292B27] md:col-span-2">
                    <span>Link to Project (Optional)</span>
                    <select
                      value={galleryForm.linkedProjectId}
                      onChange={(e) =>
                        setGalleryForm({ ...galleryForm, linkedProjectId: e.target.value })
                      }
                      className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
                    >
                      <option value="">None</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-8 space-y-3">
                    <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                      <span>Photo File or Image URL *</span>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          required
                          value={galleryForm.image}
                          onChange={(e) =>
                            setGalleryForm({ ...galleryForm, image: e.target.value })
                          }
                          className="flex-1 min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                        />
                        <label className="ks-btn ks-btn--subtle cursor-pointer shrink-0">
                          <Icon name="upload" className="ks-icon" />
                          <span>Choose Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              void handleImageUpload(e.target.files?.[0], (url) =>
                                setGalleryForm((prev) => ({ ...prev, image: url }))
                              );
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                    </label>

                    <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                      <span>Photo Caption *</span>
                      <textarea
                        required
                        rows={3}
                        maxLength={1000}
                        value={galleryForm.caption}
                        onChange={(e) =>
                          setGalleryForm({ ...galleryForm, caption: e.target.value })
                        }
                        placeholder="Describe what this architectural plate or site photo shows..."
                        className="w-full px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                      />
                    </label>
                  </div>

                  <div className="lg:col-span-4 space-y-2">
                    <span className="text-xs font-semibold text-[#292B27] block">
                      Photo Preview
                    </span>
                    <div className="aspect-[16/10] bg-[#242918] rounded-[2px] overflow-hidden border border-[#292B27]/15">
                      <img
                        src={galleryForm.image}
                        alt="Gallery preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t border-[#292B27]/10">
                  <button type="submit" disabled={isBusy} className="ks-btn ks-btn--olive">
                    {isBusy
                      ? 'Saving...'
                      : editingGalleryId
                        ? 'Save Photo Changes'
                        : 'Publish Photo to Gallery'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGallery.map((item) => {
                const isCustomOrOverridden = cmsGalleryIds.has(item.id);
                return (
                  <article
                    key={item.id}
                    className="bg-white border border-[#292B27]/12 rounded-[2px] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] bg-[#242918] overflow-hidden">
                        <img
                          src={item.thumbnailWebp || item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#7D6326]">
                          <span>{item.categoryLabel}</span>
                          {isCustomOrOverridden && <span className="text-[#15803D]">Live CMS</span>}
                        </div>
                        <h3 className="font-heading font-semibold text-sm text-[#292B27] line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#595B53] line-clamp-2">{item.location}</p>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-[#292B27]/10 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openEditGalleryForm(item)}
                        className="ks-link-action"
                      >
                        <Icon name="edit" className="ks-icon" />
                        Edit
                      </button>

                      <div className="flex items-center gap-3">
                        {isCustomOrOverridden && builtInGalleryIds.has(item.id) && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDeleteGallery(item.id, true)}
                            className="text-xs font-semibold text-[#595B53] hover:underline"
                          >
                            Reset
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteGallery(item.id)}
                          className="text-xs font-semibold text-[#991B1B] hover:underline inline-flex items-center gap-1"
                        >
                          <Icon name="trash" className="ks-icon" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
