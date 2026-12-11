/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Shared Gallery Item Types & Built-in Architectural/Field Plates
 */

import { ProjectItem } from '../data/company';
import clientSiteHandoverImg from '@/src/assets/images/client_site_handover_1796557233076.jpg';
import clientSiteHandoverWebp from '@/src/assets/optimized/client_site_handover.webp';
import constructionRccImg from '@/src/assets/images/ks_construction_rcc_1793621557021.jpg';
import constructionRccWebp from '@/src/assets/optimized/ks_construction_rcc.webp';
import surveyingSiteImg from '@/src/assets/images/ks_surveying_site_1793621570744.jpg';
import surveyingSiteWebp from '@/src/assets/optimized/ks_surveying_site.webp';
import bcroadFloorPlanGfWebp from '@/src/assets/optimized/bcroad_floorplan_gf.webp';
import royalVillaFloorPlanWebp from '@/src/assets/optimized/royalvilla_floorplan.webp';

export type GalleryCategory = 'all' | 'elevations' | 'plans' | 'fieldwork';

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: string;
  location: string;
  caption: string;
  image: string;
  thumbnailWebp?: string;
  mediaFit?: 'cover' | 'contain';
  linkedProjectId?: string;
  isCmsManaged?: boolean;
}

export function buildBuiltInGalleryItems(projects: readonly ProjectItem[]): GalleryItem[] {
  const items: GalleryItem[] = [];

  for (const project of projects) {
    if (!project.drawings || project.drawings.length === 0) continue;

    for (let idx = 0; idx < project.drawings.length; idx += 1) {
      const drawing = project.drawings[idx];
      const isFieldProject =
        project.id === 'govt-iti-tuneri' ||
        project.id === 'hyderabad-road-survey' ||
        project.id === 'vadakara-road-survey';

      let category: Exclude<GalleryCategory, 'all'> = 'elevations';
      let categoryLabel = '3D Elevation';

      if (drawing.type === 'floorplan' || drawing.type === 'siteplan') {
        category = 'plans';
        categoryLabel = drawing.type === 'siteplan' ? 'Site Plan' : 'CAD Floor Plan';
      } else if (isFieldProject) {
        category = 'fieldwork';
        categoryLabel = project.category === 'survey' ? 'Survey Fieldwork' : 'Site Execution';
      }

      let thumbnailWebp: string | undefined = idx === 0 ? project.thumbnailWebp : undefined;
      if (drawing.image.includes('bcroad_floorplan_gf')) {
        thumbnailWebp = bcroadFloorPlanGfWebp;
      } else if (drawing.image.includes('royalvilla_floorplan')) {
        thumbnailWebp = royalVillaFloorPlanWebp;
      }

      items.push({
        id: `${project.id}-${idx}`,
        title: `${project.title} — ${drawing.label}`,
        category,
        categoryLabel,
        location: project.location,
        caption: drawing.caption || project.description,
        image: drawing.image,
        thumbnailWebp,
        mediaFit: project.mediaFit,
        linkedProjectId: project.id,
      });
    }
  }

  items.push(
    {
      id: 'field-site-handover-feroke',
      title: 'On-Site CAD Drawing Review & Client Inspection',
      category: 'fieldwork',
      categoryLabel: 'Site Supervision',
      location: 'Feroke, Calicut, Kerala',
      caption:
        'Engineering review of architectural CAD floor plans and column layout markers on site with the homeowner in Feroke.',
      image: clientSiteHandoverImg,
      thumbnailWebp: clientSiteHandoverWebp,
      linkedProjectId: 'royal-villa-feroke',
    },
    {
      id: 'field-total-station-survey',
      title: 'Total Station & DGPS Control Point Survey',
      category: 'fieldwork',
      categoryLabel: 'Land Surveying',
      location: 'Kozhikode & Telangana Corridors',
      caption:
        'Precision Total Station boundary verification, contour elevation checks, and highway alignment setting-out.',
      image: surveyingSiteImg,
      thumbnailWebp: surveyingSiteWebp,
      linkedProjectId: 'hyderabad-road-survey',
    },
    {
      id: 'field-rcc-shuttering-works',
      title: 'Reinforced Concrete Framing & Shuttering Works',
      category: 'fieldwork',
      categoryLabel: 'RCC Execution',
      location: 'Tuneri, Kozhikode, Kerala',
      caption:
        'Structural columns, reinforcement steel tying, and floor beam formwork inspected against approved drawings.',
      image: constructionRccImg,
      thumbnailWebp: constructionRccWebp,
      linkedProjectId: 'govt-iti-tuneri',
    }
  );

  const seenImages = new Set<string>();
  return items.filter((item) => {
    if (seenImages.has(item.image)) return false;
    seenImages.add(item.image);
    return true;
  });
}
