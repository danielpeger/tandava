import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { ManageLayout } from './ManageLayout';
import { isLiveStudioRoute } from '@/lib/hosted/studioRoutes';
import { useTranslation } from 'react-i18next';

export function StudioFeatureBoundary({ children }: { children: ReactNode }) {
  const { t } = useTranslation('manage');
  const { isDemoMode } = useAuth();
  const { pathname } = useLocation();
  if (isDemoMode || isLiveStudioRoute(pathname)) return <>{children}</>;
  return (
    <ManageLayout>
      <div className="mx-auto max-w-xl space-y-4 py-12">
        <h1 className="text-2xl font-semibold">{t('studioFeatureBoundary.title')}</h1>
        <p className="text-muted-foreground">{t('studioFeatureBoundary.body')}</p>
        <Button asChild><Link to="/manage">{t('studioFeatureBoundary.backToDashboard')}</Link></Button>
      </div>
    </ManageLayout>
  );
}
