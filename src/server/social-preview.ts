import { cardsById, type CollectionDocument } from '../app/model';
import { binderCollections, languageName } from '../binder-catalog';
import { binderSummary, type BinderSummary } from '../profile';
import { coverCards } from '../set-cover-cards';

export type SocialPreview = {
  color?: string;
  description: string;
  images: Array<string>;
  title: string;
};

export const homePreview: SocialPreview = {
  description: 'Organize your cards, build binders, and share your collection.',
  images: ['094', '100', '013'].map((id) => `/cards/vs/${id}.webp`),
  title: 'Your card collection.',
};

export function cardPreview(id: string): SocialPreview | undefined {
  const card = cardsById.get(id);
  if (card) {
    return {
      description: [card.setName, card.number, languageName(card.language)]
        .filter(Boolean)
        .join(' · '),
      images: [card.image],
      title: card.localName,
    };
  }
}

export function setPreview(id: string): SocialPreview | undefined {
  const set = binderCollections.find((set) => set.id === id);
  if (set) {
    return {
      description: `${languageName(set.language)} · ${set.releaseYear} · ${set.cards.length} cards`,
      images: coverCards(set).map(({ image }) => image),
      title: set.label,
    };
  }
}

function coverImages(binder: BinderSummary) {
  return (binder.coverSetId && setPreview(binder.coverSetId)?.images) || binder.images;
}

export function binderPreview(document: CollectionDocument): SocialPreview {
  const binder = binderSummary(document.binders[0], document.ownership);
  return {
    color: binder.color,
    description: `${binder.owned} / ${binder.total} owned`,
    images: coverImages(binder),
    title: binder.name,
  };
}

export function profilePreview(profile: {
  binders: Array<BinderSummary>;
  name: string;
}): SocialPreview {
  const covers = profile.binders.map(coverImages);
  return {
    description: `${covers.length} public ${covers.length === 1 ? 'binder' : 'binders'}`,
    images: [
      ...new Set([...covers.map(([first]) => first).filter(Boolean), ...covers.flat()]),
    ].slice(0, 3),
    title: profile.name,
  };
}

export function previewHead(requestURL: string, preview?: SocialPreview) {
  if (!preview) {
    return {};
  }
  const url = new URL(requestURL);
  const pathname = url.pathname.replace(/\/$/, '');
  const image = `/og${pathname}`;
  const title = `${preview.title} · Pocket Folio`;
  return {
    meta: [
      { content: url.origin + pathname, property: 'og:url' },
      { content: title, property: 'og:title' },
      { content: preview.description, property: 'og:description' },
      { content: image, property: 'og:image' },
      { content: title, property: 'og:image:alt' },
      { content: title, name: 'twitter:title' },
      { content: preview.description, name: 'twitter:description' },
      { content: image, name: 'twitter:image' },
      { content: title, name: 'twitter:image:alt' },
    ],
    title,
  };
}
