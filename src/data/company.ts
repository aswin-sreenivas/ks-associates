/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Core Corporate, Portfolio, Client & Credential Data
 */

import ksConstructionRccImg from '@/src/assets/images/ks_construction_rcc_1793621557021.jpg';
import ksConstructionRccWebp from '@/src/assets/optimized/ks_construction_rcc.webp';
import ksSurveyingSiteImg from '@/src/assets/images/ks_surveying_site_1793621570744.jpg';
import ksSurveyingSiteWebp from '@/src/assets/optimized/ks_surveying_site.webp';

import bcroad3dRender from '@/src/assets/pdf_extracts/bcroad_3d_render.webp';
import bcroad3dThumb from '@/src/assets/optimized/bcroad_3d_thumb.webp';
import bcroadFloorPlanGf from '@/src/assets/pdf_extracts/bcroad_floorplan_gf.webp';
import bcroadFloorPlanFf from '@/src/assets/pdf_extracts/bcroad_floorplan_ff.webp';
import bcroadSitePlan from '@/src/assets/pdf_extracts/bcroad_siteplan.webp';

import royalVilla3dRender from '@/src/assets/pdf_extracts/royalvilla_3d_render.webp';
import royalVilla3dThumb from '@/src/assets/optimized/royalvilla_3d_thumb.webp';
import royalVillaFloorPlan from '@/src/assets/pdf_extracts/royalvilla_floorplan.webp';
import royalVillaSitePlan from '@/src/assets/pdf_extracts/royalvilla_siteplan.webp';

import chungam3dRender from '@/src/assets/pdf_extracts/chungam_3d_render.webp';
import chungam3dThumb from '@/src/assets/optimized/chungam_3d_thumb.webp';
import chungamFloorPlan from '@/src/assets/pdf_extracts/chungam_floorplan.webp';
import chungamSitePlan from '@/src/assets/pdf_extracts/chungam_siteplan.webp';

import idimuzhikkal3dRender from '@/src/assets/pdf_extracts/idimuzhikkal_3d_render.webp';
import idimuzhikkal3dThumb from '@/src/assets/optimized/idimuzhikkal_3d_thumb.webp';
import idimuzhikkalFloorPlan from '@/src/assets/pdf_extracts/idimuzhikkal_floorplan.webp';
import idimuzhikkalSitePlan from '@/src/assets/pdf_extracts/idimuzhikkal_siteplan.webp';

import elitepathLogoWebp from '@/src/assets/optimized/elitepath_logo.webp';
import selmecCertWebp from '@/src/assets/optimized/selmec_certificate_2026.webp';
import selmecCertThumbWebp from '@/src/assets/optimized/selmec_certificate_2026_thumb.webp';

export const COMPANY_INFO = {
  name: 'K S Associates',
  fullName: 'KS ASSOCIATES ENGINEERING CONSTRUCTION AND SURVEY',
  tagline: 'Building Trust. Creating Landmarks.',
  phone: '+919947333150',
  displayPhone: '+91 99473 33150',
  whatsappNumber: '919947333150',
  displayWhatsApp: '+91 99473 33150',
  whatsappMessage:
    'Hello K S Associates, I would like to discuss a construction or land surveying project.',
  email: 'ksassociatesferoke@gmail.com',
  gstin: '32GDMPS7866H2ZR',
  address: {
    line1: 'FM 5/995, 1st Floor',
    landmark: 'Farook Hospital Complex',
    postOffice: 'P.O. Feroke',
    city: 'Feroke, Calicut',
    pincode: '673631',
    state: 'Kerala',
    country: 'India',
  },
  coordinates: {
    lat: 11.1773509,
    lng: 75.8306698,
  },
  mapUrl: 'https://www.google.com/maps?q=11.1773509,75.8306698',
} as const;

