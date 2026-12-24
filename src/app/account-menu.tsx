import { Button, DropdownMenu } from '@nkzw/design';
import { useRouter } from '@void/react';
import { ChevronDown, UserRound } from 'lucide-react';
import { useState } from 'react';
import { auth } from 'void/client';
import { text } from '../i18n/text';
import { AccountAvatar } from './account-avatar';
import type { SessionUser } from './workspace';

export function AccountMenu({ user }: { user: SessionUser | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const signOut = async () => {
    if (pending) {
      return;
    }
    setPending(true);
    setError('');
    try {
      const result = await auth.signOut();
      if (result.error) {
        throw new Error(text('Unable to sign out. Please try again.'));
      }
      location.assign('/login');
    } catch {
      setError(text('Unable to sign out. Please try again.'));
      setPending(false);
    }
  };
  const label = user ? `${text('Account')}: ${user.name}` : text('Account');
  return (
    <div className="account-control">
      <DropdownMenu
        align="end"
        className="account-menu"
        label={label}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) {
            setError('');
          }
        }}
        open={open}
        trigger={
          <Button aria-label={label} className="account-menu-trigger" variant="quiet">
            {user ? (
              <AccountAvatar email={user.email} key={user.email} name={user.name} />
            ) : (
              <span aria-hidden="true" className="account-avatar">
                <UserRound size={17} />
              </span>
            )}
            <span className="account-menu-name">{user?.name ?? text('Account')}</span>
            <ChevronDown aria-hidden="true" className="account-menu-chevron" size={14} />
          </Button>
        }
      >
        <DropdownMenu.Item
          disabled={pending}
          onClick={() => {
            setOpen(false);
            void router.visit('/settings');
          }}
        >
          {text('Settings')}
        </DropdownMenu.Item>
        {user ? (
          <DropdownMenu.Item disabled={pending} onClick={() => void signOut()}>
            {text('Sign out')}
          </DropdownMenu.Item>
        ) : (
          <DropdownMenu.Item
            onClick={() => {
              setOpen(false);
              void router.visit('/login');
            }}
          >
            {text('Sign in')}
          </DropdownMenu.Item>
        )}
        {error && (
          <p className="account-menu-error" role="alert">
            {error}
          </p>
        )}
      </DropdownMenu>
    </div>
  );
}
