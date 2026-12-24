import { Button } from '@nkzw/design';
import Stack from '@nkzw/stack';
import { Link, useShared } from '@void/react';
import { useState, type FormEvent } from 'react';
import { auth } from 'void/client';
import type { Shared } from '../src/app/workspace';
import { text } from '../src/i18n/text';
import { TextField } from '../src/ui/fields';
import { FormStack } from '../src/ui/form-stack';
export default function Login() {
  const { user } = useShared<Shared>();
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setPending(true);
    const data = new FormData(event.currentTarget);
    const values = {
      email: String(data.get('email')),
      name: String(data.get('name') ?? ''),
      password: String(data.get('password')),
    };
    try {
      const result = signup
        ? await auth.signUp.email({ ...values, callbackURL: '/verify-email?verified=1' })
        : await auth.signIn.email(values);
      if (result.error) {
        setError(result.error.message ?? text('Could not sign in.'));
      } else {
        location.assign('/');
      }
    } catch {
      setError(text('Could not connect. Please try again.'));
    } finally {
      setPending(false);
    }
  }
  if (user) {
    return (
      <main className="shell empty">
        <h1>{text('You’re signed in')}</h1>
        <Link href="/">{text('Open your binders')}</Link>
      </main>
    );
  }
  return (
    <main className="auth-card nkzw-panel">
      <h1>{signup ? text('Create account') : text('Sign in')}</h1>
      <FormStack onSubmit={submit}>
        {signup && (
          <TextField autoComplete="name" label={text('Name')} maxLength={80} name="name" required />
        )}
        <TextField
          autoComplete="username"
          label={text('Email')}
          name="email"
          required
          type="email"
        />
        <TextField
          autoComplete={signup ? 'new-password' : 'current-password'}
          key={signup ? 'signup-password' : 'signin-password'}
          label={text('Password')}
          maxLength={128}
          minLength={10}
          name="password"
          required
          type="password"
        />
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <Button className="primary-button" disabled={pending} type="submit" variant="primary">
          {signup ? text('Create account') : text('Sign in')}
        </Button>
      </FormStack>
      <Stack alignCenter between className="auth-actions" gap={16} wrap>
        {!signup && (
          <Link className="text-button" href="/forgot-password">
            {text('Forgot password?')}
          </Link>
        )}
        <Button
          className="text-button"
          onClick={() => {
            setSignup(!signup);
            setError('');
          }}
          type="button"
          variant="quiet"
        >
          {signup ? text('Already have an account? Sign in') : text('Create a free account')}
        </Button>
      </Stack>
    </main>
  );
}
