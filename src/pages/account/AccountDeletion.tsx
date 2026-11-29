import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { deletionExpectedBy, getDeletionRequest, requestAccountDeletion } from '@/lib/accountDeletion';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/contexts/LocaleContext';

export function AccountDeletion({ userId }: { userId: string }) {
  const client = useQueryClient();
  const { t } = useTranslation('common');
  const { formatDate } = useLocale();
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const key = ['account-deletion', userId];
  const request = useQuery({ queryKey: key, queryFn: getDeletionRequest, retry: false });

  const statusLabel = (status: string) => {
    if (status === 'pending') return t('accountDeletion.statusPending');
    if (status === 'processing') return t('accountDeletion.statusProcessing');
    return t('accountDeletion.statusCompleted');
  };

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      client.setQueryData(key, await requestAccountDeletion(confirmation));
    } catch (e) {
      setError(e instanceof Error ? e.message : t('accountDeletion.verifyError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('accountDeletion.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm">{t('accountDeletion.intro')}</p>
        {request.data ? (
          <div role="status" className="text-sm">
            <p>
              {statusLabel(request.data.status)}. {t('accountDeletion.reference', { id: request.data.id })}
            </p>
            <p>{t('accountDeletion.submitted', { date: formatDate(request.data.requested_at) })}</p>
            {request.data.status !== 'completed' && (
              <p>
                {t('accountDeletion.expectedBy', {
                  date: formatDate(deletionExpectedBy(request.data.requested_at).toISOString()),
                })}
              </p>
            )}
          </div>
        ) : (
          <>
            <p className="text-sm">{t('accountDeletion.confirmHint')}</p>
            {request.isError ? (
              <p role="alert">{t('accountDeletion.unavailable')}</p>
            ) : (
              <>
                <Label htmlFor="deletion-confirmation">{t('accountDeletion.typeDelete')}</Label>
                <Input
                  id="deletion-confirmation"
                  autoComplete="off"
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                />
                <Button
                  variant="destructive"
                  disabled={busy || request.isLoading || confirmation !== 'DELETE'}
                  onClick={submit}
                >
                  {busy ? t('accountDeletion.submitting') : t('accountDeletion.requestDeletion')}
                </Button>
              </>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </CardContent>
    </Card>
  );
}