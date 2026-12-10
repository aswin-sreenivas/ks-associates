/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Corporate Profile: About Us
 */

import React from 'react';
import { COMPANY_INFO, ProjectItem } from '../data/company';
import { PageRoute, ServiceCategory, getRoutePath } from '../types/app';
import { ClientsSection } from '../components/ClientsSection';
import heroImg1 from '@/src/assets/images/ks_hero_render_1793621473732.jpg';
import constructionRccImg from '@/src/assets/images/ks_construction_rcc_1793621557021.jpg';
import surveyingSiteImg from '@/src/assets/images/ks_surveying_site_1793621570744.jpg';
import cadDrawingImg from '@/src/assets/pdf_extracts/royalvilla_floorplan.webp';
import heroImg1Webp from '@/src/assets/optimized/ks_hero_render.webp';
import heroImg1MobileWebp from '@/src/assets/optimized/ks_hero_render_mobile.webp';
import constructionRccWebp from '@/src/assets/optimized/ks_construction_rcc.webp';
import surveyingSiteWebp from '@/src/assets/optimized/ks_surveying_site.webp';
import cadDrawingWebp from '@/src/assets/optimized/royalvilla_floorplan.webp';
import shajahanPortraitWebp from '@/src/assets/optimized/shajahan_portrait.webp';
import farhadPortraitWebp from '@/src/assets/optimized/farhad_portrait.webp';
import { Icon } from '../components/Icon';

interface AboutProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
  onOpenProjectModal?: (project: ProjectItem) => void;
}

