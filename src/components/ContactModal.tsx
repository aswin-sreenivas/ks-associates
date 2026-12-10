/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Corporate Contact Modal
 */

import React, { useId, useRef } from 'react';
import { WhatsAppDirectDesk } from './WhatsAppDirectDesk';
import { ServiceCategory } from '../types/app';
import { useDialogBehavior } from '../hooks/useDialogBehavior';
import { Icon } from './Icon';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: ServiceCategory | '';
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  defaultService,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialogBehavior(isOpen, onClose, modalRef);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 flex items-start justify-center p-4"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto w-full max-w-xl bg-[#F5F4EF] rounded-[3px] border border-[#292B27]/20 shadow-2xl overflow-hidden focus:outline-none"
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#343A24] text-white border-b border-[#C6A65B]/20">
          <div>
            <h2 id={titleId} className="font-heading text-lg sm:text-xl font-semibold text-white">
              Direct WhatsApp Consultation
            </h2>
            <p className="ks-kicker ks-kicker--light ks-kicker--compact">
              K S Associates · Instant Engineering Brief
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ks-icon-btn"
            aria-label="Close dialog"
          >
            <Icon name="x" className="ks-icon ks-icon--lg" />
          </button>
        </div>

        <div className="p-5 sm:p-6 max-h-[84vh] overflow-y-auto">
          <WhatsAppDirectDesk defaultService={defaultService} variant="modal" />
        </div>
      </div>
    </div>
  );
};
