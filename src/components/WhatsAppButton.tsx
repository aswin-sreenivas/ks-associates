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
    <aside aria-label="Direct Call and WhatsApp contact" className="ks-wa-float">
      <a
        href={`tel:${COMPANY_INFO.phone}`}
        className="w-12 h-12 rounded-full bg-[#343A24] text-[#C6A65B] border border-[#C6A65B]/45 hover:bg-[#242918] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.25)] transition-colors focus-visible:outline-2 focus-visible:outline-[#343A24] focus-visible:outline-offset-2"
        aria-label={`Call K S Associates (${COMPANY_INFO.displayPhone})`}
        title={`Call: ${COMPANY_INFO.displayPhone}`}
      >
        <Icon name="phone" className="ks-icon ks-icon--lg" />
      </a>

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
