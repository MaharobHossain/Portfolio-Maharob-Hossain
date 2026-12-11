import React, { useRef, useState } from 'react';
import { Film, Loader2, Trash2, Upload } from 'lucide-react';
import { uploadService } from '../../services/uploadService';
import { extractApiError } from '../../utils/format';

interface VideoUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: 'projects' | 'services' | 'testimonials' | 'general';
  helperText?: string;
}

export function VideoUploadField({
  label,
  value,
  onChange,
  folder = 'projects',
  helperText,
}: VideoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);
    try {
      const response = await uploadService.uploadVideo(file, folder);
      onChange(response.url);
    } catch (err) {
      setUploadError(extractApiError(err, 'Failed to upload video.'));
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#111111]">{label}</label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E8E8E8] bg-[#F5F5F5]">
          {value ? (
            <>
              <video
                src={value}
                muted
                playsInline
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onChange('')}
                title="Remove video"
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <Film className="h-6 w-6 text-[#666666]" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#111111] bg-[#111111] px-4 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2a] disabled:opacity-50"
            >
              {isUploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {isUploading ? 'Uploading Video...' : 'Upload Screen Recording'}
            </button>
            <span className="text-xs text-[#666666]">MP4, WEBM, MOV up to 50 MB</span>
          </div>

          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste a video URL"
            className="w-full rounded-lg border border-[#E8E8E8] bg-white px-3 py-2 text-sm text-[#111111] placeholder:text-[#666666]/70 focus:border-[#111111] focus:outline-none"
          />

          {helperText && <p className="text-xs text-[#666666]">{helperText}</p>}
          {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
        </div>
      </div>
    </div>
  );
}
