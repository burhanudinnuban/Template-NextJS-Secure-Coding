'use client';

import { useTranslations } from 'next-intl';
import { Button } from '../../atoms/Button';

export interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({ page, totalPages, total, onPageChange, disabled }: PaginationProps) {
  const t = useTranslations('common.pagination');
  return (
    <nav aria-label={t('label')} className="flex items-center justify-between gap-4 pt-4">
      <p className="text-sm text-slate-500">{t('summary', { page, totalPages, total })}</p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          {t('previous')}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          {t('next')}
        </Button>
      </div>
    </nav>
  );
}
