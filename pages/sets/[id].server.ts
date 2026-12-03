import { defineHead } from 'void';
import { setPreview, previewHead } from '../../src/server/social-preview';
export const ssr = false;
export const head = defineHead((c) => previewHead(c.req.url, setPreview(c.req.param('id') ?? '')));
