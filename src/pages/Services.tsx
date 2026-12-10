/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Core Engineering Services
 */

import React, { useEffect } from 'react';
import { COMPANY_INFO, CREDENTIALS_DATA } from '../data/company';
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
            <h1 className="ks-page-header__title">Our Core Services</h1>
            <p className="ks-page-header__desc">
              Trusted civil contractors in Feroke, Kozhikode delivering building construction services in Calicut alongside precision Total Station and DGPS land surveying across Kerala.
            </p>
          </div>
        </div>
      </section>

      <div className="corporate-container space-y-24 sm:space-y-28">
        {/* ===================== SERVICE 01: CONSTRUCTION ===================== */}
        <section id="construction" className="scroll-mt-24 space-y-6">
          <div className="flex items-center gap-3">
            <span className="ks-index-badge">01</span>
            <span className="ks-kicker">
              Primary Service <span className="font-numeric">01</span> · Civil &amp; Structural
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="ks-heading-lg">
                Construction Solutions
              </h2>

              <blockquote className="text-base sm:text-lg text-[#292B27] font-medium leading-relaxed p-4 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/12">
                &ldquo;From structural execution to building construction, K S Associates focuses on planned execution, engineering standards and quality-oriented construction work.&rdquo;
              </blockquote>

              <p className="text-sm text-[#4A4D46] leading-relaxed">
                Operating among established construction companies in Feroke, we execute comprehensive building construction services in Calicut for residential, villa, and commercial sites alongside certified RCC foundations, column framing, beam alignment, and suspended slab subcontracting on public infrastructure in Kerala.
              </p>

              <div className="space-y-2 pt-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#343A24] block">
                  Structural & Civil Capabilities:
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#292B27]">
                  {[
                    'RCC Foundations & Substructure Footings',
                    'Engineered Concrete Column Framing',
                    'Cast-in-Place Beams & Floor Slabs',
                    'Structural Drawing Execution Compliance',
                    'Bar Bending & Steel Reinforcement Supervision',
                    'Quality Concrete Curing & Testing Control',
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2 p-2.5 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8">
                      <Icon name="check-circle" className="ks-icon ks-icon--gold" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Subcontract Note */}
              <div className="p-4 bg-white rounded-[2px] border border-[#292B27]/10 text-xs text-[#4A4D46] space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-[#343A24]">
                  <Icon name="shield-check" className="ks-icon ks-icon--md ks-icon--gold" />
                  <span>Documented Structural Subcontract</span>
                </div>
                <p>
                  Subcontract structural execution on the &ldquo;{CREDENTIALS_DATA.certificate.project}&rdquo; (certificate issued by {CREDENTIALS_DATA.certificate.issuer}, an ISO 9001:2015 certified firm).
                </p>
              </div>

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
                  View Structural Projects
                </a>
                <a
                  href={getRoutePath('awards')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('awards');
                  }}
                  className="ks-link-action"
                >
                  Subcontract Certificates
                  <Icon name="arrow-right" />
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
                  RCC Framework · Formwork & Column Execution
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== SERVICE 02: SURVEY ===================== */}
        <section id="survey" className="scroll-mt-24 space-y-6 pt-12 border-t border-[#292B27]/10">
          <div className="flex items-center gap-3">
            <span className="ks-index-badge">02</span>
            <span className="ks-kicker">
              Primary Service <span className="font-numeric">02</span> · Land Survey &amp; Baselines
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
                  Site Measurement &amp; Topographic Baselines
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
                Before architects place a room or civil contractors mobilize excavation, physical terrain and property lines must be verified without ambiguity. Our land surveying services in Kozhikode deliver Total Station surveying in Kerala, DGPS surveying services in Kerala, topographical and contour mapping, highway route surveys, pile and column setting-out, earthwork quantity calculation, and land development layouts.
              </p>

              <div className="space-y-2 pt-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#343A24] block">
                  Core Survey Disciplines:
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#292B27]">
                  {[
                    'Digital Land Survey (Topographical & Contour)',
                    'Road & Route Survey (DPR, Feasibility & Pipeline)',
                    'Satellite & Aerial Survey (GPS & MoEF Docs)',
                    'Setting Out (Pile, Column, Plot & Vertical)',
                    'Earth Cutting, Filling & Quantity Calculation',
                    'As-Built Building Documentation & PMC Layout',
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2 p-2.5 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8">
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
                <a href={`tel:${COMPANY_INFO.phone}`} className="ks-btn ks-btn--subtle">
                  <Icon name="phone" className="ks-icon ks-icon--gold" />
                  <span>
                    Call: <strong className="font-numeric">{COMPANY_INFO.displayPhone}</strong>
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Comprehensive Surveying, Mapping & Land Development Scope Grid */}
          <div className="p-6 sm:p-8 bg-white rounded-[2px] border border-[#292B27]/10 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#343A24] block">
              Surveying, Mapping &amp; Land Development Capabilities:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs text-[#4A4D46]">
              <div className="p-4 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8 space-y-1.5">
                <h3 className="text-[#343A24] block text-sm font-heading font-semibold">
                  Digital Land Survey
                </h3>
                <ul className="space-y-1 leading-relaxed">
                  <li>• Topographical Survey &amp; Contour Mapping</li>
                  <li>• Plot Boundary &amp; Perimeter Surveys</li>
                  <li>• GPS-Based Precision Surveying</li>
                </ul>
              </div>

              <div className="p-4 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8 space-y-1.5">
                <h3 className="text-[#343A24] block text-sm font-heading font-semibold">
                  Road &amp; Route Surveys
                </h3>
                <ul className="space-y-1 leading-relaxed">
                  <li>• Highway / Road Surveys &amp; Quantity Estimation</li>
                  <li>• DPR Preparation &amp; Project Feasibility Studies</li>
                  <li>• Canal &amp; Pipeline Route Surveys</li>
                </ul>
              </div>

              <div className="p-4 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8 space-y-1.5">
                <h3 className="text-[#343A24] block text-sm font-heading font-semibold">
                  Satellite &amp; Aerial Surveys
                </h3>
                <ul className="space-y-1 leading-relaxed">
                  <li>• Aerial Survey &amp; GPS Control Point Marking</li>
                  <li>• Locating Site on Google Maps</li>
                  <li>• MoEF Clearance Documentation (Quarry &amp; Site)</li>
                </ul>
              </div>

              <div className="p-4 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8 space-y-1.5">
                <h3 className="text-[#343A24] block text-sm font-heading font-semibold">
                  Setting Out &amp; Documentation
                </h3>
                <ul className="space-y-1 leading-relaxed">
                  <li>• Pile Point, Column Points &amp; Plot Points Marking</li>
                  <li>• Vertical Checking &amp; Vertical Points Setting Out</li>
                  <li>• As-Built Building Documentation</li>
                </ul>
              </div>

              <div className="p-4 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8 space-y-1.5">
                <h3 className="text-[#343A24] block text-sm font-heading font-semibold">
                  Earthwork &amp; Specialized Surveys
                </h3>
                <ul className="space-y-1 leading-relaxed">
                  <li>• Earth Cutting, Filling &amp; Quantity Calculation</li>
                  <li>• Underwater Bathymetric Surveys</li>
                </ul>
              </div>

              <div className="p-4 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/8 space-y-1.5">
                <h3 className="text-[#343A24] block text-sm font-heading font-semibold">
                  Land Development, PMC &amp; Training
                </h3>
                <ul className="space-y-1 leading-relaxed">
                  <li>• Plot Layout Designing &amp; Estimation</li>
                  <li>• Site Supervision &amp; Development Coordination</li>
                  <li>• Total Station &amp; DGPS Survey Training</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
