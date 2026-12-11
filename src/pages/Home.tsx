/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Corporate Homepage
 */

import React, { useState, useEffect } from 'react';
import { COMPANY_INFO, SERVICES, ProjectItem, ServiceItem } from '../data/company';
import { PageRoute, ServiceCategory, getRoutePath } from '../types/app';
import { CertificatesAwardsSection } from '../components/CertificatesAwardsSection';
import { Icon } from '../components/Icon';
import { useCmsData } from '../context/CmsDataContext';
import heroImg1 from '@/src/assets/images/ks_hero_render_1793621473732.jpg';
import heroImg2 from '@/src/assets/images/ks_hero_exterior_2_1793621489483.jpg';
import heroImg1Webp from '@/src/assets/optimized/ks_hero_render.webp';
import heroImg1MobileWebp from '@/src/assets/optimized/ks_hero_render_mobile.webp';
import heroImg2Webp from '@/src/assets/optimized/ks_hero_exterior_2.webp';

interface HomeProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenProjectModal: (project: ProjectItem) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
}

const HERO_SLIDES = [
  {
    img: heroImg1,
    webp: heroImg1Webp,
    webpSrcSet: `${heroImg1MobileWebp} 800w, ${heroImg1Webp} 1280w`,
    sizes: '(max-width: 768px) 100vw, 1280px',
    caption: 'Contemporary tropical modernist residence exterior architecture in Kerala',
  },
  {
    img: heroImg2,
    webp: heroImg2Webp,
    webpSrcSet: heroImg2Webp,
    sizes: '100vw',
    caption: 'Cantilevered residential architectural pavilion exterior elevation in Calicut',
  },
] as const;

const SERVICE_ID_TO_CATEGORY: Record<ServiceItem['id'], ServiceCategory> = {
  construction: 'Construction',
  survey: 'Survey',
};

const ENGINEERING_PILLARS = [
  {
    title: 'Engineering-Focused Approach',
    description:
      'Every proposal is guided by sound civil engineering principles, systematic layout planning, and disciplined technical review.',
  },
  {
    title: 'Detailed Project Planning',
    description:
      'Comprehensive scheduling, material specification, and phase mapping prevent site bottlenecks and reduce rework costs.',
  },
  {
    title: 'Proven Construction Experience',
    description:
      'Documented subcontract structural works on major institutional buildings including RCC foundations, columns, beams, and slabs.',
  },
  {
    title: 'Precision Site Surveying & Mapping',
    description:
      'Total Station and DGPS workflows verify property lines, levels, and corridor baselines prior to excavation and construction.',
  },
  {
    title: 'Attention to Structural Quality',
    description:
      'Strict adherence to engineering drawings, reinforcement details, shuttering tolerances, and concrete curing protocols.',
  },
  {
    title: 'Client-Oriented Coordination',
    description:
      'Transparent communication, direct engineering contact, and proactive site supervision from initial survey to final handover.',
  },
] as const;

const STATUS_DOT_CLASS: Record<ProjectItem['status'], string> = {
  Completed: 'ks-status-dot ks-status-dot--completed',
  Ongoing: 'ks-status-dot ks-status-dot--ongoing',
  Upcoming: 'ks-status-dot ks-status-dot--upcoming',
  Proposed: 'ks-status-dot',
};

