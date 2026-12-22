/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates Official Brand Logo
 */

import React from 'react';

const OFFICIAL_LOGO_PATH = '/assets/aistudio/Dark_Olive_Compass_Engineering_Logo_4658eaa5.png';
const OFFICIAL_LOGO_WEBP_PATH = '/assets/aistudio/ks_logo.webp';

interface LogoProps {
  variant?: 'light' | 'dark' | 'gold';
  className?: string;
  showTagline?: boolean;
  taglineTitle?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'dark',
  className = '',
  showTagline = true,
  taglineTitle = 'Engineering Construction & Surveying',
  size = 'md',
}) => {
  const isLight = variant === 'light';
  const sizeClass = size === 'sm' ? 'ks-logo__img--sm' : size === 'lg' ? 'ks-logo__img--lg' : '';

  return (
    <span className={`ks-logo ${className}`.trim()}>
      <picture className="shrink-0">
        <source srcSet={OFFICIAL_LOGO_WEBP_PATH} type="image/webp" />
        <img
          src={OFFICIAL_LOGO_PATH}
          alt="K S Associates – Official Logo"
          width={560}
          height={194}
          decoding="async"
          className={`ks-logo__img ${sizeClass} ${isLight ? 'ks-logo__img--invert' : ''}`.trim()}
        />
      </picture>

      {showTagline && (
        <span className="ks-logo__meta">
          <span className={`ks-logo__title ${isLight ? '' : 'ks-logo__title--dark'}`.trim()}>
            {taglineTitle}
          </span>
          <span className={`ks-logo__sub ${isLight ? '' : 'ks-logo__sub--dark'}`.trim()}>
            Feroke · Calicut, Kerala
          </span>
        </span>
      )}
    </span>
  );
};
