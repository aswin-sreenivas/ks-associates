/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Server-Verified Admin Auth & Public/Admin CMS Data Context
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  PROJECTS,
  CERTIFICATES_AND_AWARDS,
  SCROLL_CLIENTS_AND_AWARDS,
  ProjectItem,
  AwardCertificateItem,
} from '../data/company';
import { GalleryItem, buildBuiltInGalleryItems } from '../utils/galleryData';
import {
  AdminAuthMode,
  CmsApiError,
  CmsAwardDoc,
  CmsGalleryDoc,
  CmsProjectDoc,
  fetchAdminStatus,
  fetchAllCmsCollections,
  loginAdminWithCredentials,
  logoutAdminSession,
  setupInitialAdmin,
} from '../services/cmsService';

interface CmsDataContextValue {
  projects: ProjectItem[];
  awards: AwardCertificateItem[];
  scrollRecords: AwardCertificateItem[];
  galleryItems: GalleryItem[];
  cmsProjectIds: Set<string>;
  cmsAwardIds: Set<string>;
  cmsGalleryIds: Set<string>;
  deletedProjectIds: Set<string>;
  deletedAwardIds: Set<string>;
  deletedGalleryIds: Set<string>;
  cmsAwardsRaw: Map<string, CmsAwardDoc>;
  isLoadingCms: boolean;
  cmsError: string | null;
  authReady: boolean;
  authMode: AdminAuthMode;
  needsSetup: boolean;
  ephemeralStorage: boolean;
  unavailableReason: string | null;
  adminToken: string | null;
  adminUsername: string | null;
  isAdminUser: boolean;
  authError: string | null;
  loginAdmin: (username: string, password: string) => Promise<boolean>;
  setupFirstRunAdmin: (username: string, password: string) => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
  refreshCmsData: () => Promise<void>;
}

const CmsDataContext = createContext<CmsDataContextValue>({
  projects: PROJECTS,
  awards: CERTIFICATES_AND_AWARDS,
  scrollRecords: SCROLL_CLIENTS_AND_AWARDS,
  galleryItems: [],
  cmsProjectIds: new Set(),
  cmsAwardIds: new Set(),
  cmsGalleryIds: new Set(),
  deletedProjectIds: new Set(),
  deletedAwardIds: new Set(),
  deletedGalleryIds: new Set(),
  cmsAwardsRaw: new Map(),
  isLoadingCms: false,
  cmsError: null,
  authReady: false,
  authMode: 'claimed',
  needsSetup: false,
  ephemeralStorage: false,
  unavailableReason: null,
  adminToken: null,
  adminUsername: null,
  isAdminUser: false,
  authError: null,
  loginAdmin: async () => false,
  setupFirstRunAdmin: async () => false,
  signOutAdmin: async () => {},
  refreshAdminStatus: async () => {},
  refreshCmsData: async () => {},
});

function mapCmsProject(docData: CmsProjectDoc, baseProject?: ProjectItem): ProjectItem {
  const useCustomImage = Boolean(docData.image && docData.image !== baseProject?.image);
  return {
    id: docData.id,
    title: docData.title,
    projectType: docData.projectType,
    category: docData.category,
    status: docData.status,
    location: docData.location,
    client: {
      name: docData.clientName,
      contactPerson: baseProject?.client.contactPerson,
      sector: docData.clientSector,
      engagementScope:
        baseProject?.client.engagementScope || `${docData.projectType} · ${docData.location}`,
    },
    verified: docData.verified,
    image: docData.image,
    thumbnailWebp: useCustomImage ? undefined : baseProject?.thumbnailWebp,
    cadDrawing: baseProject?.cadDrawing,
    drawings: baseProject?.drawings || [
      {
        label: docData.category === 'survey' ? 'Survey Field View' : 'Project Elevation / Site View',
        type: 'exterior',
        image: docData.image,
        caption: docData.description,
      },
    ],
    areaDetails: baseProject?.areaDetails,
    totalArea: docData.totalArea || baseProject?.totalArea,
    availableMaterials: baseProject?.availableMaterials || [
      `${docData.projectType} Scope`,
      `Status: ${docData.status}`,
      docData.location,
    ],
    description: docData.description,
    subcontractDetails: baseProject?.subcontractDetails,
  };
}

