/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Project Management (Create, Edit, Multi-Image Upload, Preview & Safe Delete)
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PROJECTS, ProjectItem } from '../../data/company';
import {
  buildProjectDrawingsList,
  deleteCmsProjectOverride,
  restoreCmsCollection,
  saveCmsProject,
  updateCmsProjectStatus,
  uploadImageToPermanentStorage,
} from '../../services/cmsService';
import { ProjectLightbox } from '../../components/ProjectLightbox';
import { Icon } from '../../components/Icon';
import {
  ConfirmDialogState,
  MASTER_PROJECT_TYPES,
  PRESET_PROJECT_PHOTOS,
  PROJECT_STATUSES,
  ToastMessage,
  defaultVillaImg,
} from '../types';

interface AdminProjectManagerProps {
  projects: ProjectItem[];
  cmsProjectIds: Set<string>;
  deletedProjectIds: Set<string>;
  adminToken: string | null;
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  forceOpenNewTrigger?: number;
  editTargetProject?: ProjectItem | null;
  onClearEditTarget?: () => void;
  onRefreshCms: () => Promise<void>;
  onToast: (type: ToastMessage['type'], text: string) => void;
  onError: (err: unknown, fallbackMessage: string) => void;
  onRequestConfirm: (dialog: ConfirmDialogState) => void;
}

interface ProjectFormState {
  title: string;
  projectType: ProjectItem['projectType'];
  category: ProjectItem['category'];
  status: ProjectItem['status'];
  location: string;
  completionDate: string;
  clientName: string;
  clientSector: string;
  totalArea: string;
  image: string;
  galleryImages: string[];
  description: string;
  verified: boolean;
}

const DEFAULT_FORM_STATE: ProjectFormState = {
  title: '',
  projectType: 'Residential Construction',
  category: 'construction',
  status: 'Ongoing',
  location: 'Feroke, Kozhikode, Kerala',
  completionDate: '',
  clientName: '',
  clientSector: 'Private Residential',
  totalArea: '',
  image: defaultVillaImg,
  galleryImages: [],
  description: '',
  verified: true,
};

