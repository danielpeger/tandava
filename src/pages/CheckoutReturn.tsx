import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { SEOHead } from '@/components/seo/SEOHead';
import { checkoutReturnScheme } from '@/lib/native/checkout';
import { parseNativeApp } from '@/lib/native/platform';
import { useTranslation } from 'react-i18next';
import { brandedCopy, productName } from '@/lib/brand';

export function CheckoutReturn() {
  const [params] = useSearchParams();
  const app = parseNativeApp(params.get('app'));
  const billing = params.get('billing') === '1';
  const { t } = useTranslation('booking');

  return (
    <main className="min-h-dvh bg-background px-6 flex items-center justify-center">
      <SEOHead noindex />
      <div className="max-w-sm text-center space-y-5">
        <p className="text-sm text-muted-foreground">{productName()}</p>
        <h1 className="text-3xl font-semibold">
          {billing ? t('checkoutReturn.billingTitle') : t('checkoutReturn.practiceTitle')}
        </h1>
        <p className="text-muted-foreground">
          {billing ? t('checkoutReturn.billingDesc') : t('checkoutReturn.practiceDesc')}
        </p>
        {app && (
          <Button asChild className="w-full">
            <a href={checkoutReturnScheme(app, billing)}>
              {brandedCopy(app === 'studio' ? t('checkoutReturn.returnToStudio') : t('checkoutReturn.returnToApp'))}
            </a>
          </Button>
        )}
        <p className="text-sm text-muted-foreground">{t('checkoutReturn.tapDone')}</p>
      </div>
    </main>
  );
}

export function CheckoutStatus() {
  const queryClient = useQueryClient();
  const { t } = useTranslation('booking');

  useEffect(() => {
    void queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
    void queryClient.invalidateQueries({ queryKey: ['my-entitlements'] });
  }, [queryClient]);

  return (
    <main className="min-h-dvh bg-background px-6 flex items-center justify-center">
      <SEOHead noindex />
      <div className="max-w-sm space-y-5 text-center">
        <h1 className="text-3xl font-semibold">{t('checkoutReturn.statusTitle')}</h1>
        <p className="text-muted-foreground">{t('checkoutReturn.statusDesc')}</p>
        <Button asChild className="w-full">
          <Link to="/my-schedule">{t('checkoutReturn.viewSchedule')}</Link>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <Link to="/account">{t('checkoutReturn.viewAccount')}</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link to="/discover">{t('checkoutReturn.keepExploring')}</Link>
        </Button>
      </div>
    </main>
  );
}