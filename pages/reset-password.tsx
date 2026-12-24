import { Button } from '@nkzw/design';
import { Link } from '@void/react';
import { useEffect, useState, type FormEvent } from 'react';
import { auth } from 'void/client';
import { text } from '../src/i18n/text';
import { TextField } from '../src/ui/fields';
import { FormStack } from '../src/ui/form-stack';

export default function ResetPassword() {
  const [token] = useState(() => new URLSearchParams(location.search).get('token'));
  const [invalid, setInvalid] = useState(!token);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    history.replaceState(history.state, '', location.pathname);
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const newPassword = String(data.get('password'));
    if (newPassword !== data.get('confirm')) {
      setError(text('Passwords don’t match.'));
      return;
    }
    setPending(true);
    setError('');
    try {
      const result = await auth.resetPassword({ newPassword, token: token ?? '' });
      if (result.error) {
        if (result.error.code === 'INVALID_TOKEN') {
          setInvalid(true);
        } else {
          setError(text('Could not reset your password. Please try again.'));
        }
      } else {
        setDone(true);
      }
    } catch {
      setError(text('Could not connect. Please try again.'));
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="auth-card nkzw-panel">
      <h1>{done ? text('Password updated') : text('Choose a new password')}</h1>
      {done ? (
        <>
          <p role="status">
            {text('Sign in with your new password. Your other sessions have been signed out.')}
          </p>
          <Link className="nkzw-button" data-variant="primary" href="/login">
            {text('Sign in')}
          </Link>
        </>
      ) : invalid ? (
        <>
          <p role="alert">{text('This link has expired or has already been used.')}</p>
          <Link className="nkzw-button" data-variant="primary" href="/forgot-password">
            {text('Request a new link')}
          </Link>
        </>
      ) : (
        <FormStack onSubmit={submit}>
          <TextField
            autoComplete="new-password"
            label={text('New password')}
            maxLength={128}
            minLength={10}
            name="password"
            required
            type="password"
          />
          <TextField
            autoComplete="new-password"
            label={text('Confirm password')}
            maxLength={128}
            minLength={10}
            name="confirm"
            required
            type="password"
          />
          <p>{text('Use at least 10 characters.')}</p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <Button className="primary-button" disabled={pending} type="submit" variant="primary">
            {text('Save password')}
          </Button>
        </FormStack>
      )}
    </main>
  );
}
