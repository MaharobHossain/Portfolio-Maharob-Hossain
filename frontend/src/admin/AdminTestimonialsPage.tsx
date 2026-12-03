import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Eye, EyeOff, Loader2, Plus, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { ImageUploadField } from '../components/ui/ImageUploadField';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { Modal } from '../components/ui/Modal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AdminLayout } from '../layouts/AdminLayout';
import { testimonialService } from '../services/testimonialService';
import { Testimonial, TestimonialPayload } from '../types';
import { extractApiError } from '../utils/format';

interface TestimonialFormState {
  client_name: string;
  client_designation: string;
  company_name: string;
  content: string;
  profile_image: string;
  is_published: boolean;
  display_order: number;
}

const EMPTY_FORM: TestimonialFormState = {
  client_name: '',
  client_designation: '',
  company_name: '',
  content: '',
  profile_image: '',
  is_published: true,
  display_order: 0,
};

export function AdminTestimonialsPage() {
  useDocumentTitle('Manage Testimonials — Portfolio CMS');
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<TestimonialFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchTestimonials = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await testimonialService.list({ all: true, page_size: 100 });
      setTestimonials(response.results);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load testimonials.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTestimonials();
  }, [fetchTestimonials]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: testimonials.length + 1 });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: Testimonial) => {
    setEditingId(item.id);
    setForm({
      client_name: item.client_name,
      client_designation: item.client_designation,
      company_name: item.company_name || '',
      content: item.content,
      profile_image: item.profile_image || '',
      is_published: item.is_published,
      display_order: item.display_order,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.client_name.trim() || !form.client_designation.trim() || !form.content.trim()) {
      setFormError('Client name, designation, and testimonial content are required.');
      return;
    }

    setIsSaving(true);
    setFormError(null);
    const payload: TestimonialPayload = {
      client_name: form.client_name.trim(),
      client_designation: form.client_designation.trim(),
      company_name: form.company_name.trim(),
      content: form.content.trim(),
      profile_image: form.profile_image.trim(),
      is_published: form.is_published,
      display_order: Number(form.display_order) || 0,
    };

    try {
      if (editingId) {
        await testimonialService.update(editingId, payload);
      } else {
        await testimonialService.create(payload);
      }
      setModalOpen(false);
      await fetchTestimonials();
    } catch (err) {
      setFormError(extractApiError(err, 'Unable to save testimonial.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublished = async (item: Testimonial) => {
    try {
      await testimonialService.update(item.id, {
        ...item,
        is_published: !item.is_published,
      });
      await fetchTestimonials();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update testimonial status.'));
    }
  };

  const handleDelete = async (item: Testimonial) => {
    if (!window.confirm(`Delete testimonial from "${item.client_name}"?`)) return;
    try {
      await testimonialService.remove(item.id);
      await fetchTestimonials();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete testimonial.'));
    }
  };

  return (
    <AdminLayout
      title="Testimonials"
      subtitle="Add genuine client reviews. The public section stays hidden until at least one testimonial is published."
      actions={
        <Button type="button" onClick={openCreateModal} size="sm">
          <Plus className="h-4 w-4" />
          <span>Add Testimonial</span>
        </Button>
      }
    >
      {isLoading ? (
        <div className="flex h-56 items-center justify-center rounded-2xl border border-[#E8E8E8] bg-white">
          <LoadingSpinner className="h-7 w-7" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchTestimonials} />
      ) : testimonials.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-10 text-center text-sm text-[#666666]">
          No testimonials added yet. When you publish a real client review here, it will appear on
          the public portfolio automatically.
        </div>
      ) : (
        <div className="space-y-4">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-4">
                {item.profile_image ? (
                  <img
                    src={item.profile_image}
                    alt={item.client_name}
                    className="h-12 w-12 shrink-0 rounded-full border border-[#E8E8E8] object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#111111] font-display text-2xl text-white">
                    {item.client_name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl leading-none text-[#111111]">
                      {item.client_name}
                    </h2>
                    <span className="text-xs text-[#666666]">
                      {item.client_designation}
                      {item.company_name ? ` · ${item.company_name}` : ''}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        item.is_published
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-neutral-100 text-[#666666]'
                      }`}
                    >
                      {item.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-[#666666]">
                    &ldquo;{item.content}&rdquo;
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => handleTogglePublished(item)}
                  title={item.is_published ? 'Unpublish' : 'Publish'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#111111] hover:border-[#111111]"
                >
                  {item.is_published ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-[#666666]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  title="Edit"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#111111] hover:border-[#111111]"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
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
        title={editingId ? 'Edit Testimonial' : 'Add Testimonial'}
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                Client Name *
              </label>
              <input
                type="text"
                value={form.client_name}
                onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                Designation *
              </label>
              <input
                type="text"
                value={form.client_designation}
                onChange={(e) => setForm({ ...form, client_designation: e.target.value })}
                placeholder="e.g. Founder / Product Manager"
                className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#111111]">
              Company Name
            </label>
            <input
              type="text"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#111111]">
              Testimonial Content *
            </label>
            <textarea
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
              required
            />
          </div>

          <ImageUploadField
            label="Client Profile Image"
            value={form.profile_image}
            onChange={(url) => setForm((prev) => ({ ...prev, profile_image: url }))}
            folder="testimonials"
          />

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
              <span>{editingId ? 'Save Changes' : 'Create Testimonial'}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
