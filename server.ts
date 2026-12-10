/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Express Backend, Vercel Blob Persistence, Auth & CMS Server
 */

import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

// MOCKED (@vercel/blob) — in-memory Map stub, data lost on container sleep
const inMemoryBlobStore = new Map<string, { body: string | Buffer; contentType: string }>();

async function blobGet(
  pathname: string,
  _options?: { access?: string; token?: string; useCache?: boolean }
): Promise<{ statusCode: number; stream: ReadableStream<Uint8Array> } | null> {
  const entry = inMemoryBlobStore.get(pathname);
  if (!entry) return null;
  const bytes = typeof entry.body === 'string' ? Buffer.from(entry.body, 'utf8') : entry.body;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array(bytes));
      controller.close();
    },
  });
  return { statusCode: 200, stream };
}

async function blobPut(
  pathname: string,
  body: string | Buffer,
  options?: {
    access?: string;
    token?: string;
    allowOverwrite?: boolean;
    addRandomSuffix?: boolean;
    contentType?: string;
    cacheControlMaxAge?: number;
  }
): Promise<{ url: string }> {
  const contentType = options?.contentType || 'application/octet-stream';
  inMemoryBlobStore.set(pathname, { body, contentType });
  const base64 = (typeof body === 'string' ? Buffer.from(body, 'utf8') : body).toString('base64');
  return { url: `data:${contentType};base64,${base64}` };
}

const PORT = Number(process.env.PORT || 3000);
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 15;
const ADMIN_COOKIE_NAME = 'ks_admin_session';
const BLOB_STATE_PATHNAME = 'ks-associates/cms-state.json';
const BLOB_SYNC_TTL_MS = 2000;
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const MAX_GALLERY_IMAGES_PER_PROJECT = 16;

