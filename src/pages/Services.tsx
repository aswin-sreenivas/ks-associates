/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Core Engineering Services
 */

import React, { useEffect } from 'react';
import { PageRoute, ServiceCategory, getRoutePath } from '../types/app';
import constructionRccImg from '@/src/assets/images/ks_construction_rcc_1793621557021.jpg';
import surveyingSiteImg from '@/src/assets/images/ks_surveying_site_1793621570744.jpg';
import constructionRccWebp from '@/src/assets/optimized/ks_construction_rcc.webp';
import surveyingSiteWebp from '@/src/assets/optimized/ks_surveying_site.webp';
import { Icon } from '../components/Icon';

interface ServicesProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
}

export const Services: React.FC<ServicesProps> = ({
  onNavigate,
  onOpenContactModal,
}) => {
  // Smooth scroll to anchor when landing on /services/#construction or #survey
  useEffect(() => {
    const hashId = window.location.hash.replace(/^#/, '');
    if (!hashId) return;

    const target = document.getElementById(hashId);
    if (target) {
      window.requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, []);

  return (
    <div className="ks-page-wrap">
      <section className="ks-page-header">
        <div className="corporate-container">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light">Multidisciplinary Engineering Practice</span>
            <h1 className="ks-page-header__title">Our Services</h1>
            <p className="ks-page-header__desc">
              Trusted civil contractors and surveyors in Feroke, Kozhikode delivering Core Survey Services, Satellite Survey, Commercial Construction, and Residential Construction across Kerala.
            </p>
          </div>
        </div>
      </section>

      <div className="corporate-container space-y-24 sm:space-y-28">
        {/* ===================== SERVICE 01: CONSTRUCTION SERVICES ===================== */}
        <section id="construction" className="scroll-mt-24 space-y-10">
          <div className="flex items-center gap-3">
            <span className="ks-index-badge">01</span>
            <span className="ks-kicker">
              Primary Service <span className="font-numeric">01</span> · Construction Services
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="ks-heading-lg">
                Construction Services
              </h2>

              <blockquote className="text-base sm:text-lg text-[#292B27] font-medium leading-relaxed p-4 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/12">
                &ldquo;From commercial developments to custom residences, K S Associates focuses on planned execution, engineering standards, and quality-oriented construction work.&rdquo;
              </blockquote>

              <p className="text-sm text-[#4A4D46] leading-relaxed">
                Operating among established construction companies in Feroke, we deliver dedicated <strong className="text-[#292B27]">Commercial Construction</strong> and <strong className="text-[#292B27]">Residential Construction</strong> services across Calicut and Kerala, backed by strict structural drawing compliance and on-site RCC supervision.
              </p>

              <div className="pt-2 flex flex-wrap gap-3 items-center">
                <button
                  type="button"
                  onClick={() => onOpenContactModal('Construction')}
                  className="ks-btn ks-btn--olive"
                >
                  Enquire for Construction Works
                  <Icon name="arrow-right" />
                </button>
                <a
                  href={getRoutePath('projects')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('projects');
                  }}
                  className="ks-btn ks-btn--subtle"
                >
                  View Construction Projects
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-[2px] overflow-hidden border border-[#292B27]/12 shadow-sm aspect-[16/10]">
                <picture className="block w-full h-full">
                  <source srcSet={constructionRccWebp} type="image/webp" />
                  <img
                    src={constructionRccImg}
                    alt="RCC structural framework and building construction execution in Kozhikode by K S Associates"
                    width={880}
                    height={491}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </picture>
                <div className="absolute bottom-3 left-3 bg-[#343A24] text-white text-xs px-2.5 py-1 rounded-[2px] font-semibold uppercase tracking-wider">
                  RCC Framework · Formwork &amp; Structural Execution
                </div>
              </div>
            </div>
          </div>

          {/* Separated Construction Service Categories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <article
              id="commercial-construction"
              className="scroll-mt-24 ks-card ks-card--accent-olive bg-white"
            >
              <div className="space-y-4">
                <div className="ks-card__head-row">
                  <span className="ks-kicker">Construction Category 01</span>
                  <span className="font-numeric text-xs text-[#343A24]">01</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-semibold text-[#343A24]">
                  Commercial Construction
                </h3>
                <p className="text-sm text-[#4A4D46] leading-relaxed">
                  Professional construction solutions for commercial buildings, offices, shops, and business spaces.
                </p>
                <ul className="space-y-2 text-xs text-[#292B27] pt-1">
                  {[
                    'Commercial Buildings & Retail Complexes',
                    'Office & Business Spaces',
                    'RCC Foundations, Columns, Beams & Slabs',
                    'Municipal Setback & Working Drawing Compliance',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Icon name="check-circle" className="ks-icon ks-icon--gold" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-[#292B27]/10">
                <button
                  type="button"
                  onClick={() => onOpenContactModal('Construction')}
                  className="ks-link-action"
                >
                  Enquire Commercial Construction
                  <Icon name="arrow-right" />
                </button>
              </div>
            </article>

            <article
              id="residential-construction"
              className="scroll-mt-24 ks-card ks-card--accent-gold bg-white"
            >
              <div className="space-y-4">
                <div className="ks-card__head-row">
                  <span className="ks-kicker">Construction Category 02</span>
                  <span className="font-numeric text-xs text-[#343A24]">02</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-semibold text-[#343A24]">
                  Residential Construction
                </h3>
                <p className="text-sm text-[#4A4D46] leading-relaxed">
                  Quality construction solutions for independent houses, villas, apartments, and residential projects.
                </p>
                <ul className="space-y-2 text-xs text-[#292B27] pt-1">
                  {[
                    'Independent Houses & Custom Homes',
                    'Contemporary Residential Villas',
                    'Multi-Unit Apartment Buildings',
                    'CAD Floor Planning & Quality Site Supervision',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Icon name="check-circle" className="ks-icon ks-icon--gold" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-[#292B27]/10">
                <button
                  type="button"
                  onClick={() => onOpenContactModal('Construction')}
                  className="ks-link-action"
                >
                  Enquire Residential Construction
                  <Icon name="arrow-right" />
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* ===================== SERVICE 02: SURVEY ===================== */}
        <section id="survey" className="scroll-mt-24 space-y-8 pt-12 border-t border-[#292B27]/10">
          <div className="flex items-center gap-3">
            <span className="ks-index-badge">02</span>
            <span className="ks-kicker">
              Primary Service <span className="font-numeric">02</span> · Core &amp; Satellite Survey
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="relative rounded-[2px] overflow-hidden border border-[#292B27]/12 shadow-sm aspect-[16/10]">
                <picture className="block w-full h-full">
                  <source srcSet={surveyingSiteWebp} type="image/webp" />
                  <img
                    src={surveyingSiteImg}
                    alt="Land surveying and boundary demarcation in Calicut by K S Associates"
                    width={880}
                    height={491}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </picture>
                <div className="absolute bottom-3 left-3 bg-[#343A24] text-white text-xs px-2.5 py-1 rounded-[2px] font-semibold uppercase tracking-wider">
                  Core Land Survey &amp; Satellite Mapping
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
              <h2 className="ks-heading-lg">
                Surveying Services
              </h2>

              <blockquote className="text-base sm:text-lg text-[#292B27] font-medium leading-relaxed p-4 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/12">
                &ldquo;Accurate surveying and site measurements form an essential foundation for informed planning and development.&rdquo;
              </blockquote>

              <p className="text-sm text-[#4A4D46] leading-relaxed">
                Before architects design a layout or contractors begin site work, physical terrain, property lines, and elevation contours must be verified without ambiguity. Our surveying practice in Kozhikode delivers precision Total Station, Satellite-Based Land Survey, GPS Survey, and GIS Mapping across Kerala.
              </p>

              <div className="space-y-2 pt-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#343A24] block">
                  Core &amp; Satellite Survey Disciplines:
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#292B27]">
                  {[
                    'Land Survey',
                    'Topographical Survey',
                    'Boundary Survey',
                    'Contour Survey',
                    'Total Station Survey',
                    'Satellite-Based Land Survey',
                    'GPS Survey',
                    'GIS Mapping',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 p-2.5 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8">
                      <Icon name="check-circle" className="ks-icon ks-icon--gold" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex flex-wrap gap-3 items-center">
                <button
                  type="button"
                  onClick={() => onOpenContactModal('Survey')}
                  className="ks-btn ks-btn--olive"
                >
                  Enquire for Surveying
                  <Icon name="arrow-right" />
                </button>
                <a
                  href={getRoutePath('projects')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('projects');
                  }}
                  className="ks-btn ks-btn--subtle"
                >
                  Explore Survey Projects
                </a>
              </div>
            </div>
          </div>

          {/* Comprehensive Our Services Directory Grid */}
          <div className="p-6 sm:p-8 bg-white rounded-[2px] border border-[#292B27]/10 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#343A24] block">
              Our Services Directory
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#4A4D46]">
              <div className="p-5 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8 space-y-2">
                <h3 className="text-[#343A24] block text-sm font-heading font-semibold">
                  1. Core Survey Services
                </h3>
                <ul className="space-y-1.5 leading-relaxed">
                  <li>• Land Survey</li>
                  <li>• Topographical Survey</li>
                  <li>• Boundary Survey</li>
                  <li>• Contour Survey</li>
                  <li>• Total Station Survey</li>
                </ul>
              </div>

              <div
                id="satellite-survey"
                className="scroll-mt-24 p-5 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8 space-y-2"
              >
                <h3 className="text-[#343A24] block text-sm font-heading font-semibold">
                  2. Satellite Survey
                </h3>
                <ul className="space-y-1.5 leading-relaxed">
                  <li>• Satellite-Based Land Survey</li>
                  <li>• GPS Survey</li>
                  <li>• GIS Mapping</li>
                </ul>
              </div>

              <div className="p-5 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8 space-y-2">
                <h3 className="text-[#343A24] block text-sm font-heading font-semibold">
                  3. Construction Services
                </h3>
                <ul className="space-y-1.5 leading-relaxed">
                  <li>• Commercial Construction</li>
                  <li>• Residential Construction</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
