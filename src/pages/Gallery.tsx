/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Architectural Elevations, CAD Drawings & Field Work Gallery
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ProjectItem } from '../data/company';
import { PageRoute, ServiceCategory, getRoutePath } from '../types/app';
import { useDialogBehavior } from '../hooks/useDialogBehavior';
import { Icon } from '../components/Icon';
import { GalleryItem } from '../utils/galleryData';

interface GalleryProps {
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenProjectModal: (project: ProjectItem) => void;
  onOpenContactModal: (service?: ServiceCategory) => void;
}

type GalleryTabFilter = 'all' | 'construction' | 'survey';

interface GalleryViewItem extends GalleryItem {
  photoOnly?: boolean;
  portrait?: boolean;
}

const CONSTRUCTION_GALLERY_ITEMS: GalleryViewItem[] = [
  {
    id: 'construction-photo-01',
    title: 'Construction Photo 1',
    category: 'elevations',
    categoryLabel: 'Construction',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.47.37_PM__2__f20cb5ad.jpeg',
    thumbnailWebp: '/assets/aistudio/thumbs/WhatsApp_Image_2026-12-11_at_4.47.37_PM__2__f20cb5ad.webp',
    mediaFit: 'cover',
    photoOnly: true,
  },
  {
    id: 'construction-photo-02',
    title: 'Construction Photo 2',
    category: 'elevations',
    categoryLabel: 'Construction',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.47.37_PM__1__001247a0.jpeg',
    thumbnailWebp: '/assets/aistudio/thumbs/WhatsApp_Image_2026-12-11_at_4.47.37_PM__1__001247a0.webp',
    mediaFit: 'cover',
    photoOnly: true,
  },
  {
    id: 'construction-photo-03',
    title: 'Construction Photo 3',
    category: 'fieldwork',
    categoryLabel: 'Construction',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.47.36_PM_-_Copy_4e63e46a.jpeg',
    thumbnailWebp: '/assets/aistudio/thumbs/WhatsApp_Image_2026-12-11_at_4.47.36_PM_-_Copy_4e63e46a.webp',
    mediaFit: 'cover',
    photoOnly: true,
  },
  {
    id: 'construction-photo-04',
    title: 'Construction Photo 4',
    category: 'fieldwork',
    categoryLabel: 'Construction',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.47.39_PM_0ec12ad2.jpeg',
    thumbnailWebp: '/assets/aistudio/thumbs/WhatsApp_Image_2026-12-11_at_4.47.39_PM_0ec12ad2.webp',
    mediaFit: 'cover',
    photoOnly: true,
  },
  {
    id: 'construction-photo-05',
    title: 'Construction Photo 5',
    category: 'fieldwork',
    categoryLabel: 'Construction',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.47.40_PM_a8da0f83.jpeg',
    thumbnailWebp: '/assets/aistudio/thumbs/WhatsApp_Image_2026-12-11_at_4.47.40_PM_a8da0f83.webp',
    mediaFit: 'cover',
    photoOnly: true,
  },
  {
    id: 'construction-photo-06',
    title: 'Construction Photo 6',
    category: 'fieldwork',
    categoryLabel: 'Construction',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.47.38_PM_6744ace9.jpeg',
    thumbnailWebp: '/assets/aistudio/thumbs/WhatsApp_Image_2026-12-11_at_4.47.38_PM_6744ace9.webp',
    mediaFit: 'cover',
    photoOnly: true,
  },
  {
    id: 'construction-photo-07',
    title: 'Construction Photo 7',
    category: 'fieldwork',
    categoryLabel: 'Construction',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.47.37_PM_3f12b818.jpeg',
    thumbnailWebp: '/assets/aistudio/thumbs/WhatsApp_Image_2026-12-11_at_4.47.37_PM_3f12b818.webp',
    mediaFit: 'cover',
    photoOnly: true,
  },
];

