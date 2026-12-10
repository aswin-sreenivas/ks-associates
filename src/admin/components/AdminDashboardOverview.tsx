/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Admin Dashboard Overview Metrics & Quick Actions
 */

import React from 'react';
import { AwardCertificateItem, ProjectItem } from '../../data/company';
import { GalleryItem } from '../../utils/galleryData';
import { Icon } from '../../components/Icon';
import { AdminSection } from '../types';

interface AdminDashboardOverviewProps {
  projects: ProjectItem[];
  galleryItems: GalleryItem[];
  awards: AwardCertificateItem[];
  blobStorageEnabled: boolean;
  ephemeralStorage: boolean;
  cmsProjectIds: Set<string>;
  onNavigateSection: (section: AdminSection) => void;
  onEditProject: (project: ProjectItem) => void;
  onPreviewProject: (project: ProjectItem) => void;
}

export const AdminDashboardOverview: React.FC<AdminDashboardOverviewProps> = ({
  projects,
  galleryItems,
  awards,
  blobStorageEnabled,
  ephemeralStorage,
  cmsProjectIds,
  onNavigateSection,
  onEditProject,
  onPreviewProject,
}) => {
  const ongoingCount = projects.filter((p) => p.status === 'Ongoing').length;
  const completedCount = projects.filter((p) => p.status === 'Completed').length;

  const recentProjects = [...projects]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Storage status notification if running on serverless without Blob token */}
      {ephemeralStorage && !blobStorageEnabled && (
        <div
          role="status"
          className="p-4 rounded-[2px] border border-[#C6A65B]/50 bg-[#FAF8F2] text-xs text-[#4A4D46] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div>
            <strong className="text-[#343A24] block mb-0.5">
              Vercel Blob Token Not Configured
            </strong>
            <span>
              Set <code className="font-mono text-[#7D6326]">BLOB_READ_WRITE_TOKEN</code> in Vercel Environment Variables so uploaded images and CMS updates persist across all deployments and visitors.
            </span>
          </div>
        </div>
      )}

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#292B27]/12 rounded-[2px] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#595B53] font-semibold">
            <span>Total Projects</span>
            <Icon name="building" className="ks-icon ks-icon--gold" />
          </div>
          <div className="text-3xl font-heading font-semibold text-[#343A24] font-numeric">
            {projects.length}
          </div>
          <p className="text-xs text-[#595B53]">
            <span className="font-numeric font-semibold text-[#292B27]">{ongoingCount}</span> ongoing ·{' '}
            <span className="font-numeric font-semibold text-[#292B27]">{completedCount}</span> completed
          </p>
        </div>

        <div className="bg-white border border-[#292B27]/12 rounded-[2px] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#595B53] font-semibold">
            <span>Total Gallery Images</span>
            <Icon name="layers" className="ks-icon ks-icon--gold" />
          </div>
          <div className="text-3xl font-heading font-semibold text-[#343A24] font-numeric">
            {galleryItems.length}
          </div>
          <p className="text-xs text-[#595B53]">
            Elevations, CAD plans &amp; fieldwork plates
          </p>
        </div>

        <div className="bg-white border border-[#292B27]/12 rounded-[2px] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#595B53] font-semibold">
            <span>Certificates &amp; Awards</span>
            <Icon name="award" className="ks-icon ks-icon--gold" />
          </div>
          <div className="text-3xl font-heading font-semibold text-[#343A24] font-numeric">
            {awards.length}
          </div>
          <p className="text-xs text-[#595B53]">
            Verified credentials &amp; client letters
          </p>
        </div>

        <div className="bg-white border border-[#292B27]/12 rounded-[2px] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#595B53] font-semibold">
            <span>Media Storage</span>
            <Icon name="shield-check" className="ks-icon ks-icon--gold" />
          </div>
          <div className="text-lg font-heading font-semibold text-[#343A24] pt-1">
            {blobStorageEnabled ? 'Vercel Blob Active' : 'Local Storage'}
          </div>
          <p className="text-xs text-[#595B53]">
            {blobStorageEnabled
              ? 'Permanent CDN-backed uploads'
              : 'Server disk uploads (/api/uploads)'}
          </p>
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="bg-white border border-[#292B27]/12 rounded-[2px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#292B27]/10 pb-3">
          <div>
            <h2 className="text-base font-heading font-semibold text-[#343A24]">Quick Actions</h2>
            <p className="text-xs text-[#595B53]">
              Jump directly to publishing a new project or uploading multiple gallery photos.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateSection('add-project')}
            className="ks-btn ks-btn--olive"
          >
            <Icon name="plus" className="ks-icon" />
            Add New Project
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('gallery')}
            className="ks-btn ks-btn--gold"
          >
            <Icon name="upload" className="ks-icon" />
            Upload Gallery Photos
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('projects')}
            className="ks-btn ks-btn--subtle"
          >
            <Icon name="building" className="ks-icon" />
            Manage All Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('awards')}
            className="ks-btn ks-btn--subtle"
          >
            <Icon name="award" className="ks-icon" />
            Manage Certificates
          </button>
        </div>
      </div>

      {/* Recently Added / Updated Projects */}
      <div className="bg-white border border-[#292B27]/12 rounded-[2px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#292B27]/10 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-heading font-semibold text-[#343A24]">
              Recently Added &amp; Active Projects
            </h2>
            <p className="text-xs text-[#595B53]">
              Latest published assignments visible on the public website
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('projects')}
            className="ks-link-action shrink-0"
          >
            View All
            <Icon name="arrow-right" />
          </button>
        </div>

        {recentProjects.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#595B53]">
            No projects published yet. Add your first project to showcase it here.
          </div>
        ) : (
          <div className="divide-y divide-[#292B27]/10">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F5] transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={project.thumbnailWebp || project.image}
                    alt={project.title}
                    className="w-16 h-12 object-cover rounded-[2px] border border-[#292B27]/12 bg-[#242918] shrink-0"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#7D6326]">
                      <span>{project.projectType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.status}</span>
                      {cmsProjectIds.has(project.id) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#15803D]">Live CMS</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-heading font-semibold text-[#292B27] truncate">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#595B53] truncate">
                      {project.location}
                      {project.completionDate ? ` · Completion: ${project.completionDate}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPreviewProject(project)}
                    className="ks-btn ks-btn--subtle"
                  >
                    <Icon name="eye" className="ks-icon" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditProject(project)}
                    className="ks-btn ks-btn--subtle"
                  >
                    <Icon name="edit" className="ks-icon" />
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
