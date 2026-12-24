import { Typeahead, type TypeaheadProps } from '@nkzw/design/apollo';
import { text } from './i18n/text';
import './card-search.css';

export function SearchTypeahead<T>({ className, ...props }: TypeaheadProps<T>) {
  return (
    // Search also renders inside dialogs portaled outside the app shell.
    <div className={className} data-density="touch" data-nkzw="dark">
      <Typeahead {...props} clearable clearLabel={text('Clear search')} />
    </div>
  );
}