const SURVEY_GALLERY_ITEMS: GalleryViewItem[] = [
  {
    id: 'survey-field-01',
    title: 'Survey Photo 1',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.45.33_PM_bcd47f3e.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
  {
    id: 'survey-field-02',
    title: 'Survey Photo 2',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.45.35_PM_420481bd.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
  {
    id: 'survey-field-03',
    title: 'Survey Photo 3',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.45.32_PM_b7eaf091.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
  {
    id: 'survey-field-04',
    title: 'Survey Photo 4',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.45.31_PM__1__70f6c785.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
  {
    id: 'survey-field-05',
    title: 'Survey Photo 5',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.45.31_PM_b87b480b.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
  {
    id: 'survey-field-06',
    title: 'Survey Photo 6',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.45.30_PM_2c575edd.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
  {
    id: 'survey-field-07',
    title: 'Survey Photo 7',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.45.29_PM_d6369834.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
  {
    id: 'survey-field-08',
    title: 'Survey Photo 8',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.45.27_PM_35ca1b33.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
  {
    id: 'survey-field-09',
    title: 'Survey Photo 9',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.45.28_PM_ab2131f8.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
  {
    id: 'survey-field-10',
    title: 'Survey Photo 10',
    category: 'fieldwork',
    categoryLabel: 'Survey',
    location: '',
    caption: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_4.27.31_PM_33836de0.jpeg',
    mediaFit: 'cover',
    portrait: true,
    photoOnly: true,
  },
];

export const Gallery: React.FC<GalleryProps> = ({
  onNavigate,
  onOpenContactModal,
}) => {
  const [activeCategory, setActiveCategory] = useState<GalleryTabFilter>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const modalRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'survey') return SURVEY_GALLERY_ITEMS;
    if (activeCategory === 'construction') return CONSTRUCTION_GALLERY_ITEMS;
    return [...CONSTRUCTION_GALLERY_ITEMS, ...SURVEY_GALLERY_ITEMS];
  }, [activeCategory]);

  const counts = useMemo(
    () => ({
      all: CONSTRUCTION_GALLERY_ITEMS.length + SURVEY_GALLERY_ITEMS.length,
      construction: CONSTRUCTION_GALLERY_ITEMS.length,
      survey: SURVEY_GALLERY_ITEMS.length,
    }),
    []
  );

  const selectedItem = selectedIndex !== null ? filteredItems[selectedIndex] ?? null : null;

  useDialogBehavior(
    Boolean(selectedItem),
    () => {
      setSelectedIndex(null);
      setZoomScale(1);
    },
    modalRef
  );

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setZoomScale(1);
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setZoomScale(1);
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, filteredItems.length]);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const openItem = (index: number) => {
    setZoomScale(1);
    setSelectedIndex(index);
  };

  return (
    <div className="ks-page-wrap">
      <section className="ks-page-header mb-12">
        <div className="corporate-container">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light">
              3D Elevations, CAD Plates &amp; Site Works
            </span>
            <h1 className="ks-page-header__title">Engineering Gallery</h1>
            <p className="ks-page-header__desc">
              Explore architectural 3D elevations, build-ready floor and site plans, and on-site construction and Total Station surveying photography.
            </p>
          </div>
        </div>
      </section>

      <div className="corporate-container space-y-10">
        {/* Category Filter Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#292B27]/10">
          <div
            role="group"
            aria-label="Filter gallery images by category"
            className="ks-tab-bar"
          >
            {[
              { id: 'all' as const, label: 'All Visuals', count: counts.all },
              { id: 'construction' as const, label: 'Construction', count: counts.construction },
              { id: 'survey' as const, label: 'Survey', count: counts.survey },
            ].map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setSelectedIndex(null);
                    setActiveCategory(tab.id);
                  }}
                  className={`ks-tab-btn ${isActive ? 'ks-tab-btn--active' : ''}`}
                >
                  {tab.label}
                  <span className="ks-tab-count">({tab.count})</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#595B53]">
            Showing <strong className="font-numeric text-[#292B27]">{filteredItems.length}</strong>{' '}
            {filteredItems.length === 1 ? 'plate' : 'plates'}
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredItems.map((item, index) => (
            <article
              key={item.id}
              className={`ks-card ks-interactive-card group ${item.photoOnly ? 'self-start' : ''}`}
            >
              <div>
                <figure
                  className={`ks-card__media ${item.portrait ? 'aspect-[3/4]' : ''} ${
                    item.mediaFit === 'contain'
                      ? 'bg-[radial-gradient(circle_at_center,#2B331E_0%,#181D11_100%)]'
                      : ''
                  }`.trim()}
                >
                  {failedImages[item.id] ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white bg-[#242918] space-y-2">
                      <Icon name="layers" className="ks-icon ks-icon--xl ks-icon--gold" />
                      <span className="text-xs text-[#DECA8D]">{item.categoryLabel}</span>
                    </div>
                  ) : (
                    <picture className="relative z-10 block w-full h-full">
                      {item.thumbnailWebp && <source srcSet={item.thumbnailWebp} type="image/webp" />}
                      <img
                        src={item.image}
                        alt={
                          item.photoOnly
                            ? `${item.categoryLabel} gallery photo ${index + 1} — K S Associates`
                            : `${item.title} (${item.categoryLabel}) — ${item.location}, K S Associates`
                        }
                        width={item.portrait ? 720 : 880}
                        height={item.portrait ? 960 : 535}
                        loading={index < 3 ? 'eager' : 'lazy'}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(item.id)}
                        className={
                          item.mediaFit === 'contain'
                            ? 'ks-card__img--contain'
                            : `ks-card__img ${item.portrait ? 'object-bottom' : ''}`.trim()
                        }
                      />
                    </picture>
                  )}

                  {item.photoOnly ? (
                    <button
                      type="button"
                      onClick={() => openItem(index)}
                      aria-label={`Open ${item.categoryLabel.toLowerCase()} photo ${index + 1}`}
                      className="ks-stretched-trigger absolute inset-0 z-20 bg-black/30 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 flex items-center justify-center cursor-pointer"
                    >
                      <span className="px-3.5 py-1.5 bg-[#343A24] text-[#C6A65B] rounded-[2px] text-xs font-semibold uppercase tracking-wider flex items-center gap-2 border border-[#C6A65B]/40">
                        <Icon name="zoom-in" />
                        <span>View Photo</span>
                      </span>
                    </button>
                  ) : (
                    <div className="absolute inset-0 z-20 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
                      <span className="px-3.5 py-1.5 bg-[#343A24] text-[#C6A65B] rounded-[2px] text-xs font-semibold uppercase tracking-wider flex items-center gap-2 border border-[#C6A65B]/40">
                        <Icon name="zoom-in" />
                        <span>Open Viewer</span>
                      </span>
                    </div>
                  )}
                </figure>

                {!item.photoOnly && (
                  <div className="ks-card__body">
                    <p className="ks-card__meta">
                      <span className="ks-card__type">{item.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.location}</span>
                    </p>
                    <h2 className="ks-card__title">{item.title}</h2>
                    <p className="ks-body-copy ks-clamp-2">{item.caption}</p>
                  </div>
                )}
              </div>

              {!item.photoOnly && (
                <div className="ks-card__footer">
                  <span className="ks-card__note">Click to inspect full plate</span>
                  <button
                    type="button"
                    onClick={() => openItem(index)}
                    className="ks-link-action ks-stretched-trigger"
                  >
                    View Image
                    <Icon name="arrow-right" />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Bottom Consultation Strip */}
        <section className="p-6 sm:p-8 bg-white rounded-[2px] border border-[#292B27]/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <span className="ks-kicker">Custom CAD Planning &amp; Execution</span>
            <h2 className="ks-heading-md">Planning a Residential, Villa, or Commercial Site?</h2>
            <p className="ks-body-copy">
              Speak directly with our Feroke engineering office for site surveying, CAD floor plans, and turnkey civil construction.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenContactModal()}
              className="ks-btn ks-btn--olive"
            >
              Discuss Your Project
            </button>
            <a
              href={getRoutePath('projects')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('projects');
              }}
              className="ks-btn ks-btn--subtle"
            >
              View All Projects
              <Icon name="arrow-right" />
            </a>
          </div>
        </section>
      </div>

      {/* Interactive Gallery Lightbox */}
      {selectedItem && selectedIndex !== null && (
        <div
          onClick={() => {
            setSelectedIndex(null);
            setZoomScale(1);
          }}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/85 flex items-center justify-center p-3 sm:p-6"
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedItem.categoryLabel} photo viewer`}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl bg-white rounded-[3px] border border-[#292B27]/20 shadow-2xl overflow-hidden focus:outline-none"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-[#343A24] text-white border-b border-[#C6A65B]/25">
              <div className="flex items-center gap-2 text-xs min-w-0">
                <Icon name="layers" className="ks-icon ks-icon--md ks-icon--gold" />
                <span className="font-semibold text-[#DECA8D] uppercase tracking-wider shrink-0">
                  {selectedItem.categoryLabel}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="font-numeric text-white/85 shrink-0">
                  {selectedIndex + 1} / {filteredItems.length}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setZoomScale(1);
                    setSelectedIndex(
                      (selectedIndex - 1 + filteredItems.length) % filteredItems.length
                    );
                  }}
                  className="ks-icon-btn"
                  aria-label="Previous gallery image"
                >
                  <Icon name="chevron-left" className="ks-icon ks-icon--lg" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomScale(1);
                    setSelectedIndex((selectedIndex + 1) % filteredItems.length);
                  }}
                  className="ks-icon-btn"
                  aria-label="Next gallery image"
                >
                  <Icon name="chevron-right" className="ks-icon ks-icon--lg" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
                  className="ks-icon-btn"
                  aria-label="Zoom In"
                >
                  <Icon name="zoom-in" className="ks-icon ks-icon--md" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                  className="ks-icon-btn"
                  aria-label="Zoom Out"
                >
                  <Icon name="zoom-out" className="ks-icon ks-icon--md" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomScale(1)}
                  className="ks-icon-btn"
                  aria-label="Reset Zoom"
                >
                  <Icon name="rotate-ccw" className="ks-icon ks-icon--md" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIndex(null);
                    setZoomScale(1);
                  }}
                  className="ks-icon-btn"
                  aria-label="Close gallery viewer"
                >
                  <Icon name="x" className="ks-icon ks-icon--lg" />
                </button>
              </div>
            </div>

            {/* Image Canvas */}
            <div
              className={`bg-[#1C2014] overflow-auto flex items-center justify-center p-3 sm:p-6 ${
                selectedItem.photoOnly ? 'max-h-[82vh]' : 'max-h-[65vh]'
              }`}
            >
              <img
                src={selectedItem.image}
                alt={
                  selectedItem.photoOnly
                    ? `${selectedItem.categoryLabel} photo ${selectedIndex + 1}`
                    : selectedItem.title
                }
                width={1600}
                height={972}
                referrerPolicy="no-referrer"
                className={`${
                  selectedItem.photoOnly ? 'max-h-[75vh]' : 'max-h-[58vh]'
                } w-auto object-contain origin-center transition-transform duration-150 ${
                  zoomScale === 1
                    ? 'scale-100'
                    : zoomScale === 1.5
                      ? 'scale-150'
                      : zoomScale === 2
                        ? 'scale-[2]'
                        : 'scale-[2.5]'
                }`}
              />
            </div>

            {/* Caption & Actions Footer */}
            {!selectedItem.photoOnly && (
              <div className="p-5 sm:p-6 bg-[#F5F4EF] border-t border-[#292B27]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-heading font-semibold text-[#292B27]">
                    {selectedItem.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4A4D46]">{selectedItem.caption}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIndex(null);
                      setZoomScale(1);
                    }}
                    className="ks-btn ks-btn--subtle"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
