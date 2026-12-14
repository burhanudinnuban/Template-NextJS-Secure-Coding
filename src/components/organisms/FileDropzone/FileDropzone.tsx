'use client';

import { type DragEvent, useId, useState } from 'react';
import { cn } from '@/lib/utils/cn';

export type FileRejectionReason = 'type' | 'size';

export interface FileDropzoneProps {
  accept: readonly string[];
  maxSizeBytes: number;
  onFileAccepted: (file: File) => void;
  onFileRejected: (reason: FileRejectionReason, file: File) => void;
  label: string;
  hint: string;
  disabled?: boolean;
}

/**
 * Drag & drop / click-to-select file input.
 * The type & size checks here are for user experience only — the backend validates
 * the real content (magic number) and size again.
 */
export function FileDropzone({
  accept,
  maxSizeBytes,
  onFileAccepted,
  onFileRejected,
  label,
  hint,
  disabled = false,
}: FileDropzoneProps) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file || disabled) {
      return;
    }
    if (!accept.includes(file.type)) {
      onFileRejected('type', file);
    } else if (file.size > maxSizeBytes) {
      onFileRejected('size', file);
    } else {
      onFileAccepted(file);
    }
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  return (
    <label
      htmlFor={inputId}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed p-8 text-center',
        dragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-white hover:bg-slate-50',
        disabled && 'cursor-not-allowed opacity-60',
      )}
    >
      <span className="text-sm font-medium text-slate-800">{label}</span>
      <span className="text-xs text-slate-500">{hint}</span>
      <input
        id={inputId}
        type="file"
        className="sr-only"
        accept={accept.join(',')}
        disabled={disabled}
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = ''; // allow selecting the same file again
        }}
      />
    </label>
  );
}
