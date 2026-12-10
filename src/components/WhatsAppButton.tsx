/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Floating WhatsApp Enquiry Button
 */

import React from 'react';
import { COMPANY_INFO } from '../data/company';
import { Icon } from './Icon';

export const WhatsAppButton: React.FC = () => {
  const encodedMsg = encodeURIComponent(COMPANY_INFO.whatsappMessage);
  const whatsappUrl = `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodedMsg}`;

  return (
    <aside aria-label="Direct WhatsApp contact" className="ks-wa-float">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="ks-wa-float__btn"
        aria-label={`Chat on WhatsApp with K S Associates (${COMPANY_INFO.displayWhatsApp})`}
        title={`WhatsApp: ${COMPANY_INFO.displayWhatsApp}`}
      >
        <Icon name="whatsapp" className="ks-icon ks-icon--lg" />
      </a>
    </aside>
  );
};
