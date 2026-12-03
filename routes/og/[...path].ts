import { defineHandler } from 'void';
import { readProfileSummary, readPublicBinder } from '../../db/profile';
import { socialImage } from '../../src/server/social-image';
import {
  binderPreview,
  cardPreview,
  homePreview,
  profilePreview,
  setPreview,
  type SocialPreview,
} from '../../src/server/social-preview';

export const GET = defineHandler(async (c) => {
  const [kind, id, binderId, ...extra] = c.req.path.slice('/og/'.length).split('/');
  let preview: SocialPreview | undefined;
  if (kind === 'home' && id === undefined) {
    preview = homePreview;
  } else if (id && !extra.length) {
    if (kind === 'cards' && binderId === undefined) {
      preview = cardPreview(id);
    }
    if (kind === 'sets' && binderId === undefined) {
      preview = setPreview(id);
    }
    if (kind === 'p' && binderId === undefined) {
      const profile = await readProfileSummary(id);
      if (profile) {
        preview = profilePreview(profile);
      }
    }
    if ((kind === 'b' && binderId === undefined) || (kind === 'p' && binderId)) {
      const document = await readPublicBinder(id, binderId);
      if (document) {
        preview = binderPreview(document);
      }
    }
  }
  if (!preview) {
    c.header('Cache-Control', 'no-store');
    return c.notFound();
  }
  return socialImage(preview, c.req.url, kind === 'p' || kind === 'b');
});