export interface ServiceItem {
  id: 'core-survey' | 'satellite-survey' | 'commercial-construction' | 'residential-construction';
  anchorId: 'survey' | 'satellite-survey' | 'commercial-construction' | 'residential-construction';
  category: 'Construction' | 'Survey';
  number: string;
  title: string;
  shortDescription: string;
  highlightText: string;
  image: string;
  thumbnailWebp?: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'core-survey',
    anchorId: 'survey',
    category: 'Survey',
    number: '01',
    title: 'Core Survey Services',
    shortDescription:
      'Land Survey, Topographical Survey, Boundary Survey, Contour Survey, and Total Station Survey across Kerala.',
    highlightText: 'Land, Boundary, Contour & Total Station Survey',
    image: ksSurveyingSiteImg,
    thumbnailWebp: ksSurveyingSiteWebp,
  },
  {
    id: 'satellite-survey',
    anchorId: 'satellite-survey',
    category: 'Survey',
    number: '02',
    title: 'Satellite Survey',
    shortDescription:
      'Satellite-Based Land Survey, GPS Survey, and GIS Mapping for accurate spatial baselines and terrain control.',
    highlightText: 'Satellite Land Survey, GPS & GIS Mapping',
    image: ksConstructionRccImg,
    thumbnailWebp: ksConstructionRccWebp,
  },
  {
    id: 'commercial-construction',
    anchorId: 'commercial-construction',
    category: 'Construction',
    number: '03',
    title: 'Commercial Construction',
    shortDescription:
      'Professional construction solutions for commercial buildings, offices, shops, and business spaces.',
    highlightText: 'Commercial Buildings, Offices & Business Spaces',
    image: bcroad3dRender,
    thumbnailWebp: bcroad3dThumb,
  },
  {
    id: 'residential-construction',
    anchorId: 'residential-construction',
    category: 'Construction',
    number: '04',
    title: 'Residential Construction',
    shortDescription:
      'Quality construction solutions for independent houses, villas, apartments, and residential projects.',
    highlightText: 'Independent Houses, Villas & Apartments',
    image: royalVilla3dRender,
    thumbnailWebp: royalVilla3dThumb,
  },
];

export const CREDENTIALS_DATA = {
  certificate: {
    project: 'Government ITI Building SC Development, Tuneri',
    issuer: 'Selmec Engineering Construction',
    issuerCredentials: 'ISO 9001:2015 Certified EPC Firm',
    issueDate: '30 April 2026',
  },
} as const;

