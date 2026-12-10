/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Clients & Awards Showcase with Official Certificate PDF Inspector
 */

import React, { useEffect, useMemo, useRef, useState, useId } from 'react';
import {
  COMPANY_INFO,
  AwardCertificateItem,
} from '../data/company';
import { ServiceCategory } from '../types/app';
import { useDialogBehavior } from '../hooks/useDialogBehavior';
import { Icon, IconName } from './Icon';
import { useCmsData } from '../context/CmsDataContext';

interface CertificatesAwardsSectionProps {
  onOpenContactModal?: (service?: ServiceCategory) => void;
  bgClass?: string;
}

type ShowcaseFilter = 'all' | 'award' | 'client';

function getCategoryMeta(category: AwardCertificateItem['category']): {
  label: string;
  icon: IconName;
} {
  if (category === 'client') return { label: 'Client Partner', icon: 'building' };
  return { label: 'Award & 2026 PDF', icon: 'award' };
}

export const CertificatesAwardsSection: React.FC<CertificatesAwardsSectionProps> = ({
  onOpenContactModal,
  bgClass = 'ks-section--ivory',
}) => {
  const { scrollRecords } = useCmsData();
  const [activeTab, setActiveTab] = useState<ShowcaseFilter>('all');
  const [selectedRecord, setSelectedRecord] = useState<AwardCertificateItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isHydrated, setIsHydrated] = useState(false);
  const [isMarqueePaused, setIsMarqueePaused] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const modalTitleId = useId();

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

  useDialogBehavior(Boolean(selectedRecord), () => setSelectedRecord(null), modalRef);

  const awardCount = useMemo(
    () =>
      scrollRecords.filter(
        (item) => item.category === 'award' || item.category === 'certificate'
      ).length,
    [scrollRecords]
  );
  const clientCount = useMemo(
    () => scrollRecords.filter((item) => item.category === 'client').length,
    [scrollRecords]
  );

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return scrollRecords;
    if (activeTab === 'award') {
      return scrollRecords.filter(
        (item) => item.category === 'award' || item.category === 'certificate'
      );
    }
    return scrollRecords.filter((item) => item.category === 'client');
  }, [scrollRecords, activeTab]);

  const trackItems = useMemo(() => {
    if (filteredItems.length === 1) {
      return [...filteredItems, ...filteredItems, ...filteredItems, ...filteredItems];
    }
    return filteredItems.length <= 3 ? [...filteredItems, ...filteredItems] : filteredItems;
  }, [filteredItems]);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const renderPasses = isHydrated ? [0, 1] : [0];
  const isWhiteBg = bgClass === 'ks-section--white' || bgClass === 'bg-white';
  const resolvedSectionClass = isWhiteBg ? 'ks-section ks-section--white' : 'ks-section ks-section--ivory';

  return (
    <section
      ref={sectionRef}
      id="certificates-awards-section"
      aria-labelledby="certificates-awards-heading"
      className={resolvedSectionClass}
    >
      <div className="corporate-container ks-stack">
        <div className="ks-section-head ks-section-head--lg-row">
          <div className="ks-section-head__copy">
            <span className="ks-kicker">Partnerships &amp; Official Recognition</span>
            <h2 id="certificates-awards-heading" className="ks-heading-lg">
              Clients &amp; Awards
            </h2>
            <p className="ks-lead">
              Trusted public, EPC, infrastructure, and commercial clients alongside our official 2026 Selmec completion certificate for {COMPANY_INFO.name}.
            </p>
          </div>

          <div className="ks-marquee-controls">
            <div
              role="group"
              aria-label="Filter clients and awards"
              className={`ks-tab-bar ${isWhiteBg ? 'ks-tab-bar--ivory' : ''}`}
            >
              {[
                { id: 'all' as const, label: 'All', count: scrollRecords.length },
                { id: 'client' as const, label: 'Clients', count: clientCount },
                { id: 'award' as const, label: 'Awards', count: awardCount },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`ks-tab-btn ${isActive ? 'ks-tab-btn--active' : ''}`}
                  >
                    {tab.label}
                    <span className="ks-tab-count">({tab.count})</span>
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
              <span>{isMarqueePaused ? 'Resume' : 'Pause'}</span>
            </button>
          </div>
        </div>

        <article className="ks-feature-banner">
          <div className="ks-feature-banner__copy">
            <p className="ks-feature-banner__meta">
              <Icon name="shield-check" className="ks-icon ks-icon--md ks-icon--gold" />
              <strong>2026 Award &amp; Certificate PDF</strong>
              <span aria-hidden="true">·</span>
              <span className="font-numeric">30 April 2026</span>
              <span aria-hidden="true">·</span>
              <span>Tuneri, Kozhikode</span>
            </p>

            <h3 className="ks-feature-banner__title">
              Selmec Completion Certificate — Govt. ITI Building, Tuneri
            </h3>

            <p className="ks-feature-banner__text">
              Official signed certificate issued by <strong>Selmec Engineering Construction</strong> (ISO 9001:2015 Certified EPC Firm) attesting to K S Associates&apos; RCC structural execution of foundations, columns, beams, and slabs.
            </p>
          </div>
        </article>

        <div
          className="marquee-viewport"
          aria-label="Clients and awards showcase"
        >
          <div
            aria-hidden="true"
            className={`ks-fade-edge ${isWhiteBg ? 'ks-fade-edge--left-white' : 'ks-fade-edge--left'}`}
          />
          <div
            aria-hidden="true"
            className={`ks-fade-edge ${isWhiteBg ? 'ks-fade-edge--right-white' : 'ks-fade-edge--right'}`}
          />

          <div
            key={activeTab}
            className={`${isHydrated ? 'marquee-track-long' : 'flex'} ${
              selectedRecord || isMarqueePaused ? 'marquee-paused' : ''
            }`.trim()}
          >
            {renderPasses.map((passIndex) => {
              const isDuplicatePass = passIndex === 1;
              return (
                <div
                  key={passIndex}
                  aria-hidden={isDuplicatePass}
                  className="ks-marquee-group"
                >
                  {trackItems.map((item, itemIdx) => {
                    const isHiddenFromTab = isDuplicatePass || itemIdx >= filteredItems.length;
                    const meta = getCategoryMeta(item.category);
                    const isLogo = item.mediaFit === 'contain';
                    const isDocument = item.mediaFit === 'document';
                    const hasMonogram = Boolean(item.monogram);

                    return (
                      <article
                        key={`${passIndex}-${itemIdx}-${item.id}`}
                        aria-hidden={isHiddenFromTab}
                        className="marquee-card ks-card ks-interactive-card ks-marquee-item"
                      >
                        <figure
                          className={`ks-card__media ks-card__media--bordered ${
                            isLogo ? 'ks-card__media--logo' : ''
                          } ${isDocument ? 'ks-card__media--document' : ''}`.trim()}
                        >
                          {hasMonogram ? (
                            <div
                              className={`ks-monogram-plate ${
                                item.monogramTone === 'slate' ? 'ks-monogram-plate--slate' : ''
                              }`}
                            >
                              <span className="ks-monogram-plate__badge">{item.monogram}</span>
                              <span className="ks-monogram-plate__label">{item.title}</span>
                            </div>
                          ) : failedImages[item.id] ? (
                            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white space-y-2">
                              <Icon name={meta.icon} className="ks-icon ks-icon--xl ks-icon--gold" />
                              <span className="text-xs font-medium text-[#DECA8D]">{item.domain}</span>
                            </div>
                          ) : (
                            <picture className="block w-full h-full">
                              {item.thumbnailWebp && <source srcSet={item.thumbnailWebp} type="image/webp" />}
                              <img
                                src={item.image}
                                alt={item.imageAlt}
                                width={880}
                                height={550}
                                loading={isHydrated ? 'eager' : 'lazy'}
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={() => markImageFailed(item.id)}
                                className={
                                  isLogo
                                    ? 'ks-card__img--contain'
                                    : isDocument
                                      ? 'ks-card__img--document'
                                      : 'ks-card__img'
                                }
                              />
                            </picture>
                          )}

                          {!isLogo && !hasMonogram && (
                            <figcaption className="ks-caption-scrim">
                              <span className="ks-caption-label">
                                <Icon name={meta.icon} className="ks-icon ks-icon--gold" />
                                {meta.label}
                              </span>
                              <span className="font-numeric">{item.date}</span>
                            </figcaption>
                          )}
                        </figure>

                        <div className="ks-card__body">
                          <p className="ks-card__meta ks-card__meta--split">
                            <span className="font-semibold text-[#7D6326] truncate">
                              {meta.label}
                            </span>
                            <span className="font-numeric shrink-0">{item.date}</span>
                          </p>
                          <h3 className="ks-card__title ks-clamp-2">{item.title}</h3>
                          <p className="ks-body-copy ks-clamp-2">{item.summary}</p>
                        </div>

                        <div className="ks-card__footer ks-card__footer--white">
                          <div className="min-w-0">
                            <span className="ks-issuer-name">{item.location}</span>
                            {item.issuerNote && (
                              <span className="ks-issuer-note">{item.issuerNote}</span>
                            )}
                          </div>
                          <button
                            type="button"
                            tabIndex={isHiddenFromTab ? -1 : undefined}
                            onClick={() => setSelectedRecord(item)}
                            className="ks-link-action ks-stretched-trigger"
                          >
                            {item.pdfUrl ? 'Verify PDF' : 'Inspect'}
                            <Icon name="arrow-right" />
                          </button>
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

      {/* Accessible Client & Official Certificate PDF Inspection Modal */}
      {selectedRecord && (
        <div
          onClick={() => setSelectedRecord(null)}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/80 flex items-start justify-center p-3 sm:p-6"
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={modalTitleId}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-3xl bg-[#F5F4EF] rounded-[3px] border border-[#292B27]/20 shadow-2xl overflow-hidden focus:outline-none"
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 bg-[#343A24] text-white border-b border-[#C6A65B]/25">
              <div className="flex items-center gap-2.5 text-xs">
                <Icon
                  name={selectedRecord.category === 'client' ? 'building' : 'shield-check'}
                  className="ks-icon ks-icon--md ks-icon--gold"
                />
                <span className="font-semibold uppercase tracking-wider text-[#DECA8D]">
                  {selectedRecord.category === 'client'
                    ? 'Client Partnership Record'
                    : 'Official 2026 Award & Certificate PDF'}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="font-numeric text-white/85">{selectedRecord.referenceCode}</span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="ks-icon-btn"
                aria-label="Close inspection dialog"
              >
                <Icon name="x" className="ks-icon ks-icon--lg" />
              </button>
            </div>

            <div className="p-5 sm:p-8 space-y-6 max-h-[82vh] overflow-y-auto">
              <div className="bg-white border border-[#292B27]/15 p-6 sm:p-8 rounded-[2px] space-y-6">
                <div className="border border-[#C6A65B]/50 p-5 sm:p-7 rounded-[2px] space-y-5">
                  <div
                    className={`relative w-full overflow-hidden rounded-[2px] border border-[#292B27]/12 ${
                      selectedRecord.mediaFit === 'document'
                        ? 'aspect-[3/4] max-h-[420px] bg-white p-2'
                        : selectedRecord.mediaFit === 'contain'
                          ? 'aspect-[16/9] max-h-56 bg-white p-6'
                          : 'aspect-[16/9] max-h-60 bg-[#242918]'
                    }`}
                  >
                    {selectedRecord.monogram ? (
                      <div
                        className={`ks-monogram-plate ${
                          selectedRecord.monogramTone === 'slate' ? 'ks-monogram-plate--slate' : ''
                        }`}
                      >
                        <span className="ks-monogram-plate__badge">{selectedRecord.monogram}</span>
                        <span className="ks-monogram-plate__label">{selectedRecord.title}</span>
                      </div>
                    ) : failedImages[selectedRecord.id] ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white space-y-2">
                        <Icon name="award" className="ks-icon ks-icon--xl ks-icon--gold" />
                        <span className="text-xs text-[#DECA8D]">{selectedRecord.domain}</span>
                      </div>
                    ) : (
                      <picture className="block w-full h-full">
                        {selectedRecord.thumbnailWebp && (
                          <source srcSet={selectedRecord.thumbnailWebp} type="image/webp" />
                        )}
                        <img
                          src={selectedRecord.image}
                          alt={selectedRecord.imageAlt}
                          width={880}
                          height={535}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(selectedRecord.id)}
                          className={
                            selectedRecord.mediaFit === 'contain' || selectedRecord.mediaFit === 'document'
                              ? 'ks-card__img--contain'
                              : 'ks-card__img'
                          }
                        />
                      </picture>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#292B27]/10 pb-5">
                    <div className="space-y-1.5">
                      <div className="ks-kicker">
                        {selectedRecord.category === 'client'
                          ? 'Verified Client & Project Scope'
                          : 'Official Subcontract Completion Certificate'}
                      </div>
                      <h2 id={modalTitleId} className="text-2xl sm:text-3xl font-heading font-semibold text-[#343A24] leading-tight">
                        {selectedRecord.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#4A4D46]">
                        {selectedRecord.category === 'client' ? (
                          <>
                            Engineering Services by <strong className="text-[#292B27]">{COMPANY_INFO.name}</strong>
                          </>
                        ) : (
                          <>
                            Awarded to <strong className="text-[#292B27]">{selectedRecord.recipient}</strong>
                          </>
                        )}
                      </p>
                    </div>

                    {selectedRecord.pdfUrl && (
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <a
                          href={selectedRecord.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ks-btn ks-btn--gold"
                        >
                          Open Official PDF
                          <Icon name="arrow-up-right" />
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-[#5E6057] block">
                        {selectedRecord.category === 'client' ? 'Client Organization' : 'Issuing Authority'}
                      </span>
                      <strong className="text-[#292B27] text-sm block mt-0.5">{selectedRecord.issuer}</strong>
                      {selectedRecord.issuerNote && (
                        <span className="text-[11px] text-[#7D6326] block mt-0.5">{selectedRecord.issuerNote}</span>
                      )}
                    </div>
                    <div>
                      <span className="text-[#5E6057] block">Date / Status</span>
                      <strong className="font-numeric text-[#292B27] text-sm inline-flex items-center gap-1.5 mt-0.5">
                        <Icon name="calendar" className="ks-icon ks-icon--gold" />
                        {selectedRecord.date}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#5E6057] block">Location</span>
                      <strong className="text-[#292B27] text-sm inline-flex items-center gap-1.5 mt-0.5">
                        <Icon name="map-pin" className="ks-icon ks-icon--gold" />
                        <span>{selectedRecord.location}</span>
                      </strong>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#292B27]/10">
                    <div className="text-xs font-semibold text-[#343A24]">
                      Scope / Engagement: {selectedRecord.domain}
                    </div>
                    <p className="ks-body-copy">{selectedRecord.summary}</p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#343A24]">
                      Key Certified Scope &amp; Deliverables
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#292B27]">
                      {selectedRecord.highlights.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 p-2.5 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/10"
                        >
                          <Icon name="check-circle" className="ks-icon ks-icon--accent mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {selectedRecord.disclaimer && (
                    <p className="text-xs text-[#595B53] bg-[#F5F4EF] p-3 rounded-[2px] border border-[#292B27]/10">
                      Note: {selectedRecord.disclaimer}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <span className="text-xs text-[#595B53]">
                  Project records and client verification contacts are available on request at our Feroke office.
                </span>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {selectedRecord.pdfUrl && (
                    <a
                      href={selectedRecord.pdfUrl}
                      download="Selmec_Completion_Certificate_2026.pdf"
                      className="ks-btn ks-btn--subtle"
                    >
                      Download PDF
                    </a>
                  )}
                  {onOpenContactModal && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRecord(null);
                        onOpenContactModal();
                      }}
                      className="ks-btn ks-btn--olive"
                    >
                      Enquire Project
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(null)}
                    className="ks-btn ks-btn--subtle"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
