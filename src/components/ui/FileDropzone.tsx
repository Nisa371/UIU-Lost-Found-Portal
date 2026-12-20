import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { type DragEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { cn } from '@/utils/cn';

const DEFAULT_ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
const DEFAULT_MAX_SIZE_BYTES = 5 * 1024 * 1024;
const DEFAULT_MAX_FILES = 3;

export interface FileDropzoneProps {
  label?: string;
  hint?: string;
  files: File[];
  onChange: (files: File[]) => void;
  maxFiles?: number;
  maxSizeBytes?: number;
  accept?: string[];
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileDropzone({
  label,
  hint,
  files,
  onChange,
  maxFiles = DEFAULT_MAX_FILES,
  maxSizeBytes = DEFAULT_MAX_SIZE_BYTES,
  accept = DEFAULT_ACCEPT,
  error,
  disabled = false,
  required = false,
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const previews = useMemo(() => {
    const canCreateObjectUrl =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';
    return files.map((file) => {
      if (!canCreateObjectUrl) {
        return { file, url: null };
      }
      try {
        return { file, url: URL.createObjectURL(file) };
      } catch {
        return { file, url: null };
      }
    });
  }, [files]);

  useEffect(() => {
    const canRevoke =
      typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function';
    if (!canRevoke) return;
    return () => {
      previews.forEach((preview) => {
        if (preview.url) {
          URL.revokeObjectURL(preview.url);
        }
      });
    };
  }, [previews]);

  const validateAndAdd = (incoming: FileList | File[]) => {
    const incomingArray = Array.from(incoming);
    if (incomingArray.length === 0) return;

    const errors: string[] = [];
    const validFiles: File[] = [];
    const remainingSlots = maxFiles - files.length;

    if (remainingSlots <= 0) {
      setLocalError(`Maximum of ${maxFiles} image${maxFiles === 1 ? '' : 's'} allowed.`);
      return;
    }

    for (const file of incomingArray) {
      if (!accept.includes(file.type)) {
        errors.push(`"${file.name}" has an unsupported file type. Use JPG, PNG, or WebP.`);
        continue;
      }
      if (file.size > maxSizeBytes) {
        errors.push(
          `"${file.name}" exceeds the ${formatBytes(maxSizeBytes)} size limit.`,
        );
        continue;
      }
      if (validFiles.length >= remainingSlots) {
        errors.push(`Maximum of ${maxFiles} image${maxFiles === 1 ? '' : 's'} allowed.`);
        break;
      }
      validFiles.push(file);
    }

    setLocalError(errors.length > 0 ? errors[0] : null);

    if (validFiles.length > 0) {
      onChange([...files, ...validFiles]);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    validateAndAdd(event.dataTransfer.files);
  };

  const handleRemove = (index: number) => {
    setLocalError(null);
    onChange(files.filter((_, i) => i !== index));
  };

  const displayError = error ?? localError;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-uiu-navy"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-rose-600" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'relative rounded-xl border-2 border-dashed p-5 text-center transition-colors',
          isDragging
            ? 'border-uiu-orange bg-uiu-orange-light/50'
            : displayError
              ? 'border-rose-400 bg-rose-50/40'
              : 'border-slate-300 bg-slate-50/70 hover:border-slate-400',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple={maxFiles > 1}
          accept={accept.join(',')}
          disabled={disabled || files.length >= maxFiles}
          onChange={(e) => {
            if (e.target.files) {
              validateAndAdd(e.target.files);
            }
            e.target.value = '';
          }}
          className="sr-only"
        />

        <div className="flex flex-col items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-uiu-orange shadow-sm ring-1 ring-slate-200">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm text-uiu-slate">
            <button
              type="button"
              disabled={disabled || files.length >= maxFiles}
              onClick={() => inputRef.current?.click()}
              className="font-semibold text-uiu-orange hover:text-uiu-orange-hover underline-offset-2 hover:underline cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            >
              Click to upload
            </button>{' '}
            or drag and drop
          </p>
          <p className="text-xs text-slate-500">
            {hint ??
              `JPG, PNG, or WebP \u2022 Max ${formatBytes(maxSizeBytes)} each \u2022 Up to ${maxFiles} image${maxFiles === 1 ? '' : 's'}`}
          </p>
        </div>
      </div>

      {displayError && (
        <p className="text-xs text-rose-600" role="alert">
          {displayError}
        </p>
      )}

      {previews.length > 0 && (
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {previews.map(({ file, url }, index) => (
            <li
              key={`${file.name}-${file.size}-${index}`}
              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="aspect-video w-full bg-slate-100 flex items-center justify-center overflow-hidden">
                {url ? (
                  <img
                    src={url}
                    alt={file.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImagePlus className="h-6 w-6 text-slate-400" aria-hidden="true" />
                )}
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-uiu-navy">
                    {file.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {formatBytes(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleRemove(index)}
                  aria-label={`Remove ${file.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
