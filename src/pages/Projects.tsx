/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Architectural Project Archive & Portfolio
 */

import React, { useState, useMemo } from 'react';
import { CREDENTIALS_DATA, ProjectItem } from '../data/company';
import { PageRoute, getRoutePath } from '../types/app';
import { Icon } from '../components/Icon';
import { useCmsData } from '../context/CmsDataContext';

interface ProjectsProps {
  onOpenProjectModal: (project: ProjectItem) => void;
  onOpenContactModal: () => void;
  onNavigate?: (page: PageRoute, hashSection?: string) => void;
}

type CategoryFilter = 'all' | 'commercial' | 'residential' | 'construction' | 'survey';
type StatusFilter = 'all' | 'Ongoing' | 'Upcoming' | 'Completed' | 'Proposed';

const CATEGORY_TABS: ReadonlyArray<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All Projects' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'residential', label: 'Residential & Villas' },
  { id: 'construction', label: 'EPC & Construction' },
  { id: 'survey', label: 'Road & Site Surveys' },
];

export const Projects: React.FC<ProjectsProps> = ({
  onOpenProjectModal,
  onOpenContactModal,
  onNavigate,
}) => {
  const { projects } = useCmsData();
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filteredProjects = useMemo(() => {
    return projects.filter((proj) => {
      let matchesCategory = true;
      if (activeFilter === 'commercial') {
        matchesCategory =
          proj.projectType === 'Commercial Building' ||
          proj.projectType === 'Commercial Construction';
      } else if (activeFilter === 'residential') {
        matchesCategory =
          proj.projectType === 'Residential Building' ||
          proj.projectType === 'Apartment Building' ||
          proj.projectType === 'Villa Project' ||
          proj.projectType === 'Residential Construction';
      } else if (activeFilter === 'construction') {
        matchesCategory =
          proj.category === 'construction' ||
          proj.projectType === 'Engineering' ||
          proj.projectType === '3D Design' ||
          proj.projectType === 'Other Projects';
      } else if (activeFilter === 'survey') {
        matchesCategory =
          proj.category === 'survey' || proj.projectType === 'Land Survey';
      }

      const matchesStatus = statusFilter === 'all' || proj.status === statusFilter;
      return matchesCategory && matchesStatus;
    });
  }, [projects, activeFilter, statusFilter]);

  return (
    <div className="ks-page-wrap">
      <section className="ks-page-header mb-12">
        <div className="corporate-container">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light">Architectural Drawings &amp; Civil Works</span>
            <h1 className="ks-page-header__title">Projects &amp; Portfolio</h1>
            <p className="ks-page-header__desc">
              Explore our commercial buildings, custom villas, Total Station &amp; DGPS land surveying assignments, and documented civil subcontract works across Feroke, Kozhikode, and Kerala.
            </p>
          </div>
        </div>
      </section>

      <div className="corporate-container space-y-12">
        {/* Interactive Filter Bars — Horizontally scrollable on narrow viewports */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#292B27]/10">
          {/* Category Filter */}
          <div
            role="group"
            aria-label="Filter projects by category"
            className="ks-tab-bar"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`ks-tab-btn ${isActive ? 'ks-tab-btn--active' : ''}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 text-xs min-w-0 max-w-full">
            <span className="text-[#595B53] uppercase font-semibold tracking-wider text-[11px] shrink-0">
              Status:
            </span>
            <div
              role="group"
              aria-label="Filter projects by status"
              className="flex items-center gap-1 bg-[#ECEAE2] p-1 rounded-[3px] border border-[#292B27]/8 overflow-x-auto max-w-full"
            >
              {(['all', 'Ongoing', 'Upcoming', 'Completed', 'Proposed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                  className={`shrink-0 min-h-[44px] px-3 py-2 rounded-[2px] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#343A24] ${
                    statusFilter === status
                      ? 'bg-white text-[#292B27] font-semibold shadow-xs'
                      : 'text-[#595B53] hover:text-[#292B27]'
                  }`}
                >
                  {status === 'all' ? (
                    <>
                      All (<span className="font-numeric font-bold">{projects.length}</span>)
                    </>
                  ) : (
                    status
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Portfolio Grid or Empty Filter State */}
        {filteredProjects.length === 0 ? (
          <div className="p-10 bg-white rounded-[2px] border border-[#292B27]/10 text-center space-y-3">
            <p className="text-sm font-medium text-[#343A24]">
              No projects match the selected category and status combination.
            </p>
            <p className="text-xs text-[#595B53]">
              Reset filters to inspect all architectural proposals and documented projects.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('all');
                setStatusFilter('all');
              }}
              className="ks-btn ks-btn--olive mt-1"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, index) => (
              <article
                key={project.id}
                className="ks-card ks-interactive-card group"
              >
                <div>
                  {/* Image Showcase or Clean Blueprint Placeholder */}
                  {project.hasBlueprintPlaceholder ? (
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#242918] flex flex-col items-center justify-center text-center p-5 text-white">
                      <svg
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <defs>
                          <pattern
                            id={`card-blueprint-${project.id}`}
                            width="24"
                            height="24"
                            patternUnits="userSpaceOnUse"
                          >
                            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#C6A65B" strokeWidth="0.7" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill={`url(#card-blueprint-${project.id})`} />
                      </svg>
                      <div className="relative z-10 flex flex-col items-center space-y-2">
                        <div className="w-10 h-10 rounded-[2px] bg-[#343A24] border border-[#C6A65B]/45 flex items-center justify-center text-[#C6A65B]">
                          <Icon name="compass" className="ks-icon ks-icon--lg" />
                        </div>
                        <span className="text-xs font-semibold text-white tracking-wide">
                          Plans available on request
                        </span>
                      </div>

                      <div className="ks-card__badge">
                        <span className="ks-status-dot" />
                        <span>{project.status}</span>
                      </div>
                    </div>
                  ) : (
                    <div className={`ks-card__media ${project.mediaFit === 'contain' ? 'bg-[#1D2214]' : ''}`}>
                      {project.mediaFit === 'contain' && (
                        <img
                          src={project.image}
                          alt=""
                          aria-hidden="true"
                          loading={index === 0 ? 'eager' : 'lazy'}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45 pointer-events-none select-none"
                        />
                      )}
                      <picture className="relative z-10 block w-full h-full">
                        {project.thumbnailWebp && (
                          <source srcSet={project.thumbnailWebp} type="image/webp" />
                        )}
                        <img
                          src={project.image}
                          alt={`${project.title} in ${project.location} — ${project.projectType} exterior elevation`}
                          width={project.mediaFit === 'contain' ? 720 : 880}
                          height={project.mediaFit === 'contain' ? 1280 : 535}
                          loading={index === 0 ? 'eager' : 'lazy'}
                          fetchPriority={index === 0 ? 'high' : undefined}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={
                            project.mediaFit === 'contain'
                              ? 'ks-card__img--contain'
                              : 'ks-card__img'
                          }
                        />
                      </picture>

                      <div className="ks-card__badge">
                        <span
                          className={`ks-status-dot ${
                            project.status === 'Completed'
                              ? 'ks-status-dot--completed'
                              : project.status === 'Ongoing'
                                ? 'ks-status-dot--ongoing'
                                : project.status === 'Upcoming'
                                  ? 'ks-status-dot--upcoming'
                                  : ''
                          }`}
                        />
                        <span>{project.status}</span>
                      </div>

                      <div className="absolute inset-0 z-20 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
                        <span className="px-3.5 py-1.5 bg-[#343A24] text-[#C6A65B] rounded-[2px] text-xs font-semibold uppercase tracking-wider flex items-center gap-2 border border-[#C6A65B]/40">
                          <Icon name="eye" />
                          <span>Inspect Details</span>
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="ks-card__body">
                    <div className="ks-card__meta">
                      <span className="ks-card__type">{project.projectType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1 truncate">
                        <Icon name="map-pin" className="ks-icon ks-icon--gold" />
                        {project.location}
                      </span>
                    </div>

                    <h2 className="ks-card__title">{project.title}</h2>

                    <div className="ks-card__client">
                      <Icon name="user-check" className="ks-icon ks-icon--accent" />
                      <span>{project.client.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="ks-card__note">{project.client.sector}</span>
                    </div>

                    <p className="ks-body-copy ks-clamp-3">{project.description}</p>
                  </div>
                </div>

                <div className="ks-card__footer">
                  {project.hasBlueprintPlaceholder ? (
                    <span className="ks-card__note">Plans available on request</span>
                  ) : project.totalArea ? (
                    <span className="font-numeric text-[#4A4D46] text-[11px]">
                      Built-up: <strong className="text-[#292B27] font-bold">{project.totalArea}</strong>
                      {project.completionDate && (
                        <>
                          {' '}· <span className="text-[#595B53]">{project.completionDate}</span>
                        </>
                      )}
                    </span>
                  ) : project.completionDate ? (
                    <span className="font-numeric text-[#4A4D46] text-[11px]">
                      Completion: <strong className="text-[#292B27] font-bold">{project.completionDate}</strong>
                    </span>
                  ) : (
                    <span className="ks-card__note">
                      {project.category === 'construction'
                        ? 'EPC / Structural Subcontract'
                        : project.category === 'survey'
                          ? 'Road Survey & Works'
                          : 'Architectural Study'}
                    </span>
                  )}

                  {project.hasBlueprintPlaceholder ? (
                    <>
                      <a
                        href={`/projects/${project.id}/`}
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenProjectModal(project);
                        }}
                        className="sr-only ks-stretched-trigger"
                      >
                        Inspect drawings for {project.title}
                      </a>
                      <a
                        href={getRoutePath('contact')}
                        onClick={(e) => {
                          e.preventDefault();
                          if (onNavigate) {
                            onNavigate('contact');
                          } else {
                            onOpenContactModal();
                          }
                        }}
                        className="ks-link-action relative z-10"
                      >
                        Request Plans
                        <Icon name="arrow-right" />
                      </a>
                    </>
                  ) : (
                    <a
                      href={`/projects/${project.id}/`}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenProjectModal(project);
                      }}
                      className="ks-link-action ks-stretched-trigger"
                    >
                      View Details
                      <Icon name="arrow-right" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <section className="p-6 sm:p-8 bg-white rounded-[2px] border border-[#292B27]/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 ks-kicker">
              <Icon name="shield-check" className="ks-icon ks-icon--md ks-icon--gold" />
              <span>Documented Subcontract Certification</span>
            </div>
            <h2 className="ks-heading-md">
              Government ITI Building SC Development, Tuneri
            </h2>
            <p className="ks-body-copy">
              Certificate dated {CREDENTIALS_DATA.certificate.issueDate} issued by {CREDENTIALS_DATA.certificate.issuer} records K S Associates&apos; subcontract execution of RCC foundations, columns, beams, and slabs in compliance with approved drawings.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={onOpenContactModal} className="ks-btn ks-btn--olive">
              Enquire for Subcontracts
            </button>
            <a
              href={getRoutePath('awards')}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('awards');
                }
              }}
              className="ks-btn ks-btn--subtle"
            >
              Verify Certificate
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
