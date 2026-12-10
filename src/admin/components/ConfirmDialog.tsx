/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Accessible Confirmation Modal for Admin CMS Actions
 */

import React, { useId, useRef } from 'react';
import { useDialogBehavior } from '../../hooks/useDialogBehavior';
import { Icon } from '../../components/Icon';
import { ConfirmDialogState } from '../types';

interface ConfirmDialogProps {
  dialog: ConfirmDialogState | null;
  isBusy?: boolean;
  onClose: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  dialog,
  isBusy = false,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useDialogBehavior(Boolean(dialog), () => {
    if (!isBusy) onClose();
  }, modalRef);

  if (!dialog) return null;

  const isDanger = dialog.tone !== 'neutral';

  const handleConfirm = async () => {
    await dialog.onConfirm();
    onClose();
  };

  return (
    <div
      onClick={() => {
        if (!isBusy) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white border border-[#292B27]/20 rounded-[3px] shadow-2xl overflow-hidden focus:outline-none"
      >
        <div className="px-5 py-4 bg-[#343A24] text-white flex items-center justify-between border-b border-[#C6A65B]/25">
          <div className="flex items-center gap-2.5">
            <Icon
              name={isDanger ? 'trash' : 'shield-check'}
              className="ks-icon ks-icon--md ks-icon--gold"
            />
            <h2 id={titleId} className="text-base font-heading font-semibold text-white">
              {dialog.title}
            </h2>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="text-white/75 hover:text-white p-1 rounded-[2px]"
          >
            <Icon name="x" className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <p id={descId} className="text-sm text-[#4A4D46] leading-relaxed">
            {dialog.message}
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#292B27]/10">
            <button
              type="button"
              disabled={isBusy}
              onClick={onClose}
              className="ks-btn ks-btn--subtle"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleConfirm()}
              className={`min-h-[44px] px-4 py-2 rounded-[2px] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 ${
                isDanger
                  ? 'bg-[#991B1B] hover:bg-[#7F1D1D] text-white'
                  : 'bg-[#343A24] hover:bg-[#242918] text-[#C6A65B]'
              }`}
            >
              <Icon name={isDanger ? 'trash' : 'check'} className="w-3.5 h-3.5" />
              <span>{isBusy ? 'Processing...' : dialog.confirmLabel || 'Confirm Delete'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