export interface ProjectDrawingItem {
  label: string;
  type: 'exterior' | 'floorplan' | 'siteplan';
  image: string;
  caption?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  projectType:
    | 'Commercial Building'
    | 'Apartment Building'
    | 'Residential Building'
    | 'Villa Project'
    | 'Structural Works'
    | 'Road Survey & Works'
    | 'Residential Construction'
    | 'Commercial Construction'
    | 'Engineering'
    | 'Land Survey'
    | '3D Design'
    | 'Other Projects';
  category: 'construction' | 'survey';
  status: 'Ongoing' | 'Upcoming' | 'Completed' | 'Proposed';
  location: string;
  completionDate?: string;
  createdAt?: number;
  client: {
    name: string;
    contactPerson?: string;
    sector: string;
    engagementScope: string;
  };
  verified: boolean;
  hasBlueprintPlaceholder?: boolean;
  image: string;
  mediaFit?: 'cover' | 'contain';
  galleryImages?: string[];
  thumbnailWebp?: string;
  cadDrawing?: string;
  drawings?: ProjectDrawingItem[];
  areaDetails?: Array<{ label: string; area: string }>;
  totalArea?: string;
  availableMaterials?: string[];
  description: string;
  subcontractDetails?: {
    mainContractorNotes: string;
    certifyingAuthority: string;
    certificationDate: string;
  };
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'bc-road-building',
    title: 'BC Road Commercial & Office Complex',
    projectType: 'Commercial Building',
    category: 'construction',
    status: 'Ongoing',
    location: 'BC Road, Feroke, Calicut, Kerala',
    client: {
      name: 'Royal Group Developments',
      contactPerson: 'Commercial Development Desk',
      sector: 'Commercial Retail & Offices',
      engagementScope: '3D Architectural Visualization, CAD Floor Plans & Structural Supervision',
    },
    verified: true,
    image: bcroad3dRender,
    thumbnailWebp: bcroad3dThumb,
    cadDrawing: bcroadFloorPlanGf,
    drawings: [
      {
        label: '3D Exterior Elevation',
        type: 'exterior',
        image: bcroad3dRender,
        caption: 'Multi-storey contemporary commercial facade and glazing elevation at BC Road.',
      },
      {
        label: 'Ground Floor CAD Plan',
        type: 'floorplan',
        image: bcroadFloorPlanGf,
        caption: 'Ground floor retail bays, circulation lobby, and structural column grid.',
      },
      {
        label: 'First Floor CAD Plan',
        type: 'floorplan',
        image: bcroadFloorPlanFf,
        caption: 'Upper floor commercial office layout with service core and staircase block.',
      },
      {
        label: 'Site Layout Plan',
        type: 'siteplan',
        image: bcroadSitePlan,
        caption: 'Municipal setback verification, frontage parking, and plot boundary plan.',
      },
    ],
    areaDetails: [
      { label: 'Ground Floor Retail', area: '2,480 sqft' },
      { label: 'First Floor Office', area: '2,480 sqft' },
    ],
    totalArea: '4,960 sqft',
    availableMaterials: [
      '3D Exterior Perspective Render',
      'Ground & First Floor CAD Working Plans',
      'Municipal Site Plan & Setbacks',
    ],
    description:
      'Two-storey commercial complex designed and supervised in Feroke featuring clear-span retail bays, contemporary glazing facade, and verified municipal setback layout.',
  },
  {
    id: 'royal-villa-feroke',
    title: 'Royal Villa Residence — Feroke',
    projectType: 'Villa Project',
    category: 'construction',
    status: 'Completed',
    location: 'Feroke, Kozhikode, Kerala',
    client: {
      name: 'Moontouch Builders & Private Client',
      contactPerson: 'Residential Project Division',
      sector: 'Custom Luxury Villa',
      engagementScope: 'Architectural Design, Site Plan, CAD Floor Plans & Turnkey Supervision',
    },
    verified: true,
    image: royalVilla3dRender,
    thumbnailWebp: royalVilla3dThumb,
    cadDrawing: royalVillaFloorPlan,
    drawings: [
      {
        label: '3D Villa Elevation',
        type: 'exterior',
        image: royalVilla3dRender,
        caption: 'Tropical contemporary residence exterior with cantilevered pergola and sloped roof.',
      },
      {
        label: 'CAD Working Floor Plan',
        type: 'floorplan',
        image: royalVillaFloorPlan,
        caption: 'Detailed room layout, courtyard ventilation, and structural wall dimensions.',
      },
      {
        label: 'Site & Setback Plan',
        type: 'siteplan',
        image: royalVillaSitePlan,
        caption: 'Plot boundary verification, approach driveway, and drainage slope plan.',
      },
    ],
    areaDetails: [
      { label: 'Ground Floor Area', area: '1,680 sqft' },
      { label: 'First Floor Area', area: '1,140 sqft' },
    ],
    totalArea: '2,820 sqft',
    availableMaterials: [
      '3D Elevation Render',
      'CAD Working Floor Plan',
      'Verified Plot Site Plan',
    ],
    description:
      'Custom tropical-modernist residential villa in Feroke built from Total Station boundary verification through CAD floor planning and quality-controlled RCC framing.',
  },
  {
    id: 'govt-iti-tuneri',
    title: 'Govt. ITI Building SC Development — Tuneri',
    projectType: 'Structural Works',
    category: 'construction',
    status: 'Completed',
    location: 'Tuneri, Kozhikode, Kerala',
    client: {
      name: 'Selmec Engineering Construction',
      contactPerson: 'EPC Project Management Office',
      sector: 'Public Infrastructure & Institutional EPC',
      engagementScope: 'Subcontract RCC Foundations, Columns, Beams & Suspended Slab Execution',
    },
    verified: true,
    image: ksConstructionRccImg,
    thumbnailWebp: ksConstructionRccWebp,
    drawings: [
      {
        label: 'RCC Structural Framing',
        type: 'exterior',
        image: ksConstructionRccImg,
        caption: 'Reinforced concrete column framing, beam shuttering, and slab casting at Tuneri.',
      },
    ],
    totalArea: '18,500 sqft RCC Scope',
    availableMaterials: [
      'Selmec Official Completion Certificate (2026)',
      'RCC Structural Execution Records',
      'Reinforcement & Concrete Quality Logs',
    ],
    description:
      'Executed certified subcontract RCC structural works for the Government ITI Building SC Development at Tuneri under ISO 9001:2015 EPC contractor Selmec Engineering Construction.',
    subcontractDetails: {
      mainContractorNotes:
        'Completed RCC foundations, load-bearing columns, floor beams, and suspended slabs in strict adherence to approved structural drawings and site safety standards.',
      certifyingAuthority: 'Selmec Engineering Construction (ISO 9001:2015 Certified EPC Firm)',
      certificationDate: '30 April 2026',
    },
  },
  {
    id: 'hyderabad-road-survey',
    title: 'National Highway & Corridor Route Survey',
    projectType: 'Road Survey & Works',
    category: 'survey',
    status: 'Completed',
    location: 'Hyderabad Corridor, Telangana & Kerala',
    client: {
      name: 'Elitepath Infrastructure Partners',
      contactPerson: 'Highway Survey Lead',
      sector: 'Infrastructure & Corridor Engineering',
      engagementScope: 'Total Station & DGPS Route Alignment, Cross-Sections & Quantity Estimation',
    },
    verified: true,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.27.31_PM_33836de0.jpeg',
    mediaFit: 'contain',
    drawings: [
      {
        label: 'Total Station & DGPS Fieldwork',
        type: 'exterior',
        image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.27.31_PM_33836de0.jpeg',
        caption: 'Field control point establishment, centreline alignment, and topographic profiling.',
      },
    ],
    totalArea: '350 km Corridor',
    availableMaterials: [
      'DGPS Primary Control Network',
      'L-Section & Cross-Section Profiles',
    ],
    description:
      'High-precision corridor alignment, topographic profiling, and benchmark establishment across 350 km of highway and arterial road infrastructure.',
  },
  {
    id: 'vadakara-road-survey',
    title: 'National Highway & Corridor Route Survey',
    projectType: 'Road Survey & Works',
    category: 'survey',
    status: 'Upcoming',
    location: 'Vadakara, Kozhikode, Kerala',
    client: {
      name: 'Elitepath Infrastructure Partners',
      contactPerson: 'Highway Survey Lead',
      sector: 'Infrastructure & Corridor Engineering',
      engagementScope: 'Total Station & DGPS Route Alignment, Cross-Sections & Quantity Estimation',
    },
    verified: true,
    image: ksSurveyingSiteImg,
    thumbnailWebp: ksSurveyingSiteWebp,
    drawings: [
      {
        label: 'Total Station & DGPS Fieldwork',
        type: 'exterior',
        image: ksSurveyingSiteImg,
        caption: 'Field control point establishment, centreline alignment, and topographic profiling.',
      },
    ],
    totalArea: '2 km Corridor',
    availableMaterials: [
      'DGPS Primary Control Network',
      'L-Section & Cross-Section Profiles',
    ],
    description:
      'High-precision corridor alignment, topographic profiling, and benchmark establishment across 2 km of highway and arterial road infrastructure.',
  },
  {
    id: 'chungam-apartment',
    title: 'Chungam Multi-Unit Residential Complex',
    projectType: 'Apartment Building',
    category: 'construction',
    status: 'Upcoming',
    location: 'Chungam, Feroke, Calicut, Kerala',
    client: {
      name: 'Chungam Residential Consortium',
      contactPerson: 'Managing Partner',
      sector: 'Multi-Family Residential',
      engagementScope: 'Architectural Massing, Floor Plan Drafting & Municipal Site Approval',
    },
    verified: true,
    image: chungam3dRender,
    thumbnailWebp: chungam3dThumb,
    cadDrawing: chungamFloorPlan,
    drawings: [
      {
        label: '3D Facade Render',
        type: 'exterior',
        image: chungam3dRender,
        caption: 'Multi-unit apartment elevation with recessed balconies and vertical shading.',
      },
      {
        label: 'Typical Floor CAD Plan',
        type: 'floorplan',
        image: chungamFloorPlan,
        caption: 'Apartment unit zoning, lift lobby, and structural column coordination.',
      },
      {
        label: 'Site & Access Plan',
        type: 'siteplan',
        image: chungamSitePlan,
        caption: 'Site boundaries, driveway turning radius, and utility service yard.',
      },
    ],
    areaDetails: [
      { label: 'Typical Floor Plate', area: '3,240 sqft' },
      { label: 'Total Built-up Area', area: '9,720 sqft' },
    ],
    totalArea: '9,720 sqft',
    availableMaterials: [
      '3D Perspective Elevation',
      'Typical Floor CAD Layout',
      'Site Plan & Parking Layout',
    ],
    description:
      'Multi-unit residential apartment proposal at Chungam combining efficient cross-ventilated apartment plans with verified municipal setback compliance.',
  },
  {
    id: 'idimuzhikkal-residence',
    title: 'Idimuzhikkal Contemporary Residence',
    projectType: 'Residential Building',
    category: 'construction',
    status: 'Completed',
    location: 'Idimuzhikkal, Malappuram, Kerala',
    client: {
      name: 'Private Residential Homeowner',
      contactPerson: 'Owner Representative',
      sector: 'Private Residential',
      engagementScope: 'Plot Survey, Architectural Design, CAD Working Drawings & Construction',
    },
    verified: true,
    image: idimuzhikkal3dRender,
    thumbnailWebp: idimuzhikkal3dThumb,
    cadDrawing: idimuzhikkalFloorPlan,
    drawings: [
      {
        label: '3D Exterior Render',
        type: 'exterior',
        image: idimuzhikkal3dRender,
        caption: 'Clean contemporary pitched-and-flat roof composition at Idimuzhikkal.',
      },
      {
        label: 'Working CAD Floor Plan',
        type: 'floorplan',
        image: idimuzhikkalFloorPlan,
        caption: 'Living, dining, kitchen, and bedroom layout drafted for natural daylighting.',
      },
      {
        label: 'Plot Site Plan',
        type: 'siteplan',
        image: idimuzhikkalSitePlan,
        caption: 'Boundary setbacks and site contour drainage orientation.',
      },
    ],
    areaDetails: [
      { label: 'Ground Floor', area: '1,340 sqft' },
      { label: 'First Floor', area: '980 sqft' },
    ],
    totalArea: '2,320 sqft',
    availableMaterials: [
      '3D Elevation Visuals',
      'CAD Working Floor Plan',
      'Plot Boundary Site Plan',
    ],
    description:
      'Two-storey contemporary home in Idimuzhikkal planned around site topography with balanced natural ventilation and durable RCC structural execution.',
  },
  {
    id: 'ponnani-residential',
    title: 'Ponnani Coastal Residential Layout',
    projectType: 'Residential Building',
    category: 'construction',
    status: 'Proposed',
    location: 'Ponnani, Malappuram, Kerala',
    client: {
      name: 'Coastal Private Homeowner',
      contactPerson: 'Project Owner',
      sector: 'Private Residential',
      engagementScope: 'Plot Demarcation, Coastal Setback Verification & Concept CAD Planning',
    },
    verified: true,
    hasBlueprintPlaceholder: true,
    image: royalVilla3dRender,
    thumbnailWebp: royalVilla3dThumb,
    totalArea: '2,150 sqft Proposed',
    availableMaterials: [
      'Concept Ground & Upper Floor Sheets (On Request)',
      'Site Setback & Elevation Study',
    ],
    description:
      'Proposed coastal residential layout in Ponnani prepared with site level verification and functional two-storey living zones. Detailed dimensional sheets are available on request.',
  },
];

