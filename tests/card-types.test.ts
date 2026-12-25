import '../src/card-types.d.ts';
import index from 'virtual:card-types';
import { expect, it } from 'vite-plus/test';

it('indexes the original and additional sets, including both types on dual-type cards', () => {
  expect(index['base1-1']).toEqual(['psychic']);
  expect(index['1']).toEqual(['colorless']);
  expect(index['ja-sv2a-1']).toEqual(['grass']);
  expect(index['en-ex7-2']).toEqual(['lightning', 'darkness']);
});
