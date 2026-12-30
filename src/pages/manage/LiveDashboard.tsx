import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Tag, Share2, Settings, Code2, Workflow, ScanLine } from 'lucide-react';
import { canScanPasses } from '@/lib/native/scanner';
import { useAuth } from '@/contexts/AuthContext';
import { CapacityReview } from '@/components/manage/CapacityReview';
import { ManageLayout } from '@/components/manage/ManageLayout';
import { Button } from '@/components/ui/button';
import { useMyAdminStudio } from '@/hooks/useAttribution';
import { canOpenLiveStudioRoute } from '@/lib/hosted/studioRoutes';
import { useTranslation } from 'react-i18next';

export default function LiveDashboard() {
  const { permissions, profile } = useAuth();
  const { data: studio, isLoading, isError, refetch } = useMyAdminStudio();
  const { t } = useTranslation('manage');

  const actions = [
    { href: '/manage/offerings', titleKey: 'liveDashboard.actionOfferingsTitle', detailKey: 'liveDashboard.actionOfferingsDetail', icon: Tag },
    { href: '/manage/share', titleKey: 'liveDashboard.actionShareTitle', detailKey: 'liveDashboard.actionShareDetail', icon: Share2 },
    { href: '/manage/embed', titleKey: 'liveDashboard.actionEmbedTitle', detailKey: 'liveDashboard.actionEmbedDetail', icon: Code2 },
    { href: '/manage/automations', titleKey: 'liveDashboard.actionAutomationsTitle', detailKey: 'liveDashboard.actionAutomationsDetail', icon: Workflow },
    { href: '/manage/settings', titleKey: 'liveDashboard.actionSettingsTitle', detailKey: 'liveDashboard.actionSettingsDetail', icon: Settings },
  ] as const;

  return (
    <ManageLayout>
      <div className="mx-auto max-w-5xl space-y-7">
        <header className="space-y-2">
          <p className="text-sm text-primary">{t('liveDashboard.yourStudio')}</p>
          <h1 className="text-3xl font-semibold tracking-tight">{t('liveDashboard.title')}</h1>
          <p className="text-muted-foreground">{t('liveDashboard.subtitle')}</p>
        </header>
        {isLoading ? (
          <p role="status">{t('liveDashboard.loadingStudio')}</p>
        ) : isError ? (
          <div role="alert" className="space-y-3 rounded-xl border p-6">
            <p>{t('liveDashboard.loadError')}</p>
            <Button variant="outline" onClick={() => void refetch()}>
              {t('liveDashboard.tryAgain')}
            </Button>
          </div>
        ) : !studio ? (
          <section className="space-y-4 rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">{t('liveDashboard.setupTitle')}</h2>
            <p className="text-muted-foreground">{t('liveDashboard.setupBody')}</p>
            <Button asChild>
              <Link to="/manage/onboarding">{t('liveDashboard.setupCta')}</Link>
            </Button>
          </section>
        ) : (
          <>
            {canScanPasses() && (
              <Link
                to="/scan"
                className="flex items-center gap-4 rounded-2xl bg-primary p-6 text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ScanLine className="h-8 w-8 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-lg font-bold">{t('liveDashboard.scanPassesTitle')}</span>
                  <span className="block text-sm opacity-90">{t('liveDashboard.scanPassesDetail')}</span>
                </span>
              </Link>
            )}
            <section className="space-y-4 rounded-2xl border border-primary/25 bg-primary/5 p-6 sm:p-8">
              <Calendar className="h-7 w-7 text-primary" aria-hidden="true" />
              <div className="space-y-2">
                <h2 className="text-xl font-semibold">{t('liveDashboard.scheduleTitle')}</h2>
                <p className="max-w-xl text-muted-foreground">
                  {t('liveDashboard.scheduleBody', { name: studio.name })}
                </p>
              </div>
              <Button asChild>
                <Link to="/manage/schedule">
                  {t('liveDashboard.openSchedule')}{' '}
                  <ArrowRight className="ms-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </section>
            {(profile?.role === 'owner' || profile?.role === 'admin') &&
              (studio.staff_role === 'owner' || studio.staff_role === 'admin') &&
              canOpenLiveStudioRoute('/manage/schedule', permissions) && (
                <CapacityReview studioId={studio.studio_id} profileId={profile.id} />
              )}
            <section aria-label={t('liveDashboard.toolsAria')} className="grid gap-3 sm:grid-cols-2">
              {actions
                .filter((action) => canOpenLiveStudioRoute(action.href, permissions))
                .map(({ href, titleKey, detailKey, icon: Icon }) => (
                  <Link
                    key={href}
                    to={href}
                    className="group flex gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Icon className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                    <div className="space-y-1">
                      <h2 className="font-semibold">{t(titleKey)}</h2>
                      <p className="text-sm leading-relaxed text-muted-foreground">{t(detailKey)}</p>
                    </div>
                  </Link>
                ))}
            </section>
          </>
        )}
      </div>
    </ManageLayout>
  );
}