import { useTranslations } from 'next-intl';
import { buttonClassName, Icon } from '@/components/atoms';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

export default function NotFoundPage() {
  const t = useTranslations('errors.notFound');
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas p-6 text-center">
      <p className="text-6xl font-bold tracking-tight text-accent tablet:text-7xl">404</p>
      <h1 className="text-2xl font-semibold tracking-tight text-fg">{t('title')}</h1>
      <p className="max-w-md text-fg-muted">{t('description')}</p>
      <Link href={ROUTES.home} className={buttonClassName({ variant: 'secondary' })}>
        <Icon name="arrow-left" size={16} />
        {t('back')}
      </Link>
    </main>
  );
}
