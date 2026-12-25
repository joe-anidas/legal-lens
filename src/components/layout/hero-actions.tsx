
'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth/auth-provider';
import GetStartedButton from '@/components/layout/get-started-button';
import { Button } from '@/components/ui/button';
import { Skeleton } from '../ui/skeleton';
import { useTranslation } from 'react-i18next';

export default function HeroActions() {
  const { user, loading } = useAuth();
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-12 w-40 rounded-lg" />
        <Skeleton className="h-12 w-28 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <GetStartedButton />
      {!user && (
        <Button asChild variant="outline" size="lg">
          <Link href="/sign-in">{t('common.signIn')}</Link>
        </Button>
      )}
    </div>
  );
}
