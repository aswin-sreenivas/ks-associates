/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – CMS API Client, Vercel Blob Upload & Image Optimization Utilities
 */

import { AwardCertificateItem, ProjectDrawingItem, ProjectItem } from '../data/company';
import { GalleryItem } from '../utils/galleryData';

export interface CmsProjectDoc {
  id: string;
  title: string;
  projectType: ProjectItem['projectType'];
  category: ProjectItem['category'];
  status: ProjectItem['status'];
  location: string;
  clientName: string;
  clientSector: string;
  totalArea: string;
  completionDate?: string;
  image: string;
  galleryImages?: string[];
  description: string;
  verified: boolean;
  createdBy: string;
  updatedBy: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface CmsAwardDoc {
  id: string;
  category: 'award' | 'certificate' | 'testimonial';
  referenceCode: string;
  title: string;
  issuer: string;
  issuerNote: string;
  recipient: string;
  date: string;
  location: string;
  domain: string;
  image: string;
  pdfUrl: string;
  summary: string;
  quote: string;
  showInScroll: boolean;
  createdBy: string;
  updatedBy: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface CmsGalleryDoc {
  id: string;
  title: string;
  category: 'elevations' | 'plans' | 'fieldwork';
  categoryLabel: string;
  location: string;
  caption: string;
  image: string;
  linkedProjectId: string;
  createdBy: string;
  updatedBy: string;
  createdAt?: number;
  updatedAt?: number;
}

export type AdminAuthMode = 'env' | 'claimed' | 'setup' | 'unavailable';

export interface AdminStatusResponse {
  authMode: AdminAuthMode;
  needsSetup: boolean;
  authenticated: boolean;
  username: string | null;
  ephemeralStorage?: boolean;
  blobStorageEnabled?: boolean;
  unavailableReason?: string;
}

export interface AdminLoginResponse {
  token: string;
  username: string;
  authMode: 'env' | 'claimed';
}

export interface UploadedImageResult {
  url: string;
  contentType: string;
  size: number;
  storage: 'vercel-blob' | 'local-disk';
}

export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMin: 2,
  idMax: 80,
  titleMax: 140,
  awardTitleMax: 160,
  locationMax: 140,
  shortLocationMax: 120,
  clientNameMax: 140,
  clientSectorMax: 100,
  totalAreaMax: 80,
  completionDateMax: 60,
  imageMaxBytes: 450000,
  descriptionMax: 1500,
  refCodeMax: 60,
  issuerMax: 140,
  issuerNoteMax: 160,
  recipientMax: 120,
  dateMax: 60,
  domainMax: 180,
  pdfUrlMax: 2048,
  quoteMax: 1000,
  categoryLabelMax: 60,
  captionMax: 1000,
} as const;

export function sanitizeSlugId(raw: string, prefix = 'item'): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, BLUEPRINT_LIMITS.idMax);
  if (cleaned.length >= BLUEPRINT_LIMITS.idMin && BLUEPRINT_LIMITS.idPattern.test(cleaned)) {
    return cleaned;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

function clipText(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export class CmsApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'CmsApiError';
    this.status = status;
  }
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (res.status === 403) {
      throw new CmsApiError(
        'Session or access check expired (403). Please reload this page and sign in again.',
        403
      );
    }
    throw new CmsApiError(`Unexpected server response (${res.status}).`, res.status);
  }
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new CmsApiError(data.error || `Request failed with status ${res.status}.`, res.status);
  }
  return data;
}

export const LOCAL_ADMIN_TOKEN = 'local-admin-session';
const LOCAL_CMS_STORAGE_KEY = 'ks_cms_local_store';

interface LocalCmsStore {
  projects: CmsProjectDoc[];
  awards: CmsAwardDoc[];
  gallery: CmsGalleryDoc[];
  deleted: DeletedCmsIds;
}

function emptyLocalCmsStore(): LocalCmsStore {
  return {
    projects: [],
    awards: [],
    gallery: [],
    deleted: { projects: [], awards: [], gallery: [] },
  };
}

