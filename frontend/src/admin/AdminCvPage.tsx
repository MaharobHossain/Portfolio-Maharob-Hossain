import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AdminLayout } from '../layouts/AdminLayout';
import { uploadService } from '../services/uploadService';
import { ResumeDocument } from '../types';
import { extractApiError, formatDate } from '../utils/format';

export function AdminCvPage() {
  useDocumentTitle('Manage CV / Resume — Portfolio CMS');
  const [resume, setResume] = useState<ResumeDocument | null>(null);
  const [title, setTitle] = useState('Maharob Hossain CV');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadResume = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await uploadService.getResume();
      setResume(data);
      if (data.title) {
        setTitle(data.title);
      }
    } catch (err) {
      setError(extractApiError(err, 'Failed to load current CV details.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadResume();
  }, [loadResume]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a CV file (PDF, PNG, JPG, WEBP, DOC, or DOCX).');
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const uploaded = await uploadService.uploadResume(
        selectedFile,
        title.trim() || 'Maharob Hossain CV',
      );
      setResume(uploaded);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setSuccessMsg('CV uploaded and linked to the public header Download CV button.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to upload CV.'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!window.confirm('Remove the currently published CV?')) return;
    setIsDeleting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await uploadService.removeResume();
      setResume({
        has_cv: false,
        title: '',
        file_url: '',
        original_filename: '',
        file_format: '',
        storage: '',
        updated_at: null,
      });
      setSuccessMsg('CV removed.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to remove CV.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const isImageCv = Boolean(
    resume?.has_cv && ['PNG', 'JPG', 'JPEG', 'WEBP'].includes(resume.file_format.toUpperCase()),
  );

  return (
    <AdminLayout
      title="CV / Resume"
      subtitle="Upload your CV in PDF, PNG, JPG, WEBP, or DOCX format. It connects automatically to the header Download CV button."
    >
      {isLoading ? (
        <div className="flex h-56 items-center justify-center rounded-2xl border border-[#E8E8E8] bg-white">
          <LoadingSpinner className="h-7 w-7" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <form
              onSubmit={handleUpload}
              className="space-y-5 rounded-2xl border border-[#E8E8E8] bg-white p-6"
            >
              <h2 className="font-display text-2xl text-[#111111]">
                {resume?.has_cv ? 'Replace Active CV' : 'Upload New CV'}
              </h2>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                  Document Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Maharob Hossain CV"
                  className="w-full rounded-lg border border-[#E8E8E8] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#111111]">
                  CV File (PDF, PNG, JPG, WEBP, DOC, DOCX — max 10 MB)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,application/pdf,image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="block w-full rounded-xl border border-dashed border-[#D4D4D8] bg-[#F5F5F5] p-4 text-sm text-[#111111] file:mr-4 file:rounded-full file:border-0 file:bg-[#111111] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#2a2a2a]"
                />
                {selectedFile && (
                  <p className="mt-2 font-mono text-xs text-[#666666]">
                    Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>

              {error && <ErrorState message={error} />}

              {successMsg && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              <Button type="submit" disabled={isUploading || !selectedFile}>
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>{isUploading ? 'Uploading CV...' : 'Upload & Publish CV'}</span>
              </Button>
            </form>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E8E8E8] bg-white p-6">
              <h2 className="font-display text-2xl text-[#111111]">Current Active CV</h2>

              {!resume?.has_cv ? (
                <div className="mt-5 rounded-xl border border-dashed border-[#E8E8E8] bg-[#F5F5F5] p-8 text-center">
                  <FileText className="mx-auto h-8 w-8 text-[#666666]" />
                  <p className="mt-3 text-sm font-medium text-[#111111]">
                    No CV uploaded yet
                  </p>
                  <p className="mt-1 text-xs text-[#666666]">
                    Upload any PDF, PNG, JPG, or DOCX file on the left to enable the Download CV
                    button on the public header.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-5">
                  <div className="flex items-start justify-between gap-4 rounded-xl border border-[#E8E8E8] bg-[#F5F5F5] p-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[11px] font-medium text-white">
                          {resume.file_format}
                        </span>
                        <span className="font-mono text-xs text-[#666666]">
                          {resume.storage}
                        </span>
                      </div>
                      <p className="mt-2 truncate text-sm font-semibold text-[#111111]">
                        {resume.title}
                      </p>
                      <p className="truncate font-mono text-xs text-[#666666]">
                        {resume.original_filename}
                      </p>
                      {resume.updated_at && (
                        <p className="mt-1 text-[11px] text-[#666666]">
                          Updated {formatDate(resume.updated_at)}
                        </p>
                      )}
                    </div>
                  </div>

                  {isImageCv && (
                    <div className="overflow-hidden rounded-xl border border-[#E8E8E8] bg-[#F5F5F5]">
                      <img
                        src={resume.file_url}
                        alt={resume.title}
                        className="max-h-72 w-full object-contain"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={uploadService.getResumeDownloadUrl()}
                      download={resume.original_filename || true}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111111] px-5 text-xs font-medium text-white hover:bg-[#2a2a2a]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Test Download</span>
                    </a>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={isDeleting}
                      onClick={handleRemove}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{isDeleting ? 'Removing...' : 'Remove CV'}</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
