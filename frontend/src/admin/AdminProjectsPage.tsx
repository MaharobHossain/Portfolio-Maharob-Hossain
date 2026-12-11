import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Github,
  Home,
  Images,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { ImageUploadField } from '../components/ui/ImageUploadField';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { Modal } from '../components/ui/Modal';
import { VideoUploadField } from '../components/ui/VideoUploadField';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AdminLayout } from '../layouts/AdminLayout';
import { projectService } from '../services/projectService';
import { uploadService } from '../services/uploadService';
import { Project, ProjectGalleryImage, ProjectPayload } from '../types';
import { extractApiError } from '../utils/format';

interface ProjectFormState {
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  cover_image: string;
  video_url: string;
  technologies: string[];
  gallery_images: ProjectGalleryImage[];
  github_url: string;
  live_demo_url: string;
  is_featured: boolean;
  show_on_home: boolean;
  is_published: boolean;
  display_order: number;
}

const EMPTY_FORM: ProjectFormState = {
  title: '',
  slug: '',
  short_description: '',
  full_description: '',
  cover_image: '',
  video_url: '',
  technologies: [],
  gallery_images: [],
  github_url: '',
  live_demo_url: '',
  is_featured: false,
  show_on_home: false,
  is_published: true,
  display_order: 0,
};

