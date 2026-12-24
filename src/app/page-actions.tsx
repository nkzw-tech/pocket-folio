import { DropdownMenu } from '@nkzw/design';
import { text } from '../i18n/text';

export function PageActions({
  add,
  canRemove,
  remove,
}: {
  add: () => Promise<void>;
  canRemove: boolean;
  remove: () => void;
}) {
  return (
    <div className="binder-page-actions">
      <DropdownMenu
        action={(item) => (item === 'add' ? add().catch(() => {}) : remove())}
        align="end"
        items={[
          { label: text('Add page'), value: 'add' },
          { disabled: !canRemove, label: text('Remove page'), tone: 'danger', value: 'remove' },
        ]}
        label={text('Pages')}
      />
    </div>
  );
}
