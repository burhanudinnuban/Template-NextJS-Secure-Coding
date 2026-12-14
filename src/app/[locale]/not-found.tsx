import { useTranslations } from 'next-intl';
import { Heading, Text } from '@/components/atoms';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

export default function NotFoundPage() {
  const t = useTranslations('errors.notFound');
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <Heading level={1}>{t('title')}</Heading>
      <Text tone="muted">{t('description')}</Text>
      <Link href={ROUTES.dashboard} className="text-sm font-medium text-brand-700 hover:underline">
        {t('back')}
      </Link>
    </main>
  );
}
