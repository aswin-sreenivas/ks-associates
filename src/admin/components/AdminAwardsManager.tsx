/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Certificates, Awards & Client Recommendations Manager
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  AwardCertificateItem,
  CERTIFICATES_AND_AWARDS,
  SCROLL_CLIENTS_AND_AWARDS,
} from '../../data/company';
import {
  CmsAwardDoc,
  deleteCmsAward,
  restoreCmsCollection,
  saveCmsAward,
  uploadImageToPermanentStorage,
} from '../../services/cmsService';
import { Icon } from '../../components/Icon';
import { ConfirmDialogState, ToastMessage, defaultCertImg } from '../types';

interface AdminAwardsManagerProps {
  awards: AwardCertificateItem[];
  cmsAwardIds: Set<string>;
  deletedAwardIds: Set<string>;
  cmsAwardsRaw: Map<string, CmsAwardDoc>;
  adminToken: string | null;
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  onRefreshCms: () => Promise<void>;
  onToast: (type: ToastMessage['type'], text: string) => void;
  onError: (err: unknown, fallbackMessage: string) => void;
  onRequestConfirm: (dialog: ConfirmDialogState) => void;
}

export const AdminAwardsManager: React.FC<AdminAwardsManagerProps> = ({
  awards,
  cmsAwardIds,
  deletedAwardIds,
  cmsAwardsRaw,
  adminToken,
  isBusy,
  setIsBusy,
  onRefreshCms,
  onToast,
  onError,
  onRequestConfirm,
}) => {
  const builtInAwardIds = useMemo(() => new Set(CERTIFICATES_AND_AWARDS.map((a) => a.id)), []);
  const formContainerRef = useRef<HTMLFormElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [showAwardForm, setShowAwardForm] = useState(false);
  const [editingAwardId, setEditingAwardId] = useState<string | null>(null);
  const [awardForm, setAwardForm] = useState({
    category: 'certificate' as 'award' | 'certificate' | 'testimonial',
    referenceCode: '',
    title: '',
    issuer: '',
    issuerNote: '',
    recipient: 'K S Associates',
    date: '2026',
    location: 'Kozhikode, Kerala',
    domain: '',
    image: defaultCertImg as string,
    pdfUrl: '',
    summary: '',
    quote: '',
    showInScroll: true,
  });

  const scrollToForm = () => {
    window.requestAnimationFrame(() => {
      formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const filteredAwards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return awards;
    return awards.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.issuer.toLowerCase().includes(q) ||
        a.referenceCode.toLowerCase().includes(q)
    );
  }, [awards, searchQuery]);

  const openNewAwardForm = () => {
    setEditingAwardId(null);
    setAwardForm({
      category: 'certificate',
      referenceCode: `CERT-KS-${new Date().getFullYear()}`,
      title: '',
      issuer: '',
      issuerNote: '',
      recipient: 'K S Associates',
      date: String(new Date().getFullYear()),
      location: 'Kozhikode, Kerala',
      domain: '',
      image: defaultCertImg,
      pdfUrl: '',
      summary: '',
      quote: '',
      showInScroll: true,
    });
    setShowAwardForm(true);
    scrollToForm();
  };

  const openEditAwardForm = (item: AwardCertificateItem) => {
    const raw = cmsAwardsRaw.get(item.id);
    setEditingAwardId(item.id);
    setAwardForm({
      category:
        item.category === 'award' || item.category === 'testimonial'
          ? item.category
          : 'certificate',
      referenceCode: item.referenceCode,
      title: item.title,
      issuer: item.issuer,
      issuerNote: item.issuerNote || '',
      recipient: item.recipient,
      date: item.date,
      location: item.location,
      domain: item.domain,
      image: item.image,
      pdfUrl: item.pdfUrl || '',
      summary: item.summary,
      quote: item.quote || '',
      showInScroll: raw
        ? raw.showInScroll
        : SCROLL_CLIENTS_AND_AWARDS.some((s) => s.id === item.id),
    });
    setShowAwardForm(true);
    scrollToForm();
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setIsBusy(true);
    try {
      const result = await uploadImageToPermanentStorage(adminToken, file);
      setAwardForm((prev) => ({ ...prev, image: result.url }));
      onToast('success', 'Certificate image uploaded permanently.');
    } catch (err) {
      onError(err, 'Unable to upload certificate image.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleAwardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    try {
      await saveCmsAward(adminToken || '', {
        id: editingAwardId || undefined,
        ...awardForm,
      });
      await onRefreshCms();
      setShowAwardForm(false);
      setEditingAwardId(null);
      onToast(
        'success',
        editingAwardId ? 'Certificate / award updated.' : 'New certificate / award published.'
      );
    } catch (err) {
      onError(err, 'Could not save certificate.');
    } finally {
      setIsBusy(false);
    }
  };

  const executeDeleteAward = async (awardId: string, resetOnly = false) => {
    const isBuiltIn = builtInAwardIds.has(awardId);
    if (resetOnly && !cmsAwardIds.has(awardId)) return;
    setIsBusy(true);
    try {
      await deleteCmsAward(adminToken || '', awardId, {
        hideBuiltIn: isBuiltIn && !resetOnly,
        resetOnly,
      });
      if (editingAwardId === awardId) {
        setShowAwardForm(false);
        setEditingAwardId(null);
      }
      await onRefreshCms();
      onToast(
        'success',
        resetOnly ? 'Record restored to built-in default.' : 'Certificate / award record deleted.'
      );
    } catch (err) {
      onError(err, 'Could not delete record.');
    } finally {
      setIsBusy(false);
    }
  };

  const confirmDeleteAward = (item: AwardCertificateItem) => {
    onRequestConfirm({
      title: 'Delete Certificate / Award',
      message: `Remove "${item.title}" from Certificates & Awards?`,
      confirmLabel: 'Confirm Delete',
      tone: 'danger',
      onConfirm: () => executeDeleteAward(item.id, false),
    });
  };

  const handleRestoreDefaults = async () => {
    setIsBusy(true);
    try {
      await restoreCmsCollection(adminToken || '', 'awards');
      await onRefreshCms();
      onToast('success', 'Removed built-in certificates restored.');
    } catch (err) {
      onError(err, 'Could not restore certificates.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#292B27]/12 rounded-[2px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search certificates & awards..."
          aria-label="Search certificates and awards"
          className="min-h-[44px] flex-1 max-w-sm px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
        />

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {deletedAwardIds.size > 0 && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleRestoreDefaults()}
              className="ks-btn ks-btn--subtle shrink-0"
            >
              Restore Removed ({deletedAwardIds.size})
            </button>
          )}
          <button
            type="button"
            onClick={openNewAwardForm}
            className="ks-btn ks-btn--olive shrink-0"
          >
            <Icon name="plus" className="ks-icon" />
            Add Certificate / Award
          </button>
        </div>
      </div>

      {showAwardForm && (
        <form
          ref={formContainerRef}
          onSubmit={handleAwardSubmit}
          className="bg-white border border-[#343A24]/25 rounded-[2px] p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#292B27]/10">
            <div>
              <h2 className="text-xl font-heading font-semibold text-[#343A24]">
                {editingAwardId ? 'Edit Certificate / Award' : 'Add Certificate, Award or Client Letter'}
              </h2>
              <p className="text-xs text-[#595B53]">
                Published credentials appear on the Credentials &amp; Awards page and Home scroll strip.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowAwardForm(false);
                setEditingAwardId(null);
              }}
              className="ks-btn ks-btn--subtle"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Category *</span>
              <select
                value={awardForm.category}
                onChange={(e) =>
                  setAwardForm({
                    ...awardForm,
                    category: e.target.value as 'award' | 'certificate' | 'testimonial',
                  })
                }
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
              >
                <option value="certificate">Work Certificate</option>
                <option value="award">Industry Award / Excellence</option>
                <option value="testimonial">Client Recommendation Letter</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Reference Code *</span>
              <input
                type="text"
                required
                maxLength={60}
                value={awardForm.referenceCode}
                onChange={(e) => setAwardForm({ ...awardForm, referenceCode: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Date / Year *</span>
              <input
                type="text"
                required
                maxLength={60}
                value={awardForm.date}
                onChange={(e) => setAwardForm({ ...awardForm, date: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27] md:col-span-2">
              <span>Document / Award Title *</span>
              <input
                type="text"
                required
                maxLength={160}
                value={awardForm.title}
                onChange={(e) => setAwardForm({ ...awardForm, title: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Issuing Authority / Client *</span>
              <input
                type="text"
                required
                maxLength={140}
                value={awardForm.issuer}
                onChange={(e) => setAwardForm({ ...awardForm, issuer: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Location *</span>
              <input
                type="text"
                required
                maxLength={120}
                value={awardForm.location}
                onChange={(e) => setAwardForm({ ...awardForm, location: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Project Domain *</span>
              <input
                type="text"
                required
                maxLength={180}
                value={awardForm.domain}
                onChange={(e) => setAwardForm({ ...awardForm, domain: e.target.value })}
                placeholder="e.g., Commercial Building RCC Execution"
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Recipient Name</span>
              <input
                type="text"
                maxLength={120}
                value={awardForm.recipient}
                onChange={(e) => setAwardForm({ ...awardForm, recipient: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-8 space-y-3">
              <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                <span>Certificate Scan URL or Upload Image *</span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={awardForm.image}
                    onChange={(e) => setAwardForm({ ...awardForm, image: e.target.value })}
                    className="flex-1 min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                  />
                  <label className="ks-btn ks-btn--subtle cursor-pointer shrink-0">
                    <Icon name="upload" className="ks-icon" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isBusy}
                      className="sr-only"
                      onChange={(e) => {
                        void handleImageUpload(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </label>

              <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                <span>Summary Description *</span>
                <textarea
                  required
                  rows={3}
                  maxLength={1500}
                  value={awardForm.summary}
                  onChange={(e) => setAwardForm({ ...awardForm, summary: e.target.value })}
                  className="w-full px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                />
              </label>

              <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                <span>Official Quote / Excerpt (Optional)</span>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={awardForm.quote}
                  onChange={(e) => setAwardForm({ ...awardForm, quote: e.target.value })}
                  className="w-full px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                />
              </label>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <span className="text-xs font-semibold text-[#292B27] block">Scan Preview</span>
              <div className="aspect-[16/10] bg-[#242918] rounded-[2px] overflow-hidden border border-[#292B27]/15">
                <img
                  src={awardForm.image}
                  alt="Certificate preview"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#292B27]/10">
            <label className="inline-flex items-center gap-2 text-xs text-[#292B27] cursor-pointer">
              <input
                type="checkbox"
                checked={awardForm.showInScroll}
                onChange={(e) => setAwardForm({ ...awardForm, showInScroll: e.target.checked })}
              />
              <span>Feature in Homepage Clients &amp; Awards scroll</span>
            </label>

            <button type="submit" disabled={isBusy} className="ks-btn ks-btn--olive">
              {isBusy
                ? 'Saving...'
                : editingAwardId
                  ? 'Save Changes'
                  : 'Publish Certificate / Award'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {filteredAwards.map((item) => {
          const isCustomOrOverridden = cmsAwardIds.has(item.id);
          return (
            <article
              key={item.id}
              className="bg-white border border-[#292B27]/12 rounded-[2px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <img
                  src={item.thumbnailWebp || item.image}
                  alt={item.title}
                  className="w-20 h-14 object-cover rounded-[2px] border border-[#292B27]/10 shrink-0 bg-[#242918]"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7D6326] font-semibold uppercase tracking-wider">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-numeric">{item.referenceCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.date}</span>
                    {isCustomOrOverridden && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#15803D]">Live CMS</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-heading font-semibold text-base text-[#292B27] truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#595B53] truncate">
                    {item.issuer} · {item.location}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditAwardForm(item)}
                  className="ks-btn ks-btn--subtle"
                >
                  <Icon name="edit" className="ks-icon" />
                  Edit
                </button>
                {isCustomOrOverridden && builtInAwardIds.has(item.id) && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void executeDeleteAward(item.id, true)}
                    className="ks-btn ks-btn--subtle"
                    title="Reset edits back to built-in default"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => confirmDeleteAward(item)}
                  className="min-h-[44px] px-3 py-2 border border-[#DC2626]/25 text-[#991B1B] hover:bg-[#FEF2F2] rounded-[2px] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Icon name="trash" className="ks-icon" />
                  Remove
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
