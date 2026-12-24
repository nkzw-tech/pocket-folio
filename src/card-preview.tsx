import { Dialog } from '@nkzw/design';
import type { ReactNode } from 'react';
import type { CardFoil } from './binder-catalog';
import { CardScan, cardLightEvents } from './card-scan';
import { text } from './i18n/text';

export function CardPreview({
  children,
  className = '',
  close,
  foil,
  image,
  imageActions,
  title,
}: {
  children: ReactNode;
  className?: string;
  close?: () => void;
  foil?: CardFoil;
  image: string;
  imageActions?: ReactNode;
  title: ReactNode;
}) {
  const scan = (
    <div className="preview-scan" {...cardLightEvents}>
      <CardScan foil={foil} image={image} />
    </div>
  );

  const content = (
    <div className="preview-content">
      {imageActions ? (
        <div className="preview-card">
          {scan}
          <div className="preview-card-actions">{imageActions}</div>
        </div>
      ) : (
        scan
      )}
      {!close && <h1 className="preview-title">{title}</h1>}
      {children}
    </div>
  );
  if (!close) {
    return <main className={`shell card-detail-page ${className}`}>{content}</main>;
  }
  return (
    <Dialog
      className={`card-preview ${className}`}
      closeLabel={text('Close image')}
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
      open
      size="wide"
      title={<span className="preview-title">{title}</span>}
    >
      {content}
    </Dialog>
  );
}
