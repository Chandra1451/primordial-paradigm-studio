// Unlisted reel behaviour:
// - First video starts paused and unmuted so the viewer begins at 0:00 with full audio.
// - Clicking the next-video link transitions immediately and starts the second video
//   unmuted inside the user gesture (and direct visits to /spark/2/ also attempt unmuted
//   autoplay, falling back to the unmuted Play prompt at 0:00 if blocked by the browser).
(() => {
  const video = document.getElementById('reelVideo');
  if (!video) return;

  const playBtn = document.getElementById('playToggle');
  const overlayBtn = document.getElementById('playOverlay');
  const replayBtn = document.getElementById('replayBtn');
  const statusEl = document.getElementById('reelStatus');
  const nextCard = document.querySelector('.reel-next');
  const nextLink = document.getElementById('reelNextLink');
  const cells = [...document.querySelectorAll('.reel-cell')];
  const peerEl = document.getElementById('reelPeerData');
  let peerData = null;
  if (peerEl) {
    try { peerData = JSON.parse(peerEl.textContent); } catch { peerData = null; }
  }

  let currentLabel = playBtn ? playBtn.textContent : 'Watch video';

  video.muted = false;

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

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

  function playFromUser() {
    video.muted = false;
    if (video.ended) {
      video.currentTime = 0;
    }
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => { showPausedOverlay(); });
    }
  }

  function tryAutoplayUnmuted() {
    video.muted = false;
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Browser blocked cold unmuted autoplay: stay paused at 0:00 unmuted with Watch button.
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

  function captureCurrentReel() {
    return {
      pageTitle: document.title.replace(/:\s*Primordial Paradigm$/, ''),
      path: window.location.pathname,
      eyebrow: document.getElementById('reelEyebrow')?.textContent || '',
      heading: document.getElementById('reelHeading')?.textContent || '',
      mantra: document.getElementById('reelMantra')?.textContent || '',
      sectionLabel: document.getElementById('reelSection')?.getAttribute('aria-label') || '',
      videoSrc: video.getAttribute('src') || '',
      videoLabel: video.getAttribute('aria-label') || '',
      playLabel: currentLabel,
      autoplay: video.dataset.autoplay === 'true',
      noteLabel: document.getElementById('reelNoteLabel')?.textContent || '',
      noteText: document.getElementById('reelNoteText')?.textContent || '',
      nextEyebrow: document.getElementById('reelNextEyebrow')?.textContent || '',
      nextTitle: nextLink?.textContent || '',
      nextHref: nextLink?.getAttribute('href') || '',
      nextDesc: document.getElementById('reelNextDesc')?.textContent || '',
      endedMessage: nextCard?.dataset.endedMessage || ''
    };
  }

  function swapToPeer(target) {
    const previous = captureCurrentReel();

    document.title = `${target.pageTitle}: Primordial Paradigm`;
    const eyebrowEl = document.getElementById('reelEyebrow');
    const headingEl = document.getElementById('reelHeading');
    const mantraEl = document.getElementById('reelMantra');
    const sectionEl = document.getElementById('reelSection');
    const noteLabelEl = document.getElementById('reelNoteLabel');
    const noteTextEl = document.getElementById('reelNoteText');
    const nextEyebrowEl = document.getElementById('reelNextEyebrow');
    const nextDescEl = document.getElementById('reelNextDesc');

    if (eyebrowEl) eyebrowEl.textContent = target.eyebrow;
    if (headingEl) headingEl.textContent = target.heading;
    if (mantraEl) mantraEl.textContent = target.mantra;
    if (sectionEl) sectionEl.setAttribute('aria-label', target.sectionLabel);
    if (noteLabelEl) noteLabelEl.textContent = target.noteLabel;
    if (noteTextEl) noteTextEl.textContent = target.noteText;
    if (nextEyebrowEl) nextEyebrowEl.textContent = target.nextEyebrow;
    if (nextLink) {
      nextLink.textContent = target.nextTitle;
      nextLink.setAttribute('href', target.nextHref);
    }
    if (nextDescEl) nextDescEl.textContent = target.nextDesc;
    if (nextCard) {
      nextCard.dataset.ended = 'false';
      nextCard.dataset.endedMessage = target.endedMessage;
    }

    currentLabel = target.playLabel;
    const overlaySpan = overlayBtn?.querySelector('span');
    if (overlaySpan) overlaySpan.textContent = currentLabel;
    if (overlayBtn) overlayBtn.setAttribute('aria-label', currentLabel);
    if (playBtn) {
      playBtn.hidden = false;
      playBtn.textContent = currentLabel;
    }
    if (replayBtn) replayBtn.hidden = true;
    cells.forEach((cell) => { cell.dataset.lit = 'false'; });

    video.pause();
    video.setAttribute('src', target.videoSrc);
    video.setAttribute('aria-label', target.videoLabel);
    video.dataset.autoplay = target.autoplay ? 'true' : 'false';
    video.muted = false;
    video.load();

    peerData = previous;
    window.history.pushState({}, '', target.path);

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });

    if (target.autoplay) {
      if (overlayBtn) overlayBtn.hidden = true;
      setStatus('');
      playFromUser();
    } else {
      setStatus('Starts from the beginning with sound.');
      showPausedOverlay();
    }
  }

  if (nextLink && peerData) {
    nextLink.addEventListener('click', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      swapToPeer(peerData);
    });
    window.addEventListener('popstate', () => {
      window.location.reload();
    });
  }

  if (overlayBtn) {
    overlayBtn.addEventListener('click', playFromUser);
  }

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (video.paused || video.ended) {
        playFromUser();
      } else {
        video.pause();
      }
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      video.currentTime = 0;
      if (nextCard) nextCard.dataset.ended = 'false';
      replayBtn.hidden = true;
      playFromUser();
    });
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

  if (video.dataset.autoplay === 'true') {
    tryAutoplayUnmuted();
  } else {
    showPausedOverlay();
  }
})();
