/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Client Roster & Project Partnerships Showcase
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CLIENTS, ClientItem, ProjectItem } from '../data/company';
import { ServiceCategory } from '../types/app';
import { Icon } from './Icon';
import { useCmsData } from '../context/CmsDataContext';
import clientHandoverImg from '@/src/assets/images/client_site_handover_1796557233076.jpg';
import clientHandoverWebp from '@/src/assets/optimized/client_site_handover.webp';

interface ClientsSectionProps {
  onOpenProjectModal?: (project: ProjectItem) => void;
  onOpenContactModal?: (service?: ServiceCategory) => void;
  variant?: 'default' | 'compact';
  bgClass?: string;
}

type SectorFilter = 'all' | ClientItem['sector'];

const SECTOR_TABS: ReadonlyArray<{ id: SectorFilter; label: string }> = [
  { id: 'all', label: 'All Clients' },
  { id: 'EPC & Institutional', label: 'EPC & Institutional' },
  { id: 'Commercial', label: 'Commercial' },
  { id: 'Infrastructure & Survey', label: 'Infrastructure & Survey' },
  { id: 'Residential & Villas', label: 'Residential & Villas' },
];

const SERVICE_MAP: Record<ClientItem['serviceLine'], ServiceCategory | undefined> = {
  Construction: 'Construction',
  Survey: 'Survey',
  Integrated: undefined,
};