export const AdminProjectManager: React.FC<AdminProjectManagerProps> = ({
  projects,
  cmsProjectIds,
  deletedProjectIds,
  adminToken,
  isBusy,
  setIsBusy,
  forceOpenNewTrigger,
  editTargetProject,
  onClearEditTarget,
  onRefreshCms,
  onToast,
  onError,
  onRequestConfirm,
}) => {
  const builtInProjectIds = useMemo(() => new Set(PROJECTS.map((p) => p.id)), []);
  const formContainerRef = useRef<HTMLFormElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectFormState>(DEFAULT_FORM_STATE);
  const [extraImageUrlInput, setExtraImageUrlInput] = useState('');

  const [coverUploadProgress, setCoverUploadProgress] = useState<number | null>(null);
  const [galleryUploadStatus, setGalleryUploadStatus] = useState<string | null>(null);
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(null);

  const scrollToForm = () => {
    window.requestAnimationFrame(() => {
      formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  useEffect(() => {
    if (forceOpenNewTrigger && forceOpenNewTrigger > 0) {
      setEditingProjectId(null);
      setProjectForm({ ...DEFAULT_FORM_STATE });
      setExtraImageUrlInput('');
      setShowForm(true);
      scrollToForm();
    }
  }, [forceOpenNewTrigger]);

  useEffect(() => {
    if (!editTargetProject) return;
    setEditingProjectId(editTargetProject.id);
    setProjectForm({
      title: editTargetProject.title,
      projectType: editTargetProject.projectType,
      category: editTargetProject.category,
      status: editTargetProject.status,
      location: editTargetProject.location,
      completionDate: editTargetProject.completionDate || '',
      clientName: editTargetProject.client.name,
      clientSector: editTargetProject.client.sector,
      totalArea: editTargetProject.totalArea || '',
      image: editTargetProject.image,
      galleryImages: editTargetProject.galleryImages || [],
      description: editTargetProject.description,
      verified: editTargetProject.verified,
    });
    setExtraImageUrlInput('');
    setShowForm(true);
    onClearEditTarget?.();
    scrollToForm();
  }, [editTargetProject, onClearEditTarget]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCategory = categoryFilter === 'all' || p.projectType === categoryFilter;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q) ||
        p.projectType.toLowerCase().includes(q) ||
        p.client.name.toLowerCase().includes(q)
      );
    });
  }, [projects, searchQuery, categoryFilter]);

  const openNewProjectForm = () => {
    setEditingProjectId(null);
    setProjectForm({ ...DEFAULT_FORM_STATE });
    setExtraImageUrlInput('');
    setShowForm(true);
    scrollToForm();
  };

  const openEditProjectForm = (project: ProjectItem) => {
    setEditingProjectId(project.id);
    setProjectForm({
      title: project.title,
      projectType: project.projectType,
      category: project.category,
      status: project.status,
      location: project.location,
      completionDate: project.completionDate || '',
      clientName: project.client.name,
      clientSector: project.client.sector,
      totalArea: project.totalArea || '',
      image: project.image,
      galleryImages: project.galleryImages || [],
      description: project.description,
      verified: project.verified,
    });
    setExtraImageUrlInput('');
    setShowForm(true);
    scrollToForm();
  };

  const handleCoverUpload = async (file: File | undefined) => {
    if (!file) return;
    setIsBusy(true);
    setCoverUploadProgress(0);
    try {
      const result = await uploadImageToPermanentStorage(adminToken, file, (pct) =>
        setCoverUploadProgress(pct)
      );
      setProjectForm((prev) => ({ ...prev, image: result.url }));
      onToast(
        'success',
        result.storage === 'vercel-blob'
          ? 'Cover photo uploaded permanently to Vercel Blob.'
          : 'Cover photo uploaded permanently.'
      );
    } catch (err) {
      onError(err, 'Unable to upload cover photo.');
    } finally {
      setCoverUploadProgress(null);
      setIsBusy(false);
    }
  };

  const handleMultipleGalleryUploads = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const fileArray = Array.from(files);
    setIsBusy(true);
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        setGalleryUploadStatus(`Uploading image ${i + 1} of ${fileArray.length}: 0%`);
        const result = await uploadImageToPermanentStorage(adminToken, file, (pct) => {
          setGalleryUploadStatus(`Uploading image ${i + 1} of ${fileArray.length}: ${pct}%`);
        });
        uploadedUrls.push(result.url);
      }

      setProjectForm((prev) => ({
        ...prev,
        galleryImages: Array.from(new Set([...prev.galleryImages, ...uploadedUrls])).slice(0, 16),
      }));
      onToast(
        'success',
        `${uploadedUrls.length} project image${uploadedUrls.length > 1 ? 's' : ''} uploaded permanently.`
      );
    } catch (err) {
      onError(err, 'Failed while uploading one or more project images.');
    } finally {
      setGalleryUploadStatus(null);
      setIsBusy(false);
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = extraImageUrlInput.trim();
    if (!trimmed) return;
    setProjectForm((prev) => ({
      ...prev,
      galleryImages: Array.from(new Set([...prev.galleryImages, trimmed])).slice(0, 16),
    }));
    setExtraImageUrlInput('');
  };

  const handleRemoveGalleryUrl = (urlToRemove: string) => {
    setProjectForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((u) => u !== urlToRemove),
    }));
  };

  const handlePreviewDraft = () => {
    const draftTitle = projectForm.title.trim() || 'Untitled Project Draft';
    const draftLocation = projectForm.location.trim() || 'Kerala, India';
    const draftDescription =
      projectForm.description.trim() || 'Architectural and structural execution details.';
    const draft: ProjectItem = {
      id: editingProjectId || 'draft-preview',
      title: draftTitle,
      projectType: projectForm.projectType,
      category: projectForm.category,
      status: projectForm.status,
      location: draftLocation,
      completionDate: projectForm.completionDate.trim() || undefined,
      client: {
        name: projectForm.clientName.trim() || 'Client Organization',
        sector: projectForm.clientSector.trim() || 'General',
        engagementScope: `${projectForm.projectType} · ${draftLocation}`,
      },
      verified: projectForm.verified,
      image: projectForm.image || defaultVillaImg,
      galleryImages: projectForm.galleryImages,
      totalArea: projectForm.totalArea.trim() || undefined,
      drawings: buildProjectDrawingsList(
        projectForm.image || defaultVillaImg,
        projectForm.galleryImages,
        projectForm.category,
        draftDescription
      ),
      availableMaterials: [
        `${projectForm.projectType} Scope`,
        `Status: ${projectForm.status}`,
        ...(projectForm.completionDate ? [`Completion: ${projectForm.completionDate}`] : []),
        draftLocation,
      ],
      description: draftDescription,
    };
    setPreviewProject(draft);
  };

  const handleQuickStatusChange = async (
    project: ProjectItem,
    nextStatus: ProjectItem['status']
  ) => {
    if (project.status === nextStatus) return;
    setIsBusy(true);
    try {
      await updateCmsProjectStatus(adminToken || '', project, nextStatus);
      await onRefreshCms();
      onToast('success', `"${project.title}" updated to ${nextStatus}.`);
    } catch (err) {
      onError(err, 'Could not update project status.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    try {
      await saveCmsProject(adminToken || '', {
        id: editingProjectId || undefined,
        ...projectForm,
      });
      await onRefreshCms();
      setShowForm(false);
      setEditingProjectId(null);
      onToast(
        'success',
        editingProjectId ? 'Project updated and published.' : 'New project published.'
      );
    } catch (err) {
      onError(err, 'Could not save project.');
    } finally {
      setIsBusy(false);
    }
  };

  const executeDeleteProject = async (projectId: string, resetOnly = false) => {
    const isBuiltIn = builtInProjectIds.has(projectId);
    if (resetOnly && !cmsProjectIds.has(projectId)) return;
    setIsBusy(true);
    try {
      await deleteCmsProjectOverride(adminToken || '', projectId, {
        hideBuiltIn: isBuiltIn && !resetOnly,
        resetOnly,
      });
      if (editingProjectId === projectId) {
        setShowForm(false);
        setEditingProjectId(null);
      }
      await onRefreshCms();
      onToast(
        'success',
        resetOnly
          ? 'Project restored to built-in default.'
          : 'Project entry removed from live CMS records.'
      );
    } catch (err) {
      onError(err, 'Could not delete project.');
    } finally {
      setIsBusy(false);
    }
  };

  const confirmDeleteProject = (project: ProjectItem) => {
    onRequestConfirm({
      title: 'Delete Project Entry',
      message: `Remove "${project.title}" from the live website portfolio? Shared Gallery photos will remain untouched.`,
      confirmLabel: 'Confirm Delete',
      tone: 'danger',
      onConfirm: () => executeDeleteProject(project.id, false),
    });
  };

  const handleRestoreDefaults = async () => {
    setIsBusy(true);
    try {
      await restoreCmsCollection(adminToken || '', 'projects');
      await onRefreshCms();
      onToast('success', 'Removed built-in projects restored.');
    } catch (err) {
      onError(err, 'Could not restore projects.');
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
            placeholder="Search projects by title, location, client..."
            aria-label="Search projects"
            className="min-h-[44px] flex-1 max-w-sm px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
          />
          <select
            aria-label="Filter projects by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[44px] px-3 py-2 bg-white border border-[#292B27]/20 rounded-[2px] text-sm text-[#292B27]"
          >
            <option value="all">All Categories ({projects.length})</option>
            {MASTER_PROJECT_TYPES.map((typeName) => (
              <option key={typeName} value={typeName}>
                {typeName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {deletedProjectIds.size > 0 && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleRestoreDefaults()}
              className="ks-btn ks-btn--subtle shrink-0"
            >
              Restore Removed ({deletedProjectIds.size})
            </button>
          )}
          <button
            type="button"
            onClick={openNewProjectForm}
            className="ks-btn ks-btn--olive shrink-0"
          >
            <Icon name="plus" className="ks-icon" />
            Add Project
          </button>
        </div>
      </div>

      {/* Add / Edit Project Form */}
      {showForm && (
        <form
          ref={formContainerRef}
          onSubmit={handleProjectSubmit}
          className="bg-white border border-[#343A24]/25 rounded-[2px] p-6 sm:p-8 space-y-6 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#292B27]/10">
            <div>
              <h2 className="text-xl font-heading font-semibold text-[#343A24]">
                {editingProjectId ? 'Edit Project Details' : 'Add New Project'}
              </h2>
              <p className="text-xs text-[#595B53]">
                Published updates appear immediately on Homepage, Projects, and Gallery sections.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePreviewDraft}
                className="ks-btn ks-btn--subtle"
              >
                <Icon name="eye" className="ks-icon" />
                Preview Before Publishing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingProjectId(null);
                }}
                className="ks-btn ks-btn--subtle"
              >
                Cancel
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Project Title *</span>
              <input
                type="text"
                required
                maxLength={140}
                value={projectForm.title}
                onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                placeholder="e.g., Commercial Complex at Feroke"
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Category *</span>
              <select
                value={projectForm.projectType}
                onChange={(e) => {
                  const nextType = e.target.value as ProjectItem['projectType'];
                  const inferredDivision: ProjectItem['category'] =
                    nextType === 'Land Survey' || nextType === 'Road Survey & Works'
                      ? 'survey'
                      : 'construction';
                  setProjectForm({
                    ...projectForm,
                    projectType: nextType,
                    category: inferredDivision,
                  });
                }}
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
              >
                {MASTER_PROJECT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Status / State *</span>
              <select
                value={projectForm.status}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    status: e.target.value as ProjectItem['status'],
                  })
                }
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Division *</span>
              <select
                value={projectForm.category}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    category: e.target.value as ProjectItem['category'],
                  })
                }
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm bg-white"
              >
                <option value="construction">Construction</option>
                <option value="survey">Survey</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Location *</span>
              <input
                type="text"
                required
                maxLength={140}
                value={projectForm.location}
                onChange={(e) => setProjectForm({ ...projectForm, location: e.target.value })}
                placeholder="e.g., Feroke, Kozhikode, Kerala"
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Completion Date</span>
              <input
                type="text"
                maxLength={60}
                value={projectForm.completionDate}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, completionDate: e.target.value })
                }
                placeholder="e.g., August 2026 or 2026-08-15"
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Built-up Area / Scope Metric</span>
              <input
                type="text"
                maxLength={80}
                value={projectForm.totalArea}
                onChange={(e) => setProjectForm({ ...projectForm, totalArea: e.target.value })}
                placeholder="e.g., 2,450 sqft or 12 km"
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Client / Organization Name *</span>
              <input
                type="text"
                required
                maxLength={140}
                value={projectForm.clientName}
                onChange={(e) => setProjectForm({ ...projectForm, clientName: e.target.value })}
                placeholder="e.g., Royal Group Developments"
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Client Sector *</span>
              <input
                type="text"
                required
                maxLength={100}
                value={projectForm.clientSector}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, clientSector: e.target.value })
                }
                placeholder="e.g., Commercial Retail"
                className="w-full min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
              />
            </label>
          </div>

          {/* Cover Photo + Description */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-3">
              <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                <span>Cover Image URL or Permanent Upload *</span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={projectForm.image}
                    onChange={(e) => setProjectForm({ ...projectForm, image: e.target.value })}
                    placeholder="Paste permanent image URL or upload file"
                    className="flex-1 min-h-[44px] px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                  />
                  <label className="ks-btn ks-btn--subtle cursor-pointer shrink-0">
                    <Icon name="upload" className="ks-icon" />
                    <span>Upload Cover</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      disabled={isBusy}
                      onChange={(e) => {
                        void handleCoverUpload(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </label>

              {coverUploadProgress !== null && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-medium text-[#343A24]">
                    <span>Optimizing &amp; uploading cover image...</span>
                    <span className="font-numeric">{coverUploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#ECEAE2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#343A24] transition-all duration-150"
                      style={{ width: `${coverUploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="text-[#595B53] self-center">Quick Presets:</span>
                {PRESET_PROJECT_PHOTOS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setProjectForm({ ...projectForm, image: preset.url })}
                    className="px-2.5 py-1.5 border border-[#292B27]/15 rounded-[2px] text-[#343A24] hover:bg-[#F5F4EF]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                <span>Engineering Scope Description *</span>
                <textarea
                  required
                  rows={3}
                  maxLength={1500}
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, description: e.target.value })
                  }
                  placeholder="Describe structural work, CAD plans, or surveying scope..."
                  className="w-full px-3 py-2 border border-[#292B27]/20 rounded-[2px] font-normal text-sm"
                />
              </label>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <span className="text-xs font-semibold text-[#292B27] block">Cover Preview</span>
              <div className="aspect-[16/10] bg-[#242918] rounded-[2px] overflow-hidden border border-[#292B27]/15">
                <img
                  src={projectForm.image}
                  alt="Project cover preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Multi-Image Project Gallery Uploader */}
          <div className="p-4 sm:p-5 bg-[#FAF9F5] border border-[#292B27]/12 rounded-[2px] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-heading font-semibold text-[#343A24]">
                  Additional Project Gallery Images ({projectForm.galleryImages.length}/16)
                </h3>
                <p className="text-xs text-[#595B53]">
                  Upload multiple photos, elevation renders, or site progress views for the project detail modal.
                </p>
              </div>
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
                    void handleMultipleGalleryUploads(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {galleryUploadStatus && (
              <p className="text-xs font-medium text-[#343A24] bg-white px-3 py-2 border border-[#343A24]/20 rounded-[2px]">
                {galleryUploadStatus}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={extraImageUrlInput}
                onChange={(e) => setExtraImageUrlInput(e.target.value)}
                placeholder="Or paste an existing image URL to attach without re-uploading"
                className="flex-1 min-h-[40px] px-3 py-1.5 bg-white border border-[#292B27]/20 rounded-[2px] text-xs"
              />
              <button
                type="button"
                onClick={handleAddGalleryUrl}
                className="ks-btn ks-btn--subtle shrink-0"
              >
                Attach URL
              </button>
            </div>

            {projectForm.galleryImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {projectForm.galleryImages.map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="relative group bg-white border border-[#292B27]/15 rounded-[2px] overflow-hidden"
                  >
                    <div className="aspect-[16/10] bg-[#242918]">
                      <img
                        src={imgUrl}
                        alt={`Project gallery attachment ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryUrl(imgUrl)}
                      aria-label={`Remove gallery image ${idx + 1}`}
                      className="w-full py-1.5 px-2 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2] border-t border-[#292B27]/10 flex items-center justify-center gap-1"
                    >
                      <Icon name="trash" className="w-3 h-3" />
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#292B27]/10">
            <label className="inline-flex items-center gap-2 text-xs text-[#292B27] cursor-pointer">
              <input
                type="checkbox"
                checked={projectForm.verified}
                onChange={(e) => setProjectForm({ ...projectForm, verified: e.target.checked })}
              />
              <span>Mark drawings / works as Verified</span>
            </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handlePreviewDraft}
                className="ks-btn ks-btn--subtle"
              >
                <Icon name="eye" className="ks-icon" />
                Preview Project
              </button>
              <button type="submit" disabled={isBusy} className="ks-btn ks-btn--olive">
                {isBusy
                  ? 'Saving...'
                  : editingProjectId
                    ? 'Save Project Changes'
                    : 'Publish New Project'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Projects List */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white border border-[#292B27]/12 rounded-[2px] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#343A24]">
            No projects match your current search or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
            }}
            className="ks-btn ks-btn--subtle"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProjects.map((project) => {
            const isCustomOrOverridden = cmsProjectIds.has(project.id);
            return (
              <article
                key={project.id}
                className="bg-white border border-[#292B27]/12 rounded-[2px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <img
                    src={project.thumbnailWebp || project.image}
                    alt={project.title}
                    className="w-20 h-14 object-cover rounded-[2px] border border-[#292B27]/10 shrink-0 bg-[#242918]"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7D6326] font-semibold uppercase tracking-wider">
                      <span>{project.projectType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.location}</span>
                      {project.completionDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Completed {project.completionDate}</span>
                        </>
                      )}
                      {isCustomOrOverridden && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#15803D]">Live CMS</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-heading font-semibold text-base text-[#292B27] truncate">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#595B53] truncate">
                      {project.client.name}
                      {project.totalArea ? ` · ${project.totalArea}` : ''}
                      {project.galleryImages && project.galleryImages.length > 0
                        ? ` · ${project.galleryImages.length} gallery photos`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <label className="text-xs text-[#595B53] flex items-center gap-1.5">
                    <span>Status:</span>
                    <select
                      aria-label={`Change status for ${project.title}`}
                      disabled={isBusy}
                      value={project.status}
                      onChange={(e) =>
                        void handleQuickStatusChange(
                          project,
                          e.target.value as ProjectItem['status']
                        )
                      }
                      className="min-h-[40px] px-2.5 py-1.5 border border-[#292B27]/20 rounded-[2px] text-xs font-semibold text-[#292B27] bg-white"
                    >
                      {PROJECT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={() => setPreviewProject(project)}
                    className="ks-btn ks-btn--subtle"
                  >
                    <Icon name="eye" className="ks-icon" />
                    Preview
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditProjectForm(project)}
                    className="ks-btn ks-btn--subtle"
                  >
                    <Icon name="edit" className="ks-icon" />
                    Edit
                  </button>

                  {isCustomOrOverridden && builtInProjectIds.has(project.id) && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void executeDeleteProject(project.id, true)}
                      className="ks-btn ks-btn--subtle"
                      title="Reset edits back to built-in default"
                    >
                      Reset
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => confirmDeleteProject(project)}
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
      )}

      {/* Pre-Publish & Live Project Preview Lightbox */}
      <ProjectLightbox
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
};
