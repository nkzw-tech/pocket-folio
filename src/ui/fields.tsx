import { Checkbox as ApolloCheckbox, Field, TextField as ApolloTextField } from '@nkzw/design';
import { useState, type ComponentProps } from 'react';

export function TextField({
  hideLabel,
  label,
  onChange,
  ...props
}: Omit<ComponentProps<'input'>, 'onChange'> & {
  hideLabel?: boolean;
  label: string;
  onChange?: (value: string) => void;
}) {
  const input = {
    ...props,
    onChange: onChange
      ? (event: React.ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.value)
      : undefined,
  };
  return hideLabel ? (
    <ApolloTextField {...input} aria-label={label} />
  ) : (
    <Field id={props.id} label={label}>
      {(control) => <ApolloTextField {...input} {...control} />}
    </Field>
  );
}

export function Checkbox({
  checked,
  defaultChecked = false,
  onChange,
  ...props
}: Pick<ComponentProps<'input'>, 'checked' | 'defaultChecked' | 'disabled' | 'name'> & {
  label: string;
  onChange?: (checked: boolean) => void;
}) {
  const [local, setLocal] = useState(defaultChecked);
  return <ApolloCheckbox {...props} checked={checked ?? local} onChange={onChange ?? setLocal} />;
}
