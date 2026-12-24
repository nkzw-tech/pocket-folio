import Stack from '@nkzw/stack';
import type { ComponentProps } from 'react';

export function FormStack({ children, ...props }: ComponentProps<'form'>) {
  return (
    <form {...props}>
      <Stack className="form-fields" gap={16} vertical>
        {children}
      </Stack>
    </form>
  );
}
