import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Eye, EyeOff, Loader2, Plus, Trash2, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { ImageUploadField } from '../components/ui/ImageUploadField';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { Modal } from '../components/ui/Modal';
import { SERVICE_ICON_OPTIONS, ServiceVisual } from '../components/ui/ServiceIcon';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AdminLayout } from '../layouts/AdminLayout';
import { serviceItemService } from '../services/serviceItemService';
import { ServiceItem, ServicePayload } from '../types';
import { extractApiError } from '../utils/format';

interface ServiceFormState {
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  icon_or_image: string;
  features: string[];
  is_published: boolean;
  display_order: number;
}

const EMPTY_FORM: ServiceFormState = {
  title: '',
  slug: '',
  short_description: '',
  full_description: '',
  icon_or_image: 'layout',
  features: [],
  is_published: true,
  display_order: 0,
};

export function AdminServicesPage() {
  useDocumentTitle('Manage Services — Portfolio CMS');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [featureInput, setFeatureInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchServices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await serviceItemService.list({ all: true, page_size: 100 });
      setServices(response.results);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load services.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchServices();
  }, [fetchServices]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: services.length + 1 });
    setFeatureInput('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (service: ServiceItem) => {
    setEditingId(service.id);
    setForm({
      title: service.title,
      slug: service.slug,
      short_description: service.short_description,
      full_description: service.full_description || '',
      icon_or_image: service.icon_or_image || 'layout',
      features: service.features || [],
      is_published: service.is_published,
      display_order: service.display_order,
    });
    setFeatureInput('');
    setFormError(null);
    setModalOpen(true);
  };

  const addFeature = () => {
    const cleaned = featureInput.trim();
    if (!cleaned || form.features.includes(cleaned)) return;
    setForm((prev) => ({ ...prev, features: [...prev.features, cleaned] }));
    setFeatureInput('');
  };

  const removeFeature = (feature: string) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((f) => f !== feature),
    }));
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title.trim() || !form.short_description.trim()) {
      setFormError('Title and short description are required.');
      return;
    }

    setIsSaving(true);
    setFormError(null);
    const payload: ServicePayload = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      short_description: form.short_description.trim(),
      full_description: form.full_description.trim(),
      icon_or_image: form.icon_or_image.trim(),
      features: form.features,
      is_published: form.is_published,
      display_order: Number(form.display_order) || 0,
    };

    try {
      if (editingId) {
        await serviceItemService.update(editingId, payload);
      } else {
        await serviceItemService.create(payload);
      }
      setModalOpen(false);
      await fetchServices();
    } catch (err) {
      setFormError(extractApiError(err, 'Unable to save service.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublished = async (service: ServiceItem) => {
    try {
      await serviceItemService.update(service.id, {
        ...service,
        is_published: !service.is_published,
      });
      await fetchServices();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update service status.'));
    }
  };

  const handleDelete = async (service: ServiceItem) => {
    if (!window.confirm(`Delete service "${service.title}"?`)) return;
    try {
      await serviceItemService.remove(service.id);
      await fetchServices();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete service.'));
    }
  };

  return (
    <AdminLayout
      title="Services"
      subtitle="Add, edit, order, and publish services shown on your portfolio."
      actions={
        <Button type="button" onClick={openCreateModal} size="sm">
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </Button>
      }
    >
      {isLoading ? (
        <div className="flex h-56 items-center justify-center rounded-2xl border border-[#E8E8E8] bg-white">
          <LoadingSpinner className="h-7 w-7" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchServices} />
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-10 text-center text-sm text-[#666666]">
          No services found. Click &ldquo;Add Service&rdquo; to create one.
        </div>
      ) : (
        <div className="space-y-4">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E8E8E8] bg-[#F5F5F5] text-[#111111]">
                  <ServiceVisual iconOrImage={service.icon_or_image} title={service.title} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl leading-none text-[#111111]">
                      {service.title}
                    </h2>
                    <span className="rounded-full bg-[#F5F5F5] px-2.5 py-0.5 font-mono text-[11px] text-[#666666]">
                      #{service.display_order}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        service.is_published
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-neutral-100 text-[#666666]'
                      }`}
                    >
                      {service.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#666666]">{service.short_description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => handleTogglePublished(service)}
                  title={service.is_published ? 'Unpublish' : 'Publish'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#111111] hover:border-[#111111]"
                >
                  {service.is_published ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-[#666666]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(service)}
                  title="Edit"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#111111] hover:border-[#111111]"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(service)}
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
        title={editingId ? 'Edit Service' : 'Add Service'}
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                Service Title *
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
              Full Description
            </label>
            <textarea
              rows={3}
              value={form.full_description}
              onChange={(e) => setForm({ ...form, full_description: e.target.value })}
              className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div className="space-y-3 rounded-xl border border-[#E8E8E8] bg-[#F5F5F5] p-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                Icon Preset
              </label>
              <select
                value={
                  SERVICE_ICON_OPTIONS.some((o) => o.value === form.icon_or_image)
                    ? form.icon_or_image
                    : ''
                }
                onChange={(e) => setForm({ ...form, icon_or_image: e.target.value })}
                className="w-full rounded-lg border border-[#E8E8E8] bg-white px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
              >
                <option value="">Custom Image URL</option>
                {SERVICE_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <ImageUploadField
              label="Or Upload Service Icon / Image"
              value={form.icon_or_image.startsWith('http') || form.icon_or_image.startsWith('/') ? form.icon_or_image : ''}
              onChange={(url) => setForm((prev) => ({ ...prev, icon_or_image: url || 'layout' }))}
              folder="services"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#111111]">
              Service Features
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addFeature();
                  }
                }}
                placeholder="e.g. Custom Liquid Sections"
                className="flex-1 rounded-lg border border-[#E8E8E8] px-3.5 py-2 text-sm focus:border-[#111111] focus:outline-none"
              />
              <Button type="button" size="sm" variant="outline" onClick={addFeature}>
                Add
              </Button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {form.features.map((feature) => (
                <span
                  key={feature}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E8E8] bg-[#F5F5F5] px-3 py-1 text-xs text-[#111111]"
                >
                  <span>{feature}</span>
                  <button type="button" onClick={() => removeFeature(feature)}>
                    <X className="h-3 w-3 text-[#666666] hover:text-red-600" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingId ? 'Save Changes' : 'Create Service'}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
