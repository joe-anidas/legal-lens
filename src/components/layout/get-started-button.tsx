
'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '../ui/skeleton';

export default function GetStartedButton() {
  const { user, userRole, loading } = useAuth();
  const { t } = useTranslation();

  if (loading) {
    return <Skeleton className="h-12 w-40 rounded-lg" />;
  }

  // Determine href based on user role
  let href = '/sign-up';
  let text = t('common.createAccount');

  if (user) {
    if (userRole === 'admin') {
      href = '/dashboard/admin';
      text = t('common.goToDashboard');
    } else if (userRole === 'lawyer') {
      href = '/dashboard/lawyer';
      text = t('common.goToDashboard');
    } else {
      href = '/legal-lens';
      text = t('common.upload');
    }
  }

  return (
    <Button asChild size="lg">
      <Link href={href}>{text}</Link>
    </Button>
  );
}
