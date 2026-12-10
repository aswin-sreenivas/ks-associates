/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Multi-Photo Gallery Management with Previews, Metadata Editing & Permanent Upload
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ProjectItem } from '../../data/company';
import { GalleryCategory, GalleryItem, buildBuiltInGalleryItems } from '../../utils/galleryData';
import {
  deleteCmsGalleryPhoto,
  restoreCmsCollection,
  saveCmsGalleryPhoto,
  uploadImageToPermanentStorage,
} from '../../services/cmsService';
import { Icon } from '../../components/Icon';
import { ConfirmDialogState, ToastMessage, defaultConstructionImg } from '../types';

interface AdminGalleryManagerProps {
  galleryItems: GalleryItem[];
  projects: ProjectItem[];
  cmsGalleryIds: Set<string>;
  deletedGalleryIds: Set<string>;
  adminToken: string | null;
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  onRefreshCms: () => Promise<void>;
  onToast: (type: ToastMessage['type'], text: string) => void;
  onError: (err: unknown, fallbackMessage: string) => void;
  onRequestConfirm: (dialog: ConfirmDialogState) => void;
}

interface QueuedPhoto {
  localId: string;
  file: File;
  previewUrl: string;
  title: string;
  category: 'elevations' | 'plans' | 'fieldwork';
  categoryLabel: string;
  location: string;
  caption: string;
  linkedProjectId: string;
}

const DEFAULT_LABELS: Record<'elevations' | 'plans' | 'fieldwork', string> = {
  elevations: '3D Elevation',
  plans: 'CAD Floor Plan',
  fieldwork: 'Site Execution',
};

