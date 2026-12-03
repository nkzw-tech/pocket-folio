import type { BinderSet } from './binder-catalog';

export const coverCards = (set: BinderSet) => {
  const unique = [
    ...new Map(set.cards.filter((card) => card.foil).map((card) => [card.english, card])).values(),
  ];
  const favorites = unique.filter((card) =>
    /Charizard|Lugia|Umbreon|Dragonite|Mewtwo|Rayquaza|Pikachu/.test(card.english),
  );
  return [
    ...new Map([...favorites, ...unique, ...set.cards].map((card) => [card.id, card])).values(),
  ].slice(0, 3);
};
