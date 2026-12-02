// Unlisted motivational video reel template (Clay poster aesthetic, no sitemap/nav entry).
// Supports either a privacy-enhanced YouTube embed (for fast streaming) or a local <video>.

import { site } from '../site.config.js';
import { esc } from '../lib/html.js';
import { renderPage } from './layout.js';

const CELL_COUNT = 24;

export function renderReelPage(reel) {
  const cells = Array.from({ length: CELL_COUNT }, (_, i) => {
    const band = Math.min(4, Math.floor((i * 4) / CELL_COUNT) + 1);
    return `<span class="reel-cell band-${band}" data-lit="false"></span>`;
  }).join('');

  const isEmbed = Boolean(reel.embedSrc);

  const mediaHtml = isEmbed
    ? `<div class="reel-embed-wrap">
              <iframe
                class="reel-embed"
                src="${esc(reel.embedSrc)}"
                title="${esc(reel.videoLabel)}"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerpolicy="strict-origin-when-cross-origin"
                allowfullscreen
              ></iframe>
            </div>`
    : `<video
              class="reel-video"
              id="reelVideo"
              src="${esc(reel.videoSrc)}"
              data-autoplay="${reel.autoplay ? 'true' : 'false'}"
              playsinline
              controls
              preload="auto"
              aria-label="${esc(reel.videoLabel)}"
            ></video>
            <button type="button" class="reel-overlay-play" id="playOverlay" hidden aria-label="${esc(reel.playLabel)}">
              <span>${esc(reel.playLabel)}</span>
            </button>`;

  const main = `    <header class="reel-head">
      <p class="eyebrow" id="reelEyebrow">${esc(reel.eyebrow)}</p>
      <h1 id="reelHeading">${esc(reel.heading)}</h1>
      <p class="reel-mantra" id="reelMantra">${esc(reel.mantra)}</p>
    </header>

    <section class="reel-layout" id="reelSection" aria-label="${esc(reel.sectionLabel)}">
      <div class="reel-stage">
        <div class="reel-frame">
          <div class="reel-screen" id="reelScreen">
            ${mediaHtml}
          </div>
          <div class="reel-cells" id="reelCells"${isEmbed ? ' hidden' : ''} aria-hidden="true">${cells}</div>
        </div>

        <div class="reel-controls" id="reelControls"${isEmbed ? ' hidden' : ''}>
          <button type="button" class="reel-btn reel-btn-primary" id="playToggle">${esc(reel.playLabel)}</button>
          <button type="button" class="reel-btn" id="replayBtn" hidden>Watch again</button>
          <p class="reel-status" id="reelStatus" aria-live="polite">Starts from the beginning with sound.</p>
        </div>
      </div>

      <aside class="reel-aside">
        <div class="reel-note">
          <p class="eyebrow" id="reelNoteLabel">${esc(reel.noteLabel)}</p>
          <p class="reel-note-text" id="reelNoteText">${esc(reel.noteText)}</p>
        </div>

        <div class="reel-next" data-ended="false" data-ended-message="${esc(reel.endedMessage)}">
          <p class="eyebrow" id="reelNextEyebrow">${esc(reel.nextEyebrow)}</p>
          <a class="reel-next-link" id="reelNextLink" href="${esc(reel.nextHref)}">${esc(reel.nextTitle)}</a>
          <p class="reel-next-desc" id="reelNextDesc">${esc(reel.nextDesc)}</p>
        </div>
      </aside>
    </section>
    <script type="application/json" id="reelData">${JSON.stringify({ current: reel.self, peer: reel.peer }).replace(/</g, '\\u003c')}</script>`;

  return renderPage({
    title: `${reel.pageTitle}: ${site.name}`,
    description: reel.description,
    path: reel.path,
    style: 'reel',
    noindex: true,
    scripts: ['reel'],
    main
  });
}
