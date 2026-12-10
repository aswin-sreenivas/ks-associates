/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Admin CMS Types & Presets
 */

import { ProjectItem } from '../data/company';
import defaultConstructionImg from '@/src/assets/optimized/ks_construction_rcc.webp';
import defaultSurveyImg from '@/src/assets/optimized/ks_surveying_site.webp';
import defaultVillaImg from '@/src/assets/optimized/ks_hero_render.webp';
import defaultCertImg from '@/src/assets/optimized/selmec_certificate_2026_thumb.webp';

export type AdminSection = 'dashboard' | 'projects' | 'add-project' | 'gallery' | 'awards';

export interface ToastMessage {
  type: 'success' | 'error';
  text: string;
}

export interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: 'danger' | 'neutral';
  onConfirm: () => Promise<void> | void;
}

export const MASTER_PROJECT_TYPES: readonly ProjectItem['projectType'][] = [
  'Residential Construction',
  'Commercial Construction',
  'Engineering',
  'Land Survey',
  '3D Design',
  'Other Projects',
  'Commercial Building',
  'Apartment Building',
  'Residential Building',
  'Villa Project',
  'Structural Works',
  'Road Survey & Works',
] as const;

export const PROJECT_STATUSES: readonly ProjectItem['status'][] = [
  'Ongoing',
  'Upcoming',
  'Completed',
  'Proposed',
] as const;

export const PRESET_PROJECT_PHOTOS = [
  { label: 'Residential Villa Exterior', url: defaultVillaImg },
  { label: 'RCC Structural Construction', url: defaultConstructionImg },
  { label: 'Land Surveying Fieldwork', url: defaultSurveyImg },
  { label: '2026 Certificate Preview', url: defaultCertImg },
] as const;

export { defaultConstructionImg, defaultSurveyImg, defaultVillaImg, defaultCertImg };
