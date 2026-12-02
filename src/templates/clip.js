// Minimal unlisted single-video page: year-2000s retro web aesthetic, funny heading,
// privacy-enhanced YouTube embed, and single-viewport layout with zero scrolling.

import { site } from '../site.config.js';
import { esc } from '../lib/html.js';
import { asset } from './layout.js';

export function renderClipPage(clip) {
  return `<!doctype html>
<html lang="${site.locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(clip.title)}</title>
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#060826">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${asset('/assets/css/site.css')}">
  <link rel="stylesheet" href="${asset('/assets/css/clip.css')}">
</head>
<body class="page-clip">
  <a class="skip" href="#main">Skip to video</a>
  <main id="main" class="clip-stage">
    <header class="y2k-banner">
      <h1>${esc(clip.heading)}</h1>
    </header>

    <section class="y2k-window" aria-label="${esc(clip.title)}">
      <div class="y2k-titlebar">
        <span class="y2k-title">${esc(clip.windowTitle)}</span>
        <span class="y2k-chrome" aria-hidden="true">
          <span>_</span><span>□</span><span>×</span>
        </span>
      </div>

      <div class="y2k-well">
        <div class="y2k-embed-wrap">
          <iframe
            class="clip-embed"
            src="${esc(clip.embedSrc)}"
            title="${esc(clip.title)}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        </div>
      </div>

      <div class="y2k-statusbar" aria-hidden="true">
        <span>Ready • YouTube Stream</span>
        <span>Captions: CC</span>
      </div>
    </section>
  </main>
</body>
</html>
`;
}