export const ClientsSection: React.FC<ClientsSectionProps> = ({
  onOpenProjectModal,
  onOpenContactModal,
  variant = 'default',
  bgClass = 'bg-white',
}) => {
  const { projects } = useCmsData();
  const [activeSector, setActiveSector] = useState<SectorFilter>('all');
  const [imageFailed, setImageFailed] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isMarqueePaused, setIsMarqueePaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isHydrated) return;
    const target = sectionRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setIsHydrated(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsHydrated(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [isHydrated]);

  const filteredClients = useMemo(() => {
    if (activeSector === 'all') return CLIENTS;
    return CLIENTS.filter((client) => client.sector === activeSector);
  }, [activeSector]);

  const trackClients = useMemo(() => {
    if (filteredClients.length === 0) return [];
    if (filteredClients.length === 1) {
      return [...filteredClients, ...filteredClients, ...filteredClients, ...filteredClients];
    }
    return filteredClients.length <= 3
      ? [...filteredClients, ...filteredClients]
      : filteredClients;
  }, [filteredClients]);

  const findLinkedProject = (projectId?: string): ProjectItem | undefined => {
    if (!projectId) return undefined;
    return projects.find((p) => p.id === projectId);
  };

  const renderPasses = isHydrated ? [0, 1] : [0];
  const isWhiteSection = bgClass === 'bg-white' || bgClass === 'ks-section--white';

  return (
    <section
      ref={sectionRef}
      id="clients-section"
      aria-labelledby="clients-heading"
      className={`ks-section ${isWhiteSection ? 'ks-section--white' : 'ks-section--ivory'}`}
    >
      <div className="corporate-container ks-stack">
        {variant === 'default' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="ks-section-head__copy">
                <span className="ks-kicker">Client Roster &amp; Engagements</span>
                <h2 id="clients-heading" className="ks-heading-lg">
                  Trusted by Institutional, Commercial &amp; Residential Clients
                </h2>
                <p className="ks-lead">
                  From EPC structural subcontracts on public infrastructure and 350 km highway route surveys to custom villas and commercial complexes across Kerala, our engineering desk partners directly with clients from ground survey to handover.
                </p>
              </div>

              <div className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-4 pt-5 border-t border-[#292B27]/10">
                <div>
                  <div className="font-numeric text-xl sm:text-2xl md:text-3xl text-[#343A24]">{CLIENTS.length}+</div>
                  <div className="ks-card__note">Featured Client Records</div>
                </div>
                <div>
                  <div className="font-numeric text-xl sm:text-2xl md:text-3xl text-[#343A24]">350 km</div>
                  <div className="ks-card__note">Survey Corridor Scope</div>
                </div>
                <div>
                  <div className="font-numeric text-xl sm:text-2xl md:text-3xl text-[#343A24]">10+ yrs</div>
                  <div className="ks-card__note">Engineering Practice</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="relative h-full min-h-[260px] rounded-[2px] overflow-hidden border border-[#292B27]/12 bg-[#242918]">
                {imageFailed ? (
                  <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-8 text-center text-white space-y-3">
                    <Icon name="compass" className="ks-icon ks-icon--xl ks-icon--gold" />
                    <p className="text-sm font-heading font-semibold">
                      Direct Client &amp; Engineering Coordination
                    </p>
                    <p className="text-xs text-white/75 max-w-sm">
                      Site review, floor plan validation, and RCC execution oversight across Kozhikode and Malappuram.
                    </p>
                  </div>
                ) : (
                  <picture className="block w-full h-full">
                    <source srcSet={clientHandoverWebp} type="image/webp" />
                    <img
                      src={clientHandoverImg}
                      alt="K S Associates civil engineers reviewing architectural floor plans and structural layouts with building clients on site"
                      width={880}
                      height={491}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setImageFailed(true)}
                      className="ks-card__img"
                    />
                  </picture>
                )}
                <figcaption className="ks-caption-scrim">
                  <span>On-Site Client Consultation · Feroke, Kozhikode &amp; Malappuram</span>
                </figcaption>
              </figure>
            </div>
          </div>
        ) : (
          <div className="ks-section-head">
            <div className="ks-section-head__copy">
              <span className="ks-kicker">Client Roster &amp; Engagements</span>
              <h2 id="clients-heading" className="ks-heading-lg">
                Client Names &amp; Project Details
              </h2>
              <p className="ks-lead">
                Verified institutional contractors, commercial developers, infrastructure partners, and residential clients served by K S Associates.
              </p>
            </div>
          </div>
        )}

        <div className="ks-marquee-controls">
          <div
            role="group"
            aria-label="Filter clients by sector"
            className={`ks-tab-bar ${isWhiteSection ? 'ks-tab-bar--ivory' : ''}`}
          >
            {SECTOR_TABS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? CLIENTS.length
                  : CLIENTS.filter((c) => c.sector === tab.id).length;
              const isActive = activeSector === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveSector(tab.id)}
                  className={`ks-tab-btn ${isActive ? 'ks-tab-btn--active' : ''}`}
                >
                  {tab.label}
                  <span className="ks-tab-count">({count})</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={isMarqueePaused}
            onClick={() => setIsMarqueePaused((prev) => !prev)}
            className="ks-pause-btn"
          >
            <Icon name={isMarqueePaused ? 'play' : 'pause'} className="ks-icon" />
            <span>{isMarqueePaused ? 'Resume Showcase' : 'Pause Showcase'}</span>
          </button>
        </div>

        <div className="marquee-viewport" aria-label="Client roster continuous showcase">
          <div
            aria-hidden="true"
            className={`ks-fade-edge ${isWhiteSection ? 'ks-fade-edge--left-white' : 'ks-fade-edge--left'}`}
          />
          <div
            aria-hidden="true"
            className={`ks-fade-edge ${isWhiteSection ? 'ks-fade-edge--right-white' : 'ks-fade-edge--right'}`}
          />

          <div
            key={activeSector}
            className={`${isHydrated ? 'marquee-track-slow' : 'flex'} ${
              isMarqueePaused ? 'marquee-paused' : ''
            }`.trim()}
          >
            {renderPasses.map((passIndex) => {
              const isDuplicatePass = passIndex === 1;
              return (
                <div key={passIndex} aria-hidden={isDuplicatePass} className="ks-marquee-group">
                  {trackClients.map((client, itemIdx) => {
                    const linkedProject = findLinkedProject(client.linkedProjectId);
                    const isHiddenFromTab = isDuplicatePass || itemIdx >= filteredClients.length;
                    const displayIndex = (itemIdx % filteredClients.length) + 1;
                    return (
                      <article
                        key={`${passIndex}-${itemIdx}-${client.id}`}
                        aria-hidden={isHiddenFromTab}
                        className={`marquee-card ks-card ks-marquee-item ${
                          isWhiteSection ? 'ks-card--ivory' : ''
                        }`}
                      >
                        <div className="ks-card__body">
                          <div className="ks-card__head-row">
                            <span className="ks-card__type">
                              <strong className="font-numeric text-[#343A24] mr-2">
                                {String(displayIndex).padStart(2, '0')}
                              </strong>
                              {client.sector}
                            </span>
                            <span className="ks-card__note">{client.status}</span>
                          </div>

                          {(client.logo || client.monogram) && (
                            <div className="h-14 w-full bg-white border border-[#292B27]/10 rounded-[2px] px-3 py-2 flex items-center justify-between gap-3">
                              {client.logo ? (
                                <picture className="flex items-center">
                                  {client.logoWebp && (
                                    <source srcSet={client.logoWebp} type="image/webp" />
                                  )}
                                  <img
                                    src={client.logo}
                                    alt={`${client.clientName} logo`}
                                    width={160}
                                    height={40}
                                    loading={isHydrated ? 'eager' : 'lazy'}
                                    decoding="async"
                                    className="max-h-10 max-w-[160px] w-auto object-contain"
                                  />
                                </picture>
                              ) : (
                                <div className="flex items-center gap-2.5">
                                  <span className="w-9 h-9 rounded-[2px] bg-[#343A24] text-[#C6A65B] font-fancy text-sm font-bold flex items-center justify-center border border-[#C6A65B]/40">
                                    {client.monogram}
                                  </span>
                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#343A24]">
                                    Verified Client
                                  </span>
                                </div>
                              )}
                              <span className="text-[11px] font-medium text-[#7D6326] shrink-0">
                                {client.serviceLine}
                              </span>
                            </div>
                          )}

                          <h3 className="ks-card__title ks-clamp-2">{client.clientName}</h3>

                          <p className="ks-card__meta">
                            <span className="inline-flex items-center gap-1">
                              <Icon name="user-check" className="ks-icon ks-icon--accent" />
                              {client.contactPerson}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Icon name="map-pin" className="ks-icon ks-icon--accent" />
                              {client.location}
                            </span>
                          </p>

                          <div className="p-3 bg-[#F5F4EF]/70 rounded-[2px] border border-[#292B27]/10 text-xs">
                            <p className="flex items-center gap-1.5 font-semibold text-[#343A24]">
                              <Icon name="building" className="ks-icon ks-icon--gold" />
                              <span className="truncate">{client.projectTitle}</span>
                            </p>
                            <p className="font-numeric text-[#7D6326] text-[11px] truncate">
                              {client.deliverableMetric}
                            </p>
                          </div>

                          <p className="ks-body-copy ks-clamp-2">{client.details}</p>
                        </div>

                        <div className="ks-card__footer">
                          {linkedProject && onOpenProjectModal ? (
                            <button
                              type="button"
                              tabIndex={isHiddenFromTab ? -1 : undefined}
                              onClick={() => onOpenProjectModal(linkedProject)}
                              className="ks-link-action"
                            >
                              Inspect Drawings
                              <Icon name="arrow-right" />
                            </button>
                          ) : (
                            <span className="ks-card__note">Client Record</span>
                          )}

                          {onOpenContactModal && (
                            <button
                              type="button"
                              tabIndex={isHiddenFromTab ? -1 : undefined}
                              onClick={() => onOpenContactModal(SERVICE_MAP[client.serviceLine])}
                              className="ks-link-action ks-link-action--gold"
                            >
                              Enquire
                              <Icon name="arrow-up-right" />
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