export interface AwardCertificateItem {
  id: string;
  category: 'award' | 'certificate' | 'testimonial' | 'client';
  referenceCode: string;
  title: string;
  issuer: string;
  issuerNote?: string;
  recipient: string;
  date: string;
  location: string;
  domain: string;
  image: string;
  thumbnailWebp?: string;
  pdfUrl?: string;
  mediaFit?: 'cover' | 'contain' | 'document';
  monogram?: string;
  monogramTone?: 'slate' | 'olive';
  imageAlt: string;
  summary: string;
  quote?: string;
  clientRole?: string;
  highlights: string[];
  disclaimer?: string;
}

export const CERTIFICATES_AND_AWARDS: AwardCertificateItem[] = [
  {
    id: 'selmec-iti-certificate-2026',
    category: 'certificate',
    referenceCode: 'SELMEC/ITI-TNR/2026',
    title: 'Subcontract Structural Completion Certificate — Govt. ITI Tuneri',
    issuer: 'Selmec Engineering Construction',
    issuerNote: 'ISO 9001:2015 Certified EPC Firm',
    recipient: 'K S Associates',
    date: '30 April 2026',
    location: 'Tuneri, Kozhikode, Kerala',
    domain: 'Government ITI Building SC Development — RCC Structural Works',
    image: '/assets/aistudio/selmec_731928b4.png',
    thumbnailWebp: selmecCertThumbWebp,
    pdfUrl: '/assets/aistudio/selmec_20261209_0001_cf2ceb21.pdf',
    mediaFit: 'document',
    imageAlt:
      'Official Selmec Engineering Construction completion certificate issued to K S Associates for Govt. ITI Tuneri',
    summary:
      'Official signed certificate attesting to K S Associates’ subcontract execution of RCC foundations, columns, beams, and suspended slabs at the Government ITI Building SC Development project in Tuneri.',
    highlights: [
      'RCC Foundations, Columns, Beams & Slabs',
      'Full Compliance with Approved Structural Drawings',
      'ISO 9001:2015 EPC Quality Oversight',
      'Verified Site Safety & Schedule Adherence',
    ],
  },
  {
    id: 'pwd-kerala-empanelment',
    category: 'certificate',
    referenceCode: 'KL-PWD/REG-CIVIL',
    title: 'Public Works & Institutional Subcontract Track Record',
    issuer: 'Kerala Public Infrastructure Partners',
    issuerNote: 'State Institutional Works',
    recipient: 'K S Associates',
    date: '2024 – 2026',
    location: 'Kozhikode & Malappuram, Kerala',
    domain: 'Institutional Civil & Structural Subcontracting',
    image: '/assets/aistudio/pwd_kerala.jpg_e79f1b24.jpeg',
    mediaFit: 'contain',
    imageAlt: 'Kerala Public Works and institutional infrastructure credential',
    summary:
      'Documented participation in institutional civil building execution, site layout setting-out, and reinforced concrete structural works across northern Kerala.',
    highlights: [
      'Institutional Building RCC Framing',
      'Total Station Column & Pile Setting Out',
      'Drawing-Compliant Shuttering & Bar Bending',
      'GST Registered Contractor (32GDMPS7866H2ZR)',
    ],
  },
  {
    id: 'ks-excellence-award-2025',
    category: 'award',
    referenceCode: 'KS-AWARD-2025',
    title: 'Regional Structural Execution & Survey Precision Recognition',
    issuer: 'Malabar Civil & EPC Partner Forum',
    issuerNote: 'Partner Recognition',
    recipient: 'K S Associates',
    date: '2025',
    location: 'Calicut, Kerala',
    domain: 'Integrated Survey-to-Structure Project Delivery',
    image: selmecCertWebp,
    thumbnailWebp: selmecCertThumbWebp,
    mediaFit: 'cover',
    imageAlt: 'Regional recognition for structural execution and land surveying precision',
    summary:
      'Recognized for eliminating foundation and boundary discrepancies by tightly integrating Total Station surveying with CAD working-drawing supervision prior to RCC execution.',
    highlights: [
      'Zero-Discrepancy Boundary & Level Verification',
      'Unified Survey + CAD + Civil Execution Team',
      'Consistent On-Time Structural Handovers',
      '10+ Years Combined Field Leadership',
    ],
  },
  {
    id: 'testimonial-selmec-epc',
    category: 'testimonial',
    referenceCode: 'REV-EPC-2026',
    title: 'Disciplined RCC Execution on Institutional Schedules',
    issuer: 'Project Engineering Lead, Selmec Engineering Construction',
    issuerNote: 'ISO 9001:2015 Certified EPC Contractor',
    recipient: 'K S Associates',
    date: 'April 2026',
    location: 'Tuneri, Kozhikode',
    domain: 'Govt. ITI Building SC Development',
    image: ksConstructionRccImg,
    thumbnailWebp: ksConstructionRccWebp,
    mediaFit: 'cover',
    imageAlt: 'RCC concrete framing executed by K S Associates at Govt. ITI Tuneri',
    summary:
      'Client endorsement highlighting K S Associates’ technical accuracy in column alignment, reinforcement detailing, and formwork inspection during the Tuneri institutional project.',
    quote:
      'K S Associates delivered the RCC structural framing for the Govt. ITI Tuneri building with thorough drawing adherence, reliable site supervision, and steady schedule discipline.',
    highlights: [
      'Strict Adherence to Structural Reinforcement Schedules',
      'Proactive Site Engineer Coordination',
      'Clean Formwork Tolerances & Curing Practices',
      'Verified Timely Completion',
    ],
  },
  {
    id: 'testimonial-royal-group',
    category: 'testimonial',
    referenceCode: 'REV-COMM-2025',
    title: 'Practical CAD Planning & Transparent Site Coordination',
    issuer: 'Managing Partner, Royal Group Developments',
    issuerNote: 'Commercial & Villa Client',
    recipient: 'K S Associates',
    date: '2025',
    location: 'Feroke, Calicut',
    domain: 'BC Road Commercial & Residential Works',
    image: '/assets/aistudio/royal.jpg_73e391e9.jpeg',
    mediaFit: 'contain',
    imageAlt: 'Royal Group Developments commercial client endorsement',
    summary:
      'Endorsement from commercial development partners praising K S Associates’ ability to translate plot surveys directly into municipal-ready CAD layouts and cost-controlled execution.',
    quote:
      'From initial site measurement to CAD floor plans and structural supervision, K S Associates kept every stage transparent, practical, and aligned with our commercial timeline.',
    highlights: [
      'Accurate Plot & Setback Verification',
      'Build-Ready CAD Floor Plans',
      'Responsive Engineering Desk in Feroke',
      'Transparent Material & Stage Tracking',
    ],
  },
];

