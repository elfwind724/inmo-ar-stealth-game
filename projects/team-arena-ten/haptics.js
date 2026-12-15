// Optional tactile layer. "supported" reports browser API exposure only.
// play() is true only if the browser accepted this request; neither can
// confirm a motor moved. Keep the on-screen feedback independent.
const CUES = new Map([
  ['hit',      [14, 125]],
  ['center',   [[14, 28, 22], 175]],
  ['bullseye', [[14, 28, 22], 175]],
  ['out',      [[25, 31, 13], 180]],
  ['hurt',     [32, 175]]
]);

export function createHaptics(win = globalThis) {
  let nav, vibrate, reduced;
  const doc = win?.document;
  try {
    nav = win?.navigator;
    if (typeof nav?.vibrate === 'function') vibrate = nav.vibrate.bind(nav);
  } catch { /* Some embedded browsers disallow access. */ }
  const supported = !!vibrate;
  try { reduced = win?.matchMedia?.('(prefers-reduced-motion: reduce)'); } catch {}
  let next = -Infinity, live = false, closed = false, suspended = false;
  const hidden = () => suspended || doc?.hidden || doc?.visibilityState === 'hidden' || doc?.prerendering;

  function stop() {
    if (!live) return;
    live = false;
    try { vibrate(0); } catch {}
  }

  function play(kind, opts = {}) {
    if (closed || !supported) return false;
    if (opts?.enabled === false || opts?.mobile === false || opts?.reducedMotion ||
        reduced?.matches || hidden()) {
      stop();
      return false;
    }
    const cue = CUES.get(kind);
    if (!cue) return false; // never buzz on every frame, miss, or activation
    try {
      if (nav.userActivation?.hasBeenActive === false) return false;
      const now = win?.performance?.now?.() ?? Date.now();
      if (now < next) return false;
      const [pattern, cooldown] = cue;
      next = now + cooldown; // a rejection must not cause a retry loop
      live = vibrate(pattern) === true;
      return live;
    } catch { return false; }
  }

  const suspend = () => { suspended = true; stop(); };
  const resume = () => { suspended = false; };
  const onVisibility = () => { if (hidden()) stop(); };
  const onPreference = () => { if (reduced?.matches) stop(); };
  function listen(add) {
    if (!supported) return;
    const method = add ? 'addEventListener' : 'removeEventListener';
    doc?.[method]?.('visibilitychange', onVisibility);
    win?.[method]?.('pagehide', suspend);
    win?.[method]?.('pageshow', resume);
    win?.[method]?.('blur', suspend);
    win?.[method]?.('focus', resume);
    if (reduced?.[method]) reduced[method]('change', onPreference);
    else reduced?.[add ? 'addListener' : 'removeListener']?.(onPreference);
  }
  listen(true);
  function destroy() {
    if (closed) return;
    closed = true;
    stop();
    listen(false);
  }
  return { play, stop, supported, destroy };
}
