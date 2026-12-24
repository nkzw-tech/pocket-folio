import Stack from '@nkzw/stack';
import { Link, useShared } from '@void/react';
import { lazy } from 'react';
import type { Props } from './index.server';
const Library = lazy(async () => ({ default: (await import('../src/app/library')).Library }));
import type { Shared } from '../src/app/workspace';
import { HomeCards } from '../src/home-cards';
import { text } from '../src/i18n/text';
export default function Home({ cards }: Props) {
  const { user } = useShared<Shared>();
  return user ? (
    <Library />
  ) : (
    <main className="shell welcome">
      <div className="welcome-copy">
        <h1>{text('Your card binder')}</h1>
        <p>{text('Organize your cards and share your binders.')}</p>
        <Stack alignCenter className="welcome-actions" gap={16} wrap>
          <Link className="nkzw-button" data-variant="primary" href="/login">
            {text('Open your binder')}
          </Link>
          <Link className="nkzw-button" data-variant="quiet" href="/cards">
            {text('Browse the cards')}
          </Link>
        </Stack>
      </div>
      <HomeCards ids={cards} />
    </main>
  );
}
