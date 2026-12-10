/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Corporate Contact & Consultation Desk
 */

import React, { useEffect, useRef, useState } from 'react';
import { COMPANY_INFO } from '../data/company';
import { WhatsAppDirectDesk } from '../components/WhatsAppDirectDesk';
import { Icon } from '../components/Icon';

export const Contact: React.FC = () => {
  const mapEmbedUrl = `https://www.google.com/maps?q=${COMPANY_INFO.coordinates.lat},${COMPANY_INFO.coordinates.lng}&z=17&hl=en&output=embed`;
  const [shouldLoadMap, setShouldLoadMap] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (shouldLoadMap) return;
    const target = mapContainerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setShouldLoadMap(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [shouldLoadMap]);

  return (
    <div className="ks-page-wrap">
      <section className="ks-page-header">
        <div className="corporate-container">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light">Engineering Consultation &amp; Desk</span>
            <h1 className="ks-page-header__title">Contact Us</h1>
            <p className="ks-page-header__desc">
              Reach our engineering office in Feroke, Kozhikode (Calicut) for building construction services, RCC structural works, or Total Station and DGPS land surveying across Kerala.
            </p>
          </div>
        </div>
      </section>

      <div className="corporate-container ks-stack">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12">
          <div className="lg:col-span-5 space-y-4 sm:space-y-6">
            <div>
              <span className="ks-kicker">Official Registered Office</span>
              <h2 className="font-fancy-entry font-bold text-lg sm:text-2xl leading-tight text-[#343A24] mt-1">{COMPANY_INFO.fullName}</h2>
              <p className="ks-kicker ks-kicker--compact mt-1">{COMPANY_INFO.tagline}</p>
            </div>

            <div className="space-y-2.5 sm:space-y-3.5">
              <div className="p-3 sm:p-4 bg-white rounded-[2px] border border-[#292B27]/10 flex items-start gap-3 sm:gap-4">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-[2px] bg-[#25D366] text-white flex items-center justify-center shrink-0">
                  <Icon name="message-square" className="ks-icon ks-icon--md" />
                </div>
                <div>
                  <span className="ks-card__note uppercase">WhatsApp (Official Desk)</span>
                  <a
                    href={`https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
                      COMPANY_INFO.whatsappMessage
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex items-center text-sm sm:text-base font-numeric font-bold text-[#292B27] hover:text-[#15803D]"
                  >
                    {COMPANY_INFO.displayWhatsApp}
                  </a>
                  <p className="text-xs text-[#595B53]">
                    Instant messaging for drawings, site surveys, and quotes.
                  </p>
                </div>
              </div>

              <div className="p-3 sm:p-4 bg-white rounded-[2px] border border-[#292B27]/10 flex items-start gap-3 sm:gap-4">
                <div className="ks-index-badge">
                  <Icon name="mail" className="ks-icon ks-icon--md" />
                </div>
                <div className="min-w-0 overflow-hidden">
                  <span className="ks-card__note uppercase">Official Email</span>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="min-h-[44px] flex items-center text-sm font-semibold text-[#292B27] hover:text-[#7D6326] break-all"
                  >
                    {COMPANY_INFO.email}
                  </a>
                  <p className="text-xs text-[#595B53]">
                    Send tender documents, architectural CAD files, and enquiries.
                  </p>
                </div>
              </div>

              <div className="p-3 sm:p-4 bg-white rounded-[2px] border border-[#292B27]/10 flex items-start gap-3 sm:gap-4">
                <div className="ks-index-badge">
                  <Icon name="map-pin" className="ks-icon ks-icon--md" />
                </div>
                <div>
                  <span className="ks-card__note uppercase">Office Location</span>
                  <address className="not-italic text-xs sm:text-sm text-[#292B27] leading-relaxed font-medium mt-1">
                    {COMPANY_INFO.address.line1}, {COMPANY_INFO.address.landmark}
                    <br />
                    {COMPANY_INFO.address.postOffice}, {COMPANY_INFO.address.city} – {COMPANY_INFO.address.pincode}
                    <br />
                    <span className="text-[#595B53] font-normal">
                      {COMPANY_INFO.address.state}, {COMPANY_INFO.address.country}
                    </span>
                  </address>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white p-4 sm:p-10 rounded-[2px] border border-[#292B27]/12 space-y-4 sm:space-y-6">
            <div>
              <span className="ks-kicker">Direct WhatsApp Consultation</span>
              <h2 className="ks-heading-lg mt-1">Send Project Enquiry via WhatsApp</h2>
              <p className="text-xs sm:text-sm text-[#595B53] mt-1">
                Fill in your project details below to prepare a structured engineering brief and connect directly with our team on WhatsApp.
              </p>
            </div>

            <WhatsAppDirectDesk variant="page" />
          </div>
        </div>

        <section className="bg-white rounded-[2px] overflow-hidden border border-[#292B27]/10 space-y-3 sm:space-y-4 p-3 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#292B27]/8">
            <div>
              <h2 className="ks-heading-md">Office Location Map</h2>
              <p className="text-xs text-[#595B53]">
                {COMPANY_INFO.address.landmark}, Feroke, Calicut, {COMPANY_INFO.address.state} – {COMPANY_INFO.address.pincode}
              </p>
            </div>
            <a
              href={COMPANY_INFO.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ks-link-action ks-link-action--gold"
            >
              Open in Google Maps
              <Icon name="external-link" />
            </a>
          </div>

          <div
            ref={mapContainerRef}
            className="w-full h-56 sm:h-96 rounded-[2px] overflow-hidden bg-[#F5F4EF] border border-[#292B27]/10 relative"
          >
            {shouldLoadMap ? (
              <iframe
                title="K S Associates Office Location Map"
                src={mapEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-[#F5F4EF]">
                <div className="w-11 h-11 rounded-[2px] bg-[#343A24] text-[#C6A65B] flex items-center justify-center">
                  <Icon name="map-pin" className="ks-icon ks-icon--lg" />
                </div>
                <div className="space-y-1 max-w-md">
                  <p className="text-sm font-heading font-semibold text-[#343A24]">
                    {COMPANY_INFO.address.landmark}, Feroke, Calicut
                  </p>
                  <p className="text-xs text-[#595B53] font-numeric">
                    {COMPANY_INFO.coordinates.lat.toFixed(6)}° N, {COMPANY_INFO.coordinates.lng.toFixed(6)}° E · PIN {COMPANY_INFO.address.pincode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShouldLoadMap(true)}
                  className="ks-btn ks-btn--olive"
                >
                  <Icon name="map-pin" className="ks-icon" />
                  Load Interactive Map
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
