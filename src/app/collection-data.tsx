import { Box, Button, FileUpload } from '@nkzw/design';
import Stack from '@nkzw/stack';
import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { text } from '../i18n/text';
import { applyCommand, documentSchema, type CollectionDocument } from './model';
import { useWorkspace } from './workspace';

export function CollectionData() {
  const { completeDocument, dispatch, document } = useWorkspace();
  const [selection, setSelection] = useState<{ document: CollectionDocument; file: File }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const preview = useMemo(() => {
    if (!selection) {
      return;
    }
    try {
      const after = applyCommand(document, {
        document: selection.document,
        type: 'collection.import',
      });
      const added = after.binders.length - document.binders.length;
      const statuses = Object.entries(after.ownership).filter(
        ([id, status]) => status !== document.ownership[id],
      ).length;
      return { added, error: '', kept: selection.document.binders.length - added, statuses };
    } catch (error_) {
      return {
        added: 0,
        error:
          error_ instanceof Error ? text(error_.message) : text('Could not import collection.'),
        kept: 0,
        statuses: 0,
      };
    }
  }, [document, selection]);
  const download = async () => {
    const document = await completeDocument();
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(document, null, 2)], { type: 'application/json' }),
    );
    const link = globalThis.document.createElement('a');
    link.href = url;
    link.download = `card-binder-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const read = async (file: File) => {
    setBusy(true);
    setSelection(undefined);
    setNotice('');
    setError('');
    try {
      if (file.size > 20_000_000) {
        throw new Error(text('Choose a collection export smaller than 20 MB.'));
      }
      let value: unknown;
      try {
        value = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
      } catch {
        throw new Error(
          text('This file is not valid JSON. Choose a Pocket Folio collection export.'),
        );
      }
      const result = documentSchema.safeParse(value);
      if (!result.success) {
        const issues = result.error.issues.flatMap((issue) => [
          issue,
          ...('issues' in issue ? issue.issues : []),
        ]);
        const unavailable = issues.some(
          ({ message }) => message === 'Unknown card printing' || message === 'Unknown set',
        );
        throw new Error(
          text(
            unavailable
              ? 'This backup includes cards or sets that are not available in this app.'
              : 'This file is not a supported collection export.',
          ),
        );
      }
      if (JSON.stringify(result.data).length > 8_000_000) {
        throw new Error(text('The combined collection is too large to import.'));
      }
      setSelection({ document: result.data, file });
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : text('Could not read this file.'));
    } finally {
      setBusy(false);
    }
  };
  const importCollection = async () => {
    if (!selection || busy || !preview || preview.error || !(preview.added || preview.statuses)) {
      return;
    }
    setBusy(true);
    setError('');
    try {
      await dispatch({ document: selection.document, type: 'collection.import' });
      setSelection(undefined);
      setNotice(text('Collection imported.'));
    } catch (error_) {
      setError(
        error_ instanceof Error ? text(error_.message) : text('Could not import collection.'),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <Box
      aria-labelledby="collection-data-title"
      as="section"
      className="settings-section collection-data"
    >
      <h2 id="collection-data-title">{text('Collection data')}</h2>
      <p>{text('Move your binders and card statuses between Pocket Folio installations.')}</p>
      <Stack alignCenter className="settings-fields" gap={16} wrap>
        <Button action={download} icon={<Download aria-hidden size={16} />}>
          {text('Export collection')}
        </Button>
        <FileUpload
          accept=".json,application/json"
          chooseLabel={text('Choose collection file')}
          disabled={busy}
          label={text('Import collection')}
          onChange={(file) => {
            if (file) {
              void read(file);
            } else {
              setSelection(undefined);
              setError('');
            }
          }}
          removeLabel={text('Cancel')}
          replaceLabel={text('Replace')}
          value={selection?.file ?? null}
        />
      </Stack>
      {selection && preview && (
        <div
          aria-label={text('Import preview')}
          className="collection-import-preview"
          role="region"
        >
          <h3>{text('Import preview')}</h3>
          {preview.error ? (
            <p role="alert">{preview.error}</p>
          ) : (
            <>
              <dl className="collection-import-counts">
                <div>
                  <dt>{text('New binders')}</dt>
                  <dd>{preview.added}</dd>
                </div>
                <div>
                  <dt>{text('Existing binders kept')}</dt>
                  <dd>{preview.kept}</dd>
                </div>
                <div>
                  <dt>{text('Card statuses updated')}</dt>
                  <dd>{preview.statuses}</dd>
                </div>
              </dl>
              {!!selection.document.binders.length && (
                <ul className="collection-import-binders">
                  {selection.document.binders.map((binder) => (
                    <li key={binder.id}>{binder.name}</li>
                  ))}
                </ul>
              )}
              <p>
                {text(
                  'Existing binders stay unchanged. Owned takes priority over purchased, then wishlist, then missing. Imported binders are private.',
                )}
              </p>
              {!preview.added && !preview.statuses && (
                <p role="status">{text('This collection is already up to date.')}</p>
              )}
            </>
          )}
          <Stack alignCenter className="settings-fields" gap={16} wrap>
            <Button
              disabled={busy}
              onClick={() => {
                setSelection(undefined);
                setError('');
              }}
            >
              {text('Cancel')}
            </Button>
            <Button
              className="collection-import-confirm"
              disabled={busy || !!preview.error || !(preview.added || preview.statuses)}
              onClick={() => void importCollection()}
              variant="primary"
            >
              {text('Confirm import')}
            </Button>
          </Stack>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
    </Box>
  );
}