function readLocalCmsStore(): LocalCmsStore {
  if (typeof window === 'undefined') return emptyLocalCmsStore();
  try {
    const raw = window.localStorage.getItem(LOCAL_CMS_STORAGE_KEY);
    if (!raw) return emptyLocalCmsStore();
    const parsed = JSON.parse(raw) as Partial<LocalCmsStore>;
    return {
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      awards: Array.isArray(parsed.awards) ? parsed.awards : [],
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
      deleted: {
        projects: Array.isArray(parsed.deleted?.projects) ? parsed.deleted.projects : [],
        awards: Array.isArray(parsed.deleted?.awards) ? parsed.deleted.awards : [],
        gallery: Array.isArray(parsed.deleted?.gallery) ? parsed.deleted.gallery : [],
      },
    };
  } catch {
    return emptyLocalCmsStore();
  }
}

function writeLocalCmsStore(store: LocalCmsStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_CMS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    throw new Error('Browser storage limit reached. Try removing unused uploaded images or using smaller files.');
  }
}

export function clearLocalCmsStore(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_CMS_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

function isLocalOnlyToken(token?: string | null): boolean {
  return !token || token === LOCAL_ADMIN_TOKEN;
}

function isActiveLocalSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem('ks_admin_session');
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { token?: unknown };
    return parsed.token === LOCAL_ADMIN_TOKEN;
  } catch {
    return false;
  }
}

/**
 * Optimizes an image file on the client before permanent upload (1600px max edge, WebP/JPEG).
 * Preserves sharp architectural and photographic detail while cutting upload size cleanly.
 */
export async function optimizeImageForPermanentUpload(
  file: File,
  maxDataLength = 1800000
): Promise<{ dataUrl: string; contentType: string; fileName: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a JPG, PNG, or WebP image file.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Selected image exceeds 15MB. Please pick a smaller image.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const maxDim = maxDataLength <= BLUEPRINT_LIMITS.imageMaxBytes ? 1200 : 1600;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const qualities = [0.86, 0.76, 0.64, 0.5, 0.38];
    for (const q of qualities) {
      const webpData = canvas.toDataURL('image/webp', q);
      if (webpData.startsWith('data:image/webp') && webpData.length <= maxDataLength) {
        const stem = file.name.replace(/\.[^.]+$/, '') || 'ks-photo';
        return { dataUrl: webpData, contentType: 'image/webp', fileName: `${stem}.webp` };
      }
      const jpegData = canvas.toDataURL('image/jpeg', q);
      if (jpegData.length <= maxDataLength) {
        const stem = file.name.replace(/\.[^.]+$/, '') || 'ks-photo';
        return { dataUrl: jpegData, contentType: 'image/jpeg', fileName: `${stem}.jpg` };
      }
    }

    const fallback = canvas.toDataURL('image/jpeg', 0.32);
    const stem = file.name.replace(/\.[^.]+$/, '') || 'ks-photo';
    return { dataUrl: fallback, contentType: 'image/jpeg', fileName: `${stem}.jpg` };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Legacy helper kept for direct data-URI compression fallback if needed.
 */
export async function compressImageFileForCms(file: File): Promise<string> {
  const optimized = await optimizeImageForPermanentUpload(file);
  return optimized.dataUrl;
}

/**
 * Optimizes an image file and stores it either locally in browser storage (for local admin sessions)
 * or via /api/upload when a server session token is active.
 */
export async function uploadImageToPermanentStorage(
  token: string | null,
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadedImageResult> {
  onProgress?.(15);
  if (isLocalOnlyToken(token)) {
    const optimized = await optimizeImageForPermanentUpload(file, BLUEPRINT_LIMITS.imageMaxBytes - 5000);
    onProgress?.(100);
    return {
      url: optimized.dataUrl,
      contentType: optimized.contentType,
      size: optimized.dataUrl.length,
      storage: 'local-disk',
    };
  }

  const optimized = await optimizeImageForPermanentUpload(file);
  onProgress?.(35);

  const payload = JSON.stringify({
    fileName: optimized.fileName,
    contentType: optimized.contentType,
    dataBase64: optimized.dataUrl,
  });

  return new Promise<UploadedImageResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload', true);
    xhr.withCredentials = true;
    xhr.setRequestHeader('Content-Type', 'application/json');
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(95, Math.round(35 + (event.loaded / event.total) * 60));
        onProgress?.(pct);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}') as Partial<UploadedImageResult> & {
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && data.url) {
          onProgress?.(100);
          resolve({
            url: data.url,
            contentType: data.contentType || optimized.contentType,
            size: Number(data.size || payload.length),
            storage: data.storage || 'local-disk',
          });
          return;
        }
        reject(new CmsApiError(data.error || `Upload failed with status ${xhr.status}.`, xhr.status));
      } catch {
        reject(new CmsApiError(`Upload failed with status ${xhr.status}.`, xhr.status));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading image. Please check connection and try again.'));
    };

    xhr.send(payload);
  });
}