const VALID_PROJECT_TYPES = new Set([
  'Commercial Building',
  'Apartment Building',
  'Residential Building',
  'Villa Project',
  'Structural Works',
  'Road Survey & Works',
  'Residential Construction',
  'Commercial Construction',
  'Engineering',
  'Land Survey',
  '3D Design',
  'Other Projects',
]);
const VALID_PROJECT_CATEGORIES = new Set(['construction', 'survey']);
const VALID_PROJECT_STATUSES = new Set(['Ongoing', 'Upcoming', 'Completed', 'Proposed']);
const VALID_AWARD_CATEGORIES = new Set(['award', 'certificate', 'testimonial']);
const VALID_GALLERY_CATEGORIES = new Set(['elevations', 'plans', 'fieldwork']);
const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9._@-]{3,64}$/;
const SAFE_DATA_IMAGE_PATTERN = /^data:image\/(?:webp|jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_LOCAL_UPLOAD_NAME_PATTERN = /^[a-zA-Z0-9._-]{4,140}$/;

interface CredentialRow {
  username: string;
  password_hash: string;
  salt: string;
}

interface TokenPayload {
  sub: string;
  mode: 'env' | 'claimed';
  fp: string;
  iat: number;
  exp: number;
  jti: string;
}

interface AuthenticatedRequest extends Request {
  adminUser?: {
    username: string;
    mode: 'env' | 'claimed';
  };
  adminTokenId?: string;
  adminTokenExp?: number;
}

interface CmsBlobSnapshot {
  version: number;
  updatedAt: number;
  projects: Array<Record<string, unknown>>;
  awards: Array<Record<string, unknown>>;
  gallery: Array<Record<string, unknown>>;
  deleted: Array<{ collection: string; id: string; deletedBy: string; deletedAt: number }>;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function safeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashScryptPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyScryptPassword(password: string, salt: string, expectedHex: string): boolean {
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (expectedBuf.length !== 64) return false;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function signToken(payload: TokenPayload, signingKey: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', signingKey)
    .update(encoded, 'utf8')
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedToken(token: string, signingKey: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', signingKey)
    .update(encoded, 'utf8')
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (
      !parsed ||
      typeof parsed.sub !== 'string' ||
      (parsed.mode !== 'env' && parsed.mode !== 'claimed') ||
      typeof parsed.fp !== 'string' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.jti !== 'string'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function clipText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function sanitizeSlugId(raw: unknown, prefix: string): string {
  const source = typeof raw === 'string' ? raw : '';
  const cleaned = source
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (cleaned.length >= 2 && ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

function isSafeLocalAssetPath(value: string): boolean {
  if (value.includes('..') || /\s/.test(value)) return false;
  if (value.startsWith('/api/uploads/')) {
    const filename = value.slice('/api/uploads/'.length);
    return SAFE_LOCAL_UPLOAD_NAME_PATTERN.test(filename);
  }
  return (
    value.startsWith('/assets/') ||
    value.startsWith('/src/assets/') ||
    value.startsWith('/og-')
  );
}

function isValidImageSource(value: string): boolean {
  if (!value || value.length > 450000) return false;
  if (SAFE_DATA_IMAGE_PATTERN.test(value)) return true;
  if (isSafeLocalAssetPath(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidOptionalPdfUrl(value: string): boolean {
  if (!value) return true;
  if (value.length > 2048) return false;
  if (isSafeLocalAssetPath(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeGalleryImagesInput(raw: unknown): string[] {
  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        list = parsed;
      }
    } catch {
      list = [];
    }
  }

  const seen = new Set<string>();
  const valid: string[] = [];
  for (const entry of list) {
    if (typeof entry !== 'string') continue;
    const trimmed = entry.trim();
    if (!trimmed || seen.has(trimmed) || !isValidImageSource(trimmed)) continue;
    seen.add(trimmed);
    valid.push(trimmed);
    if (valid.length >= MAX_GALLERY_IMAGES_PER_PROJECT) break;
  }
  return valid;
}

function detectImageFormatFromBuffer(
  buf: Buffer
): { ext: 'png' | 'jpg' | 'webp'; mime: 'image/png' | 'image/jpeg' | 'image/webp' } | null {
  if (buf.length < 12) return null;
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

interface JsonStoreState {
  admin_credentials: Array<{
    id: number;
    username: string;
    password_hash: string;
    salt: string;
    updated_at: number;
  }>;
  cms_projects: Array<Record<string, unknown>>;
  cms_awards: Array<Record<string, unknown>>;
  cms_gallery: Array<Record<string, unknown>>;
  cms_deleted: Array<{ collection: string; id: string; deletedBy: string; deletedAt: number }>;
  app_settings: Array<{ key: string; value: string }>;
}

function createJsonFallbackDatabase(dbFilePath: string): DatabaseSync {
  const jsonFilePath = dbFilePath.endsWith('.db')
    ? `${dbFilePath.slice(0, -3)}.json`
    : `${dbFilePath}.json`;

  const emptyState = (): JsonStoreState => ({
    admin_credentials: [],
    cms_projects: [],
    cms_awards: [],
    cms_gallery: [],
    cms_deleted: [],
    app_settings: [],
  });

  const readState = (): JsonStoreState => {
    try {
      if (fs.existsSync(jsonFilePath)) {
        const parsed = JSON.parse(fs.readFileSync(jsonFilePath, 'utf8')) as Partial<JsonStoreState>;
        return {
          admin_credentials: Array.isArray(parsed.admin_credentials) ? parsed.admin_credentials : [],
          cms_projects: Array.isArray(parsed.cms_projects) ? parsed.cms_projects : [],
          cms_awards: Array.isArray(parsed.cms_awards) ? parsed.cms_awards : [],
          cms_gallery: Array.isArray(parsed.cms_gallery) ? parsed.cms_gallery : [],
          cms_deleted: Array.isArray(parsed.cms_deleted) ? parsed.cms_deleted : [],
          app_settings: Array.isArray(parsed.app_settings) ? parsed.app_settings : [],
        };
      }
    } catch {
      // Ignore corrupt fallback file and start fresh
    }
    return emptyState();
  };

  let state = readState();
  const persistState = () => {
    try {
      fs.mkdirSync(path.dirname(jsonFilePath), { recursive: true });
      fs.writeFileSync(jsonFilePath, JSON.stringify(state), 'utf8');
    } catch {
      // Keep in-memory state if filesystem write fails
    }
  };

  const shim = {
    exec: (_sql: string) => {
      // Schema DDL / transaction markers are no-ops in JSON fallback mode
    },
    close: () => {
      persistState();
    },
    prepare: (sql: string) => {
      const normalized = sql.replace(/\s+/g, ' ').trim();
      return {
        get: (...params: unknown[]) => {
          if (normalized.includes("FROM app_settings WHERE key = 'session_secret'")) {
            return state.app_settings.find((r) => r.key === 'session_secret');
          }
          if (normalized.includes('FROM admin_credentials WHERE id = 1')) {
            return state.admin_credentials.find((r) => r.id === 1);
          }
          if (normalized.includes('FROM cms_projects WHERE id = ?')) {
            return state.cms_projects.find((r) => r.id === params[0]);
          }
          if (normalized.includes('FROM cms_awards WHERE id = ?')) {
            return state.cms_awards.find((r) => r.id === params[0]);
          }
          if (normalized.includes('FROM cms_gallery WHERE id = ?')) {
            return state.cms_gallery.find((r) => r.id === params[0]);
          }
          return undefined;
        },
        all: () => {
          if (normalized.includes('PRAGMA table_info(cms_projects)')) {
            return [{ name: 'completionDate' }, { name: 'galleryImages' }];
          }
          if (normalized.includes('FROM cms_projects ORDER BY updatedAt DESC')) {
            return [...state.cms_projects]
              .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0))
              .slice(0, 100);
          }
          if (normalized.includes('FROM cms_awards ORDER BY updatedAt DESC')) {
            return [...state.cms_awards]
              .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0))
              .slice(0, 100);
          }
          if (normalized.includes('FROM cms_gallery ORDER BY updatedAt DESC')) {
            return [...state.cms_gallery]
              .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0))
              .slice(0, 100);
          }
          if (normalized.includes('FROM cms_deleted')) {
            return [...state.cms_deleted];
          }
          return [];
        },
        run: (...params: unknown[]) => {
          if (normalized === 'DELETE FROM cms_projects') {
            state.cms_projects = [];
            persistState();
            return { changes: 1 };
          }
          if (normalized === 'DELETE FROM cms_awards') {
            state.cms_awards = [];
            persistState();
            return { changes: 1 };
          }
          if (normalized === 'DELETE FROM cms_gallery') {
            state.cms_gallery = [];
            persistState();
            return { changes: 1 };
          }
          if (normalized === 'DELETE FROM cms_deleted') {
            state.cms_deleted = [];
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith("INSERT OR IGNORE INTO app_settings (key, value) VALUES ('session_secret'")) {
            if (!state.app_settings.some((r) => r.key === 'session_secret')) {
              state.app_settings.push({ key: 'session_secret', value: String(params[0] || '') });
              persistState();
            }
            return { changes: 1 };
          }
          if (normalized.startsWith('INSERT INTO admin_credentials')) {
            state.admin_credentials = [
              {
                id: 1,
                username: String(params[0] || ''),
                password_hash: String(params[1] || ''),
                salt: String(params[2] || ''),
                updated_at: Number(params[3] || Date.now()),
              },
            ];
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith('UPDATE cms_projects SET status = ?')) {
            const [status, updatedBy, updatedAt, id] = params;
            const row = state.cms_projects.find((r) => r.id === id);
            if (row) {
              row.status = status;
              row.updatedBy = updatedBy;
              row.updatedAt = updatedAt;
              persistState();
            }
            return { changes: row ? 1 : 0 };
          }
          if (normalized.startsWith('UPDATE cms_projects SET')) {
            const [
              title,
              projectType,
              category,
              status,
              location,
              clientName,
              clientSector,
              totalArea,
              completionDate,
              image,
              galleryImages,
              description,
              verified,
              updatedBy,
              updatedAt,
              id,
            ] = params;
            const row = state.cms_projects.find((r) => r.id === id);
            if (row) {
              Object.assign(row, {
                title,
                projectType,
                category,
                status,
                location,
                clientName,
                clientSector,
                totalArea,
                completionDate,
                image,
                galleryImages,
                description,
                verified,
                updatedBy,
                updatedAt,
              });
              persistState();
            }
            return { changes: row ? 1 : 0 };
          }
          if (normalized.startsWith('INSERT INTO cms_projects')) {
            const [
              id,
              title,
              projectType,
              category,
              status,
              location,
              clientName,
              clientSector,
              totalArea,
              completionDate,
              image,
              galleryImages,
              description,
              verified,
              createdBy,
              updatedBy,
              createdAt,
              updatedAt,
            ] = params;
            state.cms_projects = state.cms_projects.filter((r) => r.id !== id);
            state.cms_projects.push({
              id,
              title,
              projectType,
              category,
              status,
              location,
              clientName,
              clientSector,
              totalArea,
              completionDate,
              image,
              galleryImages,
              description,
              verified,
              createdBy,
              updatedBy,
              createdAt,
              updatedAt,
            });
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith('DELETE FROM cms_projects WHERE id = ?')) {
            state.cms_projects = state.cms_projects.filter((r) => r.id !== params[0]);
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith('UPDATE cms_awards SET')) {
            const [
              category,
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
              showInScroll,
              updatedBy,
              updatedAt,
              id,
            ] = params;
            const row = state.cms_awards.find((r) => r.id === id);
            if (row) {
              Object.assign(row, {
                category,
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
                showInScroll,
                updatedBy,
                updatedAt,
              });
              persistState();
            }
            return { changes: row ? 1 : 0 };
          }
          if (normalized.startsWith('INSERT INTO cms_awards')) {
            const [
              id,
              category,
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
              showInScroll,
              createdBy,
              updatedBy,
              createdAt,
              updatedAt,
            ] = params;
            state.cms_awards = state.cms_awards.filter((r) => r.id !== id);
            state.cms_awards.push({
              id,
              category,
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
              showInScroll,
              createdBy,
              updatedBy,
              createdAt,
              updatedAt,
            });
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith('DELETE FROM cms_awards WHERE id = ?')) {
            state.cms_awards = state.cms_awards.filter((r) => r.id !== params[0]);
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith('UPDATE cms_gallery SET')) {
            const [
              title,
              category,
              categoryLabel,
              location,
              caption,
              image,
              linkedProjectId,
              updatedBy,
              updatedAt,
              id,
            ] = params;
            const row = state.cms_gallery.find((r) => r.id === id);
            if (row) {
              Object.assign(row, {
                title,
                category,
                categoryLabel,
                location,
                caption,
                image,
                linkedProjectId,
                updatedBy,
                updatedAt,
              });
              persistState();
            }
            return { changes: row ? 1 : 0 };
          }
          if (normalized.startsWith('INSERT INTO cms_gallery')) {
            const [
              id,
              title,
              category,
              categoryLabel,
              location,
              caption,
              image,
              linkedProjectId,
              createdBy,
              updatedBy,
              createdAt,
              updatedAt,
            ] = params;
            state.cms_gallery = state.cms_gallery.filter((r) => r.id !== id);
            state.cms_gallery.push({
              id,
              title,
              category,
              categoryLabel,
              location,
              caption,
              image,
              linkedProjectId,
              createdBy,
              updatedBy,
              createdAt,
              updatedAt,
            });
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith('DELETE FROM cms_gallery WHERE id = ?')) {
            state.cms_gallery = state.cms_gallery.filter((r) => r.id !== params[0]);
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith('DELETE FROM cms_deleted WHERE collection = ? AND id = ?')) {
            state.cms_deleted = state.cms_deleted.filter(
              (r) => !(r.collection === params[0] && r.id === params[1])
            );
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith('DELETE FROM cms_deleted WHERE collection = ?')) {
            state.cms_deleted = state.cms_deleted.filter((r) => r.collection !== params[0]);
            persistState();
            return { changes: 1 };
          }
          if (normalized.startsWith('INSERT OR REPLACE INTO cms_deleted')) {
            const [collection, id, deletedBy, deletedAt] = params;
            state.cms_deleted = state.cms_deleted.filter(
              (r) => !(r.collection === collection && r.id === id)
            );
            state.cms_deleted.push({
              collection: String(collection),
              id: String(id),
              deletedBy: String(deletedBy),
              deletedAt: Number(deletedAt || Date.now()),
            });
            persistState();
            return { changes: 1 };
          }
          return { changes: 0 };
        },
      };
    },
  };

  return shim as unknown as DatabaseSync;
}

async function initDatabase(dbFilePath: string): Promise<DatabaseSync> {
  try {
    const sqliteSpec = 'node:sqlite';
    const { DatabaseSync: SqliteDatabaseSync } = (await import(
      /* @vite-ignore */ sqliteSpec
    )) as typeof import('node:sqlite');
    fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
    const db = new SqliteDatabaseSync(dbFilePath);
    db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_projects (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      projectType TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL,
      location TEXT NOT NULL,
      clientName TEXT NOT NULL,
      clientSector TEXT NOT NULL,
      totalArea TEXT NOT NULL,
      completionDate TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL,
      galleryImages TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      createdBy TEXT NOT NULL,
      updatedBy TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_awards (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      referenceCode TEXT NOT NULL,
      title TEXT NOT NULL,
      issuer TEXT NOT NULL,
      issuerNote TEXT NOT NULL,
      recipient TEXT NOT NULL,
      date TEXT NOT NULL,
      location TEXT NOT NULL,
      domain TEXT NOT NULL,
      image TEXT NOT NULL,
      pdfUrl TEXT NOT NULL,
      summary TEXT NOT NULL,
      quote TEXT NOT NULL,
      showInScroll INTEGER NOT NULL DEFAULT 1,
      createdBy TEXT NOT NULL,
      updatedBy TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_gallery (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      categoryLabel TEXT NOT NULL,
      location TEXT NOT NULL,
      caption TEXT NOT NULL,
      image TEXT NOT NULL,
      linkedProjectId TEXT NOT NULL,
      createdBy TEXT NOT NULL,
      updatedBy TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_deleted (
      collection TEXT NOT NULL,
      id TEXT NOT NULL,
      deletedBy TEXT NOT NULL,
      deletedAt INTEGER NOT NULL,
      PRIMARY KEY (collection, id)
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

    const projCols = db.prepare('PRAGMA table_info(cms_projects)').all() as Array<{ name: string }>;
    const colSet = new Set(projCols.map((c) => c.name));
    if (!colSet.has('completionDate')) {
      db.exec("ALTER TABLE cms_projects ADD COLUMN completionDate TEXT NOT NULL DEFAULT ''");
    }
    if (!colSet.has('galleryImages')) {
      db.exec("ALTER TABLE cms_projects ADD COLUMN galleryImages TEXT NOT NULL DEFAULT '[]'");
    }

    return db;
  } catch (err) {
    const tmpFallback = path.join(os.tmpdir(), 'ks-associates', 'cms.db');
    if (
      dbFilePath !== tmpFallback &&
      !(err instanceof Error && err.message.includes('node:sqlite'))
    ) {
      return initDatabase(tmpFallback);
    }
    return createJsonFallbackDatabase(tmpFallback);
  }
}

function resolveTokenSigningKey(db: DatabaseSync): string {
  const envSecret = (process.env.SESSION_SECRET || '').trim();
  if (envSecret) return envSecret;

  if (process.env.VERCEL) {
    const adminUser = (process.env.ADMIN_USERNAME || '').trim();
    const adminPass = process.env.ADMIN_PASSWORD || '';
    if (adminUser && adminPass) {
      return sha256Hex(`vercel-session:${adminUser.toLowerCase()}:${adminPass}`);
    }
  }

  const existing = db
    .prepare("SELECT value FROM app_settings WHERE key = 'session_secret'")
    .get() as { value: string } | undefined;
  if (existing?.value) {
    return existing.value;
  }

  const generated = crypto.randomBytes(32).toString('hex');
  db.prepare(
    "INSERT OR IGNORE INTO app_settings (key, value) VALUES ('session_secret', ?)"
  ).run(generated);
  const stored = db
    .prepare("SELECT value FROM app_settings WHERE key = 'session_secret'")
    .get() as { value: string } | undefined;
  return stored?.value || generated;
}

export interface CreateServerOptions {
  dbPath?: string;
  forceStatic?: boolean;
  disableBlobStore?: boolean;
}

export async function createServerApp(options: CreateServerOptions = {}) {
  const isVercel = Boolean(process.env.VERCEL);
  const defaultDbPath = isVercel
    ? path.join(os.tmpdir(), 'ks-associates', 'cms.db')
    : path.resolve(process.cwd(), 'data', 'cms.db');
  const dbFilePath = options.dbPath || process.env.CMS_DB_PATH || defaultDbPath;
  const uploadsDir = path.resolve(path.dirname(dbFilePath), 'uploads');
  const blobToken = options.disableBlobStore
    ? ''
    : (process.env.BLOB_READ_WRITE_TOKEN || '').trim();
  const hasBlobStore = Boolean(blobToken);

  const db = await initDatabase(dbFilePath);
  const tokenSigningKey = resolveTokenSigningKey(db);

  let lastBlobSyncAt = 0;

  const readSnapshotFromDb = (): CmsBlobSnapshot => {
    const projects = db.prepare('SELECT * FROM cms_projects ORDER BY updatedAt DESC LIMIT 100').all() as Array<Record<string, unknown>>;
    const awards = db.prepare('SELECT * FROM cms_awards ORDER BY updatedAt DESC LIMIT 100').all() as Array<Record<string, unknown>>;
    const gallery = db.prepare('SELECT * FROM cms_gallery ORDER BY updatedAt DESC LIMIT 100').all() as Array<Record<string, unknown>>;
    const deleted = db.prepare('SELECT collection, id, deletedBy, deletedAt FROM cms_deleted').all() as Array<{
      collection: string;
      id: string;
      deletedBy: string;
      deletedAt: number;
    }>;
    return {
      version: 1,
      updatedAt: Date.now(),
      projects,
      awards,
      gallery,
      deleted,
    };
  };

  const applySnapshotToDb = (snapshot: CmsBlobSnapshot) => {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('DELETE FROM cms_projects').run();
      for (const p of snapshot.projects) {
        db.prepare(
          `INSERT INTO cms_projects (
            id, title, projectType, category, status, location, clientName, clientSector,
            totalArea, completionDate, image, galleryImages, description, verified, createdBy, updatedBy, createdAt, updatedAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          String(p.id ?? ''),
          String(p.title ?? ''),
          String(p.projectType ?? ''),
          String(p.category ?? 'construction'),
          String(p.status ?? 'Ongoing'),
          String(p.location ?? ''),
          String(p.clientName ?? ''),
          String(p.clientSector ?? ''),
          String(p.totalArea ?? ''),
          String(p.completionDate ?? ''),
          String(p.image ?? ''),
          typeof p.galleryImages === 'string'
            ? p.galleryImages
            : JSON.stringify(normalizeGalleryImagesInput(p.galleryImages)),
          String(p.description ?? ''),
          p.verified ? 1 : 0,
          String(p.createdBy || 'admin'),
          String(p.updatedBy || 'admin'),
          Number(p.createdAt || Date.now()),
          Number(p.updatedAt || Date.now())
        );
      }

      db.prepare('DELETE FROM cms_awards').run();
      for (const a of snapshot.awards) {
        db.prepare(
          `INSERT INTO cms_awards (
            id, category, referenceCode, title, issuer, issuerNote, recipient, date,
            location, domain, image, pdfUrl, summary, quote, showInScroll,
            createdBy, updatedBy, createdAt, updatedAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          String(a.id ?? ''),
          String(a.category ?? 'certificate'),
          String(a.referenceCode ?? ''),
          String(a.title ?? ''),
          String(a.issuer ?? ''),
          String(a.issuerNote ?? ''),
          String(a.recipient ?? 'K S Associates'),
          String(a.date ?? ''),
          String(a.location ?? ''),
          String(a.domain ?? ''),
          String(a.image ?? ''),
          String(a.pdfUrl ?? ''),
          String(a.summary ?? ''),
          String(a.quote ?? ''),
          a.showInScroll ? 1 : 0,
          String(a.createdBy || 'admin'),
          String(a.updatedBy || 'admin'),
          Number(a.createdAt || Date.now()),
          Number(a.updatedAt || Date.now())
        );
      }

      db.prepare('DELETE FROM cms_gallery').run();
      for (const g of snapshot.gallery) {
        db.prepare(
          `INSERT INTO cms_gallery (
            id, title, category, categoryLabel, location, caption, image,
            linkedProjectId, createdBy, updatedBy, createdAt, updatedAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          String(g.id ?? ''),
          String(g.title ?? ''),
          String(g.category ?? 'fieldwork'),
          String(g.categoryLabel ?? ''),
          String(g.location ?? ''),
          String(g.caption ?? ''),
          String(g.image ?? ''),
          String(g.linkedProjectId ?? ''),
          String(g.createdBy || 'admin'),
          String(g.updatedBy || 'admin'),
          Number(g.createdAt || Date.now()),
          Number(g.updatedAt || Date.now())
        );
      }

      db.prepare('DELETE FROM cms_deleted').run();
      for (const d of snapshot.deleted) {
        db.prepare(
          'INSERT OR REPLACE INTO cms_deleted (collection, id, deletedBy, deletedAt) VALUES (?, ?, ?, ?)'
        ).run(
          String(d.collection ?? ''),
          String(d.id ?? ''),
          String(d.deletedBy || 'admin'),
          Number(d.deletedAt || Date.now())
        );
      }

      db.exec('COMMIT');
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback errors
      }
      throw err;
    }
  };

  let blobFlushQueue: Promise<void> = Promise.resolve();

  const hydrateFromBlobStore = async (force = false): Promise<void> => {
    if (!hasBlobStore) return;
    const now = Date.now();
    if (!force && lastBlobSyncAt > 0 && now - lastBlobSyncAt < BLOB_SYNC_TTL_MS) {
      return;
    }
    try {
      const result = await blobGet(BLOB_STATE_PATHNAME, {
        access: 'public',
        token: blobToken,
        useCache: false,
      });
      if (!result || result.statusCode !== 200 || !result.stream) {
        lastBlobSyncAt = now;
        return;
      }
      const rawText = await new Response(result.stream).text();
      if (!rawText.trim()) {
        lastBlobSyncAt = now;
        return;
      }
      const parsed = JSON.parse(rawText) as Partial<CmsBlobSnapshot>;
      if (parsed && typeof parsed === 'object') {
        applySnapshotToDb({
          version: Number(parsed.version || 1),
          updatedAt: Number(parsed.updatedAt || now),
          projects: Array.isArray(parsed.projects) ? parsed.projects : [],
          awards: Array.isArray(parsed.awards) ? parsed.awards : [],
          gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
          deleted: Array.isArray(parsed.deleted) ? parsed.deleted : [],
        });
      }
      lastBlobSyncAt = Date.now();
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (!/not\s*found/i.test(message)) {
        console.warn('Vercel Blob state read notice:', message);
      }
      lastBlobSyncAt = now;
    }
  };

  const flushToBlobStore = async (): Promise<void> => {
    if (!hasBlobStore) return;
    blobFlushQueue = blobFlushQueue.catch(() => {}).then(async () => {
      const snapshot = readSnapshotFromDb();
      await blobPut(BLOB_STATE_PATHNAME, JSON.stringify(snapshot), {
        access: 'public',
        token: blobToken,
        allowOverwrite: true,
        addRandomSuffix: false,
        contentType: 'application/json',
        cacheControlMaxAge: 60,
      });
      lastBlobSyncAt = Date.now();
    });
    return blobFlushQueue;
  };

  const formatProjectRow = (row: Record<string, unknown>) => ({
    ...row,
    completionDate: typeof row.completionDate === 'string' ? row.completionDate : '',
    galleryImages: normalizeGalleryImagesInput(row.galleryImages),
    verified: Boolean(row.verified),
  });

  const buildCmsResponsePayload = () => {
    const projects = db
      .prepare('SELECT * FROM cms_projects ORDER BY updatedAt DESC LIMIT 100')
      .all()
      .map((row) => formatProjectRow(row as Record<string, unknown>));

    const awards = db
      .prepare('SELECT * FROM cms_awards ORDER BY updatedAt DESC LIMIT 100')
      .all()
      .map((row) => ({
        ...row,
        showInScroll: Boolean((row as { showInScroll?: number }).showInScroll),
      }));

    const gallery = db
      .prepare('SELECT * FROM cms_gallery ORDER BY updatedAt DESC LIMIT 100')
      .all();

    const deletedRows = db
      .prepare('SELECT collection, id FROM cms_deleted')
      .all() as Array<{ collection: string; id: string }>;

    const deleted = {
      projects: deletedRows.filter((r) => r.collection === 'projects').map((r) => r.id),
      awards: deletedRows.filter((r) => r.collection === 'awards').map((r) => r.id),
      gallery: deletedRows.filter((r) => r.collection === 'gallery').map((r) => r.id),
    };

    return { projects, awards, gallery, deleted };
  };

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    const supportsGzip = /\bgzip\b/i.test(acceptEncoding);
    if (isVercel || req.path.startsWith('/api') || !supportsGzip || req.method === 'HEAD') {
      next();
      return;
    }

    const compressiblePattern =
      /^(text\/|application\/(javascript|json|xml|xhtml\+xml)|image\/svg\+xml)/i;

    const origWriteHead = res.writeHead.bind(res);
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);
    let gzipStream: zlib.Gzip | null = null;
    let headersChecked = false;

    const initCompression = () => {
      if (headersChecked) return;
      headersChecked = true;
      if (res.headersSent) return;
      if (res.statusCode === 204 || res.statusCode === 304 || res.statusCode < 200) return;
      if (res.getHeader('content-encoding')) return;
      const contentType = String(res.getHeader('content-type') || '');
      if (!compressiblePattern.test(contentType)) return;

      res.removeHeader('content-length');
      res.setHeader('Content-Encoding', 'gzip');
      const vary = String(res.getHeader('vary') || '');
      if (!vary.toLowerCase().includes('accept-encoding')) {
        res.setHeader('Vary', vary ? `${vary}, Accept-Encoding` : 'Accept-Encoding');
      }
      gzipStream = zlib.createGzip({ level: zlib.constants.Z_BEST_SPEED });
      gzipStream.on('data', (chunk) => {
        origWrite(chunk);
      });
      gzipStream.on('drain', () => {
        res.emit('drain');
      });
      gzipStream.on('end', () => {
        origEnd();
      });
      gzipStream.on('error', () => {
        gzipStream = null;
      });
    };

    res.writeHead = ((statusCode: number, ...args: unknown[]) => {
      initCompression();
      return (origWriteHead as (...a: unknown[]) => Response)(statusCode, ...args);
    }) as typeof res.writeHead;

    res.write = ((chunk: unknown, ...args: unknown[]) => {
      initCompression();
      if (gzipStream) {
        return (gzipStream.write as (...a: unknown[]) => boolean)(chunk, ...args);
      }
      return (origWrite as (...a: unknown[]) => boolean)(chunk, ...args);
    }) as typeof res.write;

    res.end = ((chunk?: unknown, ...args: unknown[]) => {
      initCompression();
      if (gzipStream) {
        if (chunk !== undefined && chunk !== null && typeof chunk !== 'function') {
          const encoding = typeof args[0] === 'string' ? args[0] : undefined;
          (gzipStream.end as (c?: unknown, e?: string) => void)(chunk, encoding);
        } else {
          gzipStream.end();
        }
        return res;
      }
      return (origEnd as (...a: unknown[]) => Response)(chunk, ...args);
    }) as typeof res.end;

    next();
  });
  app.use('/api', (req, res, next) => {
    if (!req.path.startsWith('/uploads/')) {
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });
  app.use(express.json({ limit: '4mb' }));

  const revokedTokens = new Map<string, number>();
  const failedAttempts = new Map<string, { count: number; resetAt: number }>();

  const pruneCaches = () => {
    const now = Date.now();
    for (const [jti, exp] of revokedTokens.entries()) {
      if (now > exp) revokedTokens.delete(jti);
    }
    for (const [ip, rec] of failedAttempts.entries()) {
      if (now > rec.resetAt) failedAttempts.delete(ip);
    }
  };

  const getRateClientKey = (req: Request): string => {
    return req.ip || req.socket.remoteAddress || 'unknown';
  };

  const checkRateLimit = (req: Request, res: Response): boolean => {
    pruneCaches();
    const key = getRateClientKey(req);
    const entry = failedAttempts.get(key);
    if (entry && entry.count >= RATE_MAX_ATTEMPTS && Date.now() < entry.resetAt) {
      res.status(429).json({
        error: 'Too many authentication attempts. Please wait a few minutes and try again.',
      });
      return false;
    }
    return true;
  };

  const recordFailedAttempt = (req: Request) => {
    const key = getRateClientKey(req);
    const now = Date.now();
    const existing = failedAttempts.get(key);
    if (!existing || now > existing.resetAt) {
      failedAttempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    } else {
      existing.count += 1;
    }
  };

  const clearFailedAttempts = (req: Request) => {
    failedAttempts.delete(getRateClientKey(req));
  };

  const getCredentialSource = ():
    | { mode: 'env'; username: string; password: string; fp: string }
    | { mode: 'claimed'; username: string; passwordHash: string; salt: string; fp: string }
    | { mode: 'setup'; fp: string } => {
    const envUsername = (process.env.ADMIN_USERNAME || '').trim();
    const envPassword = process.env.ADMIN_PASSWORD || '';
    if (envUsername && envPassword) {
      return {
        mode: 'env',
        username: envUsername,
        password: envPassword,
        fp: sha256Hex(`env:${envUsername.toLowerCase()}:${envPassword}`).slice(0, 24),
      };
    }

    const row = db
      .prepare('SELECT username, password_hash, salt FROM admin_credentials WHERE id = 1')
      .get() as CredentialRow | undefined;

    if (row) {
      return {
        mode: 'claimed',
        username: row.username,
        passwordHash: row.password_hash,
        salt: row.salt,
        fp: sha256Hex(`claimed:${row.username.toLowerCase()}:${row.password_hash}`).slice(0, 24),
      };
    }

    const defaultUsername = envUsername || 'admin';
    const defaultPassword = envPassword || 'admin123';
    return {
      mode: 'env',
      username: defaultUsername,
      password: defaultPassword,
      fp: sha256Hex(`env:${defaultUsername.toLowerCase()}:${defaultPassword}`).slice(0, 24),
    };
  };

  const extractCookieToken = (req: Request): string | null => {
    const rawCookie = req.header('cookie');
    if (!rawCookie) return null;
    for (const part of rawCookie.split(';')) {
      const eqIdx = part.indexOf('=');
      if (eqIdx === -1) continue;
      const name = part.slice(0, eqIdx).trim();
      if (name === ADMIN_COOKIE_NAME) {
        const val = part.slice(eqIdx + 1).trim();
        try {
          return decodeURIComponent(val);
        } catch {
          return val;
        }
      }
    }
    return null;
  };

  const setSessionCookie = (req: Request, res: Response, token: string) => {
    const isHttps = req.secure || req.header('x-forwarded-proto') === 'https';
    res.cookie(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      path: '/',
      maxAge: SESSION_TTL_MS,
      sameSite: isHttps ? 'none' : 'lax',
      secure: isHttps,
    });
  };

  const clearSessionCookie = (req: Request, res: Response) => {
    const isHttps = req.secure || req.header('x-forwarded-proto') === 'https';
    res.clearCookie(ADMIN_COOKIE_NAME, {
      httpOnly: true,
      path: '/',
      sameSite: isHttps ? 'none' : 'lax',
      secure: isHttps,
    });
  };

  const isSameOriginCookieMutation = (req: Request): boolean => {
    const originHeader = req.header('origin');
    if (!originHeader) return true;
    const expectedHost = (req.header('x-forwarded-host') || req.header('host') || '').toLowerCase();
    if (!expectedHost) return true;
    try {
      const parsedOrigin = new URL(originHeader);
      return parsedOrigin.host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  };

  const parseBearerSession = (req: Request): { payload: TokenPayload; viaBearer: boolean } | null => {
    const authHeader = req.header('authorization') || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    const viaBearer = Boolean(match);
    const token = match ? match[1] : extractCookieToken(req);
    if (!token) return null;
    const payload = verifySignedToken(token, tokenSigningKey);
    if (!payload) return null;
    if (revokedTokens.has(payload.jti)) return null;

    const source = getCredentialSource();
    if (source.mode === 'setup') return null;
    if (payload.mode !== source.mode || !safeCompareStrings(payload.fp, source.fp)) {
      return null;
    }
    return { payload, viaBearer };
  };

  const requireAdminAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = parseBearerSession(req);
    if (!session) {
      res.status(401).json({ error: 'Administrator sign-in is required.' });
      return;
    }
    if (
      !session.viaBearer &&
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase()) &&
      !isSameOriginCookieMutation(req)
    ) {
      res.status(403).json({ error: 'Cross-origin request blocked.' });
      return;
    }
    req.adminUser = {
      username: session.payload.sub,
      mode: session.payload.mode,
    };
    req.adminTokenId = session.payload.jti;
    req.adminTokenExp = session.payload.exp;
    next();
  };

  // ==================== ADMIN AUTH ENDPOINTS ====================

  app.get('/api/admin/status', (req, res) => {
    const source = getCredentialSource();
    const session = parseBearerSession(req);
    res.json({
      authMode: source.mode,
      needsSetup: source.mode === 'setup',
      authenticated: Boolean(session),
      username: session ? session.payload.sub : null,
      ephemeralStorage: Boolean(isVercel && !process.env.CMS_DB_PATH && !hasBlobStore),
      blobStorageEnabled: hasBlobStore,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (!checkRateLimit(req, res)) return;

    const source = getCredentialSource();
    if (source.mode === 'env') {
      res.status(409).json({
        error:
          'Administrator credentials are already configured via server secrets. Please sign in with your username and password.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawUsername = typeof body.username === 'string' ? body.username.trim() : '';
    const rawPassword = typeof body.password === 'string' ? body.password : '';

    if (!USERNAME_PATTERN.test(rawUsername)) {
      recordFailedAttempt(req);
      res.status(400).json({
        error:
          'Username must be 3 to 64 characters and use letters, numbers, dots, underscores, hyphens, or @.',
      });
      return;
    }

    if (rawPassword.length < 8 || rawPassword.length > 128) {
      recordFailedAttempt(req);
      res.status(400).json({
        error: 'Password must be between 8 and 128 characters.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashScryptPassword(rawPassword, salt);
    const now = Date.now();

    db.exec('BEGIN IMMEDIATE');
    try {
      const existing = db
        .prepare('SELECT id FROM admin_credentials WHERE id = 1')
        .get() as { id: number } | undefined;
      if (existing) {
        db.exec('ROLLBACK');
        res.status(409).json({
          error: 'Administrator login has already been configured. Please sign in.',
        });
        return;
      }

      db.prepare(
        'INSERT INTO admin_credentials (id, username, password_hash, salt, updated_at) VALUES (1, ?, ?, ?, ?)'
      ).run(rawUsername, passwordHash, salt, now);
      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Unable to save administrator credentials.' });
      return;
    }

    clearFailedAttempts(req);
    const fp = sha256Hex(`claimed:${rawUsername.toLowerCase()}:${passwordHash}`).slice(0, 24);
    const token = signToken(
      {
        sub: rawUsername,
        mode: 'claimed',
        fp,
        iat: now,
        exp: now + SESSION_TTL_MS,
        jti: crypto.randomUUID(),
      },
      tokenSigningKey
    );

    setSessionCookie(req, res, token);
    res.status(201).json({
      token,
      username: rawUsername,
      authMode: 'claimed',
    });
  });

  app.post('/api/admin/login', (req, res) => {
    if (!checkRateLimit(req, res)) return;

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const usernameInput = typeof body.username === 'string' ? body.username.trim() : '';
    const passwordInput = typeof body.password === 'string' ? body.password : '';

    if (!usernameInput || !passwordInput || usernameInput.length > 128 || passwordInput.length > 128) {
      recordFailedAttempt(req);
      res.status(400).json({ error: 'Enter both username and password.' });
      return;
    }

    const source = getCredentialSource();
    if (source.mode === 'setup') {
      res.status(409).json({
        error: 'Administrator credentials have not been set up yet.',
      });
      return;
    }

    let valid = false;
    if (source.mode === 'env') {
      const userMatches = safeCompareStrings(
        usernameInput.toLowerCase(),
        source.username.toLowerCase()
      );
      const passMatches = safeCompareStrings(passwordInput, source.password);
      valid = userMatches && passMatches;
    } else {
      const userMatches = safeCompareStrings(
        usernameInput.toLowerCase(),
        source.username.toLowerCase()
      );
      const passMatches = verifyScryptPassword(passwordInput, source.salt, source.passwordHash);
      valid = userMatches && passMatches;
    }

    if (!valid) {
      recordFailedAttempt(req);
      res.status(401).json({ error: 'Invalid administrator username or password.' });
      return;
    }

    clearFailedAttempts(req);
    const now = Date.now();
    const token = signToken(
      {
        sub: source.username,
        mode: source.mode,
        fp: source.fp,
        iat: now,
        exp: now + SESSION_TTL_MS,
        jti: crypto.randomUUID(),
      },
      tokenSigningKey
    );

    setSessionCookie(req, res, token);
    res.json({
      token,
      username: source.username,
      authMode: source.mode,
    });
  });

  app.post('/api/admin/logout', (req: AuthenticatedRequest, res) => {
    const session = parseBearerSession(req);
    if (session) {
      revokedTokens.set(session.payload.jti, session.payload.exp);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // ==================== MEDIA UPLOAD & LOCAL SERVE ====================

  const storeUploadedImage = async (rawItem: {
    fileName?: unknown;
    dataBase64?: unknown;
  }): Promise<{ url: string; contentType: string; size: number; storage: 'vercel-blob' | 'local-disk' }> => {
    const dataBase64Raw = typeof rawItem.dataBase64 === 'string' ? rawItem.dataBase64.trim() : '';
    const strippedBase64 = dataBase64Raw.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    if (!strippedBase64) {
      throw new Error('Missing image data.');
    }

    const buffer = Buffer.from(strippedBase64, 'base64');
    if (buffer.length < 16) {
      throw new Error('Selected file is too small or empty.');
    }
    if (buffer.length > MAX_UPLOAD_BYTES) {
      throw new Error('Image exceeds the 3MB optimized upload limit.');
    }

    const detected = detectImageFormatFromBuffer(buffer);
    if (!detected) {
      throw new Error('Unsupported file format. Please upload JPG, PNG, or WebP images.');
    }

    const rawName = typeof rawItem.fileName === 'string' ? path.parse(rawItem.fileName).name : 'ks-photo';
    const safeStem =
      rawName
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'ks-photo';
    const uniqueFileName = `${safeStem}-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}.${detected.ext}`;

    if (hasBlobStore) {
      const result = await blobPut(`ks-associates/media/${uniqueFileName}`, buffer, {
        access: 'public',
        token: blobToken,
        contentType: detected.mime,
        addRandomSuffix: false,
      });
      return {
        url: result.url,
        contentType: detected.mime,
        size: buffer.length,
        storage: 'vercel-blob',
      };
    }

    fs.mkdirSync(uploadsDir, { recursive: true });
    const targetPath = path.resolve(uploadsDir, uniqueFileName);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      throw new Error('Invalid upload target path.');
    }
    fs.writeFileSync(targetPath, buffer);

    return {
      url: `/api/uploads/${uniqueFileName}`,
      contentType: detected.mime,
      size: buffer.length,
      storage: 'local-disk',
    };
  };

  app.post('/api/upload', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    try {
      if (Array.isArray(body.files)) {
        if (body.files.length === 0 || body.files.length > 10) {
          res.status(400).json({ error: 'Upload between 1 and 10 images per batch.' });
          return;
        }
        const results = [];
        for (const item of body.files) {
          if (!item || typeof item !== 'object') {
            res.status(400).json({ error: 'Invalid upload file item.' });
            return;
          }
          results.push(await storeUploadedImage(item as { fileName?: unknown; dataBase64?: unknown }));
        }
        res.json({ ok: true, files: results });
        return;
      }

      const uploaded = await storeUploadedImage(body as { fileName?: unknown; dataBase64?: unknown });
      res.json({ ok: true, ...uploaded });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to upload image.';
      res.status(400).json({ error: message });
    }
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const rawName = Array.isArray(req.params.filename)
      ? req.params.filename[0] || ''
      : req.params.filename || '';
    if (!SAFE_LOCAL_UPLOAD_NAME_PATTERN.test(rawName)) {
      res.status(404).json({ error: 'Media file not found.' });
      return;
    }

    const resolvedPath = path.resolve(uploadsDir, rawName);
    if (!resolvedPath.startsWith(uploadsDir + path.sep) || !fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'Media file not found.' });
      return;
    }

    const ext = path.extname(rawName).toLowerCase();
    const mime =
      ext === '.webp'
        ? 'image/webp'
        : ext === '.png'
          ? 'image/png'
          : ext === '.jpg' || ext === '.jpeg'
            ? 'image/jpeg'
            : 'application/octet-stream';
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolvedPath);
  });

  // ==================== PUBLIC & ADMIN CMS ENDPOINTS ====================

  app.get('/api/cms', async (_req, res) => {
    try {
      await hydrateFromBlobStore(false);
      res.json(buildCmsResponsePayload());
    } catch {
      res.status(500).json({ error: 'Unable to load website CMS records.' });
    }
  });

  app.get('/api/projects', async (_req, res) => {
    try {
      await hydrateFromBlobStore(false);
      const payload = buildCmsResponsePayload();
      res.json({
        projects: payload.projects,
        deletedIds: payload.deleted.projects,
      });
    } catch {
      res.status(500).json({ error: 'Unable to load project records.' });
    }
  });

  app.get('/api/gallery', async (_req, res) => {
    try {
      await hydrateFromBlobStore(false);
      const payload = buildCmsResponsePayload();
      res.json({
        gallery: payload.gallery,
        deletedIds: payload.deleted.gallery,
      });
    } catch {
      res.status(500).json({ error: 'Unable to load gallery records.' });
    }
  });

  const handleSaveProject = async (req: AuthenticatedRequest, res: Response, forcedId?: string) => {
    await hydrateFromBlobStore(true);

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const docId = forcedId
      ? sanitizeSlugId(forcedId, 'proj')
      : body.id
        ? sanitizeSlugId(body.id, 'proj')
        : sanitizeSlugId(body.title, 'proj');
    const title = clipText(body.title, 140);
    const projectType = typeof body.projectType === 'string' ? body.projectType : '';
    const category = typeof body.category === 'string' ? body.category : '';
    const status = typeof body.status === 'string' ? body.status : '';
    const location = clipText(body.location, 140);
    const clientName = clipText(body.clientName, 140);
    const clientSector = clipText(body.clientSector, 100);
    const totalArea = clipText(body.totalArea ?? '', 80);
    const completionDate = clipText(body.completionDate ?? '', 60);
    const image = typeof body.image === 'string' ? body.image.trim() : '';
    const galleryImages = normalizeGalleryImagesInput(body.galleryImages);
    const description = clipText(body.description, 1500);
    const verified = typeof body.verified === 'boolean' ? body.verified : true;

    if (!ID_PATTERN.test(docId) || docId.length < 2 || docId.length > 80) {
      res.status(400).json({ error: 'Invalid project identifier.' });
      return;
    }
    if (title.length < 2) {
      res.status(400).json({ error: 'Project title must be at least 2 characters.' });
      return;
    }
    if (!VALID_PROJECT_TYPES.has(projectType)) {
      res.status(400).json({ error: 'Invalid project category/type.' });
      return;
    }
    if (!VALID_PROJECT_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid division category.' });
      return;
    }
    if (!VALID_PROJECT_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid project status.' });
      return;
    }
    if (location.length < 2 || clientName.length < 2 || clientSector.length < 2) {
      res.status(400).json({ error: 'Location, client name, and client sector are required.' });
      return;
    }
    if (description.length < 5) {
      res.status(400).json({ error: 'Description must be at least 5 characters.' });
      return;
    }
    if (!isValidImageSource(image)) {
      res.status(400).json({
        error: 'Provide a valid cover image URL or upload an image file.',
      });
      return;
    }

    const now = Date.now();
    const actor = req.adminUser?.username || 'admin';
    const existing = db
      .prepare('SELECT createdBy, createdAt FROM cms_projects WHERE id = ?')
      .get(docId) as { createdBy: string; createdAt: number } | undefined;

    if (existing) {
      db.prepare(
        `UPDATE cms_projects SET
          title = ?, projectType = ?, category = ?, status = ?, location = ?,
          clientName = ?, clientSector = ?, totalArea = ?, completionDate = ?, image = ?, galleryImages = ?, description = ?,
          verified = ?, updatedBy = ?, updatedAt = ?
        WHERE id = ?`
      ).run(
        title,
        projectType,
        category,
        status,
        location,
        clientName,
        clientSector,
        totalArea,
        completionDate,
        image,
        JSON.stringify(galleryImages),
        description,
        verified ? 1 : 0,
        actor,
        now,
        docId
      );
    } else {
      db.prepare(
        `INSERT INTO cms_projects (
          id, title, projectType, category, status, location, clientName, clientSector,
          totalArea, completionDate, image, galleryImages, description, verified, createdBy, updatedBy, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        docId,
        title,
        projectType,
        category,
        status,
        location,
        clientName,
        clientSector,
        totalArea,
        completionDate,
        image,
        JSON.stringify(galleryImages),
        description,
        verified ? 1 : 0,
        actor,
        actor,
        now,
        now
      );
    }

    db.prepare('DELETE FROM cms_deleted WHERE collection = ? AND id = ?').run('projects', docId);
    await flushToBlobStore();
    res.json({ ok: true, id: docId });
  };

  app.post('/api/cms/projects', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handleSaveProject(req, res);
  });
  app.post('/api/projects', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handleSaveProject(req, res);
  });
  app.put('/api/cms/projects/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const projectId = Array.isArray(req.params.id) ? req.params.id[0] || '' : req.params.id || '';
    void handleSaveProject(req, res, projectId);
  });
  app.put('/api/projects/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const projectId = Array.isArray(req.params.id) ? req.params.id[0] || '' : req.params.id || '';
    void handleSaveProject(req, res, projectId);
  });

  const handlePatchProjectStatus = async (req: AuthenticatedRequest, res: Response) => {
    await hydrateFromBlobStore(true);
    const projectId = Array.isArray(req.params.id) ? req.params.id[0] || '' : req.params.id || '';
    if (!ID_PATTERN.test(projectId) || projectId.length < 2 || projectId.length > 80) {
      res.status(400).json({ error: 'Invalid project identifier.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const status = typeof body.status === 'string' ? body.status : '';
    if (!VALID_PROJECT_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid project status.' });
      return;
    }

    const now = Date.now();
    const actor = req.adminUser?.username || 'admin';
    const existing = db
      .prepare('SELECT id FROM cms_projects WHERE id = ?')
      .get(projectId) as { id: string } | undefined;

    if (existing) {
      db.prepare('UPDATE cms_projects SET status = ?, updatedBy = ?, updatedAt = ? WHERE id = ?').run(
        status,
        actor,
        now,
        projectId
      );
      db.prepare('DELETE FROM cms_deleted WHERE collection = ? AND id = ?').run(
        'projects',
        projectId
      );
      await flushToBlobStore();
      res.json({ ok: true, id: projectId });
      return;
    }

    const snapshot = body.project && typeof body.project === 'object' ? body.project : null;
    if (!snapshot) {
      res.status(404).json({ error: 'Project record not found.' });
      return;
    }

    const title = clipText(snapshot.title, 140);
    const projectType = typeof snapshot.projectType === 'string' ? snapshot.projectType : '';
    const category = typeof snapshot.category === 'string' ? snapshot.category : '';
    const location = clipText(snapshot.location, 140);
    const clientName = clipText(snapshot.clientName, 140);
    const clientSector = clipText(snapshot.clientSector, 100);
    const totalArea = clipText(snapshot.totalArea ?? '', 80);
    const completionDate = clipText(snapshot.completionDate ?? '', 60);
    const image = typeof snapshot.image === 'string' ? snapshot.image.trim() : '';
    const galleryImages = normalizeGalleryImagesInput(snapshot.galleryImages);
    const description = clipText(snapshot.description, 1500);
    const verified = typeof snapshot.verified === 'boolean' ? snapshot.verified : true;

    if (
      title.length < 2 ||
      !VALID_PROJECT_TYPES.has(projectType) ||
      !VALID_PROJECT_CATEGORIES.has(category) ||
      location.length < 2 ||
      clientName.length < 2 ||
      clientSector.length < 2 ||
      description.length < 5 ||
      !isValidImageSource(image)
    ) {
      res.status(400).json({ error: 'Invalid project snapshot payload.' });
      return;
    }

    db.prepare(
      `INSERT INTO cms_projects (
        id, title, projectType, category, status, location, clientName, clientSector,
        totalArea, completionDate, image, galleryImages, description, verified, createdBy, updatedBy, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      projectId,
      title,
      projectType,
      category,
      status,
      location,
      clientName,
      clientSector,
      totalArea,
      completionDate,
      image,
      JSON.stringify(galleryImages),
      description,
      verified ? 1 : 0,
      actor,
      actor,
      now,
      now
    );

    db.prepare('DELETE FROM cms_deleted WHERE collection = ? AND id = ?').run('projects', projectId);
    await flushToBlobStore();
    res.json({ ok: true, id: projectId });
  };

  app.patch('/api/cms/projects/:id/status', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handlePatchProjectStatus(req, res);
  });
  app.patch('/api/projects/:id/status', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handlePatchProjectStatus(req, res);
  });

  const handleDeleteProject = async (req: AuthenticatedRequest, res: Response) => {
    await hydrateFromBlobStore(true);
    const projectId = Array.isArray(req.params.id) ? req.params.id[0] || '' : req.params.id || '';
    if (!ID_PATTERN.test(projectId) || projectId.length < 2 || projectId.length > 80) {
      res.status(400).json({ error: 'Invalid project identifier.' });
      return;
    }
    db.prepare('DELETE FROM cms_projects WHERE id = ?').run(projectId);
    const shouldHideBuiltIn = req.query.builtin === '1' && req.query.reset !== '1';
    if (shouldHideBuiltIn) {
      db.prepare(
        'INSERT OR REPLACE INTO cms_deleted (collection, id, deletedBy, deletedAt) VALUES (?, ?, ?, ?)'
      ).run('projects', projectId, req.adminUser?.username || 'admin', Date.now());
    }
    await flushToBlobStore();
    res.json({ ok: true });
  };

  app.delete('/api/cms/projects/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handleDeleteProject(req, res);
  });
  app.delete('/api/projects/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handleDeleteProject(req, res);
  });

  app.post('/api/cms/awards', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    await hydrateFromBlobStore(true);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const docId = body.id ? sanitizeSlugId(body.id, 'award') : sanitizeSlugId(body.title, 'award');
    const category = typeof body.category === 'string' ? body.category : '';
    const referenceCode = clipText(body.referenceCode, 60);
    const title = clipText(body.title, 160);
    const issuer = clipText(body.issuer, 140);
    const issuerNote = clipText(body.issuerNote ?? '', 160);
    const recipient = clipText(body.recipient || 'K S Associates', 120);
    const date = clipText(body.date, 60);
    const location = clipText(body.location, 120);
    const domain = clipText(body.domain, 180);
    const image = typeof body.image === 'string' ? body.image.trim() : '';
    const pdfUrl = clipText(body.pdfUrl ?? '', 2048);
    const summary = clipText(body.summary, 1500);
    const quote = clipText(body.quote ?? '', 1000);
    const showInScroll = typeof body.showInScroll === 'boolean' ? body.showInScroll : true;

    if (!ID_PATTERN.test(docId) || docId.length < 2 || docId.length > 80) {
      res.status(400).json({ error: 'Invalid certificate / award identifier.' });
      return;
    }
    if (!VALID_AWARD_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid record category.' });
      return;
    }
    if (
      referenceCode.length < 2 ||
      title.length < 2 ||
      issuer.length < 2 ||
      date.length < 2 ||
      location.length < 2 ||
      domain.length < 2 ||
      summary.length < 5
    ) {
      res.status(400).json({ error: 'Please complete all required certificate/award fields.' });
      return;
    }
    if (!isValidImageSource(image)) {
      res.status(400).json({
        error: 'Provide a valid certificate image URL or uploaded image.',
      });
      return;
    }
    if (!isValidOptionalPdfUrl(pdfUrl)) {
      res.status(400).json({ error: 'Invalid PDF document URL.' });
      return;
    }

    const now = Date.now();
    const actor = req.adminUser?.username || 'admin';
    const existing = db
      .prepare('SELECT id FROM cms_awards WHERE id = ?')
      .get(docId) as { id: string } | undefined;

    if (existing) {
      db.prepare(
        `UPDATE cms_awards SET
          category = ?, referenceCode = ?, title = ?, issuer = ?, issuerNote = ?,
          recipient = ?, date = ?, location = ?, domain = ?, image = ?, pdfUrl = ?,
          summary = ?, quote = ?, showInScroll = ?, updatedBy = ?, updatedAt = ?
        WHERE id = ?`
      ).run(
        category,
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
        showInScroll ? 1 : 0,
        actor,
        now,
        docId
      );
    } else {
      db.prepare(
        `INSERT INTO cms_awards (
          id, category, referenceCode, title, issuer, issuerNote, recipient, date,
          location, domain, image, pdfUrl, summary, quote, showInScroll,
          createdBy, updatedBy, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        docId,
        category,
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
        showInScroll ? 1 : 0,
        actor,
        actor,
        now,
        now
      );
    }

    db.prepare('DELETE FROM cms_deleted WHERE collection = ? AND id = ?').run('awards', docId);
    await flushToBlobStore();
    res.json({ ok: true, id: docId });
  });

  app.delete('/api/cms/awards/:id', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    await hydrateFromBlobStore(true);
    const awardId = Array.isArray(req.params.id) ? req.params.id[0] || '' : req.params.id || '';
    if (!ID_PATTERN.test(awardId) || awardId.length < 2 || awardId.length > 80) {
      res.status(400).json({ error: 'Invalid award identifier.' });
      return;
    }
    db.prepare('DELETE FROM cms_awards WHERE id = ?').run(awardId);
    const shouldHideBuiltIn = req.query.builtin === '1' && req.query.reset !== '1';
    if (shouldHideBuiltIn) {
      db.prepare(
        'INSERT OR REPLACE INTO cms_deleted (collection, id, deletedBy, deletedAt) VALUES (?, ?, ?, ?)'
      ).run('awards', awardId, req.adminUser?.username || 'admin', Date.now());
    }
    await flushToBlobStore();
    res.json({ ok: true });
  });

  const handleSaveGallery = async (req: AuthenticatedRequest, res: Response, forcedId?: string) => {
    await hydrateFromBlobStore(true);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const docId = forcedId
      ? sanitizeSlugId(forcedId, 'photo')
      : body.id
        ? sanitizeSlugId(body.id, 'photo')
        : sanitizeSlugId(body.title, 'photo');
    const title = clipText(body.title, 160);
    const category = typeof body.category === 'string' ? body.category : '';
    const categoryLabel = clipText(body.categoryLabel, 60);
    const location = clipText(body.location, 120);
    const caption = clipText(body.caption, 1000);
    const image = typeof body.image === 'string' ? body.image.trim() : '';
    const linkedProjectId = clipText(body.linkedProjectId ?? '', 80);

    if (!ID_PATTERN.test(docId) || docId.length < 2 || docId.length > 80) {
      res.status(400).json({ error: 'Invalid gallery photo identifier.' });
      return;
    }
    if (!VALID_GALLERY_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid gallery category.' });
      return;
    }
    if (title.length < 2 || categoryLabel.length < 2 || location.length < 2 || caption.length < 2) {
      res.status(400).json({ error: 'Please complete all required gallery photo fields.' });
      return;
    }
    if (!isValidImageSource(image)) {
      res.status(400).json({
        error: 'Provide a valid photo URL or upload an image file.',
      });
      return;
    }

    const now = Date.now();
    const actor = req.adminUser?.username || 'admin';
    const existing = db
      .prepare('SELECT id FROM cms_gallery WHERE id = ?')
      .get(docId) as { id: string } | undefined;

    if (existing) {
      db.prepare(
        `UPDATE cms_gallery SET
          title = ?, category = ?, categoryLabel = ?, location = ?, caption = ?,
          image = ?, linkedProjectId = ?, updatedBy = ?, updatedAt = ?
        WHERE id = ?`
      ).run(
        title,
        category,
        categoryLabel,
        location,
        caption,
        image,
        linkedProjectId,
        actor,
        now,
        docId
      );
    } else {
      db.prepare(
        `INSERT INTO cms_gallery (
          id, title, category, categoryLabel, location, caption, image,
          linkedProjectId, createdBy, updatedBy, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        docId,
        title,
        category,
        categoryLabel,
        location,
        caption,
        image,
        linkedProjectId,
        actor,
        actor,
        now,
        now
      );
    }

    db.prepare('DELETE FROM cms_deleted WHERE collection = ? AND id = ?').run('gallery', docId);
    await flushToBlobStore();
    res.json({ ok: true, id: docId });
  };

  app.post('/api/cms/gallery', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handleSaveGallery(req, res);
  });
  app.post('/api/gallery', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handleSaveGallery(req, res);
  });
  app.put('/api/cms/gallery/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const photoId = Array.isArray(req.params.id) ? req.params.id[0] || '' : req.params.id || '';
    void handleSaveGallery(req, res, photoId);
  });
  app.put('/api/gallery/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const photoId = Array.isArray(req.params.id) ? req.params.id[0] || '' : req.params.id || '';
    void handleSaveGallery(req, res, photoId);
  });

  const handleDeleteGallery = async (req: AuthenticatedRequest, res: Response) => {
    await hydrateFromBlobStore(true);
    const photoId = Array.isArray(req.params.id) ? req.params.id[0] || '' : req.params.id || '';
    if (!ID_PATTERN.test(photoId) || photoId.length < 2 || photoId.length > 80) {
      res.status(400).json({ error: 'Invalid gallery photo identifier.' });
      return;
    }
    db.prepare('DELETE FROM cms_gallery WHERE id = ?').run(photoId);
    const shouldHideBuiltIn = req.query.builtin === '1' && req.query.reset !== '1';
    if (shouldHideBuiltIn) {
      db.prepare(
        'INSERT OR REPLACE INTO cms_deleted (collection, id, deletedBy, deletedAt) VALUES (?, ?, ?, ?)'
      ).run('gallery', photoId, req.adminUser?.username || 'admin', Date.now());
    }
    await flushToBlobStore();
    res.json({ ok: true });
  };

  app.delete('/api/cms/gallery/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handleDeleteGallery(req, res);
  });
  app.delete('/api/gallery/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    void handleDeleteGallery(req, res);
  });

  app.post('/api/cms/restore', requireAdminAuth, async (req, res) => {
    await hydrateFromBlobStore(true);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const collection = typeof body.collection === 'string' ? body.collection : '';
    const itemId = typeof body.id === 'string' ? body.id.trim() : '';
    if (collection !== 'projects' && collection !== 'awards' && collection !== 'gallery') {
      res.status(400).json({ error: 'Invalid collection.' });
      return;
    }
    if (itemId) {
      if (!ID_PATTERN.test(itemId) || itemId.length < 2 || itemId.length > 80) {
        res.status(400).json({ error: 'Invalid item identifier.' });
        return;
      }
      db.prepare('DELETE FROM cms_deleted WHERE collection = ? AND id = ?').run(collection, itemId);
    } else {
      db.prepare('DELETE FROM cms_deleted WHERE collection = ?').run(collection);
    }
    await flushToBlobStore();
    res.json({ ok: true });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('API error:', err);
    if (res.headersSent) return;
    const statusCode =
      typeof (err as { status?: unknown })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message =
      statusCode === 400
        ? 'Invalid request payload.'
        : err instanceof Error && err.message
          ? err.message
          : 'Internal server error.';
    res.status(statusCode).json({ error: message });
  });

  // ==================== FRONTEND SERVING (DEV VITE / PROD DIST) ====================
  const isProd = options.forceStatic || process.env.NODE_ENV === 'production' || isVercel;

  if (!isProd) {
    const viteModule = 'vite';
    const { createServer: createViteServer } = await import(/* @vite-ignore */ viteModule);
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const knownSpaRoots = new Set(['', 'about', 'services', 'projects', 'awards', 'gallery', 'contact', 'admin']);

    app.use(
      express.static(distDir, {
        index: 'index.html',
        redirect: false,
        setHeaders: (res, filePath) => {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.includes('/assets/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (normalized.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );

    app.use((req, res) => {
      const cleanPath = decodeURIComponent(req.path || '/').replace(/^\/+|\/+$/g, '');
      const firstSegment = cleanPath.split('/')[0] || '';

      if (cleanPath) {
        const subIndex = path.resolve(distDir, cleanPath, 'index.html');
        if (subIndex.startsWith(distDir + path.sep) && fs.existsSync(subIndex)) {
          res.status(200).sendFile(subIndex);
          return;
        }
      }

      if (knownSpaRoots.has(firstSegment)) {
        const fallbackIndex = path.join(distDir, 'index.html');
        if (fs.existsSync(fallbackIndex)) {
          res.status(200).sendFile(fallbackIndex);
          return;
        }
      }

      const notFoundHtml = path.join(distDir, '404.html');
      if (fs.existsSync(notFoundHtml)) {
        res.status(404).sendFile(notFoundHtml);
        return;
      }

      res.status(404).send('Not Found');
    });
  }

  return { app, db };
}

const isEntryPoint =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntryPoint) {
  createServerApp()
    .then(({ app }) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`K S Associates server listening on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start K S Associates server:', err);
      process.exit(1);
    });
}
