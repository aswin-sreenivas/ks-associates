/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – CMS API Client & Image Compression Utilities
 */

import { AwardCertificateItem, ProjectItem } from '../data/company';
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
  image: string;
  description: string;
  verified: boolean;
  createdBy: string;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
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
  createdAt?: unknown;
  updatedAt?: unknown;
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AdminAuthMode = 'env' | 'claimed' | 'setup' | 'unavailable';

export interface AdminStatusResponse {
  authMode: AdminAuthMode;
  needsSetup: boolean;
  authenticated: boolean;
  username: string | null;
  ephemeralStorage?: boolean;
  unavailableReason?: string;
}

export interface AdminLoginResponse {
  token: string;
  username: string;
  authMode: 'env' | 'claimed';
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
  imageMaxBytes: 250000,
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

/**
 * Compresses a user-selected image file to <= 185KB WebP/JPEG data URI so it fits
 * cleanly inside backend & CMS payload limits (<= 250,000 chars).
 */
export async function compressImageFileForCms(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a JPG, PNG, or WebP image file.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const maxDim = 960;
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

    const qualities = [0.82, 0.7, 0.56, 0.42];
    for (const q of qualities) {
      const webpData = canvas.toDataURL('image/webp', q);
      if (webpData.startsWith('data:image/webp') && webpData.length <= 185000) {
        return webpData;
      }
      const jpegData = canvas.toDataURL('image/jpeg', q);
      if (jpegData.length <= 185000) {
        return jpegData;
      }
    }

    const fallback = canvas.toDataURL('image/jpeg', 0.32);
    if (fallback.length > BLUEPRINT_LIMITS.imageMaxBytes) {
      throw new Error('Selected image is too large. Please pick a smaller photo or paste an image URL.');
    }
    return fallback;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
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

export async function fetchAllCmsCollections(): Promise<{
  projects: CmsProjectDoc[];
  awards: CmsAwardDoc[];
  gallery: CmsGalleryDoc[];
  deleted: DeletedCmsIds;
}> {
  const emptyDeleted: DeletedCmsIds = { projects: [], awards: [], gallery: [] };
  try {
    const res = await fetch('/api/cms', { method: 'GET', cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { projects: [], awards: [], gallery: [], deleted: emptyDeleted };
    }
    const data = (await res.json()) as {
      projects?: CmsProjectDoc[];
      awards?: CmsAwardDoc[];
      gallery?: CmsGalleryDoc[];
      deleted?: Partial<DeletedCmsIds>;
    };
    return {
      projects: Array.isArray(data.projects) ? data.projects : [],
      awards: Array.isArray(data.awards) ? data.awards : [],
      gallery: Array.isArray(data.gallery) ? data.gallery : [],
      deleted: {
        projects: Array.isArray(data.deleted?.projects) ? data.deleted.projects : [],
        awards: Array.isArray(data.deleted?.awards) ? data.deleted.awards : [],
        gallery: Array.isArray(data.deleted?.gallery) ? data.deleted.gallery : [],
      },
    };
  } catch {
    return { projects: [], awards: [], gallery: [], deleted: emptyDeleted };
  }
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
  image: string;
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
  const image = input.image.trim();
  const description = clipText(input.description, BLUEPRINT_LIMITS.descriptionMax);

  if (title.length < 2) throw new Error('Project title must be at least 2 characters.');
  if (location.length < 2) throw new Error('Project location must be at least 2 characters.');
  if (clientName.length < 2) throw new Error('Client name must be at least 2 characters.');
  if (clientSector.length < 2) throw new Error('Client sector must be at least 2 characters.');
  if (description.length < 5) throw new Error('Description must be at least 5 characters.');
  if (!image || image.length > BLUEPRINT_LIMITS.imageMaxBytes) {
    throw new Error('Provide a valid cover image URL or compressed photo under 250KB.');
  }

  const res = await fetch('/api/cms/projects', {
    method: 'POST',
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
      image,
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
        image: project.image,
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
    throw new Error('Provide a valid certificate image URL or compressed photo under 250KB.');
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
    throw new Error('Provide a valid photo URL or compressed image under 250KB.');
  }

  const res = await fetch('/api/cms/gallery', {
    method: 'POST',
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
  const res = await fetch('/api/cms/restore', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildAuthHeaders(token, true),
    body: JSON.stringify(id ? { collection, id } : { collection }),
  });
  await parseJsonResponse(res);
}

export function mapCmsProjectToProjectItem(
  docData: CmsProjectDoc,
  baseProject?: ProjectItem
): ProjectItem {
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
