import { Dialog as ApolloDialog } from '@nkzw/design';
import type { ReactNode } from 'react';
import { text } from '../i18n/text';

export function Dialog({
  children,
  className = '',
  close,
  title,
  toolbar,
  wide = false,
}: {
  children: ReactNode;
  className?: string;
  close: () => void;
  title: string;
  toolbar?: ReactNode;
  wide?: boolean;
}) {
  return (
    <ApolloDialog
      className={`app-dialog ${className}`}
      closeLabel={text('Close dialog')}
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
      open
      size={wide ? 'wide' : 'default'}
      title={title}
    >
      {toolbar}
      {toolbar ? <div className="app-dialog-body">{children}</div> : children}
    </ApolloDialog>
  );
}
