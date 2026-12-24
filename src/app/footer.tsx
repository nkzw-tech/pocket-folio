import Stack from '@nkzw/stack';
import { Link } from '@void/react';
import { text } from '../i18n/text';

export function Footer() {
  return (
    <footer className="app-footer">
      <Stack alignCenter className="shell" end gap={16} wrap>
        <Stack gap={16}>
          <Link href="/privacy">{text('Privacy')}</Link>
          <span aria-hidden="true">·</span>
          <Link href="/attribution">{text('Fan project & credits')}</Link>
        </Stack>
      </Stack>
    </footer>
  );
}
