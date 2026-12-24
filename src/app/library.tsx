import { Button, PageHeader } from '@nkzw/design';
import Stack from '@nkzw/stack';
import { Plus, Share2 } from 'lucide-react';
import { useState } from 'react';
import { text } from '../i18n/text';
import { BinderShelf } from './binder-shelf';
import { NewBinderDialog } from './new-binder';
import { ShareProfile } from './share-profile';
import { useWorkspace } from './workspace';

export function Library() {
  const { dispatch, document } = useWorkspace();
  const [creating, setCreating] = useState(false);
  const [sharing, setSharing] = useState(false);
  return (
    <main className="shell library">
      <div className="library-heading">
        <PageHeader
          actions={
            <Stack gap={12} wrap>
              <Button icon={<Share2 size={16} />} onClick={() => setSharing(true)} type="button">
                {text('Share profile')}
              </Button>
              <Button
                className="primary-button"
                icon={<Plus size={18} />}
                onClick={() => setCreating(true)}
                type="button"
                variant="primary"
              >
                {text('New binder')}
              </Button>
            </Stack>
          }
          divider={false}
          title={text('Your binders')}
        />
      </div>
      <BinderShelf create={() => setCreating(true)} />
      {sharing && <ShareProfile close={() => setSharing(false)} />}
      {creating && (
        <NewBinderDialog
          close={() => setCreating(false)}
          dispatch={dispatch}
          ownership={document.ownership}
        />
      )}
    </main>
  );
}
