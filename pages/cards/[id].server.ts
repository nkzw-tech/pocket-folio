import { defineHead } from 'void';
import { cardPreview, previewHead } from '../../src/server/social-preview';
export const ssr = false;
export const head = defineHead((c) => previewHead(c.req.url, cardPreview(c.req.param('id') ?? '')));