function mapCmsAward(
  docData: CmsAwardDoc,
  baseAward?: AwardCertificateItem
): AwardCertificateItem {
  const useCustomImage = Boolean(docData.image && docData.image !== baseAward?.image);
  return {
    id: docData.id,
    category: docData.category,
    referenceCode: docData.referenceCode,
    title: docData.title,
    issuer: docData.issuer,
    issuerNote: docData.issuerNote || undefined,
    recipient: docData.recipient,
    date: docData.date,
    location: docData.location,
    domain: docData.domain,
    image: docData.image,
    thumbnailWebp: useCustomImage ? undefined : baseAward?.thumbnailWebp,
    pdfUrl: docData.pdfUrl || undefined,
    mediaFit: baseAward?.mediaFit || (docData.pdfUrl ? 'document' : 'cover'),
    imageAlt: `${docData.title} — ${docData.issuer}`,
    summary: docData.summary,
    quote: docData.quote || undefined,
    clientRole: baseAward?.clientRole,
    highlights: baseAward?.highlights || [
      `Category: ${docData.category}`,
      `Issuer: ${docData.issuer}`,
      `Location: ${docData.location}`,
    ],
    disclaimer: baseAward?.disclaimer,
  };
}

function mapCmsGallery(docData: CmsGalleryDoc, baseItem?: GalleryItem): GalleryItem {
  const useCustomImage = Boolean(docData.image && docData.image !== baseItem?.image);
  return {
    id: docData.id,
    title: docData.title,
    category: docData.category,
    categoryLabel: docData.categoryLabel,
    location: docData.location,
    caption: docData.caption,
    image: docData.image,
    thumbnailWebp: useCustomImage ? undefined : baseItem?.thumbnailWebp,
    linkedProjectId: docData.linkedProjectId || undefined,
    isCmsManaged: true,
  };
}