function buildAuthHeaders(token?: string | null, includeJson = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchAdminStatus(token?: string | null): Promise<AdminStatusResponse> {
  try {
    const res = await fetch('/api/admin/status', {
      method: 'GET',
      cache: 'no-store',
      credentials: 'same-origin',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return {
        authMode: 'unavailable',
        needsSetup: false,
        authenticated: false,
        username: null,
        unavailableReason: `Authentication API returned HTTP ${res.status} (${contentType || 'non-JSON response'}).`,
      };
    }
    return (await res.json()) as AdminStatusResponse;
  } catch (err) {
    return {
      authMode: 'unavailable',
      needsSetup: false,
      authenticated: false,
      username: null,
      unavailableReason:
        err instanceof Error ? err.message : 'Unable to reach authentication API.',
    };
  }
}

export async function setupInitialAdmin(
  username: string,
  password: string
): Promise<AdminLoginResponse> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return parseJsonResponse<AdminLoginResponse>(res);
}

export async function loginAdminWithCredentials(
  username: string,
  password: string
): Promise<AdminLoginResponse> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return parseJsonResponse<AdminLoginResponse>(res);
}

export async function logoutAdminSession(token: string | null): Promise<void> {
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
  } catch {
    // Ignore transient disconnect errors during sign-out
  }
}

export interface DeletedCmsIds {
  projects: string[];
  awards: string[];
  gallery: string[];
}

function mergeCmsArrays<T extends { id: string }>(remote: T[], local: T[]): T[] {
  if (local.length === 0) return remote;
  if (remote.length === 0) return local;
  const map = new Map<string, T>();
  for (const item of remote) map.set(item.id, item);
  for (const item of local) map.set(item.id, item);
  return Array.from(map.values());
}

