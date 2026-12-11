/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Dedicated Awards, Certificates & Client Testimonials Page
 */

import React, { useMemo, useRef, useState, useId } from 'react';
import {
  CREDENTIALS_DATA,
  COMPANY_INFO,
  AwardCertificateItem,
} from '../data/company';
import { PageRoute, ServiceCategory, getRoutePath } from '../types/app';
import { useDialogBehavior } from '../hooks/useDialogBehavior';
import { Icon, IconName } from '../components/Icon';
import { useCmsData } from '../context/CmsDataContext';

interface AwardsProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
}

type AwardsFilter = 'all' | 'award' | 'certificate' | 'testimonial';

const HIDDEN_FROM_ALL_RECORDS_IDS = new Set<string>([
  'pwd-kerala-empanelment',
  'testimonial-selmec-epc',
  'testimonial-royal-group',
]);

function getRecordMeta(category: AwardCertificateItem['category']): {
  label: string;
  icon: IconName;
} {
  if (category === 'testimonial') return { label: 'Client Testimonial', icon: 'quote' };
  if (category === 'award') return { label: 'Award', icon: 'award' };
  return { label: 'Certificate', icon: 'file-check' };
}

export const Awards: React.FC<AwardsProps> = ({ onNavigate, onOpenContactModal }) => {
  const { awards } = useCmsData();
  const [activeFilter, setActiveFilter] = useState<AwardsFilter>('all');
  const [selectedRecord, setSelectedRecord] = useState<AwardCertificateItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const modalRef = useRef<HTMLDivElement>(null);
  const modalTitleId = useId();

  useDialogBehavior(Boolean(selectedRecord), () => setSelectedRecord(null), modalRef);

  const allRecords = useMemo(
    () => awards.filter((item) => !HIDDEN_FROM_ALL_RECORDS_IDS.has(item.id)),
    [awards]
  );

  const counts = useMemo(
    () => ({
      all: allRecords.length,
      award: awards.filter((i) => i.category === 'award').length,
      certificate: awards.filter((i) => i.category === 'certificate').length,
      testimonial: awards.filter((i) => i.category === 'testimonial').length,
    }),
    [allRecords, awards]
  );

  const filteredRecords = useMemo(() => {
    if (activeFilter === 'all') return allRecords;
    return awards.filter((item) => item.category === activeFilter);
  }, [allRecords, awards, activeFilter]);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <div className="ks-page-wrap">
      <section className="ks-page-header mb-12">
        <div className="corporate-container">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light">
              Verified Credentials, Honors &amp; Reviews
            </span>
            <h1 className="ks-page-header__title">Awards &amp; Credentials</h1>
            <p className="ks-page-header__desc">
              Documented EPC structural subcontract completion records, engineering awards, statutory GST registration, and client endorsements across Kerala.
            </p>
          </div>
        </div>
      </section>

      <div className="corporate-container space-y-12">
        {/* Featured Subcontract Completion Certificate */}
        <article className="ks-feature-banner">
          <div className="ks-feature-banner__copy">
            <p className="ks-feature-banner__meta">
              <Icon name="shield-check" className="ks-icon ks-icon--md ks-icon--gold" />
              <strong>Subcontract Record</strong>
              <span aria-hidden="true">·</span>
              <span className="font-numeric">{CREDENTIALS_DATA.certificate.issueDate}</span>
              <span aria-hidden="true">·</span>
              <span>Tuneri, Kozhikode</span>
            </p>
            <h2 className="ks-feature-banner__title">
              {CREDENTIALS_DATA.certificate.project}
            </h2>
            <p className="ks-feature-banner__text">
              Issued by <strong>{CREDENTIALS_DATA.certificate.issuer}</strong> (
              {CREDENTIALS_DATA.certificate.issuerCredentials}), attesting to{' '}
              {COMPANY_INFO.name}&apos;s compliant RCC structural execution of foundations, columns, beams, and suspended slabs.
            </p>
          </div>
        </article>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#292B27]/10">
          <div
            role="group"
            aria-label="Filter awards, certificates, and client testimonials"
            className="ks-tab-bar"
          >
            {[
              { id: 'all' as const, label: 'All Records', count: counts.all },
              { id: 'award' as const, label: 'Awards', count: counts.award },
              { id: 'certificate' as const, label: 'Certificates', count: counts.certificate },
            ].map((tab) => {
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
                  <span className="ks-tab-count">({tab.count})</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#595B53]">
            Showing <strong className="font-numeric text-[#292B27]">{filteredRecords.length}</strong> documented{' '}
            {filteredRecords.length === 1 ? 'record' : 'records'}
          </p>
        </div>

        {/* Awards & Credentials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRecords.map((item, index) => {
            const isTestimonial = item.category === 'testimonial';
            const meta = getRecordMeta(item.category);
            return (
              <article key={item.id} className="ks-card ks-interactive-card group">
                <div>
                  <figure
                    className={`ks-card__media ks-card__media--bordered ${
                      item.mediaFit === 'document' ? 'ks-card__media--document' : ''
                    }`.trim()}
                  >
                    {failedImages[item.id] ? (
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
                          height={535}
                          loading={index < 3 ? 'eager' : 'lazy'}
                          fetchPriority={index === 0 ? 'high' : undefined}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(item.id)}
                          className={
                            item.mediaFit === 'document' ? 'ks-card__img--document' : 'ks-card__img'
                          }
                        />
                      </picture>
                    )}

                    <figcaption className="ks-caption-scrim">
                      <span className="ks-caption-label">
                        <Icon name={meta.icon} className="ks-icon ks-icon--gold" />
                        {meta.label}
                      </span>
                      <span className="font-numeric">{item.date}</span>
                    </figcaption>
                  </figure>

                  <div className="ks-card__body">
                    <p className="ks-card__meta ks-card__meta--split">
                      <span className="font-semibold text-[#7D6326] truncate">
                        {isTestimonial ? item.location : item.referenceCode}
                      </span>
                      <span className="font-numeric shrink-0">{meta.label}</span>
                    </p>

                    <h2 className="ks-card__title">{item.title}</h2>

                    <p className="ks-body-copy ks-clamp-3">
                      {isTestimonial && item.quote ? `“${item.quote}”` : item.summary}
                    </p>
                  </div>
                </div>

                <div className="ks-card__footer">
                  <div className="min-w-0">
                    <span className="ks-issuer-name">{item.issuer}</span>
                    {item.issuerNote && <span className="ks-issuer-note">{item.issuerNote}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(item)}
                    className="ks-link-action ks-stretched-trigger"
                  >
                    {isTestimonial ? 'Read Review' : 'Inspect'}
                    <Icon name="arrow-right" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <section className="p-6 sm:p-8 bg-white rounded-[2px] border border-[#292B27]/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <span className="ks-kicker">Official Tender &amp; Credential Verification</span>
            <h2 className="ks-heading-md">Need Hard-Copy Subcontract References?</h2>
            <p className="ks-body-copy">
              Verified EPC work certificates, GST registration records, and site inspection references are available through our Feroke engineering desk.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenContactModal('Construction')}
              className="ks-btn ks-btn--olive"
            >
              Request Verification
            </button>
            <a
              href={getRoutePath('projects')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('projects');
              }}
              className="ks-btn ks-btn--subtle"
            >
              View Projects
              <Icon name="arrow-right" />
            </a>
          </div>
        </section>
      </div>

      {/* Inspection Modal */}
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
                  name={getRecordMeta(selectedRecord.category).icon}
                  className="ks-icon ks-icon--md ks-icon--gold"
                />
                <span className="font-semibold uppercase tracking-wider text-[#DECA8D]">
                  {getRecordMeta(selectedRecord.category).label}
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
                        : 'aspect-[16/9] max-h-64 bg-[#242918]'
                    }`}
                  >
                    {failedImages[selectedRecord.id] ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white space-y-2">
                        <Icon
                          name={getRecordMeta(selectedRecord.category).icon}
                          className="ks-icon ks-icon--xl ks-icon--gold"
                        />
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
                            selectedRecord.mediaFit === 'document'
                              ? 'ks-card__img--contain'
                              : 'ks-card__img'
                          }
                        />
                      </picture>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#292B27]/10 pb-5">
                    <div className="space-y-1.5">
                      <div className="ks-kicker">{selectedRecord.domain}</div>
                      <h2 id={modalTitleId} className="text-2xl sm:text-3xl font-heading font-semibold text-[#343A24] leading-tight">
                        {selectedRecord.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#4A4D46]">
                        {selectedRecord.category === 'testimonial' ? 'Endorsed by ' : 'Issued to '}
                        <strong className="text-[#292B27]">
                          {selectedRecord.category === 'testimonial' ? selectedRecord.issuer : selectedRecord.recipient}
                        </strong>
                      </p>
                    </div>
                    {selectedRecord.pdfUrl && (
                      <a
                        href={selectedRecord.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ks-btn ks-btn--gold shrink-0"
                      >
                        Open Official PDF
                        <Icon name="arrow-up-right" />
                      </a>
                    )}
                  </div>

                  {selectedRecord.category === 'testimonial' && selectedRecord.quote && (
                    <blockquote className="p-4 sm:p-5 bg-[#F5F4EF] rounded-[2px] border border-[#292B27]/12 space-y-2">
                      <Icon name="quote" className="ks-icon ks-icon--lg ks-icon--accent" />
                      <p className="text-sm sm:text-base text-[#292B27] leading-relaxed font-medium">
                        &ldquo;{selectedRecord.quote}&rdquo;
                      </p>
                      <footer className="text-xs text-[#595B53] pt-1">
                        &mdash; <strong className="text-[#343A24]">{selectedRecord.issuer}</strong>
                        {selectedRecord.issuerNote && ` · ${selectedRecord.issuerNote}`}
                      </footer>
                    </blockquote>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-[#5E6057] block">
                        {selectedRecord.category === 'testimonial' ? 'Client / Signatory' : 'Issuing Authority'}
                      </span>
                      <strong className="text-[#292B27] text-sm block mt-0.5">{selectedRecord.issuer}</strong>
                      {selectedRecord.issuerNote && (
                        <span className="text-[11px] text-[#7D6326] block mt-0.5">{selectedRecord.issuerNote}</span>
                      )}
                    </div>
                    <div>
                      <span className="text-[#5E6057] block">Date / Period</span>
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

                  <p className="ks-body-copy">{selectedRecord.summary}</p>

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

                  {selectedRecord.disclaimer && (
                    <p className="text-xs text-[#595B53] bg-[#F5F4EF] p-3 rounded-[2px] border border-[#292B27]/10">
                      Note: {selectedRecord.disclaimer}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <span className="text-xs text-[#595B53]">
                  Project records and client verification contacts are available at our Feroke office.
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
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRecord(null);
                      onOpenContactModal('Construction');
                    }}
                    className="ks-btn ks-btn--olive"
                  >
                    Request Verification Copy
                  </button>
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
    </div>
  );
};
