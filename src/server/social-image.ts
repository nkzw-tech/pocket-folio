import { Buffer } from 'node:buffer';
import { html } from 'void/html';
import { OgImageResponse } from 'void/image';
import bold from '../../public/fonts/salesforce/SalesforceSans-Bold.woff2?inline';
import book from '../../public/fonts/salesforce/SalesforceSans-Book.woff2?inline';
import { cardAssetURL } from '../card-assets';
import type { SocialPreview } from './social-preview';

const fonts = [bold, book].map((url, index) => ({
  data: Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'),
  name: 'Salesforce Sans',
  weight: index === 0 ? 700 : 400,
}));

async function artwork(path: string, requestURL: string) {
  const url = cardAssetURL(path);
  if (!import.meta.env.DEV || !url.startsWith('/')) {
    return url;
  }
  // Embed the local artwork so the screenshot browser doesn't need access to localhost.
  const local = new URL('http://127.0.0.1');
  local.port = new URL(requestURL).port;
  local.pathname = path;
  const response = await fetch(local);
  if (!response.ok) {
    throw new Error('Preview artwork unavailable.');
  }
  return `data:${response.headers.get('content-type')};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`;
}

export async function socialImage(preview: SocialPreview, requestURL: string, revocable: boolean) {
  const images = await Promise.all(preview.images.map((path) => artwork(path, requestURL)));
  const accent = preview.color && /^#[\da-f]{6}$/i.test(preview.color) ? preview.color : '#66618d';
  return new OgImageResponse(
    html`<style>
        article {
          position: relative;
          height: 100%;
          overflow: hidden;
          padding: 58px 68px;
          color: #f6f5fa;
          background: radial-gradient(ellipse at 84% 57%, var(--accent), transparent 59%), #19191e;
        }
        article::before {
          content: '';
          position: absolute;
          inset: 20px;
          border: 1px solid #ffffff20;
          border-radius: 48px;
          corner-shape: squircle;
        }
        header {
          display: flex;
          align-items: center;
          gap: 14px;
          font-size: 27px;
          font-weight: 700;
        }
        .mark {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          border: 1px solid #ffffff36;
          background: linear-gradient(135deg, #accdff45, #c29fce38, #e4ce9b24);
          border-radius: 16px;
          corner-shape: squircle;
        }
        section {
          position: absolute;
          left: 68px;
          top: 158px;
          bottom: 116px;
          width: 482px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 20px;
        }
        h1 {
          margin: 0;
          font-size: 64px;
          line-height: 1.04;
          letter-spacing: -2px;
          overflow-wrap: anywhere;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        p {
          margin: 0;
          font-size: 27px;
          color: #cbc9d5;
          line-height: 1.3;
        }
        footer {
          position: absolute;
          bottom: 55px;
          font-size: 20px;
          color: #b7b5c2;
        }
        aside {
          position: absolute;
          right: 46px;
          top: 60px;
          width: 560px;
          height: 510px;
          display: grid;
          place-items: center;
        }
        img {
          grid-area: 1/1;
          width: 262px;
          border-radius: 12px;
          box-shadow: 0 16px 30px #0008;
        }
        img:only-child {
          width: 324px;
          transform: rotate(4deg);
        }
        img:first-child:not(:only-child) {
          transform: translate(-106px, 12px) rotate(-14deg);
        }
        img:last-child:not(:only-child) {
          transform: translate(106px, 12px) rotate(14deg);
        }
        img:nth-child(2):not(:last-child) {
          z-index: 1;
          transform: translateY(-18px);
        }
        .empty {
          width: 280px;
          height: 350px;
          border: 2px solid #ffffff38;
          border-left: 18px solid #ffffff24;
          border-radius: 12px 28px 28px 12px;
          background: var(--accent);
          transform: rotate(7deg);
          box-shadow: 0 20px 32px #0006;
        }
      </style>
      <article style="--accent:${accent}">
        <header>
          <span class="mark"
            ><svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#eee3ff"
              stroke-width="1.6"
            >
              <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5" /></svg></span
          >Pocket Folio
        </header>
        <section>
          <h1>${preview.title}</h1>
          <p>${preview.description}</p>
        </section>
        <aside>
          ${images.length ? images.map((src) => html`<img src="${src}" />`) : html`<div class="empty"></div>`}
        </aside>
        <footer>folio.nakazawa.tech</footer>
      </article>`,
    {
      font: ['Salesforce Sans', 'sans-serif'],
      fonts,
      headers: revocable ? { 'Cache-Control': 'no-store' } : undefined,
    },
  );
}
