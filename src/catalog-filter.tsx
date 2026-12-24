import { Button, Select } from '@nkzw/design/apollo';
import { CircleX } from 'lucide-react';
import { useRef, type ReactNode } from 'react';

export function CatalogFilter({
  'aria-label': label,
  children,
  className = '',
  onChange,
  resetLabel,
  resetValue = '',
  value,
}: {
  'aria-label': string;
  children: ReactNode;
  className?: string;
  onChange: (value: string) => void;
  resetLabel: string;
  resetValue?: string;
  value: string;
}) {
  const select = useRef<HTMLSelectElement>(null);
  return (
    <div className={`catalog-filter ${className}`}>
      <Select aria-label={label} onChange={onChange} ref={select} value={value}>
        <option value={resetValue}>{resetLabel}</option>
        {children}
      </Select>
      {value !== resetValue && (
        <Button
          aria-label={resetLabel}
          icon={<CircleX size={16} />}
          iconOnly
          onClick={() => {
            select.current?.focus();
            onChange(resetValue);
          }}
          variant="quiet"
        />
      )}
    </div>
  );
}