export const About: React.FC<AboutProps> = ({
  onNavigate,
  onOpenContactModal,
  onOpenProjectModal,
}) => {
  return (
    <div className="ks-page-wrap">
      <section className="ks-page-header">
        <div className="corporate-container">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light">
              Practice Profile · Engineering Construction &amp; Surveying
            </span>
            <h1 className="ks-page-header__title">About K S Associates</h1>
            <p className="ks-page-header__desc">
              An engineering-led practice integrating precision land surveying, CAD site planning, and structural civil execution.
            </p>
          </div>
        </div>
      </section>

      <div className="corporate-container space-y-20 sm:space-y-24">
        {/* SECTION: Leadership */}
        <section aria-label="Leadership Team" className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <article aria-labelledby="director-heading" className="ks-leader-card h-full">
            <figure className="ks-leader-portrait sm:w-32">
              <picture className="block w-full h-full">
                <source srcSet={shajahanPortraitWebp} type="image/webp" />
                <img
                  src="/assets/aistudio/Shajahan_P_428b0c92.jpeg"
                  alt="Shajahan P, Managing Director at K S Associates in Feroke"
                  width={960}
                  height={1280}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="object-[50%_28%] scale-[2.05] origin-[50%_34%]"
                />
              </picture>
            </figure>

            <div className="ks-leader__body">
              <span className="ks-kicker ks-kicker--light ks-kicker--compact">
                Managing Director · Practice Principal
              </span>
              <h2 id="director-heading" className="ks-leader__name">
                Shajahan P
              </h2>
              <p className="ks-leader__bio">
                Steers overall corporate governance, client partnerships, institutional tender strategy, and quality assurance across K S Associates&apos; construction and land surveying divisions.
              </p>
              <p className="ks-leader__meta">
                <span>Managing Director</span>
                <span aria-hidden="true">·</span>
                <span>Corporate &amp; Strategic Oversight</span>
                <span aria-hidden="true">·</span>
                <span>Feroke, Calicut</span>
              </p>
            </div>
          </article>

          <article aria-labelledby="manager-heading" className="ks-leader-card h-full">
            <figure className="ks-leader-portrait sm:w-32">
              <picture className="block w-full h-full">
                <source srcSet={farhadPortraitWebp} type="image/webp" />
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-12-02_at_7.24.56_PM__1__b0ee4726.jpeg"
                  alt="Farhad P, General Manager at K S Associates in Feroke"
                  width={3024}
                  height={4032}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="object-[50%_22%] scale-[1.45] origin-[50%_26%]"
                />
              </picture>
            </figure>

            <div className="ks-leader__body">
              <span className="ks-kicker ks-kicker--light ks-kicker--compact">
                General Manager · Operations &amp; Site Lead
              </span>
              <h2 id="manager-heading" className="ks-leader__name">
                Farhad P
              </h2>
              <p className="ks-leader__bio">
                Leads daily field execution, Total Station &amp; DGPS land survey coordination, CAD working-drawing verification, and timely project handovers across residential, commercial, and institutional sites.
              </p>
              <p className="ks-leader__meta">
                <span>General Manager</span>
                <span aria-hidden="true">·</span>
                <span>Construction &amp; Survey Operations</span>
                <span aria-hidden="true">·</span>
                <span>Kozhikode &amp; Malappuram</span>
              </p>
            </div>
          </article>
        </section>

        {/* SECTION 1: Company Introduction */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <span className="ks-kicker">
                Section <span className="font-numeric">01</span> · Corporate Profile
              </span>
              <h2 className="ks-heading-lg">
                Company Introduction
              </h2>
            </div>

            <div className="space-y-4 text-[15px] sm:text-base text-[#4A4D46] leading-relaxed">
              <p>
                <strong className="text-[#292B27]">{COMPANY_INFO.fullName}</strong> is one of the dedicated engineering and construction companies in Feroke, Kozhikode, committed to delivering reliable building construction services in Calicut and precision land surveying with integrity and professionalism. Operating with GSTIN registration <span className="font-numeric text-[#292B27] font-bold">{COMPANY_INFO.gstin}</span> from our office in Farook Hospital Complex, we serve residential, commercial, and institutional clients across Kerala.
              </p>
              <p>
                Our services focus on planning, designing and executing construction projects with meticulous attention to quality, safety and customer satisfaction. We aim to turn our clients' visions into reality through innovative ideas, skilled workmanship and strong foundations.
              </p>
              <p>
                Our core activities center on two interconnected engineering pillars: <strong>Construction</strong> and <strong>Survey</strong>. Accurate survey data establishes the site's physical truth, CAD floor plans validate spatial proportions, and disciplined structural execution builds enduring landmarks.
              </p>
            </div>

            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#292B27]">
              <div className="p-4 bg-white rounded-[2px] border border-[#292B27]/10 space-y-1.5">
                <span className="text-[#7D6326] text-[11px] uppercase tracking-wider block font-semibold">
                  CALL &amp; WHATSAPP DESK
                </span>
                <div className="text-[#4A4D46] leading-relaxed space-y-1">
                  <div>
                    <a
                      href={`tel:${COMPANY_INFO.phone}`}
                      className="font-numeric font-bold text-[#292B27] hover:text-[#7D6326]"
                    >
                      {COMPANY_INFO.displayPhone}
                    </a>
                  </div>
                  <div>
                    <a
                      href={`https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
                        COMPANY_INFO.whatsappMessage
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#15803D] hover:underline"
                    >
                      Chat on WhatsApp ↗
                    </a>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-white rounded-[2px] border border-[#292B27]/10 space-y-1">
                <span className="text-[#7D6326] text-[11px] uppercase tracking-wider block font-semibold">
                  REGISTERED OFFICE
                </span>
                <span className="text-[#4A4D46] leading-relaxed block">
                  {COMPANY_INFO.address.line1}, {COMPANY_INFO.address.landmark}, Feroke, Calicut – {COMPANY_INFO.address.pincode}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-[2px] overflow-hidden border border-[#292B27]/12 shadow-sm aspect-[4/3]">
              <picture className="block w-full h-full">
                <source
                  srcSet={`${heroImg1MobileWebp} 800w, ${heroImg1Webp} 1280w`}
                  sizes="(max-width: 1024px) 100vw, 540px"
                  type="image/webp"
                />
                <img
                  src={heroImg1}
                  alt="K S Associates residential elevation and architectural design in Feroke, Calicut"
                  width={1280}
                  height={714}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </picture>
              <div className="absolute bottom-3 right-3 bg-[#343A24] text-[#C6A65B] text-[11px] px-2.5 py-1 rounded-[2px] font-semibold uppercase tracking-wider">
                Civil Engineering Practice
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Vision, Mission & Core Values */}
        <section
          aria-labelledby="vision-mission-heading"
          className="rounded-[2px] border border-[#C6A65B]/25 overflow-hidden bg-[#343A24] text-white"
        >
          {/* Architectural Split: Tall Construction Photo + Editorial Vision, Mission & Values */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Tall Visual Column */}
            <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[360px] lg:min-h-[460px] bg-[#242918]">
              <picture className="block w-full h-full">
                <source srcSet={constructionRccWebp} type="image/webp" />
                <img
                  src={constructionRccImg}
                  alt="Structural concrete framing and site engineering execution by K S Associates"
                  width={880}
                  height={491}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </picture>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#242918]/90 via-[#242918]/45 to-transparent p-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DECA8D] block">
                  On-Site Discipline
                </span>
                <p className="text-xs text-white/85 mt-1">
                  Approved structural drawings, verified levels, and quality-controlled RCC execution.
                </p>
              </div>
            </div>

            {/* Right Editorial Monograph Column: Vision, Mission & Values */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 lg:border-l lg:border-[#C6A65B]/25 flex flex-col justify-between space-y-8 bg-[#343A24]">
              <div className="space-y-7">
                <div className="pb-5 border-b border-white/10 space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C6A65B] block">
                    Engineering Principles
                  </span>
                  <h2
                    id="vision-mission-heading"
                    className="text-2xl sm:text-3xl font-heading font-semibold tracking-tight text-white text-balance"
                  >
                    Vision, Mission &amp; Core Values
                  </h2>
                </div>

                {/* 01 · VISION */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline">
                  <div className="sm:col-span-4 flex items-baseline gap-2.5">
                    <span className="font-numeric text-xs text-[#C6A65B]">01</span>
                    <h3 className="text-xl sm:text-2xl font-heading font-semibold tracking-tight text-white">
                      Vision
                    </h3>
                  </div>
                  <p className="sm:col-span-8 text-sm text-white/85 leading-relaxed">
                    To be among Kerala&apos;s most trusted civil engineering and land surveying practices—recognized for structural reliability, clear planning, and enduring landmarks built on strong foundations.
                  </p>
                </div>

                {/* 02 · MISSION */}
                <div className="pt-7 border-t border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline">
                  <div className="sm:col-span-4 flex items-baseline gap-2.5">
                    <span className="font-numeric text-xs text-[#C6A65B]">02</span>
                    <h3 className="text-xl sm:text-2xl font-heading font-semibold tracking-tight text-white">
                      Mission
                    </h3>
                  </div>
                  <p className="sm:col-span-8 text-sm text-white/85 leading-relaxed">
                    Excel in building construction and land surveying by applying practical engineering solutions, verified ground-truth measurements, and skilled workmanship across every stage.
                  </p>
                </div>

                {/* 03 · CORE VALUES */}
                <div className="pt-7 border-t border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline">
                  <div className="sm:col-span-4 flex items-baseline gap-2.5">
                    <span className="font-numeric text-xs text-[#C6A65B]">03</span>
                    <h3 className="text-xl sm:text-2xl font-heading font-semibold tracking-tight text-white">
                      Core Values
                    </h3>
                  </div>
                  <ul className="sm:col-span-8 space-y-2.5 text-sm text-white/85 leading-relaxed">
                    <li className="flex items-start gap-2.5">
                      <Icon name="check-circle" className="ks-icon ks-icon--md ks-icon--gold mt-1" />
                      <span>Continuous commitment to structural quality, material discipline, and client value.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Icon name="check-circle" className="ks-icon ks-icon--md ks-icon--gold mt-1" />
                      <span>Transparent, ethical, and responsive coordination from initial survey to handover.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Icon name="check-circle" className="ks-icon ks-icon--md ks-icon--gold mt-1" />
                      <span>Strict compliance with approved drawings, site safety, and environmental norms.</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Quiet Editorial Footer Signature */}
              <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#DECA8D]">
                <span>K S Associates · {COMPANY_INFO.tagline}</span>
                <span className="font-numeric text-white/80">Feroke · Kozhikode</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Our Approach */}
        <section className="bg-white p-6 sm:p-12 rounded-[2px] border border-[#292B27]/10 space-y-8">
          <div className="ks-section-head__copy">
            <span className="ks-kicker">
              Section <span className="font-numeric">03</span> · Operational Methodology
            </span>
            <h2 className="ks-heading-lg">Our Approach</h2>
            <p className="ks-lead">
              How accurate surveying, build-ready CAD planning, and rigorous civil engineering synchronize to minimize construction risks.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <li className="ks-pillar-card space-y-2.5">
              <span className="ks-index-badge">01</span>
              <h3 className="font-heading font-semibold text-lg text-[#343A24]">
                Phase 1: Ground Truth &amp; Survey
              </h3>
              <p className="text-xs sm:text-sm text-[#4A4D46] leading-relaxed">
                Before architectural lines are finalized, the physical boundaries, levels, setbacks, and contours of the plot are verified. This helps avoid boundary discrepancies and foundation level errors.
              </p>
            </li>

            <li className="ks-pillar-card space-y-2.5">
              <span className="ks-index-badge">02</span>
              <h3 className="font-heading font-semibold text-lg text-[#343A24]">
                Phase 2: Architectural CAD Planning
              </h3>
              <p className="text-xs sm:text-sm text-[#4A4D46] leading-relaxed">
                Survey data is translated into true-to-scale CAD floor plans and municipal site layouts. Stakeholders inspect setbacks, room proportions, access roads, and structural grids prior to mobilization.
              </p>
            </li>

            <li className="ks-pillar-card space-y-2.5">
              <span className="ks-index-badge">03</span>
              <h3 className="font-heading font-semibold text-lg text-[#343A24]">
                Phase 3: Structural Execution
              </h3>
              <p className="text-xs sm:text-sm text-[#4A4D46] leading-relaxed">
                Execution follows approved structural drawings strictly. Steel reinforcement, formwork tolerances, concrete grades, and curing cycles are systematically monitored to support long-term structural performance.
              </p>
            </li>
          </ol>
        </section>

        {/* SECTION 4: Our Expertise */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square rounded-[2px] overflow-hidden border border-[#292B27]/10">
                <picture className="block w-full h-full">
                  <source srcSet={constructionRccWebp} type="image/webp" />
                  <img
                    src={constructionRccImg}
                    alt="RCC structural framework and concrete slab construction in Kozhikode by K S Associates"
                    width={880}
                    height={491}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </picture>
              </div>
              <div className="aspect-square rounded-[2px] overflow-hidden border border-[#292B27]/10">
                <picture className="block w-full h-full">
                  <source srcSet={surveyingSiteWebp} type="image/webp" />
                  <img
                    src={surveyingSiteImg}
                    alt="Precision land surveying and site boundary measurement in Calicut by K S Associates"
                    width={880}
                    height={491}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </picture>
              </div>
              <div className="aspect-video rounded-[2px] overflow-hidden border border-[#292B27]/10 col-span-2">
                <picture className="block w-full h-full">
                  <source srcSet={cadDrawingWebp} type="image/webp" />
                  <img
                    src={cadDrawingImg}
                    alt="Architectural working CAD floor plans and structural blueprint drafting by K S Associates"
                    width={1000}
                    height={567}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </picture>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7D6326]">
                Section <span className="font-numeric">04</span> · Core Competencies
              </span>
              <h2 className="ks-heading-lg">
                Our Expertise
              </h2>
            </div>

            <div className="space-y-4 text-[15px] text-[#4A4D46] leading-relaxed">
              <p>
                Our technical capability spans commercial buildings, multi-family residential apartments, and custom villas across Kozhikode and Malappuram districts.
              </p>
              <ul className="space-y-3 text-xs sm:text-sm text-[#292B27]">
                <li className="flex items-start gap-2.5">
                  <Icon name="check-circle" className="ks-icon ks-icon--md ks-icon--gold mt-0.5" />
                  <span>
                    <strong>Reinforced Concrete (RCC) Subcontracts:</strong> Execution of foundations, load-bearing columns, floor beams, and structural slabs for public and institutional buildings.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Icon name="check-circle" className="ks-icon ks-icon--md ks-icon--gold mt-0.5" />
                  <span>
                    <strong>Engineering Surveying &amp; Demarcation:</strong> Establishing site boundaries, property dimensions, and coordinate baselines.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Icon name="check-circle" className="ks-icon ks-icon--md ks-icon--gold mt-0.5" />
                  <span>
                    <strong>Working CAD Drafting &amp; Site Plans:</strong> Translating site survey measurements into build-ready residential and commercial floor plans and setback drawings.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION 5 & 6: Our Commitment & Our Work Philosophy */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-6 sm:p-8 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/10 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7D6326]">
              Section <span className="font-numeric">05</span> · Quality Standards
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-semibold text-[#343A24] text-balance">
              Our Commitment
            </h2>
            <div className="space-y-3 text-xs sm:text-sm text-[#4A4D46] leading-relaxed">
              <p>
                At K S Associates, our commitment is centered on transparency, build quality, and structural accountability. We follow standard site testing and quality-control practices with disciplined material oversight.
              </p>
              <p>
                We work diligently so that drawings delivered are practical to build, site dimensions are carefully checked, and structural concrete members adhere to approved architectural specifications and project milestones.
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/10 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7D6326]">
              Section <span className="font-numeric">06</span> · Ethos
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-semibold text-[#343A24] text-balance">
              Our Work Philosophy
            </h2>
            <div className="space-y-3 text-xs sm:text-sm text-[#4A4D46] leading-relaxed">
              <p className="font-medium text-[#292B27]">
                "A building is only as reliable as the foundation beneath it and the planning behind it."
              </p>
              <p>
                We believe that sound architecture is a careful synthesis of site context, structural principles, and craftsmanship. By maintaining focus across our two core services—Construction and Survey—we help clients build enduring, functional structures.
              </p>
            </div>
          </div>
        </section>

      </div>

      {/* CLIENTS ROSTER SHOWCASE */}
      <ClientsSection
        variant="compact"
        onOpenProjectModal={onOpenProjectModal}
        onOpenContactModal={onOpenContactModal}
        bgClass="bg-[#F5F4EF]"
      />

      {/* CTA Banner */}
      <div className="corporate-container pt-16">
        <section className="p-6 sm:p-12 bg-[#343A24] text-white rounded-[2px] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-heading font-semibold text-white text-balance">
              Ready to Discuss Your Project with Our Engineers?
            </h2>
            <p className="text-xs sm:text-sm text-white/80">
              Get in touch for construction subcontracts, land boundary surveying, or residential and commercial building works.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenContactModal()}
              className="ks-btn ks-btn--gold"
            >
              Request Consultation
            </button>
            <a
              href={getRoutePath('services')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('services');
              }}
              className="ks-btn ks-btn--ghost-light"
            >
              Explore Services
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
