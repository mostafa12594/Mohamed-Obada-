/* ربط مشغل القرآن بإشعار الوسائط الأصلي في Android عبر Capacitor. */
(function () {
  'use strict';
  const audio = document.getElementById('audio');
  const titleEl = document.getElementById('fName');
  if (!audio) return;

  const nativeSession = window.ObadaMediaSession && window.ObadaMediaSession.MediaSession;
  const browserSession = !nativeSession && 'mediaSession' in navigator ? navigator.mediaSession : null;
  const call = (method, ...args) => {
    try {
      const result = method && method(...args);
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (_) {}
  };
  const title = () => (titleEl && titleEl.textContent.trim()) || 'القرآن الكريم';
  const setState = state => {
    if (nativeSession) call(nativeSession.setPlaybackState.bind(nativeSession), { playbackState: state });
    else if (browserSession) { try { browserSession.playbackState = state; } catch (_) {} }
  };
  const setMetadata = () => {
    const metadata = { title: title(), artist: 'القارئ محمد عبادة', album: 'تلاوات القرآن الكريم' };
    if (nativeSession) call(nativeSession.setMetadata.bind(nativeSession), metadata);
    else if (browserSession && typeof MediaMetadata !== 'undefined') {
      try { browserSession.metadata = new MediaMetadata(metadata); } catch (_) {}
    }
  };
  const register = (action, handler) => {
    if (nativeSession) {
      // Android intentionally keeps this promise pending to receive future taps.
      try { nativeSession.setActionHandler({ action }, handler); } catch (_) {}
    } else if (browserSession) {
      try { browserSession.setActionHandler(action, handler); } catch (_) {}
    }
  };
  const play = () => { const p = audio.play(); if (p && p.catch) p.catch(() => {}); };
  const seek = delta => {
    const end = Number.isFinite(audio.duration) ? audio.duration : Infinity;
    audio.currentTime = Math.max(0, Math.min(end, audio.currentTime + delta));
  };
  let lastPositionSent = 0;
  const updatePosition = force => {
    if (!nativeSession || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const now = Date.now();
    if (!force && now - lastPositionSent < 1000) return;
    lastPositionSent = now;
    call(nativeSession.setPositionState.bind(nativeSession), {
      duration: audio.duration,
      position: Math.max(0, Math.min(audio.currentTime, audio.duration)),
      playbackRate: audio.playbackRate || 1
    });
  };

  audio.addEventListener('play', () => { document.body.classList.add('started'); setMetadata(); setState('playing'); updatePosition(true); });
  audio.addEventListener('pause', () => setState('paused'));
  audio.addEventListener('ended', () => setState('none'));
  audio.addEventListener('loadedmetadata', () => { setMetadata(); updatePosition(true); });
  audio.addEventListener('durationchange', () => updatePosition(true));
  audio.addEventListener('seeked', () => updatePosition(true));
  audio.addEventListener('ratechange', () => updatePosition(true));
  audio.addEventListener('timeupdate', () => updatePosition(false));

  register('play', play);
  register('pause', () => audio.pause());
  register('stop', () => { audio.pause(); setState('none'); });
  register('seekto', details => { if (details && Number.isFinite(details.seekTime)) audio.currentTime = Math.max(0, details.seekTime); });
  register('seekbackward', details => seek(-(details && Number.isFinite(details.seekOffset) ? details.seekOffset : 10)));
  register('seekforward', details => seek(details && Number.isFinite(details.seekOffset) ? details.seekOffset : 10));
  register('previoustrack', () => document.getElementById('prev')?.click());
  register('nexttrack', () => document.getElementById('next')?.click());
})();
