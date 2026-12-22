/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Corporate Navigation Bar
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Logo } from './Logo';
import { Icon } from './Icon';
import { COMPANY_INFO } from '../data/company';
import { AppRoute, PageRoute, getRoutePath } from '../types/app';
import { useDialogBehavior } from '../hooks/useDialogBehavior';
import { preloadPageComponent } from '../utils/pageLoader';

interface NavbarProps {
  currentPage: AppRoute;
  onNavigate: (page: PageRoute, hashSection?: string) => void;
  onOpenContactModal?: () => void;
}

const NAV_LINKS: ReadonlyArray<{ id: PageRoute; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'awards', label: 'Awards' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact Us' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onOpenContactModal,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  useDialogBehavior(isMobileMenuOpen, closeMobileMenu, drawerRef);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (pageId: PageRoute) => {
    onNavigate(pageId);
    setIsMobileMenuOpen(false);
  };

  const isTransparent = !isScrolled && currentPage === 'home';

  return (
    <>
      <header className={`ks-navbar ${isTransparent ? 'ks-navbar--hero' : 'ks-navbar--solid'}`}>
        <div className="corporate-container ks-navbar-row">
          <a
            href={getRoutePath('home')}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="ks-brand-trigger"
            aria-label="K S Associates – Return to Homepage"
          >
            <Logo
              variant="light"
              size="md"
              showTagline={true}
              taglineTitle="Engineering Construction"
            />
          </a>

          <nav aria-label="Primary Navigation" className="ks-nav-desktop">
            {NAV_LINKS.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <a
                  key={link.id}
                  href={getRoutePath(link.id)}
                  onMouseEnter={() => {
                    void preloadPageComponent(link.id);
                  }}
                  onFocus={() => {
                    void preloadPageComponent(link.id);
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`ks-nav-link ${isActive ? 'ks-nav-link--active' : ''}`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="ks-mobile-controls">
            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="ks-icon-btn ks-icon-btn--gold"
              aria-label={`Call K S Associates on ${COMPANY_INFO.displayPhone}`}
              title={`Call ${COMPANY_INFO.displayPhone}`}
            >
              <Icon name="phone" className="ks-icon ks-icon--lg" />
            </a>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls={isMobileMenuOpen ? 'mobile-nav-drawer' : undefined}
              className="ks-icon-btn"
              aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Navigation Menu'}
            >
              <Icon name={isMobileMenuOpen ? 'x' : 'menu'} className="ks-icon ks-icon--lg" />
            </button>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 lg:hidden"
          onClick={closeMobileMenu}
        >
          <div
            id="mobile-nav-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="fixed top-0 right-0 w-[85%] max-w-sm h-full bg-[#343A24] text-white p-6 shadow-xl flex flex-col justify-between border-l border-[#C6A65B]/20 overflow-y-auto focus:outline-none"
          >
            <div>
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/10">
                <Logo variant="light" size="sm" showTagline={false} />
                <button
                  type="button"
                  onClick={closeMobileMenu}
                  className="ks-icon-btn"
                  aria-label="Close navigation"
                >
                  <Icon name="x" className="ks-icon ks-icon--lg" />
                </button>
              </div>

              <nav aria-label="Mobile Menu Links" className="space-y-1">
                {NAV_LINKS.map((link) => {
                  const isActive = currentPage === link.id;
                  return (
                    <a
                      key={link.id}
                      href={getRoutePath(link.id)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(link.id);
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`min-h-[44px] flex items-center w-full text-left text-base font-heading py-3 transition-colors border-b border-white/5 ${
                        isActive
                          ? 'text-[#C6A65B] font-semibold pl-3 border-l-2 border-l-[#C6A65B]'
                          : 'text-white/90 hover:text-white'
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </nav>
            </div>

            <div className="pt-6 border-t border-white/10 space-y-3 text-xs text-white/80">
              <p>
                <strong className="text-white block mb-0.5">Office Location:</strong>
                {COMPANY_INFO.address.line1}, {COMPANY_INFO.address.landmark}
                <br />
                {COMPANY_INFO.address.city} – {COMPANY_INFO.address.pincode}
              </p>

              <div className="space-y-1">
                <a href={`tel:${COMPANY_INFO.phone}`} className="min-h-[44px] flex items-center gap-2 text-[#C6A65B]">
                  <Icon name="phone" className="ks-icon ks-icon--md" />
                  Call: <strong className="font-numeric text-white">{COMPANY_INFO.displayPhone}</strong>
                </a>
                <a
                  href={`https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
                    COMPANY_INFO.whatsappMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] flex items-center gap-2 text-[#25D366]"
                >
                  <Icon name="message-square" className="ks-icon ks-icon--md" />
                  <strong className="font-semibold">Message on WhatsApp</strong>
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  if (onOpenContactModal) {
                    onOpenContactModal();
                  } else {
                    handleNavClick('contact');
                  }
                }}
                className="ks-btn ks-btn--gold w-full"
              >
                Discuss Your Project
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
