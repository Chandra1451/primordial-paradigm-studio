// Unlisted reel behaviour:
// - Supports both YouTube privacy-enhanced embeds (for fast streaming) and local <video>.
// - Clicking the next-video link swaps views cleanly via history.pushState and starts the
//   second clip unmuted inside the user gesture (direct visits to /spark/2/ also attempt
//   unmuted autoplay, falling back to paused-unmuted at 0:00 if blocked).
(() => {
  const screenEl = document.getElementById('reelScreen');
  const dataEl = document.getElementById('reelData');
  if (!screenEl || !dataEl) return;

  let state;
  try {
    state = JSON.parse(dataEl.textContent);
  } catch {
    return;
  }

  const cellsWrap = document.getElementById('reelCells');
  const controlsWrap = document.getElementById('reelControls');
  const playBtn = document.getElementById('playToggle');
  const replayBtn = document.getElementById('replayBtn');
  const statusEl = document.getElementById('reelStatus');
  const nextCard = document.querySelector('.reel-next');
  const nextLink = document.getElementById('reelNextLink');
  const cells = [...document.querySelectorAll('.reel-cell')];

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function bindVideoElement(video, target, fromUserClick) {
    const overlayBtn = document.getElementById('playOverlay');
    const currentLabel = target.playLabel || 'Watch video';
    video.muted = false;

    function updateCells() {
      if (!cells.length) return;
      if (!video.duration || !Number.isFinite(video.duration)) {
        cells.forEach((cell) => { cell.dataset.lit = 'false'; });
        return;
      }
      const ratio = Math.min(1, Math.max(0, video.currentTime / video.duration));
      const litCount = Math.round(ratio * cells.length);
      cells.forEach((cell, i) => {
        cell.dataset.lit = i < litCount ? 'true' : 'false';
      });
    }

    function showPausedOverlay() {
      if (overlayBtn && video.paused && video.currentTime === 0) {
        overlayBtn.hidden = false;
      }
    }

    function playNow() {
      video.muted = false;
      if (video.ended) video.currentTime = 0;
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          video.pause();
          video.currentTime = 0;
          showPausedOverlay();
          if (playBtn) {
            playBtn.hidden = false;
            playBtn.textContent = currentLabel;
          }
        });
      }
    }

    if (overlayBtn) overlayBtn.onclick = playNow;
    if (playBtn) {
      playBtn.onclick = () => {
        if (video.paused || video.ended) playNow();
        else video.pause();
      };
    }
    if (replayBtn) {
      replayBtn.onclick = () => {
        video.currentTime = 0;
        if (nextCard) nextCard.dataset.ended = 'false';
        replayBtn.hidden = true;
        playNow();
      };
    }

    video.addEventListener('play', () => {
      if (overlayBtn) overlayBtn.hidden = true;
      if (replayBtn) replayBtn.hidden = true;
      if (nextCard) nextCard.dataset.ended = 'false';
      if (playBtn) {
        playBtn.hidden = false;
        playBtn.textContent = 'Pause';
      }
      setStatus('');
    });

    video.addEventListener('pause', () => {
      if (video.ended) return;
      if (playBtn) {
        playBtn.hidden = false;
        playBtn.textContent = video.currentTime > 0 ? 'Resume video' : currentLabel;
      }
    });

    video.addEventListener('timeupdate', updateCells);
    video.addEventListener('loadedmetadata', updateCells);

    video.addEventListener('ended', () => {
      cells.forEach((cell) => { cell.dataset.lit = 'true'; });
      if (playBtn) playBtn.hidden = true;
      if (replayBtn) replayBtn.hidden = false;
      if (nextCard) nextCard.dataset.ended = 'true';
      setStatus(nextCard ? nextCard.dataset.endedMessage || 'Clip finished.' : 'Clip finished.');
    });

    if (target.autoplay || fromUserClick) {
      if (overlayBtn) overlayBtn.hidden = true;
      setStatus('');
      playNow();
    } else {
      setStatus('Starts from the beginning with sound.');
      showPausedOverlay();
    }
  }

  function renderScreen(target, fromUserClick) {
    while (screenEl.firstChild) screenEl.removeChild(screenEl.firstChild);

    if (target.embedSrc) {
      if (cellsWrap) cellsWrap.hidden = true;
      if (controlsWrap) controlsWrap.hidden = true;

      const wrap = document.createElement('div');
      wrap.className = 'reel-embed-wrap';
      const frame = document.createElement('iframe');
      frame.className = 'reel-embed';
      frame.src = target.embedSrc;
      frame.title = target.videoLabel;
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      wrap.appendChild(frame);
      screenEl.appendChild(wrap);
      return;
    }

    if (cellsWrap) cellsWrap.hidden = false;
    if (controlsWrap) controlsWrap.hidden = false;
    cells.forEach((cell) => { cell.dataset.lit = 'false'; });
    if (playBtn) {
      playBtn.hidden = false;
      playBtn.textContent = target.playLabel || 'Watch video';
    }
    if (replayBtn) replayBtn.hidden = true;

    const video = document.createElement('video');
    video.className = 'reel-video';
    video.id = 'reelVideo';
    video.src = target.videoSrc;
    video.dataset.autoplay = target.autoplay ? 'true' : 'false';
    video.playsInline = true;
    video.controls = true;
    video.preload = 'auto';
    video.setAttribute('aria-label', target.videoLabel);

    const overlay = document.createElement('button');
    overlay.type = 'button';
    overlay.className = 'reel-overlay-play';
    overlay.id = 'playOverlay';
    overlay.hidden = true;
    overlay.setAttribute('aria-label', target.playLabel || 'Watch video');
    const span = document.createElement('span');
    span.textContent = target.playLabel || 'Watch video';
    overlay.appendChild(span);

    screenEl.appendChild(video);
    screenEl.appendChild(overlay);
    bindVideoElement(video, target, fromUserClick);
  }

  function swapToPeer() {
    const nextTarget = state.peer;
    const prevTarget = state.current;

    document.title = `${nextTarget.pageTitle}: Primordial Paradigm`;
    const mapText = [
      ['reelEyebrow', nextTarget.eyebrow],
      ['reelHeading', nextTarget.heading],
      ['reelMantra', nextTarget.mantra],
      ['reelNoteLabel', nextTarget.noteLabel],
      ['reelNoteText', nextTarget.noteText],
      ['reelNextEyebrow', nextTarget.nextEyebrow],
      ['reelNextDesc', nextTarget.nextDesc]
    ];
    for (const [id, text] of mapText) {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    }
    const sectionEl = document.getElementById('reelSection');
    if (sectionEl) sectionEl.setAttribute('aria-label', nextTarget.sectionLabel);
    if (nextLink) {
      nextLink.textContent = nextTarget.nextTitle;
      nextLink.setAttribute('href', nextTarget.nextHref);
    }
    if (nextCard) {
      nextCard.dataset.ended = 'false';
      nextCard.dataset.endedMessage = nextTarget.endedMessage;
    }

    state = { current: nextTarget, peer: prevTarget };
    window.history.pushState({}, '', nextTarget.path);

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });

    renderScreen(nextTarget, true);
  }

  if (nextLink) {
    nextLink.addEventListener('click', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      swapToPeer();
    });
    window.addEventListener('popstate', () => {
      window.location.reload();
    });
  }

  const initialVideo = document.getElementById('reelVideo');
  if (initialVideo) {
    bindVideoElement(initialVideo, state.current, false);
  }
})();