export const AdminGalleryManager: React.FC<AdminGalleryManagerProps> = ({
  galleryItems,
  projects,
  cmsGalleryIds,
  deletedGalleryIds,
  adminToken,
  isBusy,
  setIsBusy,
  onRefreshCms,
  onToast,
  onError,
  onRequestConfirm,
}) => {
  const builtInGalleryIds = useMemo(
    () => new Set(buildBuiltInGalleryItems(projects).map((g) => g.id)),
    [projects]
  );

  const formRef = useRef<HTMLFormElement | null>(null);
  const queuedUrlsRef = useRef<string[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<GalleryCategory>('all');

  // Batch upload queue with pre-upload previews
  const [uploadQueue, setUploadQueue] = useState<QueuedPhoto[]>([]);
  const [batchProgressText, setBatchProgressText] = useState<string | null>(null);

  // Single photo add/edit form
  const [showSingleForm, setShowSingleForm] = useState(false);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [singleUploadProgress, setSingleUploadProgress] = useState<number | null>(null);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'fieldwork' as 'elevations' | 'plans' | 'fieldwork',
    categoryLabel: 'Site Supervision',
    location: 'Feroke, Calicut, Kerala',
    caption: '',
    image: defaultConstructionImg as string,
    linkedProjectId: '',
  });

  useEffect(() => {
    queuedUrlsRef.current = uploadQueue.map((q) => q.previewUrl);
  }, [uploadQueue]);

  useEffect(() => {
    return () => {
      for (const url of queuedUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const filteredGallery = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return galleryItems.filter((g) => {
      const matchesCat = categoryFilter === 'all' || g.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.categoryLabel.toLowerCase().includes(q) ||
        g.location.toLowerCase().includes(q) ||
        g.caption.toLowerCase().includes(q)
      );
    });
  }, [galleryItems, searchQuery, categoryFilter]);

  const handleQueueFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newItems: QueuedPhoto[] = Array.from(files).map((file, idx) => {
      const baseTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      return {
        localId: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        title: baseTitle.length >= 2 ? baseTitle.slice(0, 120) : `Site Photo ${idx + 1}`,
        category: 'fieldwork',
        categoryLabel: 'Site Execution',
        location: 'Feroke, Calicut, Kerala',
        caption: baseTitle.length >= 2 ? `${baseTitle} — K S Associates engineering documentation.` : 'K S Associates architectural & site photo.',
        linkedProjectId: '',
      };
    });
    setUploadQueue((prev) => [...prev, ...newItems]);
  };

  const updateQueueItem = (localId: string, patch: Partial<QueuedPhoto>) => {
    setUploadQueue((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
    );
  };

  const removeQueueItem = (localId: string) => {
    setUploadQueue((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((i) => i.localId !== localId);
    });
  };

  const handlePublishBatchQueue = async () => {
    if (uploadQueue.length === 0) return;
    setIsBusy(true);
    let publishedCount = 0;

    try {
      for (let i = 0; i < uploadQueue.length; i++) {
        const item = uploadQueue[i];
        setBatchProgressText(
          `Uploading ${i + 1} of ${uploadQueue.length} (${item.title}) — 0%`
        );
        const uploaded = await uploadImageToPermanentStorage(adminToken, item.file, (pct) => {
          setBatchProgressText(
            `Uploading ${i + 1} of ${uploadQueue.length} (${item.title}) — ${pct}%`
          );
        });

        await saveCmsGalleryPhoto(adminToken || '', {
          title: item.title,
          category: item.category,
          categoryLabel: item.categoryLabel,
          location: item.location,
          caption: item.caption,
          image: uploaded.url,
          linkedProjectId: item.linkedProjectId,
        });

        URL.revokeObjectURL(item.previewUrl);
        publishedCount++;
      }

      setUploadQueue([]);
      await onRefreshCms();
      onToast(
        'success',
        `${publishedCount} photo${publishedCount > 1 ? 's' : ''} uploaded and published to Gallery.`
      );
    } catch (err) {
      if (publishedCount > 0) {
        setUploadQueue((prev) => prev.slice(publishedCount));
        await onRefreshCms();
      }
      onError(err, 'Unable to finish uploading gallery queue.');
    } finally {
      setBatchProgressText(null);
      setIsBusy(false);
    }
  };

  const openNewSingleForm = () => {
    setEditingGalleryId(null);
    setGalleryForm({
      title: '',
      category: 'fieldwork',
      categoryLabel: 'Site Supervision',
      location: 'Feroke, Calicut, Kerala',
      caption: '',
      image: defaultConstructionImg,
      linkedProjectId: projects[0]?.id || '',
    });
    setShowSingleForm(true);
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const openEditGalleryForm = (item: GalleryItem) => {
    setEditingGalleryId(item.id);
    setGalleryForm({
      title: item.title,
      category: item.category,
      categoryLabel: item.categoryLabel,
      location: item.location,
      caption: item.caption,
      image: item.image,
      linkedProjectId: item.linkedProjectId || '',
    });
    setShowSingleForm(true);
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleSingleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setIsBusy(true);
    setSingleUploadProgress(0);
    try {
      const result = await uploadImageToPermanentStorage(adminToken, file, (pct) =>
        setSingleUploadProgress(pct)
      );
      setGalleryForm((prev) => ({ ...prev, image: result.url }));
      onToast('success', 'Photo uploaded permanently and ready to save.');
    } catch (err) {
      onError(err, 'Unable to upload gallery photo.');
    } finally {
      setSingleUploadProgress(null);
      setIsBusy(false);
    }
  };

  const handleSingleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    try {
      await saveCmsGalleryPhoto(adminToken || '', {
        id: editingGalleryId || undefined,
        ...galleryForm,
      });
      await onRefreshCms();
      setShowSingleForm(false);
      setEditingGalleryId(null);
      onToast(
        'success',
        editingGalleryId ? 'Gallery photo updated.' : 'New photo published to Gallery.'
      );
    } catch (err) {
      onError(err, 'Could not save gallery photo.');
    } finally {
      setIsBusy(false);
    }
  };

  const executeDeleteGallery = async (photoId: string, resetOnly = false) => {
    const isBuiltIn = !cmsGalleryIds.has(photoId) || builtInGalleryIds.has(photoId);
    if (resetOnly && !cmsGalleryIds.has(photoId)) return;
    setIsBusy(true);
    try {
      await deleteCmsGalleryPhoto(adminToken || '', photoId, {
        hideBuiltIn: isBuiltIn && !resetOnly,
        resetOnly,
      });
      if (editingGalleryId === photoId) {
        setShowSingleForm(false);
        setEditingGalleryId(null);
      }
      await onRefreshCms();
      onToast(
        'success',
        resetOnly ? 'Gallery photo restored to built-in plate.' : 'Gallery photo removed.'
      );
    } catch (err) {
      onError(err, 'Could not delete photo.');
    } finally {
      setIsBusy(false);
    }
  };

  const confirmDeleteGallery = (item: GalleryItem) => {
    onRequestConfirm({
      title: 'Delete Gallery Photo',
      message: `Remove "${item.title}" from the Engineering Gallery?`,
      confirmLabel: 'Confirm Delete',
      tone: 'danger',
      onConfirm: () => executeDeleteGallery(item.id, false),
    });
  };

  const handleRestoreDefaults = async () => {
    setIsBusy(true);
    try {
      await restoreCmsCollection(adminToken || '', 'gallery');
      await onRefreshCms();
      onToast('success', 'Removed built-in gallery photos restored.');
    } catch (err) {
      onError(err, 'Could not restore gallery.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-[#292B27]/12 rounded-[2px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search gallery by title, location, caption..."
            aria-label="Search gallery images"
            className="min-h-[44px] flex-1 max-w-sm px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
          />
          <select
            aria-label="Filter gallery by section"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as GalleryCategory)}
            className="min-h-[44px] px-3 py-2 bg-white border border-[#292B27]/20 rounded-[2px] text-sm text-[#292B27]"
          >
            <option value="all">All Sections ({galleryItems.length})</option>
            <option value="elevations">3D Elevations</option>
            <option value="plans">CAD &amp; Site Plans</option>
            <option value="fieldwork">Site &amp; Survey</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {deletedGalleryIds.size > 0 && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleRestoreDefaults()}
              className="ks-btn ks-btn--subtle shrink-0"
            >
              Restore Removed ({deletedGalleryIds.size})
            </button>
          )}
          <label className="ks-btn ks-btn--olive cursor-pointer shrink-0">
            <Icon name="upload" className="ks-icon" />
            <span>Upload Multiple Photos</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={isBusy}
              className="sr-only"
              onChange={(e) => {
                handleQueueFilesSelected(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            onClick={openNewSingleForm}
            className="ks-btn ks-btn--subtle shrink-0"
          >
            <Icon name="plus" className="ks-icon" />
            Add by URL / Single
          </button>
        </div>
      </div>

      {/* Multi-Photo Upload Staging Queue with Previews Before Uploading */}
      {uploadQueue.length > 0 && (
        <div className="bg-white border border-[#343A24]/30 rounded-[2px] p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#292B27]/10">
            <div>
              <h2 className="text-lg font-heading font-semibold text-[#343A24]">
                Pre-Upload Photo Staging ({uploadQueue.length} selected)
              </h2>
              <p className="text-xs text-[#595B53]">
                Review image previews, set titles, categories, and descriptions before uploading permanently.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  for (const item of uploadQueue) {
                    URL.revokeObjectURL(item.previewUrl);
                  }
                  setUploadQueue([]);
                }}
                className="ks-btn ks-btn--subtle"
              >
                Clear Queue
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handlePublishBatchQueue()}
                className="ks-btn ks-btn--gold"
              >
                <Icon name="upload" className="ks-icon" />
                {isBusy ? 'Uploading...' : `Upload & Publish All (${uploadQueue.length})`}
              </button>
            </div>
          </div>

          {batchProgressText && (
            <div className="p-3 bg-[#FAF8F2] border border-[#C6A65B]/50 rounded-[2px] text-xs font-medium text-[#343A24]">
              {batchProgressText}
            </div>
          )}

          <div className="space-y-4">
            {uploadQueue.map((item) => (
              <div
                key={item.localId}
                className="p-4 bg-[#FAF9F5] border border-[#292B27]/12 rounded-[2px] grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-3 space-y-2">
                  <div className="aspect-[16/10] bg-[#242918] rounded-[2px] overflow-hidden border border-[#292B27]/15">
                    <img
                      src={item.previewUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#595B53]">
                    <span className="truncate">{item.file.name}</span>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => removeQueueItem(item.localId)}
                      className="text-[#991B1B] font-semibold hover:underline shrink-0 ml-2"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <label className="space-y-1 text-xs font-semibold text-[#292B27]">
                    <span>Title *</span>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={item.title}
                      onChange={(e) => updateQueueItem(item.localId, { title: e.target.value })}
                      className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-xs"
                    />
                  </label>

                  <label className="space-y-1 text-xs font-semibold text-[#292B27]">
                    <span>Section *</span>
                    <select
                      value={item.category}
                      onChange={(e) => {
                        const cat = e.target.value as 'elevations' | 'plans' | 'fieldwork';
                        updateQueueItem(item.localId, {
                          category: cat,
                          categoryLabel: DEFAULT_LABELS[cat],
                        });
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-xs"
                    >
                      <option value="fieldwork">Site &amp; Survey Fieldwork</option>
                      <option value="elevations">3D Elevations</option>
                      <option value="plans">CAD &amp; Site Plans</option>
                    </select>
                  </label>

                  <label className="space-y-1 text-xs font-semibold text-[#292B27]">
                    <span>Category Label *</span>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={item.categoryLabel}
                      onChange={(e) =>
                        updateQueueItem(item.localId, { categoryLabel: e.target.value })
                      }
                      className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-xs"
                    />
                  </label>

                  <label className="space-y-1 text-xs font-semibold text-[#292B27]">
                    <span>Location *</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={item.location}
                      onChange={(e) => updateQueueItem(item.localId, { location: e.target.value })}
                      className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-xs"
                    />
                  </label>

                  <label className="space-y-1 text-xs font-semibold text-[#292B27] sm:col-span-2">
                    <span>Link to Project (Optional)</span>
                    <select
                      value={item.linkedProjectId}
                      onChange={(e) =>
                        updateQueueItem(item.localId, { linkedProjectId: e.target.value })
                      }
                      className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-xs"
                    >
                      <option value="">None</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1 text-xs font-semibold text-[#292B27] sm:col-span-2 lg:col-span-3">
                    <span>Description / Caption *</span>
                    <input
                      type="text"
                      required
                      maxLength={1000}
                      value={item.caption}
                      onChange={(e) => updateQueueItem(item.localId, { caption: e.target.value })}
                      className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-xs"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Single Add / Edit Gallery Form */}
      {showSingleForm && (
        <form
          ref={formRef}
          onSubmit={handleSingleGallerySubmit}
          className="bg-white border border-[#343A24]/25 rounded-[2px] p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#292B27]/10">
            <div>
              <h2 className="text-xl font-heading font-semibold text-[#343A24]">
                {editingGalleryId ? 'Edit Gallery Photo' : 'Add New Gallery Photo'}
              </h2>
              <p className="text-xs text-[#595B53]">
                Photos are stored permanently; updating titles or captions preserves the existing image URL without duplicate uploads.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowSingleForm(false);
                setEditingGalleryId(null);
              }}
              className="ks-btn ks-btn--subtle"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Photo Title *</span>
              <input
                type="text"
                required
                maxLength={160}
                value={galleryForm.title}
                onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                placeholder="e.g., Feroke Commercial Slab Pouring"
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Gallery Section *</span>
              <select
                value={galleryForm.category}
                onChange={(e) => {
                  const cat = e.target.value as 'elevations' | 'plans' | 'fieldwork';
                  setGalleryForm({
                    ...galleryForm,
                    category: cat,
                    categoryLabel: DEFAULT_LABELS[cat],
                  });
                }}
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
              >
                <option value="fieldwork">Site &amp; Survey Fieldwork</option>
                <option value="elevations">3D Elevations</option>
                <option value="plans">CAD &amp; Site Plans</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Category Display Label *</span>
              <input
                type="text"
                required
                maxLength={60}
                value={galleryForm.categoryLabel}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, categoryLabel: e.target.value })
                }
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Location *</span>
              <input
                type="text"
                required
                maxLength={120}
                value={galleryForm.location}
                onChange={(e) => setGalleryForm({ ...galleryForm, location: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27] md:col-span-2">
              <span>Link to Project (Optional)</span>
              <select
                value={galleryForm.linkedProjectId}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, linkedProjectId: e.target.value })
                }
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-8 space-y-3">
              <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                <span>Photo File or Image URL *</span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={galleryForm.image}
                    onChange={(e) => setGalleryForm({ ...galleryForm, image: e.target.value })}
                    className="flex-1 min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                  />
                  <label className="ks-btn ks-btn--subtle cursor-pointer shrink-0">
                    <Icon name="upload" className="ks-icon" />
                    <span>Upload Replacement</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isBusy}
                      className="sr-only"
                      onChange={(e) => {
                        void handleSingleImageUpload(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </label>

              {singleUploadProgress !== null && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-medium text-[#343A24]">
                    <span>Optimizing &amp; uploading photo...</span>
                    <span className="font-numeric">{singleUploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#ECEAE2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#343A24] transition-all duration-150"
                      style={{ width: `${singleUploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                <span>Description / Caption *</span>
                <textarea
                  required
                  rows={3}
                  maxLength={1000}
                  value={galleryForm.caption}
                  onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                  placeholder="Describe what this architectural plate or site photo shows..."
                  className="w-full px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                />
              </label>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <span className="text-xs font-semibold text-[#292B27] block">Photo Preview</span>
              <div className="aspect-[16/10] bg-[#242918] rounded-[2px] overflow-hidden border border-[#292B27]/15">
                <img
                  src={galleryForm.image}
                  alt="Gallery preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-[#292B27]/10">
            <button type="submit" disabled={isBusy} className="ks-btn ks-btn--olive">
              {isBusy
                ? 'Saving...'
                : editingGalleryId
                  ? 'Save Photo Changes'
                  : 'Publish Photo to Gallery'}
            </button>
          </div>
        </form>
      )}

      {/* Responsive Gallery Grid */}
      {filteredGallery.length === 0 ? (
        <div className="bg-white border border-[#292B27]/12 rounded-[2px] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#343A24]">
            No gallery photos match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
            }}
            className="ks-btn ks-btn--subtle"
          >
            Show All Photos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGallery.map((item) => {
            const isCustomOrOverridden = cmsGalleryIds.has(item.id);
            return (
              <article
                key={item.id}
                className="bg-white border border-[#292B27]/12 rounded-[2px] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] bg-[#242918] overflow-hidden">
                    <img
                      src={item.thumbnailWebp || item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#7D6326]">
                      <span>{item.categoryLabel}</span>
                      {isCustomOrOverridden && <span className="text-[#15803D]">Live CMS</span>}
                    </div>
                    <h3 className="font-heading font-semibold text-sm text-[#292B27] line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#595B53] line-clamp-1">{item.location}</p>
                    <p className="text-xs text-[#595B53] line-clamp-2">{item.caption}</p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-[#292B27]/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openEditGalleryForm(item)}
                    className="ks-link-action"
                  >
                    <Icon name="edit" className="ks-icon" />
                    Edit
                  </button>

                  <div className="flex items-center gap-3">
                    {isCustomOrOverridden && builtInGalleryIds.has(item.id) && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void executeDeleteGallery(item.id, true)}
                        className="text-xs font-semibold text-[#595B53] hover:underline"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => confirmDeleteGallery(item)}
                      className="text-xs font-semibold text-[#991B1B] hover:underline inline-flex items-center gap-1"
                    >
                      <Icon name="trash" className="ks-icon" />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
