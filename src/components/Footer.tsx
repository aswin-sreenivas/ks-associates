/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Corporate Footer
 */

import React from 'react';
import { Logo } from './Logo';
import { Icon } from './Icon';
import { COMPANY_INFO, SERVICES } from '../data/company';
import { AppRoute, PageRoute, getRoutePath } from '../types/app';
import { preloadPageComponent } from '../utils/pageLoader';

interface FooterProps {
  onNavigate: (page: AppRoute, hashSection?: string) => void;
}

const FOOTER_NAV_ITEMS: ReadonlyArray<{ id: PageRoute; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'awards', label: 'Awards' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact Us' },
];

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="ks-footer">
      <div className="corporate-container">
        <div className="ks-footer-grid">
          <div>
            <Logo variant="light" size="md" showTagline={true} />
            <p className="ks-footer-about">
              {COMPANY_INFO.name} delivers multidisciplinary civil engineering, precision land surveying,
              and building construction solutions across Kerala, grounded in meticulous planning,
              structural integrity, and quality execution.
            </p>
          </div>

          <section aria-label="Services Links">
            <p className="ks-footer-heading">Primary Services</p>
            <ul className="ks-footer-list">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <a
                    href={getRoutePath('services', s.id)}
                    onMouseEnter={() => {
                      void preloadPageComponent('services');
                    }}
                    onFocus={() => {
                      void preloadPageComponent('services');
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('services', s.id);
                    }}
                    className="ks-footer-link"
                  >
                    <strong className="font-numeric text-[#C6A65B]">{s.number}</strong>
                    {s.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={getRoutePath('projects')}
                  onMouseEnter={() => {
                    void preloadPageComponent('projects');
                  }}
                  onFocus={() => {
                    void preloadPageComponent('projects');
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('projects');
                  }}
                  className="ks-footer-link"
                >
                  <Icon name="arrow-right" className="ks-icon ks-icon--gold" />
                  Selected Projects Archive
                </a>
              </li>
            </ul>
          </section>

          <nav aria-label="Footer Navigation">
            <p className="ks-footer-heading">Navigation</p>
            <ul className="ks-footer-list">
              {FOOTER_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={getRoutePath(item.id)}
                    onMouseEnter={() => {
                      void preloadPageComponent(item.id);
                    }}
                    onFocus={() => {
                      void preloadPageComponent(item.id);
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className="ks-footer-link"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="ks-footer-heading">Office</p>
            <address className="ks-footer-addr">
              <a
                href={`https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
                  COMPANY_INFO.whatsappMessage
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ks-footer-contact-item"
              >
                <Icon name="whatsapp" className="ks-icon ks-icon--md text-[#25D366]" />
                <span>
                  <span className="ks-footer-label">WhatsApp</span>
                  <strong className="font-numeric text-[#25D366]">{COMPANY_INFO.displayWhatsApp}</strong>
                </span>
              </a>

              <a href={`mailto:${COMPANY_INFO.email}`} className="ks-footer-contact-item">
                <Icon name="mail" className="ks-icon ks-icon--gold" />
                <span className="break-all">
                  <span className="ks-footer-label">Email</span>
                  {COMPANY_INFO.email}
                </span>
              </a>

              <div className="ks-footer-contact-item">
                <Icon name="map-pin" className="ks-icon ks-icon--gold" />
                <p>
                  <span className="ks-footer-label">Address</span>
                  {COMPANY_INFO.address.line1}, {COMPANY_INFO.address.landmark}
                  <br />
                  {COMPANY_INFO.address.postOffice}, {COMPANY_INFO.address.city} – {COMPANY_INFO.address.pincode}
                  <br />
                  {COMPANY_INFO.address.state}, {COMPANY_INFO.address.country}
                </p>
              </div>
            </address>
          </div>
        </div>

        <div className="ks-footer-bottom">
          <p className="flex flex-wrap items-center gap-1.5">
            <span>
              © {currentYear} <strong className="text-white">K S Associates</strong>. All rights reserved. Engineering Construction &amp; Surveying.
            </span>
          </p>
          <p className="ks-footer-legal">
            <span>GSTIN: {COMPANY_INFO.gstin}</span>
            <span aria-hidden="true">·</span>
            <span>Feroke, Calicut, Kerala</span>
            <span aria-hidden="true">·</span>
            <span>
              Website built by <strong className="text-[#C6A65B]">ShadowStack.web</strong>
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onMouseEnter={() => {
                void preloadPageComponent('admin');
              }}
              onFocus={() => {
                void preloadPageComponent('admin');
              }}
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center justify-center min-w-[28px] min-h-[28px] text-white/40 hover:text-[#C6A65B] transition-colors rounded-[2px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A65B]"
              aria-label="Administrator Portal Login"
              title="Admin Access"
            >
              <Icon name="lock" className="w-3.5 h-3.5" />
            </button>
          </p>
        </div>
      </div>
    </footer>
  );
};