export const Home: React.FC<HomeProps> = ({
  onNavigate,
  onOpenProjectModal,
  onOpenContactModal,
}) => {
  const { projects } = useCmsData();
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [secondarySlidesReady, setSecondarySlidesReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const readyTimer = window.setTimeout(() => {
      setSecondarySlidesReady(true);
    }, 4500);
    const interval = window.setInterval(() => {
      setSecondarySlidesReady(true);
      setActiveHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => {
      window.clearTimeout(readyTimer);
      window.clearInterval(interval);
    };
  }, []);

  const featuredProjects = projects.slice(0, 4);

  return (
    <div className="w-full">
      {/* ===================== HERO SECTION ===================== */}
      <section aria-label="Company Overview" className="ks-hero">
        {HERO_SLIDES.map((slide, idx) => {
          if (idx > 0 && !secondarySlidesReady && activeHeroSlide !== idx) {
            return null;
          }
          return (
            <div
              key={slide.caption}
              className={`ks-hero__slide ${
                activeHeroSlide === idx ? 'ks-hero__slide--active' : 'ks-hero__slide--inactive'
              }`}
            >
              <picture className="block w-full h-full">
                <source srcSet={slide.webpSrcSet} sizes={slide.sizes} type="image/webp" />
                <img
                  src={slide.img}
                  alt={slide.caption}
                  width={1280}
                  height={714}
                  loading="eager"
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="ks-hero__img"
                />
              </picture>
            </div>
          );
        })}

        <div className="ks-hero__scrim" aria-hidden="true" />

        <div className="corporate-container ks-hero__content">
          <div className="ks-hero__stack">
            <h1 className="ks-hero__title">
              KS ASSOCIATES
              <span className="ks-hero__subtitle">CIVIL ENGINEERING AND SURVEY WORKS</span>
            </h1>

            <p className="ks-hero__lead">
              10+ years of industry experience in civil construction &amp; land surveying in Feroke, Kozhikode.
            </p>

            <div className="ks-hero__actions">
              <a
                href={getRoutePath('projects')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('projects');
                }}
                className="ks-btn ks-btn--gold"
              >
                Explore Our Projects
                <Icon name="arrow-right" />
              </a>

              <button
                type="button"
                onClick={() => onOpenContactModal()}
                className="ks-btn ks-btn--hero-outline"
              >
                Discuss Your Project
                <Icon name="arrow-up-right" className="ks-icon ks-icon--gold" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== COMPANY INTRODUCTION ===================== */}
      <section
        id="intro-section"
        aria-labelledby="company-intro-heading"
        className="ks-section ks-section--white"
      >
        <div className="corporate-container ks-stack">
          <div className="max-w-4xl space-y-5">
            <div className="ks-section-head__copy">
              <span className="ks-kicker">
                10+ Years of Experience · Established Civil &amp; Survey Practice
              </span>
              <h2 id="company-intro-heading" className="ks-heading-lg">
                Building Trust &amp; Precision Across Kerala
              </h2>
            </div>

            <div className="space-y-3.5 text-sm sm:text-[15px] text-[#4A4D46] leading-relaxed">
              <p>
                <strong className="text-[#292B27]">{COMPANY_INFO.fullName}</strong> brings over{' '}
                <strong className="text-[#343A24]">10+ years of hands-on industry experience</strong>{' '}
                as civil contractors in Feroke, Kozhikode. Operating from our registered office at{' '}
                {COMPANY_INFO.address.landmark}, Feroke, Calicut, we partner with homeowners,
                commercial developers, and institutional EPC firms across Kerala.
              </p>
              <p>
                By uniting <strong className="text-[#292B27]">Total Station &amp; DGPS land surveying</strong>{' '}
                with <strong className="text-[#292B27]">CAD working-drawing planning and RCC structural construction</strong>,
                we eliminate site discrepancies early—delivering durable residential villas, commercial
                complexes, highway corridor surveys, and certified institutional subcontracts on schedule.
              </p>
            </div>

            <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-4 pt-5 border-t border-[#292B27]/10">
              <div>
                <div className="font-numeric text-xl sm:text-2xl md:text-3xl text-[#343A24]">10+ Yrs</div>
                <div className="ks-card__note">Construction &amp; Survey Experience</div>
              </div>
              <div>
                <div className="font-numeric text-xl sm:text-2xl md:text-3xl text-[#343A24]">350 km</div>
                <div className="ks-card__note">Highway &amp; Route Survey Scope</div>
              </div>
              <div>
                <div className="font-numeric text-xl sm:text-2xl md:text-3xl text-[#343A24]">ISO Partner</div>
                <div className="ks-card__note">Certified RCC Subcontracts</div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-5">
              <a
                href={getRoutePath('about')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('about');
                }}
                className="ks-link-action"
              >
                Read Full Company Profile
                <Icon name="arrow-right" className="ks-icon ks-icon--slide" />
              </a>
              <a
                href={getRoutePath('services')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('services');
                }}
                className="ks-link-action ks-link-action--gold"
              >
                Explore Construction &amp; Survey Services
                <Icon name="arrow-up-right" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== VISION, MISSION & CORE VALUES ===================== */}
      <section
        id="vision-mission-section"
        aria-labelledby="vision-mission-home-heading"
        className="ks-section ks-section--ivory"
      >
        <div className="corporate-container ks-stack">
          <div className="ks-section-head ks-section-head--row">
            <div className="ks-section-head__copy">
              <span className="ks-kicker">Engineering Purpose · Feroke, Calicut</span>
              <h2 id="vision-mission-home-heading" className="ks-heading-lg">
                Vision, Mission &amp; Core Values
              </h2>
            </div>

            <a
              href={getRoutePath('about')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
              className="ks-link-action"
            >
              About Leadership &amp; Practice
              <Icon name="arrow-right" className="ks-icon ks-icon--slide" />
            </a>
          </div>

          <div className="ks-grid-vision">
            <article className="ks-card ks-card--accent-gold">
              <div>
                <div className="ks-card__head-row">
                  <h3 className="ks-kicker">Our Vision</h3>
                  <span className="font-numeric text-xs text-[#343A24]">01</span>
                </div>
                <p className="ks-body-copy">
                  To be among Kerala&apos;s most trusted civil engineering and land surveying practices—recognized for structural reliability, clear planning, and enduring landmarks built on strong foundations.
                </p>
              </div>
              <p className="ks-card__note">Enduring Landmarks &amp; Trust</p>
            </article>

            <article className="ks-card ks-card--accent-olive">
              <div>
                <div className="ks-card__head-row">
                  <h3 className="ks-kicker">Our Mission</h3>
                  <span className="font-numeric text-xs text-[#343A24]">02</span>
                </div>
                <p className="ks-body-copy">
                  Excel in building construction and land surveying by applying practical engineering solutions, verified ground-truth measurements, and skilled workmanship across every phase.
                </p>
              </div>
              <p className="ks-card__note">Construction &amp; Precision Survey</p>
            </article>

            <article className="ks-card ks-card--accent-gold">
              <div>
                <div className="ks-card__head-row">
                  <h3 className="ks-kicker">Core Values</h3>
                  <span className="font-numeric text-xs text-[#343A24]">03</span>
                </div>
                <ul className="ks-values-list">
                  <li className="ks-values-list__item">
                    <Icon name="check-circle" className="ks-icon ks-icon--accent mt-0.5" />
                    <span>Structural quality, material discipline, and lasting client value.</span>
                  </li>
                  <li className="ks-values-list__item">
                    <Icon name="check-circle" className="ks-icon ks-icon--accent mt-0.5" />
                    <span>Transparent, ethical coordination from survey to handover.</span>
                  </li>
                  <li className="ks-values-list__item">
                    <Icon name="check-circle" className="ks-icon ks-icon--accent mt-0.5" />
                    <span>Strict compliance with approved drawings and site safety.</span>
                  </li>
                </ul>
              </div>
              <p className="ks-card__note">Quality, Ethics &amp; Compliance</p>
            </article>
          </div>
        </div>
      </section>

      {/* ===================== SERVICES OVERVIEW ===================== */}
      <section aria-labelledby="services-overview-heading" className="ks-section ks-section--white">
        <div className="corporate-container">
          <div className="ks-section-head">
            <div className="ks-section-head__copy">
              <span className="ks-kicker">Core Practice Areas</span>
              <h2 id="services-overview-heading" className="ks-heading-lg">What We Do</h2>
              <p className="ks-lead">
                We offer two integrated disciplines that ensure complete engineering control from initial site survey to structural civil execution.
              </p>
            </div>
          </div>

          <div className="ks-grid-2">
            {SERVICES.map((service) => (
              <article key={service.id} className="ks-card ks-card--ivory">
                <figure className="ks-card__media">
                  <picture className="block w-full h-full">
                    {service.thumbnailWebp && <source srcSet={service.thumbnailWebp} type="image/webp" />}
                    <img
                      src={service.image}
                      alt={`${service.title} service in Feroke, Calicut — ${service.highlightText}`}
                      width={880}
                      height={491}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="ks-card__img"
                    />
                  </picture>
                  <figcaption className="ks-card__badge ks-card__badge--num">
                    {service.number}
                  </figcaption>
                </figure>

                <div className="ks-card__body">
                  <h3 className="ks-card__title">{service.title}</h3>
                  <p className="ks-body-copy">{service.shortDescription}</p>
                </div>

                <div className="ks-card__footer ks-card__footer--white">
                  <a
                    href={getRoutePath('services', service.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('services', service.id);
                    }}
                    className="ks-link-action"
                  >
                    Explore Service
                    <Icon name="arrow-right" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenContactModal(SERVICE_ID_TO_CATEGORY[service.id])}
                    className="ks-link-subtle"
                  >
                    Enquire
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== FEATURED PROJECTS ===================== */}
      <section aria-labelledby="featured-projects-heading" className="ks-section ks-section--ivory">
        <div className="corporate-container">
          <div className="ks-section-head ks-section-head--row">
            <div className="ks-section-head__copy">
              <span className="ks-kicker">Selected Portfolio</span>
              <h2 id="featured-projects-heading" className="ks-heading-lg">Our Projects</h2>
              <p className="ks-lead">
                Architectural proposals, commercial developments, residential villas, Total Station route surveys, and verified civil subcontract works across Calicut and Kerala.
              </p>
            </div>

            <a
              href={getRoutePath('projects')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('projects');
              }}
              className="ks-btn ks-btn--olive"
            >
              View All Projects
              <Icon name="arrow-right" />
            </a>
          </div>

          <div className="ks-grid-2">
            {featuredProjects.map((project) => (
              <article key={project.id} className="ks-card ks-interactive-card">
                <figure className="ks-card__media">
                  <picture className="block w-full h-full">
                    {project.thumbnailWebp && <source srcSet={project.thumbnailWebp} type="image/webp" />}
                    <img
                      src={project.image}
                      alt={`${project.title} in ${project.location} — ${project.projectType} elevation and site plans`}
                      width={880}
                      height={535}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="ks-card__img"
                    />
                  </picture>
                  <figcaption className="ks-card__badge">
                    <span className={STATUS_DOT_CLASS[project.status]} aria-hidden="true" />
                    {project.status}
                  </figcaption>
                </figure>

                <div className="ks-card__body">
                  <p className="ks-card__meta">
                    <span className="ks-card__type">{project.projectType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Icon name="map-pin" className="ks-icon ks-icon--gold" />
                      {project.location}
                    </span>
                  </p>

                  <h3 className="ks-card__title">{project.title}</h3>

                  <p className="ks-card__client">
                    <Icon name="user-check" className="ks-icon ks-icon--accent" />
                    Client: {project.client.name}
                  </p>

                  <p className="ks-body-copy ks-clamp-2">{project.description}</p>
                </div>

                <div className="ks-card__footer">
                  <a
                    href={`/projects/${project.id}/`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenProjectModal(project);
                    }}
                    className="ks-link-action ks-stretched-trigger"
                    aria-label={`View Drawings & Details — ${project.title}`}
                  >
                    View Drawings &amp; Details
                    <Icon name="arrow-right" />
                  </a>
                  {project.totalArea && (
                    <span className="ks-card__note font-numeric">{project.totalArea}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== WHY K S ASSOCIATES ===================== */}
      <section aria-labelledby="engineering-discipline-heading" className="ks-section ks-section--white">
        <div className="corporate-container">
          <div className="ks-section-head">
            <div className="ks-section-head__copy">
              <span className="ks-kicker">Engineering Discipline</span>
              <h2 id="engineering-discipline-heading" className="ks-heading-lg">
                Built on Planning. Driven by Precision.
              </h2>
              <p className="ks-lead">
                Our approach is defined by engineering integrity, systematic documentation, and transparent coordination across every phase of your project.
              </p>
            </div>
          </div>

          <ol className="ks-grid-3">
            {ENGINEERING_PILLARS.map((item, idx) => (
              <li key={item.title}>
                <article className="ks-pillar-card">
                  <span className="ks-index-badge">0{idx + 1}</span>
                  <h3 className="ks-heading-md">{item.title}</h3>
                  <p className="ks-body-copy">{item.description}</p>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===================== CERTIFICATES, AWARDS & TESTIMONIALS ===================== */}
      <CertificatesAwardsSection
        onOpenContactModal={onOpenContactModal}
        bgClass="ks-section--ivory"
      />

      {/* ===================== CALL TO ACTION ===================== */}
      <section aria-labelledby="home-cta-heading" className="ks-section ks-section--olive">
        <div className="corporate-container ks-cta-box">
          <span className="ks-kicker ks-kicker--light">Start Your Next Project</span>
          <h2 id="home-cta-heading" className="ks-heading-lg ks-heading-lg--light">
            Have a Project in Mind?
          </h2>
          <p className="ks-lead ks-lead--light">
            Let&apos;s discuss your next building construction or Total Station land surveying requirement with our engineering team in Feroke, Kozhikode.
          </p>

          <div className="ks-cta-actions">
            <button
              type="button"
              onClick={() => onOpenContactModal()}
              className="ks-btn ks-btn--gold ks-btn--wide"
            >
              Contact Us
            </button>
            <a
              href={`https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
                COMPANY_INFO.whatsappMessage
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ks-btn ks-btn--ghost-light ks-btn--wide"
            >
              WhatsApp: {COMPANY_INFO.displayWhatsApp}
            </a>
          </div>

          <address className="ks-cta-meta">
            <a href={`tel:${COMPANY_INFO.phone}`}>
              Call / WhatsApp: <strong className="font-numeric text-white">{COMPANY_INFO.displayPhone}</strong>
            </a>
            <span aria-hidden="true">·</span>
            <span>Office: Farook Hospital Complex, Feroke</span>
            <span aria-hidden="true">·</span>
            <span>
              GSTIN: <strong className="font-numeric">{COMPANY_INFO.gstin}</strong>
            </span>
          </address>
        </div>
      </section>
    </div>
  );
};
