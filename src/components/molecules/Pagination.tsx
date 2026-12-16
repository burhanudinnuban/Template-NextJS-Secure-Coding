'use client';

import { useTranslations } from 'next-intl';
import { Button } from '../atoms/Button';
import { Icon } from '../atoms/Icon';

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
    <nav aria-label={t('label')} className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-fg-muted">
        {t('summary', { page, totalPages: Math.max(totalPages, 1), total })}
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <Icon name="chevron-left" size={16} />
          <span className="max-tablet:sr-only">{t('previous')}</span>
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="max-tablet:sr-only">{t('next')}</span>
          <Icon name="chevron-right" size={16} />
        </Button>
      </div>
    </nav>
  );
}
