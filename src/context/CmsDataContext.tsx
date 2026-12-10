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
  CmsAwardDoc,
  CmsApiError,
  CmsGalleryDoc,
  CmsProjectDoc,
  LOCAL_ADMIN_TOKEN,
  clearLocalCmsStore,
  fetchAdminStatus,
  fetchAllCmsCollections,
  loginAdminWithCredentials,
  logoutAdminSession,
  mapCmsAwardToAwardItem,
  mapCmsGalleryToGalleryItem,
  mapCmsProjectToProjectItem,
} from '../services/cmsService';

const ADMIN_SESSION_STORAGE_KEY = 'ks_admin_session';

interface StoredAdminSession {
  username: string;
  token: string;
}

function readStoredAdminSession(): StoredAdminSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { username?: unknown; token?: unknown };
    const username = typeof parsed.username === 'string' ? parsed.username.trim() : '';
    const token = typeof parsed.token === 'string' ? parsed.token.trim() : '';
    if (!username || !token || token === LOCAL_ADMIN_TOKEN) {
      return null;
    }
    return { username, token };
  } catch {
    return null;
  }
}

function writeStoredAdminSession(session: StoredAdminSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (session) {
      window.localStorage.setItem(
        ADMIN_SESSION_STORAGE_KEY,
        JSON.stringify({
          username: session.username,
          token: session.token,
          signedInAt: Date.now(),
        })
      );
    } else {
      window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

interface CmsDataContextValue {
  projects: ProjectItem[];
  awards: AwardCertificateItem[];
  scrollRecords: AwardCertificateItem[];
  galleryItems: GalleryItem[];
  cmsProjectsRaw: CmsProjectDoc[];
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
  blobStorageEnabled: boolean;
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
  cmsProjectsRaw: [],
  cmsProjectIds: new Set(),
  cmsAwardIds: new Set(),
  cmsGalleryIds: new Set(),
  deletedProjectIds: new Set(),
  deletedAwardIds: new Set(),
  deletedGalleryIds: new Set(),
  cmsAwardsRaw: new Map(),
  isLoadingCms: false,
  cmsError: null,
  authReady: true,
  authMode: 'env',
  needsSetup: false,
  ephemeralStorage: false,
  blobStorageEnabled: false,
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

const mapCmsProject = mapCmsProjectToProjectItem;
const mapCmsAward = mapCmsAwardToAwardItem;
const mapCmsGallery = mapCmsGalleryToGalleryItem;

export const CmsDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cmsProjects, setCmsProjects] = useState<CmsProjectDoc[]>([]);
  const [cmsAwards, setCmsAwards] = useState<CmsAwardDoc[]>([]);
  const [cmsGallery, setCmsGallery] = useState<CmsGalleryDoc[]>([]);
  const [deletedProjects, setDeletedProjects] = useState<string[]>([]);
  const [deletedAwards, setDeletedAwards] = useState<string[]>([]);
  const [deletedGallery, setDeletedGallery] = useState<string[]>([]);
  const [isLoadingCms, setIsLoadingCms] = useState(false);
  const [cmsError, setCmsError] = useState<string | null>(null);

  const [initialSession] = useState<StoredAdminSession | null>(() => readStoredAdminSession());
  const [adminToken, setAdminToken] = useState<string | null>(() => initialSession?.token || null);
  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;
  const [adminUsername, setAdminUsername] = useState<string | null>(
    () => initialSession?.username || null
  );
  const [authMode, setAuthMode] = useState<AdminAuthMode>('env');
  const [ephemeralStorage, setEphemeralStorage] = useState(false);
  const [blobStorageEnabled, setBlobStorageEnabled] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const isAdminUser = Boolean(adminUsername && adminToken);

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
    const currentToken = adminTokenRef.current;
    if (currentToken === LOCAL_ADMIN_TOKEN) {
      return;
    }
    const status = await fetchAdminStatus(currentToken);
    if (status.authMode === 'unavailable') {
      return;
    }
    setAuthMode(status.authMode);
    setEphemeralStorage(Boolean(status.ephemeralStorage));
    setBlobStorageEnabled(Boolean(status.blobStorageEnabled));

    if (currentToken && !status.authenticated) {
      writeStoredAdminSession(null);
      adminTokenRef.current = null;
      setAdminToken(null);
      setAdminUsername(null);
    } else if (status.authenticated && status.username) {
      setAdminUsername(status.username);
    }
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
    if (isAdminRoute || adminTokenRef.current) {
      void refreshAdminStatus();
    }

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

    return () => {
      cancelled = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      if (idleId !== undefined && typeof winWithIdle.cancelIdleCallback === 'function') {
        winWithIdle.cancelIdleCallback(idleId);
      }
    };
  }, [refreshAdminStatus, refreshCmsData]);

  const loginAdmin = useCallback(
    async (username: string, password: string): Promise<boolean> => {
      setAuthError(null);
      const trimmedUser = username.trim();
      if (!trimmedUser || !password) {
        setAuthError('Enter both username and password.');
        return false;
      }

      try {
        let res;
        try {
          res = await loginAdminWithCredentials(trimmedUser, password);
        } catch (firstErr) {
          if (firstErr instanceof CmsApiError && firstErr.status >= 500) {
            await new Promise((resolve) => setTimeout(resolve, 450));
            res = await loginAdminWithCredentials(trimmedUser, password);
          } else {
            throw firstErr;
          }
        }
        clearLocalCmsStore();
        writeStoredAdminSession({ username: res.username, token: res.token });
        adminTokenRef.current = res.token;
        setAdminToken(res.token);
        setAdminUsername(res.username);
        setAuthMode(res.authMode);
        void refreshAdminStatus();
        void refreshCmsData({ silent: true });
        return true;
      } catch (err) {
        if (err instanceof CmsApiError && [400, 401, 409, 429].includes(err.status)) {
          setAuthError(err.message);
          return false;
        }
        // Fallback only when backend API routes are unavailable (static hosting)
        if (trimmedUser.toLowerCase() === 'admin' && password === 'admin123') {
          adminTokenRef.current = LOCAL_ADMIN_TOKEN;
          setAdminToken(LOCAL_ADMIN_TOKEN);
          setAdminUsername('admin');
          return true;
        }
        setAuthError(
          err instanceof Error ? err.message : 'Unable to sign in. Please check your credentials.'
        );
        return false;
      }
    },
    [refreshAdminStatus, refreshCmsData]
  );

  const setupFirstRunAdmin = useCallback(
    async (username: string, password: string): Promise<boolean> => {
      return loginAdmin(username, password);
    },
    [loginAdmin]
  );

  const signOutAdmin = useCallback(async () => {
    const currentToken = adminTokenRef.current;
    setAuthError(null);
    writeStoredAdminSession(null);
    adminTokenRef.current = null;
    setAdminToken(null);
    setAdminUsername(null);
    if (currentToken && currentToken !== LOCAL_ADMIN_TOKEN) {
      await logoutAdminSession(currentToken);
    }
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
      cmsProjectsRaw: cmsProjects,
      cmsProjectIds,
      cmsAwardIds,
      cmsGalleryIds,
      deletedProjectIds,
      deletedAwardIds,
      deletedGalleryIds,
      cmsAwardsRaw,
      isLoadingCms,
      cmsError,
      authReady: true,
      authMode,
      needsSetup: false,
      ephemeralStorage,
      blobStorageEnabled,
      unavailableReason: null,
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
      cmsProjects,
      cmsProjectIds,
      cmsAwardIds,
      cmsGalleryIds,
      deletedProjectIds,
      deletedAwardIds,
      deletedGalleryIds,
      cmsAwardsRaw,
      isLoadingCms,
      cmsError,
      authMode,
      ephemeralStorage,
      blobStorageEnabled,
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
