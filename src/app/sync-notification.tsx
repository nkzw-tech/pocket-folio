import { Button, Notification } from '@nkzw/design';
import Stack from '@nkzw/stack';
import { useEffect, useState } from 'react';
import { text } from '../i18n/text';

type Props = {
  discard: () => Promise<void>;
  error: string;
  pending: number;
  retry: () => Promise<void>;
  syncing: boolean;
};

export function SyncNotification({ discard, error, pending, retry, syncing }: Props) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 1000);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) {
    return null;
  }
  const canDiscard = Boolean(error && pending);
  const message =
    error ||
    `${pending} · ${syncing ? text('Syncing…') : text('Changes are saved on this device. Sync will retry.')}`;
  return (
    <Notification className="sync-notification" role={error ? 'alert' : 'status'}>
      {message}
      {error && (
        <Stack as="span" gap={8} wrap>
          <Button action={retry} size="small">
            {text('Retry')}
          </Button>
          {canDiscard && (
            <Button
              action={async () => {
                if (
                  confirm(
                    text(
                      'Discard unsynced edits on this device and restore the server copy? Export a backup first if you want to keep them.',
                    ),
                  )
                ) {
                  await discard();
                }
              }}
              size="small"
              tone="danger"
            >
              {text('Discard unsynced edits')}
            </Button>
          )}
        </Stack>
      )}
    </Notification>
  );
}
