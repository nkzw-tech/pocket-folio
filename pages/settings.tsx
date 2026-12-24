import { Box, Button, Disclosure, Fieldset, PageHeader, Tabs } from '@nkzw/design';
import Stack from '@nkzw/stack';
import { Link, useRouter, useShared } from '@void/react';
import { useLocaleContext } from 'fbtee';
import { RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { scopes as apiScopes, type Scope } from '../src/api/policy';
import { AccountSecurity } from '../src/app/account-security';
import { AgentSetup } from '../src/app/agent-setup';
import { BinderAppearance } from '../src/app/binder-appearance';
import { CollectionData } from '../src/app/collection-data';
import { DeleteAccount } from '../src/app/delete-account';
import { cardsById, splitPrinting, statusLabel, cardStatus } from '../src/app/model';
import { useWorkspace, type Shared } from '../src/app/workspace';
import { CardLanguagePicker } from '../src/i18n/card-language';
import { LanguagePicker } from '../src/i18n/locale';
import { text } from '../src/i18n/text';
import { Select } from '../src/select';
import { Checkbox, TextField } from '../src/ui/fields';
import { FormStack } from '../src/ui/form-stack';
import '../src/app/settings.css';
const jsonString = z.string().transform((source, context) => {
  try {
    const value: unknown = JSON.parse(source);
    return value;
  } catch {
    context.addIssue({ code: 'custom', message: 'Invalid JSON' });
    return z.NEVER;
  }
});
const keySchema = z.object({
  expiresAt: z.number(),
  id: z.string(),
  lastUsedAt: z.number().nullable(),
  name: z.string(),
  prefix: z.string(),
  revokedAt: z.number().nullable(),
  scopes: jsonString.pipe(z.array(z.enum(apiScopes))),
});
const statusValue = z.union([z.boolean(), z.enum(['purchased', 'wishlist'])]);
const activitySchema = z.object({
  changes: jsonString.pipe(
    z.object({
      binders: z.array(
        z.object({
          action: z.enum(['created', 'deleted', 'updated']),
          id: z.string(),
          name: z.string(),
        }),
      ),
      ownership: z.array(
        z.object({ after: statusValue, before: statusValue, printing: z.string() }),
      ),
      profile: z.object({}).optional(),
    }),
  ),
  createdAt: z.number(),
  id: z.string(),
  keyName: z.string(),
});
const keyList = z.object({ keys: z.array(keySchema) });
const activityList = z.object({ activity: z.array(activitySchema) });
const createdKey = z.object({ key: z.string().min(1) });
const revokedKey = z.object({ revoked: z.literal(true) });
const errorResponse = z.object({ error: z.string() });
const permissions: Array<[Scope, string]> = [
  ['collection:read', 'Read collection'],
  ['ownership:write', 'Change card status'],
  ['binders:write', 'Create and arrange binders'],
  ['binders:delete', 'Delete binders'],
  ['sharing:write', 'Manage share links'],
];
async function request<T>(path: string, schema: z.ZodType<T>, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(path, { ...options, headers });
  const data: unknown = await response.json();
  if (!response.ok) {
    throw new Error(
      errorResponse.safeParse(data).data?.error ?? text('Could not complete the request.'),
    );
  }
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(text('Could not complete the request.'));
  }
  return result.data;
}
export default function Settings() {
  const { user } = useShared<Shared>();
  const router = useRouter();
  const requestedTab = router.query.get('tab');
  const tab = requestedTab === 'api' || requestedTab === 'account' ? requestedTab : 'app';
  const [visited, setVisited] = useState<ReadonlySet<string>>(() => new Set([tab]));
  const selectTab = (value: string) => {
    setVisited((previous) => new Set([...previous, value]));
    void router.visit(
      {
        pathname: '/settings',
        query: (previous) => ({ ...previous, tab: value }),
        queryDefaults: { tab: 'app' },
      },
      { replace: true, shallow: true },
    );
  };
  return (
    <>
      <main className="shell settings">
        <PageHeader divider={false} title={text('Settings')} />
        <Tabs
          items={[
            {
              content: (
                <>
                  <Box as="section" className="settings-section">
                    <h2>{text('Language')}</h2>
                    <Stack className="settings-fields language-settings" gap={32} wrap>
                      <LanguagePicker />
                      <CardLanguagePicker />
                    </Stack>
                  </Box>
                  <BinderAppearance />
                </>
              ),
              label: text('App'),
              value: 'app',
            },
            {
              content: (
                <>
                  {(tab === 'account' || visited.has('account')) &&
                    (user ? (
                      <>
                        <AccountSecurity user={user} />
                        <CollectionData />
                        <DeleteAccount />
                      </>
                    ) : (
                      <Box as="section" className="settings-section">
                        <Link href="/login">{text('Sign in')}</Link>
                      </Box>
                    ))}
                </>
              ),
              label: text('Account'),
              value: 'account',
            },
            {
              content: (
                <>
                  {(tab === 'api' || visited.has('api')) &&
                    (user ? (
                      <APISettings
                        verified={user.emailVerified}
                        verifyEmail={() => selectTab('account')}
                      />
                    ) : (
                      <Box as="section" className="settings-section">
                        <Link href="/login">{text('Sign in to manage API keys')}</Link>
                      </Box>
                    ))}
                </>
              ),
              label: text('API'),
              value: 'api',
            },
          ]}
          label={text('Settings')}
          onChange={selectTab}
          value={tab}
        />
      </main>
    </>
  );
}
function APISettings({ verified, verifyEmail }: { verified: boolean; verifyEmail: () => void }) {
  const { document } = useWorkspace();
  const { locale } = useLocaleContext();
  const [now, setNow] = useState(() => Date.now());
  const [keys, setKeys] = useState<z.infer<typeof keyList>['keys']>([]),
    [activity, setActivity] = useState<z.infer<typeof activityList>['activity']>([]);
  const [name, setName] = useState(''),
    [scopes, setScopes] = useState<Array<Scope>>(['collection:read', 'ownership:write']);
  const [binderId, setBinderId] = useState(''),
    [days, setDays] = useState('90');
  const [secret, setSecret] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [copied, setCopied] = useState(false);
  const refresh = async () => {
    const [k, a] = await Promise.all([
      request('/api/settings/keys', keyList),
      request('/api/settings/activity', activityList),
    ]);
    setNow(Date.now());
    setKeys(k.keys);
    setActivity(a.activity);
  };
  useEffect(() => {
    void Promise.resolve()
      .then(refresh)
      .catch((error_: unknown) =>
        setError(error_ instanceof Error ? error_.message : text('Could not load settings.')),
      );
  }, []);
  async function create() {
    setBusy(true);
    setError('');
    setSecret('');
    setCopied(false);
    try {
      const data = await request('/api/settings/keys', createdKey, {
        body: JSON.stringify({
          binderIds: binderId ? [binderId] : [],
          expiresInDays: Number(days),
          name,
          scopes,
        }),
        method: 'POST',
      });
      setSecret(data.key);
      setName('');
      await refresh();
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : text('Could not create key.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <AgentSetup />
      <Box as="section" className="settings-section">
        <h2>{text('API keys')}</h2>
        <p>{text('Let an agent update your binders with only the access you choose.')}</p>
        {!verified && (
          <Stack alignStart gap={16} vertical>
            <p>{text('Verify your email before creating or using API keys.')}</p>
            <Button onClick={verifyEmail}>{text('Verify your email')}</Button>
          </Stack>
        )}
        {verified && (
          <FormStack
            className="key-form"
            onSubmit={(e) => {
              e.preventDefault();
              void create();
            }}
          >
            <TextField
              label={text('Key name')}
              onChange={setName}
              placeholder={text('My card assistant')}
              value={name}
            />
            <Fieldset legend={text('Permissions')}>
              {permissions.map(([scope, label]) => (
                <Checkbox
                  checked={scopes.includes(scope)}
                  disabled={scope === 'collection:read'}
                  key={scope}
                  label={text(label)}
                  onChange={(checked) =>
                    setScopes(checked ? [...scopes, scope] : scopes.filter((s) => s !== scope))
                  }
                />
              ))}
            </Fieldset>
            <Stack alignCenter className="settings-fields" gap={16} wrap>
              <Select
                label={text('Binder access')}
                onChange={(e) => setBinderId(e)}
                value={binderId}
              >
                <option value="">{text('All my binders')}</option>
                {document.binders.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>

              <Select label={text('Expires after')} onChange={(e) => setDays(e)} value={days}>
                {[7, 30, 90, 365].map((d) => (
                  <option key={d} value={d}>
                    {d} {text('days')}
                  </option>
                ))}
              </Select>
            </Stack>
            <p>
              {text(
                'Card status is shared across binders. Restricting a key limits the cards it can change, but the same printing updates everywhere.',
              )}
            </p>
            <Button
              className="create-api-key"
              disabled={busy || !name.trim()}
              type="submit"
              variant="primary"
            >
              {text('Create API key')}
            </Button>
          </FormStack>
        )}
        {secret && (
          <div className="key-secret">
            <h3>{text('Save your key now')}</h3>
            <p>
              {text(
                'This is the only time the full key is shown. Enter it in the CLI’s hidden prompt; don’t paste it into a chat or commit it.',
              )}
            </p>
            <TextField label={text('New API key')} readOnly value={secret} />
            <Stack alignCenter className="settings-fields" gap={16} wrap>
              <Button
                onClick={() => {
                  void navigator.clipboard
                    .writeText(secret)
                    .then(() => setCopied(true))
                    .catch(() =>
                      setError(text('Could not copy. Select the key and copy it manually.')),
                    );
                }}
              >
                {copied ? text('Copied') : text('Copy key')}
              </Button>
              <Button onClick={() => setSecret('')}>{text('Done')}</Button>
            </Stack>
          </div>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="key-list">
          {keys.map((key) => (
            <article className="key-row" key={key.id}>
              <div>
                <strong>{key.name}</strong>
                <code>{key.prefix}…</code>
                <small>
                  {key.revokedAt
                    ? text('Revoked')
                    : key.expiresAt < now
                      ? text('Expired')
                      : text('Active')}{' '}
                  · {new Date(key.expiresAt).toLocaleDateString(locale)}
                  <br />
                  {key.lastUsedAt
                    ? new Date(key.lastUsedAt).toLocaleString(locale)
                    : text('Never used')}
                </small>
                <p>
                  {key.scopes
                    .map((scope) => text(permissions.find(([id]) => id === scope)?.[1] ?? scope))
                    .join(' · ')}
                </p>
              </div>
              {!key.revokedAt && (
                <Button
                  onClick={() => {
                    void request('/api/settings/keys', revokedKey, {
                      body: JSON.stringify({ id: key.id }),
                      method: 'DELETE',
                    })
                      .then(refresh)
                      .catch((error_: unknown) =>
                        setError(
                          error_ instanceof Error ? error_.message : text('Could not revoke key.'),
                        ),
                      );
                  }}
                  size="small"
                  tone="danger"
                >
                  {text('Revoke')}
                </Button>
              )}
            </article>
          ))}
        </div>
        {!keys.length && <p>{text('No API keys yet.')}</p>}
      </Box>
      <Box as="section" className="settings-section">
        <Stack alignCenter className="activity-heading" gap={16} wrap>
          <h2>{text('Agent activity')}</h2>
          <Button
            aria-label={text('Refresh')}
            icon={<RefreshCw aria-hidden="true" size={16} />}
            iconOnly
            onClick={() => {
              void Promise.resolve()
                .then(refresh)
                .catch((error_: unknown) =>
                  setError(
                    error_ instanceof Error ? error_.message : text('Could not load activity.'),
                  ),
                );
            }}
            size="small"
          />
        </Stack>
        {!activity.length && <p>{text('No agent changes yet.')}</p>}
        {activity.map((entry) => {
          const { changes } = entry;
          return (
            <Disclosure
              className="activity-row"
              key={entry.id}
              title={
                <span>
                  {entry.keyName} · {new Date(entry.createdAt).toLocaleString(locale)}
                  <small>
                    {changes.ownership.length} {text('card changes ·')} {changes.binders.length}{' '}
                    {text('binder changes')}
                    {changes.profile && ` · ${text('Profile sharing updated')}`}
                  </small>
                </span>
              }
            >
              <ul>
                {changes.ownership.map((change) => (
                  <li key={change.printing}>
                    {splitPrinting(change.printing).card?.localName ??
                      cardsById.get(change.printing)?.localName ??
                      change.printing}
                    : {text(statusLabel(cardStatus(change.before)))} →{' '}
                    {text(statusLabel(cardStatus(change.after)))}
                  </li>
                ))}
                {changes.binders.map((change) => (
                  <li key={change.id}>
                    {change.name}: {text(change.action)}
                  </li>
                ))}
              </ul>
            </Disclosure>
          );
        })}
      </Box>
    </>
  );
}