export const SCROLL_CLIENTS_AND_AWARDS: AwardCertificateItem[] = [
  CERTIFICATES_AND_AWARDS[0],
  {
    id: 'client-selmec-partner',
    category: 'client',
    referenceCode: 'CLIENT-EPC-01',
    title: 'Selmec Engineering Construction',
    issuer: 'Selmec Engineering Construction',
    issuerNote: 'ISO 9001:2015 EPC Firm',
    recipient: 'K S Associates',
    date: '2026',
    location: 'Tuneri, Kozhikode',
    domain: 'Institutional RCC Structural Subcontract',
    image: '/assets/aistudio/Modern_EPC_Contractor_Logo_d6e90aee.png',
    pdfUrl: '/assets/aistudio/selmec_20261209_0001_cf2ceb21.pdf',
    mediaFit: 'contain',
    imageAlt: 'Selmec Engineering Construction partner emblem',
    summary:
      'Principal EPC contractor for Govt. ITI Building SC Development, Tuneri—certified completion of RCC foundations, columns, beams, and slabs.',
    highlights: [
      'Govt. ITI Building SC Development, Tuneri',
      'Official Signed Completion Certificate (April 2026)',
      'RCC Structural Frame & Slab Execution',
    ],
  },
  {
    id: 'client-pwd-kerala',
    category: 'client',
    referenceCode: 'CLIENT-PUB-02',
    title: 'Kerala PWD Institutional Works',
    issuer: 'Public Infrastructure Sector',
    issuerNote: 'Institutional Construction',
    recipient: 'K S Associates',
    date: '2024–2026',
    location: 'Kozhikode District, Kerala',
    domain: 'Public Building RCC & Site Surveying',
    image: '/assets/aistudio/pwd_kerala.jpg_e79f1b24.jpeg',
    mediaFit: 'contain',
    imageAlt: 'Kerala Public Works Department institutional partner',
    summary:
      'Structural subcontract execution and engineering survey support aligned with public building quality benchmarks in northern Kerala.',
    highlights: [
      'Public Institutional Civil Standards',
      'Setting-Out & Level Verification',
      'Quality-Controlled Concrete Works',
    ],
  },
  {
    id: 'client-royal-group',
    category: 'client',
    referenceCode: 'CLIENT-COM-03',
    title: 'Royal Group Developments',
    issuer: 'Royal Group Developments',
    issuerNote: 'Commercial & Villas',
    recipient: 'K S Associates',
    date: '2025–2026',
    location: 'BC Road & Feroke, Calicut',
    domain: 'Commercial Complex & Villa Architecture',
    image: '/assets/aistudio/royal.jpg_73e391e9.jpeg',
    mediaFit: 'contain',
    imageAlt: 'Royal Group Developments logo',
    summary:
      'Architectural 3D visualization, CAD working drawings, and site execution oversight for commercial and luxury villa developments in Feroke.',
    highlights: [
      'BC Road Commercial Complex',
      '3D Elevation & CAD Working Plans',
      'Municipal Setback & Site Planning',
    ],
  },
  {
    id: 'client-moontouch',
    category: 'client',
    referenceCode: 'CLIENT-RES-04',
    title: 'Moontouch Builders',
    issuer: 'Moontouch Builders',
    issuerNote: 'Residential & Villas',
    recipient: 'K S Associates',
    date: '2024–2025',
    location: 'Feroke, Kozhikode',
    domain: 'Custom Villa CAD & Site Supervision',
    image: '/assets/aistudio/moontouch.jpg_e606a2f8.jpeg',
    mediaFit: 'contain',
    imageAlt: 'Moontouch Builders logo',
    summary:
      'Collaborative residential engineering, Total Station boundary confirmation, and structural layout delivery for custom homes in Feroke.',
    highlights: [
      'Royal Villa Residence — Feroke',
      'CAD Floor Plan & Site Plan Package',
      'On-Site Structural Supervision',
    ],
  },
  {
    id: 'client-elitepath',
    category: 'client',
    referenceCode: 'CLIENT-SUR-05',
    title: 'Elitepath Infrastructure',
    issuer: 'Elitepath Infrastructure Partners',
    issuerNote: 'Highway & Route Surveys',
    recipient: 'K S Associates',
    date: '2024–2025',
    location: 'Hyderabad & Kerala Corridors',
    domain: '350 km Highway Route & Topographic Survey',
    image: elitepathLogoWebp,
    thumbnailWebp: elitepathLogoWebp,
    mediaFit: 'contain',
    imageAlt: 'Elitepath Infrastructure Partners logo',
    summary:
      'Long-corridor Total Station and DGPS route alignment and cross-section profiling across 350 km.',
    highlights: [
      '350 km Corridor Route Survey',
      'DGPS Control Network & Contours',
    ],
  },
  CERTIFICATES_AND_AWARDS[2],
];

