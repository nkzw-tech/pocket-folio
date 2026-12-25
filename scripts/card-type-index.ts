import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite-plus';
import { cardTypes, type CardDetails } from '../src/catalog/details';

// Keep the full rules and translations lazy, even when filtering the entire catalog.
export function cardTypeIndex(): Plugin {
  const name = 'virtual:card-types';
  return {
    load(id) {
      if (id !== '\0' + name) {
        return;
      }
      const directory = resolve('public/card-details');
      const index: Record<string, ReadonlyArray<string>> = {};
      for (const path of [
        'src/german-card-details.json',
        'src/vs-card-details.json',
        ...readdirSync(directory)
          .filter((file) => file.endsWith('.json'))
          .sort()
          .map((file) => resolve(directory, file)),
      ]) {
        this.addWatchFile(resolve(path));
        const pack: Record<string, CardDetails> = JSON.parse(readFileSync(path, 'utf8'));
        for (const [key, details] of Object.entries(pack)) {
          const types = cardTypes(details);
          if (types.length) {
            index[key] = types;
          }
        }
      }
      return 'export default ' + JSON.stringify(index);
    },
    name: 'pocket-folio-card-types',
    resolveId(id) {
      if (id === name) {
        return '\0' + name;
      }
    },
  };
}
