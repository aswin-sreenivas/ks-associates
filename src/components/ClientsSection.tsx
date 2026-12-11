/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Client Roster & Project Partnerships Showcase
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CLIENTS, ClientItem, ProjectItem } from '../data/company';
import { ServiceCategory } from '../types/app';
import { Icon } from './Icon';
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
  { id: 'Commercial', label: 'Commercial' },
  { id: 'Infrastructure & Survey', label: 'Infrastructure & Survey' },
  { id: 'Residential & Villas', label: 'Residential & Villas' },
];

export const ClientsSection: React.FC<ClientsSectionProps> = ({
  variant = 'default',
  bgClass = 'bg-white',
}) => {
  const [activeSector, setActiveSector] = useState<SectorFilter>('all');
  const [imageFailed, setImageFailed] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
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

  const logoClients = useMemo(
    () => CLIENTS.filter((client) => Boolean(client.logo) && client.id !== 'selmec-epc'),
    []
  );

  const filteredClients = useMemo(() => {
    if (activeSector === 'all') return logoClients;
    return logoClients.filter((client) => client.sector === activeSector);
  }, [activeSector, logoClients]);

  const trackClients = useMemo(() => {
    if (filteredClients.length === 0) return [];
    if (filteredClients.length === 1) {
      return Array.from({ length: 6 }, () => filteredClients[0]);
    }
    if (filteredClients.length === 2) {
      return [...filteredClients, ...filteredClients, ...filteredClients];
    }
    if (filteredClients.length <= 4) {
      return [...filteredClients, ...filteredClients];
    }
    return filteredClients;
  }, [filteredClients]);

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
              <span className="ks-kicker">Client Roster &amp; Partnerships</span>
              <h2 id="clients-heading" className="ks-heading-lg">
                Our Clients
              </h2>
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
                  ? logoClients.length
                  : logoClients.filter((c) => c.sector === tab.id).length;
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
            className={isHydrated ? 'marquee-track-slow' : 'flex'}
          >
            {renderPasses.map((passIndex) => {
              const isDuplicatePass = passIndex === 1;
              return (
                <div key={passIndex} aria-hidden={isDuplicatePass} className="ks-marquee-group">
                  {trackClients.map((client, itemIdx) => {
                    const isHiddenFromTab = isDuplicatePass || itemIdx >= filteredClients.length;
                    return (
                      <div
                        key={`${passIndex}-${itemIdx}-${client.id}`}
                        aria-hidden={isHiddenFromTab}
                        className="marquee-card shrink-0 w-56 sm:w-64 h-28 sm:h-32 bg-white border border-[#292B27]/12 rounded-[2px] overflow-hidden flex items-center justify-center p-4 sm:p-5 hover:border-[#343A24] transition-colors"
                      >
                        <picture className="w-full h-full flex items-center justify-center">
                          {client.logoWebp && (
                            <source srcSet={client.logoWebp} type="image/webp" />
                          )}
                          <img
                            src={client.logo}
                            alt={`${client.clientName} logo`}
                            width={220}
                            height={96}
                            loading={isHydrated ? 'eager' : 'lazy'}
                            decoding="async"
                            className="max-h-20 sm:max-h-24 max-w-full w-auto h-auto object-contain"
                          />
                        </picture>
                      </div>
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
