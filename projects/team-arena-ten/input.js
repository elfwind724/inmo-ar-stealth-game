// Shared frame-level input for the AR arena. The shell owns menus and pauses.
export function createInput(canvas, root, options = {}) {
  const doc = canvas.ownerDocument || document, win = doc.defaultView || window;
  const host = root.nodeType === 9 ? doc.documentElement : root;
  const el = id => root.querySelector('#' + id);
  const stick = el('stick'), nub = el('nub'), aim = el('aim'), use = el('use');
  const buttons = ['fire', 'aim', 'reload', 'use', 'pause'].map(el).filter(Boolean);
  const cleanup = [], keys = new Set(), fingers = new Map();
  const touchEdges = new Set(), lastTouch = new WeakMap();
  const previousInput = host.dataset.input;
  let mobile = !!win.matchMedia?.('(pointer:coarse)').matches;
  if (!win.matchMedia) mobile = (win.navigator?.maxTouchPoints || 0) > 0;
  host.dataset.input = mobile ? 'touch' : 'mouse';
  let mx = 0, my = 0, dx = 0, dy = 0, mouse = 0, mutedMouse = 0, drag = null;
  let focus = false, tap = false, reload = false, interact = false, pause = false;
  let dead = false, lockWanted = false, wasLocked = false;
  let useTarget = null, lastUse = -Infinity, lastFineTouch = -Infinity;
  const active = () => !dead && (options.isActive?.() ?? true);
  const locked = () => doc.pointerLockElement === canvas;
  function on(node, type, fn, opts) {
    if (!node) return;
    node.addEventListener(type, fn, opts);
    cleanup.push(() => node.removeEventListener(type, fn, opts));
  }
  function style(node, key, val) {
    if (!node) return;
    const previous = node.style[key];
    node.style[key] = val;
    cleanup.push(() => { node.style[key] = previous; });
  }
  for (const target of [canvas, ...buttons]) {
    style(target, 'touchAction', 'none');
    style(target, 'webkitTouchCallout', 'none');
    style(target, 'userSelect', 'none');
  }

  function has(role, includeMuted = false) {
    for (const p of fingers.values()) if (p.role === role && (includeMuted || !p.muted)) return true;
    return false;
  }
  function paint() {
    for (const b of buttons) b.toggleAttribute('data-held', has(b.id) || (b === aim && focus));
    aim?.setAttribute('aria-pressed', String(has('aim') || focus));
    stick?.toggleAttribute('data-held', has('move'));
  }
  function restStick() {
    mx = my = 0;
    if (nub) nub.style.translate = '';
    if (stick) stick.style.translate = '';
  }
  // Crossing an elevator is not a pause. Keep lock, held movement, and the
  // look finger's last position, but don't carry an action onto the next floor.
  // E/R stay in keys until keyup, so OS repeats cannot activate them again.
  function floorBoundary() {
    dx = dy = 0;
    focus = tap = reload = interact = pause = false;
    useTarget = null;
    touchEdges.clear();
    mutedMouse = mouse & 3;
    for (const p of fingers.values()) {
      if (p.role !== 'move' && p.role !== 'look') p.muted = true;
    }
    paint();
  }
  function reset() {
    keys.clear();
    touchEdges.clear();
    const old = [...fingers];
    fingers.clear();
    for (const [id, p] of old) release(p.target, id);
    restStick();
    mouse = mutedMouse = dx = dy = 0;
    drag = null;
    focus = tap = reload = interact = pause = false;
    useTarget = null;
    paint();
  }
  function mode(touch) {
    if (mobile === touch || dead) return;
    reset();
    mobile = touch;
    host.dataset.input = mobile ? 'touch' : 'mouse';
  }
  // This also registers the device used on the title screen before lock().
  on(win, 'pointerdown', e => {
    if (e.target !== canvas && !host.contains(e.target)) return;
    if (e.pointerType === 'touch' || e.pointerType === 'pen') { lastFineTouch=win.performance.now();mode(true); }
    else if (e.pointerType === 'mouse' && !e.target?.closest?.('#touch button') &&
      !e.sourceCapabilities?.firesTouchEvents && win.performance.now()-lastFineTouch>550) mode(false);
  }, true);

  function unlock() {
    lockWanted = false;
    if (locked()) { try { doc.exitPointerLock(); } catch {} }
  }
  function lock() {
    if (dead || mobile || !canvas.requestPointerLock) return Promise.resolve(false);
    lockWanted = true;
    if (locked()) return Promise.resolve(true);
    try {
      // Called directly in the user gesture, including browsers returning void.
      return Promise.resolve(canvas.requestPointerLock()).then(() => {
        if (!lockWanted || dead) unlock();
        return locked();
      }, () => false);
    } catch { return Promise.resolve(false); }
  }
  on(doc, 'pointerlockchange', () => {
    if (locked() && !lockWanted) { unlock(); return; }
    if (wasLocked && !locked()) reset();
    wasLocked = locked();
  });
  on(win, 'blur', reset);
  on(doc, 'visibilitychange', () => { if (doc.hidden) reset(); });
  on(win, 'pagehide', reset);
  on(win, 'orientationchange', reset);

  const accepted = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'KeyR', 'KeyE', 'Escape']);
  on(win, 'keydown', e => {
    if (!active() || !accepted.has(e.code) || e.ctrlKey || e.metaKey || e.altKey ||
      e.target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
    e.preventDefault();
    if (e.repeat || keys.has(e.code)) return;
    keys.add(e.code);
    if (e.code === 'KeyR') reload = true;
    if (e.code === 'KeyE') interact = true;
    if (e.code === 'Escape') pause = true;
  });
  on(win, 'keyup', e => keys.delete(e.code));

  // Mouse events (rather than just pointerdown) also report second-button chords.
  const bit = button => [1, 4, 2][button] || 0;
  on(canvas, 'contextmenu', e => { if (active()) e.preventDefault(); });
  on(canvas, 'mousedown', e => {
    if (!active() || !bit(e.button) || e.sourceCapabilities?.firesTouchEvents ||
        (mobile && win.performance.now()-lastFineTouch<=550)) return;
    e.preventDefault();
    mode(false);
    if (mutedMouse & bit(e.button)) return;
    mouse |= bit(e.button);
    if (e.button === 0) tap = true;
    drag = [e.clientX, e.clientY];
  });
  on(win, 'mouseup', e => {
    mouse &= ~bit(e.button);
    mutedMouse &= mouse;
    if (!mouse) drag = null;
  });
  on(win, 'mousemove', e => {
    if (!active() || mobile) return;
    if (locked()) {
      dx += e.movementX || 0;
      dy += e.movementY || 0;
    } else if (mouse && drag) {
      // The button may have been released outside an embedded game frame.
      if (e.isTrusted && e.buttons === 0) { mouse = mutedMouse = 0; drag = null; return; }
      dx += e.clientX - drag[0];
      dy += e.clientY - drag[1];
      drag = [e.clientX, e.clientY];
    }
  });

  function release(target, id) {
    try { if (target?.hasPointerCapture?.(id)) target.releasePointerCapture(id); } catch {}
  }
  function commitUse(physical=false) {
    if (!active() || !use || use.hidden || use.disabled) return;
    const now=win.performance.now();
    if (!physical && now-lastUse<500) return;
    lastUse=now; interact=true;
    // Bind a mobile tap to the prompt the player actually saw. A moving
    // joystick cannot turn a buffered pickup into an elevator action.
    useTarget=use.dataset.useTarget||null;
  }
  function action(role) {
    if (role === 'fire') tap = true;
    if (role === 'use') commitUse();
    if (role === 'reload') reload = true;
    if (role === 'pause') pause = true;
  }
  function anchor(p, rect) {
    restStick();
    const base = stick?.getBoundingClientRect(), knob = nub?.getBoundingClientRect();
    const r = (base?.width || 110) / 2;
    p.range = Math.max(21, r - (knob?.width || 42) / 2);
    if (!base?.width) return;
    // Clamp the visual disc to the playable area, not the input origin. Touching
    // near an edge must not move the player until the thumb actually moves.
    // Keep the HUD's original left/bottom safe-area clearances on phones.
    const x = Math.max(rect.left + r, base.left + r, Math.min(p.x, rect.left + rect.width - r));
    const y = Math.max(rect.top + r, Math.min(p.y, base.top + r, rect.top + rect.height - r));
    stick.style.translate = (x - base.left - r) + 'px ' + (y - base.top - r) + 'px';
  }
  function down(e) {
    if (!active() || e.pointerType === 'mouse' || fingers.has(e.pointerId)) return;
    const target = e.currentTarget, rect = canvas.getBoundingClientRect();
    const role = target === canvas
      ? (e.clientX < rect.left + rect.width * 0.44 ? 'move' : 'look') : target.id;
    e.preventDefault();
    if (target.hidden || target.disabled || has(role, true)) return; // one owner per control, no handoff jump
    const p = { role, target, x:e.clientX, y:e.clientY, moved:0, start:e.timeStamp };
    fingers.set(e.pointerId, p);
    try { target.setPointerCapture(e.pointerId); } catch {}
    if (role === 'move') anchor(p, rect);
    else if (role === 'look' || role === 'aim' || role === 'fire') {
      p.homeX = p.x; p.homeY = p.y;
      p.scale = options.touchScale ?? Math.min(4, Math.max(2.2, 1256 / Math.min(rect.width, rect.height)));
    }
    if (target !== canvas) {
      lastTouch.set(target, win.performance.now());
      if(role==='use')commitUse(true);
      else touchEdges.add(role);
    }
    paint();
  }
  function move(e) {
    const p = fingers.get(e.pointerId);
    if (!p || p.muted || !active()) return;
    e.preventDefault();
    const x = e.clientX - p.x, y = e.clientY - p.y;
    if (p.role === 'move') {
      const d = Math.hypot(x, y), t = Math.min(d / p.range, 1);
      const gain = d ? Math.max(0, (t - 0.1) / 0.9) / d : 0;
      mx = x * gain; my = -y * gain;
      if (nub) nub.style.translate = (p.range * mx) + 'px ' + (-p.range * my) + 'px';
    } else if (p.scale) {
      // A resting thumb jitters. A focus tap or a steady hold should not
      // nudge the view, but continuous tracking keeps sub-pixel precision.
      p.moved = Math.max(p.moved, Math.hypot(e.clientX-p.homeX, e.clientY-p.homeY));
      if (p.role !== 'look' && p.moved <= 3) return;
      p.x = e.clientX; p.y = e.clientY;
      // Simultaneous right-hand gestures never double sensitivity. A separate
      // look finger wins over button drags; a firing thumb wins over focus.
      if (p.role !== 'look' && (has('look') || (p.role === 'aim' && has('fire')))) return;
      dx += x * p.scale; dy += y * p.scale;
    }
  }
  function up(e) {
    const p = fingers.get(e.pointerId);
    if (!p) return;
    fingers.delete(e.pointerId);
    release(p.target, e.pointerId);
    if (p.role === 'move') restStick();
    const cancelled = e.type !== 'pointerup';
    if (p.target !== canvas) lastTouch.set(p.target, win.performance.now());
    if (p.muted) { paint(); return; }
    if (cancelled) touchEdges.delete(p.role);
    if (p.role === 'aim' && !cancelled && active() && p.moved < 10 && e.timeStamp - p.start < 270) {
      focus = !focus;
    }
    paint();
  }
  for (const target of [canvas, ...buttons]) {
    on(target, 'pointerdown', down, {passive:false});
    on(target, 'lostpointercapture', up);
  }
  on(win, 'pointermove', move, {passive:false});
  on(win, 'pointerup', up);
  on(win, 'pointercancel', up);
  // Some embedded browsers deliver a touchend or click without usable
  // pointer capture. Accept either as a fallback for this one-shot button.
  on(use,'touchend',e=>{
    if(!active()||use.hidden||use.disabled)return;
    e.preventDefault();commitUse();
  },{passive:false});
  for (const button of buttons) {
    on(button, 'click', e => {
      if(button===use){commitUse();return;}
      // Pointer touches are already handled on contact. Support desktop clicks
      // and keyboard activation, without replaying the subsequent touch click.
      if (!active() || button.hidden || button.disabled || e.sourceCapabilities?.firesTouchEvents ||
          e.pointerType === 'touch' || e.pointerType === 'pen' ||
          (mobile && (e.detail !== 0 || win.performance.now() - lastTouch.get(button) < 450))) return;
      if (button === aim) { focus = !focus; paint(); }
      else action(button.id);
    });
  }
  function read() {
    if (!active()) {
      if (keys.size || fingers.size || touchEdges.size || focus || mouse || dx || dy || tap || pause || reload || interact) reset();
      return {moveX:0, moveY:0, lookX:0, lookY:0, fire:false, aim:false, reload:false, interact:false, pause:false};
    }
    const held = (a,b) => Number(keys.has(a) || keys.has(b));
    const x = mx + held('KeyD','ArrowRight') - held('KeyA','ArrowLeft');
    const y = my + held('KeyW','ArrowUp') - held('KeyS','ArrowDown');
    const n = Math.max(1, Math.hypot(x,y));
    const state = {moveX:x/n, moveY:y/n, lookX:dx, lookY:dy,
      fire:tap || !!(mouse & ~mutedMouse & 1) || has('fire') || touchEdges.has('fire'),
      aim:focus || !!(mouse & ~mutedMouse & 2) || has('aim'),
      reload:reload || touchEdges.has('reload'), interact,
      pause:pause || touchEdges.has('pause')};
    if(interact&&useTarget)state.useTarget=useTarget;
    touchEdges.clear();
    dx = dy = 0;
    tap = reload = interact = pause = false;
    useTarget = null;
    return state;
  }
  function destroy() {
    if (dead) return;
    dead = true;
    reset();
    unlock();
    for (const fn of cleanup.reverse()) fn();
    if (previousInput == null) delete host.dataset.input;
    else host.dataset.input = previousInput;
  }
  return {read, reset, floorBoundary, lock, unlock, destroy, get mobile() { return mobile; }};
}