export const CmsDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cmsProjects, setCmsProjects] = useState<CmsProjectDoc[]>([]);
  const [cmsAwards, setCmsAwards] = useState<CmsAwardDoc[]>([]);
  const [cmsGallery, setCmsGallery] = useState<CmsGalleryDoc[]>([]);
  const [deletedProjects, setDeletedProjects] = useState<string[]>([]);
  const [deletedAwards, setDeletedAwards] = useState<string[]>([]);
  const [deletedGallery, setDeletedGallery] = useState<string[]>([]);
  const [isLoadingCms, setIsLoadingCms] = useState(false);
  const [cmsError, setCmsError] = useState<string | null>(null);

  // In-memory session token ONLY (never persisted to localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const adminTokenRef = useRef<string | null>(null);
  adminTokenRef.current = adminToken;
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<AdminAuthMode>('claimed');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [ephemeralStorage, setEphemeralStorage] = useState(false);
  const [unavailableReason, setUnavailableReason] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const isAdminUser = Boolean(adminUsername);

  const refreshCmsData = useCallback(async (opts?: { silent?: boolean }) => {
    if (typeof window === 'undefined') return;
    if (!opts?.silent) {
      setIsLoadingCms(true);
      setCmsError(null);
    }
    try {
      const data = await fetchAllCmsCollections();
      setCmsProjects((prev) => (prev.length === 0 && data.projects.length === 0 ? prev : data.projects));
      setCmsAwards((prev) => (prev.length === 0 && data.awards.length === 0 ? prev : data.awards));
      setCmsGallery((prev) => (prev.length === 0 && data.gallery.length === 0 ? prev : data.gallery));
      setDeletedProjects((prev) =>
        prev.length === 0 && data.deleted.projects.length === 0 ? prev : data.deleted.projects
      );
      setDeletedAwards((prev) =>
        prev.length === 0 && data.deleted.awards.length === 0 ? prev : data.deleted.awards
      );
      setDeletedGallery((prev) =>
        prev.length === 0 && data.deleted.gallery.length === 0 ? prev : data.deleted.gallery
      );
    } catch (error) {
      if (!opts?.silent) {
        setCmsError(error instanceof Error ? error.message : 'Unable to sync live updates.');
      }
    } finally {
      if (!opts?.silent) {
        setIsLoadingCms(false);
      }
    }
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const status = await fetchAdminStatus(adminTokenRef.current);
    setAuthMode(status.authMode);
    setNeedsSetup(status.needsSetup);
    setEphemeralStorage(Boolean(status.ephemeralStorage));
    setUnavailableReason(status.unavailableReason || null);
    if (status.authMode !== 'unavailable') {
      if (status.authenticated && status.username) {
        setAdminUsername(status.username);
      } else {
        adminTokenRef.current = null;
        setAdminToken(null);
        setAdminUsername(null);
      }
    }
    setAuthReady(true);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;

    const runCmsRefresh = () => {
      if (!cancelled) {
        void refreshCmsData({ silent: true });
      }
    };

    const isAdminRoute = window.location.pathname.startsWith('/admin');
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let timerId: number | undefined;
    let idleId: number | undefined;

    if (isAdminRoute) {
      timerId = window.setTimeout(runCmsRefresh, 0);
    } else if (typeof winWithIdle.requestIdleCallback === 'function') {
      idleId = winWithIdle.requestIdleCallback(runCmsRefresh, { timeout: 600 });
    } else {
      timerId = window.setTimeout(runCmsRefresh, 200);
    }

    if (window.location.pathname.startsWith('/admin')) {
      void fetchAdminStatus(adminTokenRef.current).then((status) => {
        if (cancelled) return;
        setAuthMode(status.authMode);
        setNeedsSetup(status.needsSetup);
        setEphemeralStorage(Boolean(status.ephemeralStorage));
        setUnavailableReason(status.unavailableReason || null);
        if (status.authenticated && status.username) {
          setAdminUsername(status.username);
        }
        setAuthReady(true);
      });
    }

    return () => {
      cancelled = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      if (idleId !== undefined && typeof winWithIdle.cancelIdleCallback === 'function') {
        winWithIdle.cancelIdleCallback(idleId);
      }
    };
  }, [refreshCmsData]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;

    const handleFocus = () => {
      if (!window.location.pathname.startsWith('/admin') && !adminToken) {
        return;
      }
      void fetchAdminStatus(adminTokenRef.current).then((status) => {
        if (cancelled) return;
        if (status.authMode === 'unavailable') return;
        setAuthMode(status.authMode);
        setNeedsSetup(status.needsSetup);
        setEphemeralStorage(Boolean(status.ephemeralStorage));
        setUnavailableReason(null);
        if (status.authenticated && status.username) {
          setAdminUsername(status.username);
        } else {
          adminTokenRef.current = null;
          setAdminToken(null);
          setAdminUsername(null);
        }
      });
    };

    window.addEventListener('focus', handleFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', handleFocus);
    };
  }, [adminToken]);

  const loginAdmin = useCallback(async (username: string, password: string): Promise<boolean> => {
    setAuthError(null);
    try {
      const res = await loginAdminWithCredentials(username, password);
      adminTokenRef.current = res.token;
      setAdminToken(res.token);
      setAdminUsername(res.username);
      setAuthMode(res.authMode);
      setNeedsSetup(false);
      setUnavailableReason(null);
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Sign-in could not be completed. Please try again.';
      setAuthError(message);
      if (error instanceof CmsApiError && error.status === 409) {
        void refreshAdminStatus();
      }
      return false;
    }
  }, [refreshAdminStatus]);

  const setupFirstRunAdmin = useCallback(
    async (username: string, password: string): Promise<boolean> => {
      setAuthError(null);
      try {
        const res = await setupInitialAdmin(username, password);
        adminTokenRef.current = res.token;
        setAdminToken(res.token);
        setAdminUsername(res.username);
        setAuthMode(res.authMode);
        setNeedsSetup(false);
        setUnavailableReason(null);
        return true;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to save initial administrator credentials.';
        setAuthError(message);
        if (error instanceof CmsApiError && error.status === 409) {
          void refreshAdminStatus();
        }
        return false;
      }
    },
    [refreshAdminStatus]
  );

  const signOutAdmin = useCallback(async () => {
    setAuthError(null);
    const currentToken = adminTokenRef.current;
    adminTokenRef.current = null;
    setAdminToken(null);
    setAdminUsername(null);
    await logoutAdminSession(currentToken);
  }, []);

  const cmsProjectIds = useMemo(() => new Set(cmsProjects.map((p) => p.id)), [cmsProjects]);
  const cmsAwardIds = useMemo(() => new Set(cmsAwards.map((a) => a.id)), [cmsAwards]);
  const cmsGalleryIds = useMemo(() => new Set(cmsGallery.map((g) => g.id)), [cmsGallery]);
  const deletedProjectIds = useMemo(() => new Set(deletedProjects), [deletedProjects]);
  const deletedAwardIds = useMemo(() => new Set(deletedAwards), [deletedAwards]);
  const deletedGalleryIds = useMemo(() => new Set(deletedGallery), [deletedGallery]);
  const cmsAwardsRaw = useMemo(
    () => new Map(cmsAwards.map((a) => [a.id, a])),
    [cmsAwards]
  );

  const projects = useMemo<ProjectItem[]>(() => {
    const visibleBuiltIn = PROJECTS.filter((p) => !deletedProjectIds.has(p.id));
    if (cmsProjects.length === 0) return visibleBuiltIn;
    const byId = new Map(cmsProjects.map((p) => [p.id, p]));
    const builtInIds = new Set(PROJECTS.map((p) => p.id));

    const mergedBuiltIn = visibleBuiltIn.map((base) => {
      const override = byId.get(base.id);
      return override ? mapCmsProject(override, base) : base;
    });

    const addedCustom = cmsProjects
      .filter((p) => !builtInIds.has(p.id))
      .map((p) => mapCmsProject(p));

    return [...addedCustom, ...mergedBuiltIn];
  }, [cmsProjects, deletedProjectIds]);

  const awards = useMemo<AwardCertificateItem[]>(() => {
    const visibleBuiltIn = CERTIFICATES_AND_AWARDS.filter((a) => !deletedAwardIds.has(a.id));
    if (cmsAwards.length === 0) return visibleBuiltIn;
    const byId = new Map(cmsAwards.map((a) => [a.id, a]));
    const builtInIds = new Set(CERTIFICATES_AND_AWARDS.map((a) => a.id));

    const mergedBuiltIn = visibleBuiltIn.map((base) => {
      const override = byId.get(base.id);
      return override ? mapCmsAward(override, base) : base;
    });

    const addedCustom = cmsAwards
      .filter((a) => !builtInIds.has(a.id))
      .map((a) => mapCmsAward(a));

    return [...addedCustom, ...mergedBuiltIn];
  }, [cmsAwards, deletedAwardIds]);

  const scrollRecords = useMemo<AwardCertificateItem[]>(() => {
    const featuredCustom = cmsAwards
      .filter(
        (a) =>
          a.showInScroll &&
          !SCROLL_CLIENTS_AND_AWARDS.some((s) => s.id === a.id) &&
          !deletedAwardIds.has(a.id)
      )
      .map((a) => mapCmsAward(a));

    const byId = new Map(cmsAwards.map((a) => [a.id, a]));
    const updatedBase = SCROLL_CLIENTS_AND_AWARDS.filter((base) => !deletedAwardIds.has(base.id)).map(
      (base) => {
        const override = byId.get(base.id);
        return override ? mapCmsAward(override, base) : base;
      }
    );

    return [...featuredCustom, ...updatedBase];
  }, [cmsAwards, deletedAwardIds]);

  const galleryItems = useMemo<GalleryItem[]>(() => {
    const baseItems = buildBuiltInGalleryItems(projects).filter((b) => !deletedGalleryIds.has(b.id));
    if (cmsGallery.length === 0) return baseItems;
    const byId = new Map(cmsGallery.map((g) => [g.id, g]));
    const baseIds = new Set(baseItems.map((b) => b.id));

    const mergedBase = baseItems.map((base) => {
      const override = byId.get(base.id);
      return override ? mapCmsGallery(override, base) : base;
    });

    const addedCustom = cmsGallery
      .filter((g) => !baseIds.has(g.id) && !deletedGalleryIds.has(g.id))
      .map((g) => mapCmsGallery(g));

    return [...addedCustom, ...mergedBase];
  }, [projects, cmsGallery, deletedGalleryIds]);

  const value = useMemo<CmsDataContextValue>(
    () => ({
      projects,
      awards,
      scrollRecords,
      galleryItems,
      cmsProjectIds,
      cmsAwardIds,
      cmsGalleryIds,
      deletedProjectIds,
      deletedAwardIds,
      deletedGalleryIds,
      cmsAwardsRaw,
      isLoadingCms,
      cmsError,
      authReady,
      authMode,
      needsSetup,
      ephemeralStorage,
      unavailableReason,
      adminToken,
      adminUsername,
      isAdminUser,
      authError,
      loginAdmin,
      setupFirstRunAdmin,
      signOutAdmin,
      refreshAdminStatus,
      refreshCmsData,
    }),
    [
      projects,
      awards,
      scrollRecords,
      galleryItems,
      cmsProjectIds,
      cmsAwardIds,
      cmsGalleryIds,
      deletedProjectIds,
      deletedAwardIds,
      deletedGalleryIds,
      cmsAwardsRaw,
      isLoadingCms,
      cmsError,
      authReady,
      authMode,
      needsSetup,
      ephemeralStorage,
      unavailableReason,
      adminToken,
      adminUsername,
      isAdminUser,
      authError,
      loginAdmin,
      setupFirstRunAdmin,
      signOutAdmin,
      refreshAdminStatus,
      refreshCmsData,
    ]
  );

  return <CmsDataContext.Provider value={value}>{children}</CmsDataContext.Provider>;
};

export function useCmsData(): CmsDataContextValue {
  return useContext(CmsDataContext);
}
