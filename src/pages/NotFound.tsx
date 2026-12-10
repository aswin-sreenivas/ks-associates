/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – 404 Page Not Found View
 */

import React from 'react';
import { PageRoute, getRoutePath } from '../types/app';
import { Icon } from '../components/Icon';

interface NotFoundProps {
  onNavigate?: (page: PageRoute) => void;
}

export const NotFound: React.FC<NotFoundProps> = ({ onNavigate }) => {
  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    page: PageRoute
  ) => {
    if (onNavigate) {
      event.preventDefault();
      onNavigate(page);
    }
  };

  return (
    <div className="ks-page-wrap">
      <section className="ks-page-header">
        <div className="corporate-container">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light inline-flex items-center gap-2">
              <Icon name="compass" className="ks-icon ks-icon--md ks-icon--gold" />
              Error 404 · Route Unavailable
            </span>
            <h1 className="ks-page-header__title">Page Not Found</h1>
            <p className="ks-page-header__desc">
              The page or project link you requested could not be found on K S Associates.
            </p>
          </div>
        </div>
      </section>

      <div className="corporate-container">
        <section className="max-w-2xl ks-card p-8 sm:p-10 space-y-6">
          <div className="ks-stack-sm">
            <h2 className="ks-heading-md">Where would you like to go next?</h2>
            <p className="ks-lead">
              The URL may have changed or been mistyped. Return to our homepage to explore our construction and land surveying services, or reach our engineering office directly.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={getRoutePath('home')}
              onClick={(e) => handleLinkClick(e, 'home')}
              className="ks-btn ks-btn--olive"
            >
              <Icon name="home" className="ks-icon ks-icon--md" />
              Back to Home
            </a>

            <a
              href={getRoutePath('contact')}
              onClick={(e) => handleLinkClick(e, 'contact')}
              className="ks-btn ks-btn--subtle"
            >
              <Icon name="mail" className="ks-icon ks-icon--md ks-icon--gold" />
              Contact Our Office
            </a>

            <a
              href={getRoutePath('projects')}
              onClick={(e) => handleLinkClick(e, 'projects')}
              className="ks-link-action"
            >
              <Icon name="arrow-left" className="ks-icon ks-icon--md" />
              View Projects
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
