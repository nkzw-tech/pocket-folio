import { useSyncExternalStore } from 'react';
import { text } from '../i18n/text';
import { BinderView } from './binder-editor';
import { Loading } from './loading';
import type { CollectionDocument } from './model';

const subscribe = () => () => {};
export default function SharedBinder({ document }: { document: CollectionDocument }) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return document ? (
    mounted ? (
      <BinderView binder={document.binders[0]} ownership={document.ownership} />
    ) : (
      <Loading />
    )
  ) : (
    <main className="shell empty">
      <h1>{text('Binder unavailable')}</h1>
    </main>
  );
}
