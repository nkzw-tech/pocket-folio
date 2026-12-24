import { Field, Select as ApolloSelect } from '@nkzw/design';
import { useState, type ReactNode } from 'react';
import './select.css';

export function Select({
  className = '',
  defaultValue = '',
  label,
  onChange,
  size,
  startIcon,
  value,
  ...props
}: {
  'aria-label'?: string;
  children: ReactNode;
  className?: string;
  defaultValue?: string | number;
  disabled?: boolean;
  label?: string;
  name?: string;
  onChange?: (value: string) => void;
  size?: 'small';
  startIcon?: ReactNode;
  value?: string | number;
}) {
  const [local, setLocal] = useState(String(defaultValue));
  const control = (id?: string) => (
    <ApolloSelect
      {...props}
      id={id}
      onChange={onChange ?? setLocal}
      value={String(value ?? local)}
    />
  );
  return (
    <div className={`select-field ${className}`} data-size={size}>
      {startIcon}
      {label ? <Field label={label}>{({ id }) => control(id)}</Field> : control()}
    </div>
  );
}
