import { FilterInput } from '@nkzw/design';
import { useMemo, useEffect } from 'react';
import index from 'virtual:card-types';
import { cardStatuses, statusLabel } from './app/model';
import type { BinderCard } from './binder-catalog';
import { cardTypes, type Energy } from './catalog/details';
import { energyNames } from './catalog/energy-names';
import { useCardTextOptions } from './i18n/card-language-preference';
import { text } from './i18n/text';
import { useShareParam } from './share-url';

function typesOf(card: BinderCard) {
  return card.details ? cardTypes(card.details) : (index[card.id] ?? []);
}

export function useCardFilters(cards: ReadonlyArray<BinderCard>, showStatus = true) {
  const [status, setStatus] = useShareParam('status', 'all', (v) =>
    cardStatuses.some((status) => status === v),
  );
  const [type, setType] = useShareParam('type', '', (v) => Object.hasOwn(energyNames, v));
  const available = useMemo(() => {
    const found = new Set<Energy>();
    for (const card of cards) {
      for (const value of typesOf(card)) {
        found.add(value);
      }
    }
    return [...found].sort();
  }, [cards]);
  const active = available.find((t) => t === type);
  useEffect(() => {
    if (type && !active) {
      setType('');
    }
  }, [active, type, setType]);
  const acceptsType = useMemo(
    () => (active ? (card: BinderCard) => typesOf(card).includes(active) : undefined),
    [active],
  );
  return {
    acceptsType,
    available,
    setStatus,
    setType,
    showStatus,
    status: showStatus ? status : 'all',
    type: active,
  };
}

function QuickFilter({
  field,
  label,
  onChange,
  options,
  value,
}: {
  field: string;
  label: string;
  onChange: (value: string) => void;
  options: ReadonlyArray<[string, string]>;
  value?: string;
}) {
  const selected = options.find(([id]) => id === value);
  return (
    <FilterInput
      field={{ key: field, label, options: options.map(([, name]) => name) }}
      labels={{ any: text('All'), filter: (label) => label }}
      onChange={(token) => onChange(options.find(([, name]) => name === token?.value)?.[0] ?? '')}
      value={selected ? { field, operator: 'is', value: selected[1] } : null}
    />
  );
}

export function CardFilters({
  filters,
  onChange,
}: {
  filters: ReturnType<typeof useCardFilters>;
  onChange?: () => void;
}) {
  const { interfaceLanguage } = useCardTextOptions();
  const locale =
    interfaceLanguage === 'ja' || interfaceLanguage === 'de' ? interfaceLanguage : 'en';
  const { available, setStatus, setType, showStatus, status, type } = filters;
  return (
    <div className="card-filters">
      {showStatus && (
        <QuickFilter
          field="status"
          label={text('Collection')}
          onChange={(v) => {
            setStatus(v || 'all');
            onChange?.();
          }}
          options={cardStatuses.map((key) => [key, text(statusLabel(key))])}
          value={status}
        />
      )}
      {!!available.length && (
        <QuickFilter
          field="type"
          label={text('Type')}
          onChange={(v) => {
            setType(v);
            onChange?.();
          }}
          options={available.map((t) => [t, energyNames[t][locale]])}
          value={type}
        />
      )}
    </div>
  );
}
