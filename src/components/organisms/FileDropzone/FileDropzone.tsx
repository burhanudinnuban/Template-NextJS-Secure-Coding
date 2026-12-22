'use client';

import { type DragEvent, useId, useState } from 'react';
import { cn } from '@/lib/utils';
import { Icon } from '@/components/atoms';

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
        'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors',
        'has-focus-visible:border-brand-500 has-focus-visible:bg-accent-soft/50',
        dragging
          ? 'border-brand-500 bg-accent-soft'
          : 'border-line-strong bg-surface-muted/50 hover:border-accent-line hover:bg-accent-soft/40',
        disabled && 'cursor-not-allowed opacity-60',
      )}
    >
      <span className="grid size-12 place-items-center rounded-full bg-surface text-accent shadow-xs ring-1 ring-line">
        <Icon name="upload" size={22} />
      </span>
      <span className="text-sm font-medium text-fg">{label}</span>
      <span className="text-xs text-fg-muted">{hint}</span>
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