export async function fetchAllCmsCollections(): Promise<{
  projects: CmsProjectDoc[];
  awards: CmsAwardDoc[];
  gallery: CmsGalleryDoc[];
  deleted: DeletedCmsIds;
}> {
  let remote: LocalCmsStore | null = null;
  try {
    const res = await fetch('/api/cms', { method: 'GET', cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as {
        projects?: CmsProjectDoc[];
        awards?: CmsAwardDoc[];
        gallery?: CmsGalleryDoc[];
        deleted?: Partial<DeletedCmsIds>;
      };
      remote = {
        projects: Array.isArray(data.projects) ? data.projects : [],
        awards: Array.isArray(data.awards) ? data.awards : [],
        gallery: Array.isArray(data.gallery) ? data.gallery : [],
        deleted: {
          projects: Array.isArray(data.deleted?.projects) ? data.deleted.projects : [],
          awards: Array.isArray(data.deleted?.awards) ? data.deleted.awards : [],
          gallery: Array.isArray(data.deleted?.gallery) ? data.deleted.gallery : [],
        },
      };
    }
  } catch {
    // Fall back to local store
  }

  if (remote && !isActiveLocalSession()) {
    return remote;
  }

  const local = readLocalCmsStore();
  if (!remote) {
    return local;
  }

  return {
    projects: mergeCmsArrays(remote.projects, local.projects),
    awards: mergeCmsArrays(remote.awards, local.awards),
    gallery: mergeCmsArrays(remote.gallery, local.gallery),
    deleted: {
      projects: Array.from(new Set([...remote.deleted.projects, ...local.deleted.projects])),
      awards: Array.from(new Set([...remote.deleted.awards, ...local.deleted.awards])),
      gallery: Array.from(new Set([...remote.deleted.gallery, ...local.deleted.gallery])),
    },
  };
}

export interface SaveProjectInput {
  id?: string;
  title: string;
  projectType: ProjectItem['projectType'];
  category: ProjectItem['category'];
  status: ProjectItem['status'];
  location: string;
  clientName: string;
  clientSector: string;
  totalArea: string;
  completionDate?: string;
  image: string;
  galleryImages?: string[];
  description: string;
  verified: boolean;
}

export async function saveCmsProject(token: string, input: SaveProjectInput): Promise<void> {
  const docId = input.id ? sanitizeSlugId(input.id, 'proj') : sanitizeSlugId(input.title, 'proj');
  const title = clipText(input.title, BLUEPRINT_LIMITS.titleMax);
  const location = clipText(input.location, BLUEPRINT_LIMITS.locationMax);
  const clientName = clipText(input.clientName, BLUEPRINT_LIMITS.clientNameMax);
  const clientSector = clipText(input.clientSector, BLUEPRINT_LIMITS.clientSectorMax);
  const totalArea = clipText(input.totalArea || '', BLUEPRINT_LIMITS.totalAreaMax);
  const completionDate = clipText(input.completionDate || '', BLUEPRINT_LIMITS.completionDateMax);
  const image = input.image.trim();
  const galleryImages = Array.isArray(input.galleryImages)
    ? Array.from(new Set(input.galleryImages.map((u) => u.trim()).filter(Boolean))).slice(0, 16)
    : [];
  const description = clipText(input.description, BLUEPRINT_LIMITS.descriptionMax);

  if (title.length < 2) throw new Error('Project title must be at least 2 characters.');
  if (location.length < 2) throw new Error('Project location must be at least 2 characters.');
  if (clientName.length < 2) throw new Error('Client name must be at least 2 characters.');
  if (clientSector.length < 2) throw new Error('Client sector must be at least 2 characters.');
  if (description.length < 5) throw new Error('Description must be at least 5 characters.');
  if (!image || image.length > BLUEPRINT_LIMITS.imageMaxBytes) {
    throw new Error('Provide a valid cover image URL or upload an image file.');
  }

  if (isLocalOnlyToken(token)) {
    const store = readLocalCmsStore();
    const now = Date.now();
    const existing = store.projects.find((p) => p.id === docId);
    const nextDoc: CmsProjectDoc = {
      id: docId,
      title,
      projectType: input.projectType,
      category: input.category,
      status: input.status,
      location,
      clientName,
      clientSector,
      totalArea,
      completionDate,
      image,
      galleryImages,
      description,
      verified: Boolean(input.verified),
      createdBy: existing?.createdBy || 'admin',
      updatedBy: 'admin',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    store.projects = [nextDoc, ...store.projects.filter((p) => p.id !== docId)];
    store.deleted.projects = store.deleted.projects.filter((id) => id !== docId);
    writeLocalCmsStore(store);
    return;
  }

  const endpoint = input.id
    ? `/api/cms/projects/${encodeURIComponent(docId)}`
    : '/api/cms/projects';

  const res = await fetch(endpoint, {
    method: input.id ? 'PUT' : 'POST',
    credentials: 'same-origin',
    headers: buildAuthHeaders(token, true),
    body: JSON.stringify({
      id: docId,
      title,
      projectType: input.projectType,
      category: input.category,
      status: input.status,
      location,
      clientName,
      clientSector,
      totalArea,
      completionDate,
      image,
      galleryImages,
      description,
      verified: Boolean(input.verified),
    }),
  });
  await parseJsonResponse(res);
}

export async function updateCmsProjectStatus(
  token: string,
  project: ProjectItem,
  nextStatus: ProjectItem['status']
): Promise<void> {
  const docId = sanitizeSlugId(project.id, 'proj');
  if (isLocalOnlyToken(token)) {
    const store = readLocalCmsStore();
    const now = Date.now();
    const existing = store.projects.find((p) => p.id === docId);
    const nextDoc: CmsProjectDoc = existing
      ? { ...existing, status: nextStatus, updatedBy: 'admin', updatedAt: now }
      : {
          id: docId,
          title: clipText(project.title, BLUEPRINT_LIMITS.titleMax),
          projectType: project.projectType,
          category: project.category,
          status: nextStatus,
          location: clipText(project.location, BLUEPRINT_LIMITS.locationMax),
          clientName: clipText(project.client.name, BLUEPRINT_LIMITS.clientNameMax),
          clientSector: clipText(project.client.sector, BLUEPRINT_LIMITS.clientSectorMax),
          totalArea: clipText(project.totalArea || '', BLUEPRINT_LIMITS.totalAreaMax),
          completionDate: clipText(project.completionDate || '', BLUEPRINT_LIMITS.completionDateMax),
          image: project.image,
          galleryImages: project.galleryImages || [],
          description: clipText(project.description, BLUEPRINT_LIMITS.descriptionMax),
          verified: Boolean(project.verified),
          createdBy: 'admin',
          updatedBy: 'admin',
          createdAt: project.createdAt || now,
          updatedAt: now,
        };
    store.projects = [nextDoc, ...store.projects.filter((p) => p.id !== docId)];
    store.deleted.projects = store.deleted.projects.filter((id) => id !== docId);
    writeLocalCmsStore(store);
    return;
  }

  const res = await fetch(`/api/cms/projects/${encodeURIComponent(docId)}/status`, {
    method: 'PATCH',
    credentials: 'same-origin',
    headers: buildAuthHeaders(token, true),
    body: JSON.stringify({
      status: nextStatus,
      project: {
        id: docId,
        title: clipText(project.title, BLUEPRINT_LIMITS.titleMax),
        projectType: project.projectType,
        category: project.category,
        location: clipText(project.location, BLUEPRINT_LIMITS.locationMax),
        clientName: clipText(project.client.name, BLUEPRINT_LIMITS.clientNameMax),
        clientSector: clipText(project.client.sector, BLUEPRINT_LIMITS.clientSectorMax),
        totalArea: clipText(project.totalArea || '', BLUEPRINT_LIMITS.totalAreaMax),
        completionDate: clipText(project.completionDate || '', BLUEPRINT_LIMITS.completionDateMax),
        image: project.image,
        galleryImages: project.galleryImages || [],
        description: clipText(project.description, BLUEPRINT_LIMITS.descriptionMax),
        verified: Boolean(project.verified),
      },
    }),
  });
  await parseJsonResponse(res);
}

export interface DeleteCmsOptions {
  hideBuiltIn?: boolean;
  resetOnly?: boolean;
}

export async function deleteCmsProjectOverride(
  token: string,
  projectId: string,
  options?: DeleteCmsOptions
): Promise<void> {
  if (isLocalOnlyToken(token)) {
    const store = readLocalCmsStore();
    store.projects = store.projects.filter((p) => p.id !== projectId);
    if (options?.hideBuiltIn && !options?.resetOnly) {
      if (!store.deleted.projects.includes(projectId)) {
        store.deleted.projects.push(projectId);
      }
    }
    writeLocalCmsStore(store);
    return;
  }

  const query = options?.resetOnly ? '?reset=1' : options?.hideBuiltIn ? '?builtin=1' : '';
  const res = await fetch(`/api/cms/projects/${encodeURIComponent(projectId)}${query}`, {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: buildAuthHeaders(token),
  });
  await parseJsonResponse(res);
}

export interface SaveAwardInput {
  id?: string;
  category: 'award' | 'certificate' | 'testimonial';
  referenceCode: string;
  title: string;
  issuer: string;
  issuerNote: string;
  recipient: string;
  date: string;
  location: string;
  domain: string;
  image: string;
  pdfUrl: string;
  summary: string;
  quote: string;
  showInScroll: boolean;
}

export async function saveCmsAward(token: string, input: SaveAwardInput): Promise<void> {
  const docId = input.id ? sanitizeSlugId(input.id, 'award') : sanitizeSlugId(input.title, 'award');
  const referenceCode = clipText(input.referenceCode, BLUEPRINT_LIMITS.refCodeMax);
  const title = clipText(input.title, BLUEPRINT_LIMITS.awardTitleMax);
  const issuer = clipText(input.issuer, BLUEPRINT_LIMITS.issuerMax);
  const issuerNote = clipText(input.issuerNote || '', BLUEPRINT_LIMITS.issuerNoteMax);
  const recipient = clipText(input.recipient || 'K S Associates', BLUEPRINT_LIMITS.recipientMax);
  const date = clipText(input.date, BLUEPRINT_LIMITS.dateMax);
  const location = clipText(input.location, BLUEPRINT_LIMITS.shortLocationMax);
  const domain = clipText(input.domain, BLUEPRINT_LIMITS.domainMax);
  const image = input.image.trim();
  const pdfUrl = clipText(input.pdfUrl || '', BLUEPRINT_LIMITS.pdfUrlMax);
  const summary = clipText(input.summary, BLUEPRINT_LIMITS.descriptionMax);
  const quote = clipText(input.quote || '', BLUEPRINT_LIMITS.quoteMax);

  if (referenceCode.length < 2) throw new Error('Reference code must be at least 2 characters.');
  if (title.length < 2) throw new Error('Certificate / Award title must be at least 2 characters.');
  if (issuer.length < 2) throw new Error('Issuer / Authority name must be at least 2 characters.');
  if (date.length < 2) throw new Error('Date / Period must be at least 2 characters.');
  if (location.length < 2) throw new Error('Location must be at least 2 characters.');
  if (domain.length < 2) throw new Error('Project / Scope domain must be at least 2 characters.');
  if (summary.length < 5) throw new Error('Summary must be at least 5 characters.');
  if (!image || image.length > BLUEPRINT_LIMITS.imageMaxBytes) {
    throw new Error('Provide a valid certificate image URL or uploaded image.');
  }

  if (isLocalOnlyToken(token)) {
    const store = readLocalCmsStore();
    const now = Date.now();
    const existing = store.awards.find((a) => a.id === docId);
    const nextDoc: CmsAwardDoc = {
      id: docId,
      category: input.category,
      referenceCode,
      title,
      issuer,
      issuerNote,
      recipient,
      date,
      location,
      domain,
      image,
      pdfUrl,
      summary,
      quote,
      showInScroll: Boolean(input.showInScroll),
      createdBy: existing?.createdBy || 'admin',
      updatedBy: 'admin',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    store.awards = [nextDoc, ...store.awards.filter((a) => a.id !== docId)];
    store.deleted.awards = store.deleted.awards.filter((id) => id !== docId);
    writeLocalCmsStore(store);
    return;
  }

  const res = await fetch('/api/cms/awards', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildAuthHeaders(token, true),
    body: JSON.stringify({
      id: docId,
      category: input.category,
      referenceCode,
      title,
      issuer,
      issuerNote,
      recipient,
      date,
      location,
      domain,
      image,
      pdfUrl,
      summary,
      quote,
      showInScroll: Boolean(input.showInScroll),
    }),
  });
  await parseJsonResponse(res);
}

export async function deleteCmsAward(
  token: string,
  awardId: string,
  options?: DeleteCmsOptions
): Promise<void> {
  if (isLocalOnlyToken(token)) {
    const store = readLocalCmsStore();
    store.awards = store.awards.filter((a) => a.id !== awardId);
    if (options?.hideBuiltIn && !options?.resetOnly) {
      if (!store.deleted.awards.includes(awardId)) {
        store.deleted.awards.push(awardId);
      }
    }
    writeLocalCmsStore(store);
    return;
  }

  const query = options?.resetOnly ? '?reset=1' : options?.hideBuiltIn ? '?builtin=1' : '';
  const res = await fetch(`/api/cms/awards/${encodeURIComponent(awardId)}${query}`, {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: buildAuthHeaders(token),
  });
  await parseJsonResponse(res);
}

export interface SaveGalleryPhotoInput {
  id?: string;
  title: string;
  category: 'elevations' | 'plans' | 'fieldwork';
  categoryLabel: string;
  location: string;
  caption: string;
  image: string;
  linkedProjectId: string;
}

export async function saveCmsGalleryPhoto(
  token: string,
  input: SaveGalleryPhotoInput
): Promise<void> {
  const docId = input.id ? sanitizeSlugId(input.id, 'photo') : sanitizeSlugId(input.title, 'photo');
  const title = clipText(input.title, BLUEPRINT_LIMITS.awardTitleMax);
  const categoryLabel = clipText(input.categoryLabel, BLUEPRINT_LIMITS.categoryLabelMax);
  const location = clipText(input.location, BLUEPRINT_LIMITS.shortLocationMax);
  const caption = clipText(input.caption, BLUEPRINT_LIMITS.captionMax);
  const image = input.image.trim();
  const linkedProjectId = clipText(input.linkedProjectId || '', BLUEPRINT_LIMITS.idMax);

  if (title.length < 2) throw new Error('Photo title must be at least 2 characters.');
  if (categoryLabel.length < 2) throw new Error('Category label must be at least 2 characters.');
  if (location.length < 2) throw new Error('Location must be at least 2 characters.');
  if (caption.length < 2) throw new Error('Caption must be at least 2 characters.');
  if (!image || image.length > BLUEPRINT_LIMITS.imageMaxBytes) {
    throw new Error('Provide a valid photo URL or uploaded image file.');
  }

  if (isLocalOnlyToken(token)) {
    const store = readLocalCmsStore();
    const now = Date.now();
    const existing = store.gallery.find((g) => g.id === docId);
    const nextDoc: CmsGalleryDoc = {
      id: docId,
      title,
      category: input.category,
      categoryLabel,
      location,
      caption,
      image,
      linkedProjectId,
      createdBy: existing?.createdBy || 'admin',
      updatedBy: 'admin',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    store.gallery = [nextDoc, ...store.gallery.filter((g) => g.id !== docId)];
    store.deleted.gallery = store.deleted.gallery.filter((id) => id !== docId);
    writeLocalCmsStore(store);
    return;
  }

  const endpoint = input.id
    ? `/api/cms/gallery/${encodeURIComponent(docId)}`
    : '/api/cms/gallery';

  const res = await fetch(endpoint, {
    method: input.id ? 'PUT' : 'POST',
    credentials: 'same-origin',
    headers: buildAuthHeaders(token, true),
    body: JSON.stringify({
      id: docId,
      title,
      category: input.category,
      categoryLabel,
      location,
      caption,
      image,
      linkedProjectId,
    }),
  });
  await parseJsonResponse(res);
}

export async function deleteCmsGalleryPhoto(
  token: string,
  photoId: string,
  options?: DeleteCmsOptions
): Promise<void> {
  if (isLocalOnlyToken(token)) {
    const store = readLocalCmsStore();
    store.gallery = store.gallery.filter((g) => g.id !== photoId);
    if (options?.hideBuiltIn && !options?.resetOnly) {
      if (!store.deleted.gallery.includes(photoId)) {
        store.deleted.gallery.push(photoId);
      }
    }
    writeLocalCmsStore(store);
    return;
  }

  const query = options?.resetOnly ? '?reset=1' : options?.hideBuiltIn ? '?builtin=1' : '';
  const res = await fetch(`/api/cms/gallery/${encodeURIComponent(photoId)}${query}`, {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: buildAuthHeaders(token),
  });
  await parseJsonResponse(res);
}

export async function restoreCmsCollection(
  token: string,
  collection: 'projects' | 'awards' | 'gallery',
  id?: string
): Promise<void> {
  if (isLocalOnlyToken(token)) {
    const store = readLocalCmsStore();
    store.deleted[collection] = id
      ? store.deleted[collection].filter((itemId) => itemId !== id)
      : [];
    writeLocalCmsStore(store);
    return;
  }

  const res = await fetch('/api/cms/restore', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildAuthHeaders(token, true),
    body: JSON.stringify(id ? { collection, id } : { collection }),
  });
  await parseJsonResponse(res);
}

export function buildProjectDrawingsList(
  coverImage: string,
  extraImages: readonly string[] | undefined,
  category: ProjectItem['category'],
  description: string,
  baseDrawings?: ProjectDrawingItem[]
): ProjectDrawingItem[] {
  const cleanExtras = Array.isArray(extraImages)
    ? extraImages.map((u) => u.trim()).filter((u) => u && u !== coverImage)
    : [];

  if (cleanExtras.length > 0) {
    return [
      {
        label: category === 'survey' ? 'Primary Survey View' : 'Cover Elevation / View',
        type: 'exterior',
        image: coverImage,
        caption: description,
      },
      ...cleanExtras.map((imgUrl, idx) => ({
        label: `Project Gallery Photo ${idx + 1}`,
        type: 'exterior' as const,
        image: imgUrl,
        caption: description,
      })),
    ];
  }

  if (baseDrawings && baseDrawings.length > 0) {
    return baseDrawings.map((d, idx) =>
      idx === 0 && coverImage !== d.image ? { ...d, image: coverImage } : d
    );
  }

  return [
    {
      label: category === 'survey' ? 'Survey Field View' : 'Project Elevation / Site View',
      type: 'exterior',
      image: coverImage,
      caption: description,
    },
  ];
}

export function mapCmsProjectToProjectItem(
  docData: CmsProjectDoc,
  baseProject?: ProjectItem
): ProjectItem {
  const useCustomImage = Boolean(docData.image && docData.image !== baseProject?.image);
  const galleryImages = Array.isArray(docData.galleryImages)
    ? docData.galleryImages.filter(Boolean)
    : baseProject?.galleryImages;

  return {
    id: docData.id,
    title: docData.title,
    projectType: docData.projectType,
    category: docData.category,
    status: docData.status,
    location: docData.location,
    completionDate: docData.completionDate || baseProject?.completionDate || undefined,
    createdAt: typeof docData.createdAt === 'number' ? docData.createdAt : baseProject?.createdAt,
    client: {
      name: docData.clientName,
      contactPerson: baseProject?.client.contactPerson,
      sector: docData.clientSector,
      engagementScope:
        baseProject?.client.engagementScope || `${docData.projectType} · ${docData.location}`,
    },
    verified: docData.verified,
    image: docData.image,
    galleryImages,
    thumbnailWebp: useCustomImage ? undefined : baseProject?.thumbnailWebp,
    cadDrawing: baseProject?.cadDrawing,
    drawings: buildProjectDrawingsList(
      docData.image,
      docData.galleryImages,
      docData.category,
      docData.description,
      baseProject?.drawings
    ),
    areaDetails: baseProject?.areaDetails,
    totalArea: docData.totalArea || baseProject?.totalArea,
    availableMaterials: baseProject?.availableMaterials || [
      `${docData.projectType} Scope`,
      `Status: ${docData.status}`,
      ...(docData.completionDate ? [`Completion: ${docData.completionDate}`] : []),
      docData.location,
    ],
    description: docData.description,
    subcontractDetails: baseProject?.subcontractDetails,
  };
}

export function mapCmsAwardToAwardItem(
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

export function mapCmsGalleryToGalleryItem(
  docData: CmsGalleryDoc,
  baseItem?: GalleryItem
): GalleryItem {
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