export function AdminProjectsPage() {
  useDocumentTitle('Manage Projects — Portfolio CMS');
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [techInput, setTechInput] = useState('');

  const galleryFileRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [galleryUploadError, setGalleryUploadError] = useState<string | null>(null);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newGalleryCaption, setNewGalleryCaption] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await projectService.list({ all: true, search, page_size: 100 });
      setProjects(response.results);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load projects.'));
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: projects.length + 1 });
    setTechInput('');
    setNewGalleryUrl('');
    setNewGalleryCaption('');
    setGalleryUploadError(null);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      slug: project.slug,
      short_description: project.short_description,
      full_description: project.full_description,
      cover_image: project.cover_image || '',
      video_url: project.video_url || '',
      technologies: project.technologies || [],
      gallery_images: project.gallery_images || [],
      github_url: project.github_url || '',
      live_demo_url: project.live_demo_url || '',
      is_featured: project.is_featured,
      show_on_home: project.show_on_home,
      is_published: project.is_published,
      display_order: project.display_order,
    });
    setTechInput('');
    setNewGalleryUrl('');
    setNewGalleryCaption('');
    setGalleryUploadError(null);
    setFormError(null);
    setModalOpen(true);
  };

  const addTech = () => {
    const cleaned = techInput.trim();
    if (!cleaned || form.technologies.includes(cleaned)) return;
    setForm((prev) => ({ ...prev, technologies: [...prev.technologies, cleaned] }));
    setTechInput('');
  };

  const removeTech = (tech: string) => {
    setForm((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== tech),
    }));
  };

  const handleGalleryFilesUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setIsUploadingGallery(true);
    setGalleryUploadError(null);
    const uploadedItems: ProjectGalleryImage[] = [];

    try {
      for (const file of files) {
        const res = await uploadService.uploadImage(file, 'projects');
        const defaultCaption = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        uploadedItems.push({
          image_url: res.url,
          caption: defaultCaption,
          display_order: 0,
        });
      }

      setForm((prev) => {
        const merged = [...prev.gallery_images, ...uploadedItems].map((item, idx) => ({
          ...item,
          display_order: idx,
        }));
        return { ...prev, gallery_images: merged };
      });
    } catch (err) {
      setGalleryUploadError(extractApiError(err, 'Failed to upload screenshot image.'));
      if (uploadedItems.length > 0) {
        setForm((prev) => ({
          ...prev,
          gallery_images: [...prev.gallery_images, ...uploadedItems].map((item, idx) => ({
            ...item,
            display_order: idx,
          })),
        }));
      }
    } finally {
      setIsUploadingGallery(false);
      if (galleryFileRef.current) {
        galleryFileRef.current.value = '';
      }
    }
  };

  const addGalleryByUrl = () => {
    const cleanedUrl = newGalleryUrl.trim();
    if (!cleanedUrl) return;
    setForm((prev) => ({
      ...prev,
      gallery_images: [
        ...prev.gallery_images,
        {
          image_url: cleanedUrl,
          caption: newGalleryCaption.trim(),
          display_order: prev.gallery_images.length,
        },
      ],
    }));
    setNewGalleryUrl('');
    setNewGalleryCaption('');
    setGalleryUploadError(null);
  };

  const updateGalleryCaption = (index: number, caption: string) => {
    setForm((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images.map((item, idx) =>
        idx === index ? { ...item, caption } : item,
      ),
    }));
  };

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    setForm((prev) => {
      if (target < 0 || target >= prev.gallery_images.length) return prev;
      const copy = [...prev.gallery_images];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return {
        ...prev,
        gallery_images: copy.map((item, idx) => ({ ...item, display_order: idx })),
      };
    });
  };

  const removeGalleryImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({ ...item, display_order: idx })),
    }));
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title.trim() || !form.short_description.trim() || !form.full_description.trim()) {
      setFormError('Title, short description, and full description are required.');
      return;
    }

    setIsSaving(true);
    setFormError(null);
    const payload: ProjectPayload = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      short_description: form.short_description.trim(),
      full_description: form.full_description.trim(),
      cover_image: form.cover_image.trim(),
      video_url: form.video_url.trim(),
      technologies: form.technologies,
      gallery_images: form.gallery_images.map((item, idx) => ({
        ...item,
        display_order: idx,
      })),
      github_url: form.github_url.trim(),
      live_demo_url: form.live_demo_url.trim(),
      is_featured: form.is_featured,
      show_on_home: form.show_on_home,
      is_published: form.is_published,
      display_order: Number(form.display_order) || 0,
    };

    try {
      if (editingId) {
        await projectService.update(editingId, payload);
      } else {
        await projectService.create(payload);
      }
      setModalOpen(false);
      await fetchProjects();
    } catch (err) {
      setFormError(extractApiError(err, 'Unable to save project.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublished = async (project: Project) => {
    try {
      await projectService.update(project.id, {
        ...project,
        is_published: !project.is_published,
      });
      await fetchProjects();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update project status.'));
    }
  };

  const handleToggleFeatured = async (project: Project) => {
    try {
      await projectService.update(project.id, {
        ...project,
        is_featured: !project.is_featured,
      });
      await fetchProjects();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update featured flag.'));
    }
  };

  const handleToggleShowOnHome = async (project: Project) => {
    try {
      await projectService.update(project.id, {
        ...project,
        show_on_home: !project.show_on_home,
      });
      await fetchProjects();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update homepage visibility.'));
    }
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete project "${project.title}"? This cannot be undone.`)) {
      return;
    }
    try {
      await projectService.remove(project.id);
      await fetchProjects();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete project.'));
    }
  };

  return (
    <AdminLayout
      title="Projects"
      subtitle="Add, edit, feature, publish, and manage cover, screenshots, and screen recording videos."
      actions={
        <Button type="button" onClick={openCreateModal} size="sm">
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </Button>
      }
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="h-11 w-full rounded-xl border border-[#E8E8E8] bg-white pl-10 pr-4 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
          />
        </div>
        <span className="font-mono text-xs text-[#666666]">
          {projects.length} total project{projects.length === 1 ? '' : 's'}
        </span>
      </div>

      {isLoading ? (
        <div className="flex h-56 items-center justify-center rounded-2xl border border-[#E8E8E8] bg-white">
          <LoadingSpinner className="h-7 w-7" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchProjects} />
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-10 text-center text-sm text-[#666666]">
          No projects found. Click &ldquo;Add Project&rdquo; to create your first one.
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-4">
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E8E8E8] bg-[#F5F5F5]">
                  {project.cover_image ? (
                    <img
                      src={project.cover_image}
                      alt={project.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-display text-2xl text-[#666666]">
                      {project.title.charAt(0)}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl leading-none text-[#111111]">
                      {project.title}
                    </h2>
                    <span className="rounded-full bg-[#F5F5F5] px-2.5 py-0.5 font-mono text-[11px] text-[#666666]">
                      #{project.display_order}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        project.is_published
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-neutral-100 text-[#666666]'
                      }`}
                    >
                      {project.is_published ? 'Published' : 'Draft'}
                    </span>
                    {project.is_featured && (
                      <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-[11px] font-medium text-white">
                        Featured
                      </span>
                    )}
                    {project.show_on_home && (
                      <span className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-medium text-[#ff5a1f]">
                        Homepage
                      </span>
                    )}
                    {project.gallery_images?.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F5] px-2 py-0.5 font-mono text-[10px] text-[#666666]">
                        <Images className="h-3 w-3" />
                        {project.gallery_images.length}
                      </span>
                    )}
                    {project.video_url && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F5] px-2 py-0.5 font-mono text-[10px] text-[#666666]">
                        <Film className="h-3 w-3" />
                        Video
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-[#666666]">
                    {project.short_description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[#E8E8E8] px-2 py-0.5 font-mono text-[11px] text-[#111111]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                    title="GitHub"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#666666] hover:border-[#111111] hover:text-[#111111]"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                )}
                {project.live_demo_url && (
                  <a
                    href={project.live_demo_url}
                    target="_blank"
                    rel="noreferrer"
                    title="Live Demo"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#666666] hover:border-[#111111] hover:text-[#111111]"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleToggleShowOnHome(project)}
                  title={project.show_on_home ? 'Remove from Homepage' : 'Show on Homepage'}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                    project.show_on_home
                      ? 'border-[#ff5a1f] bg-[#ff5a1f] text-white'
                      : 'border-[#E8E8E8] text-[#666666] hover:border-[#111111]'
                  }`}
                >
                  <Home className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFeatured(project)}
                  title={project.is_featured ? 'Unfeature' : 'Mark Featured'}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                    project.is_featured
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#E8E8E8] text-[#666666] hover:border-[#111111]'
                  }`}
                >
                  <Star className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleTogglePublished(project)}
                  title={project.is_published ? 'Unpublish' : 'Publish'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#111111] hover:border-[#111111]"
                >
                  {project.is_published ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-[#666666]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(project)}
                  title="Edit"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#111111] hover:border-[#111111]"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project)}
                  title="Delete"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Project' : 'Add New Project'}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                Project Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                Slug (optional)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-from-title"
                className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#111111]">
              Short Description *
            </label>
            <input
              type="text"
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              maxLength={320}
              className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#111111]">
              Full Description *
            </label>
            <textarea
              rows={4}
              value={form.full_description}
              onChange={(e) => setForm({ ...form, full_description: e.target.value })}
              className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
              required
            />
          </div>

          <ImageUploadField
            label="Cover / Thumbnail Image (Optional)"
            value={form.cover_image}
            onChange={(url) => setForm((prev) => ({ ...prev, cover_image: url }))}
            folder="projects"
            helperText="Shown on Homepage and Projects cards before hover."
          />

          <VideoUploadField
            label="Project Demo Video / Screen Recording (Optional)"
            value={form.video_url}
            onChange={(url) => setForm((prev) => ({ ...prev, video_url: url }))}
            folder="projects"
            helperText="Plays automatically after screenshots on hover (without scrolling), and is playable on the project detail page."
          />

          <div className="space-y-3 rounded-xl border border-[#E8E8E8] bg-[#F5F5F5] p-4">
            <div>
              <p className="text-sm font-medium text-[#111111]">
                Screenshots &amp; Full-Page Gallery (Optional)
              </p>
              <p className="text-xs text-[#666666]">
                Add full-page screenshots (Homepage SS, Product page, etc.). On card hover they
                scroll smoothly top-to-bottom one by one.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={galleryFileRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleGalleryFilesUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => galleryFileRef.current?.click()}
                disabled={isUploadingGallery}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111111] px-4 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2a] disabled:opacity-50"
              >
                {isUploadingGallery ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {isUploadingGallery
                  ? 'Uploading Screenshots...'
                  : 'Upload Screenshots (Single or Multiple)'}
              </button>
              <span className="text-xs text-[#666666]">PNG, JPG, WEBP, GIF up to 20 MB each</span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={newGalleryUrl}
                onChange={(e) => setNewGalleryUrl(e.target.value)}
                placeholder="Or paste an image URL"
                className="flex-1 rounded-lg border border-[#E8E8E8] bg-white px-3 py-2 text-sm focus:border-[#111111] focus:outline-none"
              />
              <input
                type="text"
                value={newGalleryCaption}
                onChange={(e) => setNewGalleryCaption(e.target.value)}
                placeholder="Label (e.g. Homepage SS)"
                className="sm:w-44 rounded-lg border border-[#E8E8E8] bg-white px-3 py-2 text-sm focus:border-[#111111] focus:outline-none"
              />
              <Button type="button" size="sm" variant="outline" onClick={addGalleryByUrl}>
                Add URL
              </Button>
            </div>

            {galleryUploadError && (
              <p className="text-xs text-red-600">{galleryUploadError}</p>
            )}

            {form.gallery_images.length > 0 && (
              <div className="space-y-2 pt-1">
                {form.gallery_images.map((item, idx) => (
                  <div
                    key={`${item.image_url}-${idx}`}
                    className="flex flex-col gap-2 rounded-xl border border-[#E8E8E8] bg-white p-2.5 sm:flex-row sm:items-center"
                  >
                    <img
                      src={item.image_url}
                      alt={item.caption || `Gallery #${idx + 1}`}
                      className="h-14 w-20 shrink-0 rounded-lg border border-[#E8E8E8] object-cover object-top"
                    />
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) => updateGalleryCaption(idx, e.target.value)}
                      placeholder="Screen label (e.g. Homepage Full SS)"
                      className="flex-1 rounded-lg border border-[#E8E8E8] px-3 py-1.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                    <div className="flex items-center gap-1 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => moveGalleryImage(idx, -1)}
                        disabled={idx === 0}
                        title="Move up"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#111111] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveGalleryImage(idx, 1)}
                        disabled={idx === form.gallery_images.length - 1}
                        title="Move down"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#111111] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(idx)}
                        title="Remove screenshot"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#111111]">
              Technologies
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTech();
                  }
                }}
                placeholder="Type a technology (e.g. React) and press Add"
                className="flex-1 rounded-lg border border-[#E8E8E8] px-3.5 py-2 text-sm focus:border-[#111111] focus:outline-none"
              />
              <Button type="button" size="sm" variant="outline" onClick={addTech}>
                Add
              </Button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {form.technologies.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E8E8] bg-[#F5F5F5] px-3 py-1 font-mono text-xs text-[#111111]"
                >
                  <span>{tech}</span>
                  <button type="button" onClick={() => removeTech(tech)}>
                    <X className="h-3 w-3 text-[#666666] hover:text-red-600" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                GitHub URL
              </label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                Live Demo URL
              </label>
              <input
                type="url"
                value={form.live_demo_url}
                onChange={(e) => setForm({ ...form, live_demo_url: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={form.display_order}
                onChange={(e) =>
                  setForm({ ...form, display_order: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2 text-sm focus:border-[#111111] focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2.5 self-end rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm">
              <input
                type="checkbox"
                checked={form.show_on_home}
                onChange={(e) => setForm({ ...form, show_on_home: e.target.checked })}
                className="h-4 w-4 accent-[#ff5a1f]"
              />
              <span>Show on Homepage</span>
            </label>

            <label className="flex items-center gap-2.5 self-end rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="h-4 w-4 accent-[#111111]"
              />
              <span>Featured Project</span>
            </label>

            <label className="flex items-center gap-2.5 self-end rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                className="h-4 w-4 accent-[#111111]"
              />
              <span>Published</span>
            </label>
          </div>

          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-[#E8E8E8] pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || isUploadingGallery}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingId ? 'Save Changes' : 'Create Project'}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