export interface ClientItem {
  id: string;
  clientName: string;
  contactPerson: string;
  sector:
    | 'Commercial'
    | 'Infrastructure & Survey'
    | 'Residential & Villas';
  serviceLine: 'Construction' | 'Survey' | 'Integrated';
  status: string;
  location: string;
  projectTitle: string;
  deliverableMetric: string;
  details: string;
  logo?: string;
  logoWebp?: string;
  monogram?: string;
  linkedProjectId?: string;
}

export const CLIENTS: ClientItem[] = [
  {
    id: 'selmec-epc',
    clientName: 'Selmec Engineering Construction',
    contactPerson: 'EPC Project Desk',
    sector: 'Residential & Villas',
    serviceLine: 'Construction',
    status: 'Certified 2026',
    location: 'Tuneri, Kozhikode',
    projectTitle: 'Govt. ITI Building SC Development',
    deliverableMetric: '18,500 sqft RCC Structural Frame',
    details:
      'Subcontract execution of RCC foundations, columns, beams, and slabs under ISO 9001:2015 EPC quality oversight.',
    logo: '/assets/aistudio/Modern_EPC_Contractor_Logo_d6e90aee.png',
    linkedProjectId: 'govt-iti-tuneri',
  },
  {
    id: 'elitepath-infra',
    clientName: 'Elitepath Infrastructure Partners',
    contactPerson: 'Corridor Survey Lead',
    sector: 'Infrastructure & Survey',
    serviceLine: 'Survey',
    status: 'Completed',
    location: 'Hyderabad & Kerala',
    projectTitle: 'National Highway Corridor Survey',
    deliverableMetric: '350 km Total Station & DGPS Scope',
    details:
      'Centerline alignment, topographic contour profiling, and benchmark establishment.',
    logo: elitepathLogoWebp,
    logoWebp: elitepathLogoWebp,
    linkedProjectId: 'hyderabad-road-survey',
  },
  {
    id: 'royal-group-dev',
    clientName: 'Royal Group Developments',
    contactPerson: 'Commercial Development Office',
    sector: 'Commercial',
    serviceLine: 'Integrated',
    status: 'Ongoing',
    location: 'BC Road, Feroke',
    projectTitle: 'BC Road Commercial & Office Complex',
    deliverableMetric: '4,960 sqft Commercial Building',
    details:
      '3D architectural visualization, Ground & First Floor CAD working plans, and municipal site layout coordination.',
    logo: '/assets/aistudio/royal.jpg_73e391e9.jpeg',
    linkedProjectId: 'bc-road-building',
  },
  {
    id: 'moontouch-builders',
    clientName: 'Moontouch Builders',
    contactPerson: 'Residential Division',
    sector: 'Residential & Villas',
    serviceLine: 'Integrated',
    status: 'Completed',
    location: 'Feroke, Calicut',
    projectTitle: 'Royal Villa Residence — Feroke',
    deliverableMetric: '2,820 sqft Custom Villa',
    details:
      'Site boundary survey, architectural elevation, working CAD floor plans, and structural construction supervision.',
    logo: '/assets/aistudio/moontouch.jpg_e606a2f8.jpeg',
    linkedProjectId: 'royal-villa-feroke',
  },
  {
    id: 'pwd-kerala-works',
    clientName: 'Kerala Public Works Partners',
    contactPerson: 'Civil Works Coordination',
    sector: 'Commercial',
    serviceLine: 'Construction',
    status: 'Verified Record',
    location: 'Kozhikode, Kerala',
    projectTitle: 'Institutional Building Subcontracts',
    deliverableMetric: 'RCC & Setting-Out Compliance',
    details:
      'Reinforced concrete framing, column grid setting-out, and drawing-compliant structural execution.',
    logo: '/assets/aistudio/pwd_kerala.jpg_e79f1b24.jpeg',
    linkedProjectId: 'govt-iti-tuneri',
  },
  {
    id: 'chungam-consortium',
    clientName: 'Chungam Residential Consortium',
    contactPerson: 'Managing Partner',
    sector: 'Residential & Villas',
    serviceLine: 'Integrated',
    status: 'Upcoming',
    location: 'Chungam, Feroke',
    projectTitle: 'Chungam Multi-Unit Residential Complex',
    deliverableMetric: '9,720 sqft Multi-Family Layout',
    details:
      'Comprehensive floor planning, 3D elevation design, and setback compliance for multi-unit residential living.',
    monogram: 'CR',
    linkedProjectId: 'chungam-apartment',
  },
];
