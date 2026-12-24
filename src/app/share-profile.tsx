import { Button } from '@nkzw/design';
import Stack from '@nkzw/stack';
import { useShared } from '@void/react';
import { Copy } from 'lucide-react';
import { useState } from 'react';
import { text } from '../i18n/text';
import { Checkbox, TextField } from '../ui/fields';
import { FormStack } from '../ui/form-stack';
import { Dialog } from './dialog';
import { useWorkspace, type Shared } from './workspace';

export function ShareProfile({ close }: { close: () => void }) {
  const { user } = useShared<Shared>();
  const { dispatch, document, pending } = useWorkspace();
  const profile = document.profile;
  const [name, setName] = useState(profile?.name ?? user?.name ?? '');
  const [selected, setSelected] = useState(() => new Set(profile?.binderIds ?? []));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const url = profile?.token ? `${location.origin}/p/${profile.token}` : '';
  const save = async (enabled: boolean) => {
    setSaving(true);
    setError('');
    setCopied(false);
    try {
      await dispatch({
        profile: {
          binderIds: document.binders.filter(({ id }) => selected.has(id)).map(({ id }) => id),
          name: enabled ? name.trim() : profile!.name,
          token: enabled ? (profile?.token ?? crypto.randomUUID()) : null,
        },
        type: 'profile.settings',
      });
    } catch {
      setError(text('Couldn’t save. Try again.'));
    } finally {
      setSaving(false);
    }
  };
  return (
    <Dialog close={close} title={text('Share profile')}>
      <FormStack
        onSubmit={(event) => {
          event.preventDefault();
          void save(true);
        }}
      >
        <TextField
          label={text('Public name')}
          maxLength={80}
          onChange={setName}
          required
          value={name}
        />
        <Stack gap={12} vertical>
          <p className="muted">
            {text(
              'Only selected binders appear on your profile. Anyone with the link can view them.',
            )}
          </p>
          {document.binders.map((binder) => (
            <Checkbox
              checked={selected.has(binder.id)}
              key={binder.id}
              label={binder.name}
              onChange={(checked) => {
                setSelected((current) => {
                  const next = new Set(current);
                  if (checked) {
                    next.add(binder.id);
                  } else {
                    next.delete(binder.id);
                  }
                  return next;
                });
              }}
            />
          ))}
        </Stack>
        <Stack gap={12} wrap>
          <Button disabled={saving || !name.trim()} type="submit" variant="primary">
            {text(url ? 'Save changes' : 'Create profile link')}
          </Button>
          {url && (
            <Button
              disabled={saving}
              onClick={() => void save(false)}
              type="button"
              variant="quiet"
            >
              {text('Stop sharing')}
            </Button>
          )}
        </Stack>
      </FormStack>
      {url && (
        <Stack gap={16} vertical>
          <TextField label={text('Profile link')} readOnly value={url} />
          <Stack gap={12} wrap>
            <Button
              disabled={pending > 0}
              icon={<Copy size={16} />}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
              type="button"
            >
              {text(copied ? 'Copied' : 'Copy link')}
            </Button>
            {!pending && (
              <a className="nkzw-button" data-variant="quiet" href={url}>
                {text('View profile')}
              </a>
            )}
          </Stack>
        </Stack>
      )}
      {error && <p role="alert">{error}</p>}
    </Dialog>
  );
}
