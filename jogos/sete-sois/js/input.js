// Entrada unificada: teclado + mouse, gamepad (Gamepad API) e toque (joystick virtual).
// Cada quadro de física lê um "estado" limpo: move (x,y analógico), cam (x,y),
// e botões com held / pressed (borda de descida no tick).

const BTN = ['jump', 'crouch', 'attack', 'interact', 'pause', 'recenter', 'zoom'];

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    // toques curtos: tecla/botão apertado e solto antes do próximo tick contam como apertados nesse tick
    this.tapKeys = new Set(); this.tapBtns = new Set(); this.mouseTap = false; this.polledTaps = new Set();
    this.mouseDX = 0; this.mouseDY = 0;
    this.mouseBtn = false;
    this.touch = { move: { x: 0, y: 0, id: null, ox: 0, oy: 0 }, cam: { id: null, x: 0, y: 0, dx: 0, dy: 0 }, btn: {} };
    this.held = {}; this.prev = {}; this.pressed = {};
    for (const b of BTN) { this.held[b] = false; this.prev[b] = false; this.pressed[b] = false; }
    this.move = { x: 0, y: 0 }; this.cam = { x: 0, y: 0 };
    this.sens = 1; this.invertY = false;
    this.lastDevice = 'teclado';
    this.isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.pointerLocked = false;
    this.enabledPointerLock = true;

    addEventListener('keydown', e => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      this.keys.add(e.code); this.tapKeys.add(e.code); this.lastDevice = 'teclado';
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    canvas.addEventListener('mousedown', e => {
      if (this.isTouchEvent) return;
      if (e.button === 0) { this.mouseBtn = true; this.mouseTap = true; }
      if (this.enabledPointerLock && !this.pointerLocked && canvas.requestPointerLock) {
        try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (_) {}
      }
    });
    addEventListener('mouseup', e => { if (e.button === 0) this.mouseBtn = false; });
    addEventListener('mousemove', e => {
      if (this.pointerLocked) { this.mouseDX += e.movementX; this.mouseDY += e.movementY; }
    });
    document.addEventListener('pointerlockchange', () => { this.pointerLocked = document.pointerLockElement === canvas; });
    addEventListener('wheel', e => { if (e.deltaY !== 0) this.wheel = true; }, { passive: true });
    this.setupTouch();
  }

  setupTouch() {
    const ui = document.getElementById('touch');
    if (!ui) return;
    if (this.isTouch) ui.classList.add('on');
    const stick = document.getElementById('stick'), knob = document.getElementById('knob');
    const t = this.touch;
    // impede zoom por toque duplo e pinça no Safari (observação 0012)
    ['gesturestart', 'gesturechange', 'dblclick'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
    const onStart = e => {
      this.isTouchEvent = true; this.lastDevice = 'toque';
      for (const tc of e.changedTouches) {
        const el = document.elementFromPoint(tc.clientX, tc.clientY);
        const b = el && el.closest && el.closest('[data-btn]');
        if (b) { t.btn[tc.identifier] = b.dataset.btn; this.tapBtns.add(b.dataset.btn); b.classList.add('down'); continue; }
        if (tc.clientX < innerWidth * 0.45 && t.move.id === null) {
          t.move.id = tc.identifier; t.move.ox = tc.clientX; t.move.oy = tc.clientY;
          stick.style.left = (tc.clientX - 60) + 'px'; stick.style.top = (tc.clientY - 60) + 'px'; stick.classList.add('show');
        } else if (t.cam.id === null) {
          t.cam.id = tc.identifier; t.cam.x = tc.clientX; t.cam.y = tc.clientY;
        }
      }
      e.preventDefault();
    };
    const onMove = e => {
      for (const tc of e.changedTouches) {
        if (tc.identifier === t.move.id) {
          let dx = tc.clientX - t.move.ox, dy = tc.clientY - t.move.oy;
          const d = Math.hypot(dx, dy), m = 55;
          if (d > m) { dx *= m / d; dy *= m / d; }
          t.move.x = dx / m; t.move.y = dy / m;
          knob.style.transform = `translate(${dx}px, ${dy}px)`;
        } else if (tc.identifier === t.cam.id) {
          t.cam.dx += tc.clientX - t.cam.x; t.cam.dy += tc.clientY - t.cam.y;
          t.cam.x = tc.clientX; t.cam.y = tc.clientY;
        }
      }
      e.preventDefault();
    };
    const onEnd = e => {
      for (const tc of e.changedTouches) {
        if (tc.identifier === t.move.id) { t.move.id = null; t.move.x = 0; t.move.y = 0; knob.style.transform = ''; stick.classList.remove('show'); }
        if (tc.identifier === t.cam.id) t.cam.id = null;
        if (t.btn[tc.identifier]) {
          const b = document.querySelector(`[data-btn="${t.btn[tc.identifier]}"]`); if (b) b.classList.remove('down');
          delete t.btn[tc.identifier];
        }
      }
      e.preventDefault();
    };
    ui.addEventListener('touchstart', onStart, { passive: false });
    ui.addEventListener('touchmove', onMove, { passive: false });
    ui.addEventListener('touchend', onEnd, { passive: false });
    ui.addEventListener('touchcancel', onEnd, { passive: false });
  }

  // chamado uma vez por tick de física
  poll(dt) {
    const taps = this.tapKeys; this.polledTaps = new Set(taps); taps.clear();
    const k = { has: c => this.keys.has(c) || this.polledTaps.has(c) };
    let mx = 0, my = 0, cx = 0, cy = 0;
    if (k.has('KeyA')) mx -= 1; if (k.has('KeyD')) mx += 1;
    if (k.has('KeyW')) my -= 1; if (k.has('KeyS')) my += 1;
    if (k.has('ArrowLeft')) cx -= 1; if (k.has('ArrowRight')) cx += 1;
    if (k.has('ArrowUp')) cy -= 1; if (k.has('ArrowDown')) cy += 1;
    const h = {
      jump: k.has('Space'), crouch: k.has('ShiftLeft') || k.has('ShiftRight') || k.has('KeyC'),
      attack: k.has('KeyJ') || this.mouseBtn || this.mouseTap, interact: k.has('KeyE'), pause: k.has('Escape') || k.has('KeyP'),
      recenter: k.has('KeyQ') || k.has('KeyR'), zoom: k.has('KeyZ') || !!this.wheel,
    };
    this.wheel = false; this.mouseTap = false;
    if (mx || my) { const l = Math.hypot(mx, my); mx /= l; my /= l; }

    // gamepad
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const dz = v => Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82;
      const ax = dz(gp.axes[0] || 0), ay = dz(gp.axes[1] || 0);
      if (ax || ay) { mx = ax; my = ay; this.lastDevice = 'controle'; }
      const rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0);
      if (rx || ry) { cx += rx; cy += ry; }
      const b = i => gp.buttons[i] && gp.buttons[i].pressed;
      h.jump ||= b(0); h.attack ||= b(2) || b(1); h.crouch ||= b(6) || b(7) || b(4);
      h.interact ||= b(3); h.pause ||= b(9); h.recenter ||= b(5) || b(10) || b(11);
      h.zoom ||= b(8) || b(12);
      if (b(14)) cx -= 1; if (b(15)) cx += 1;
    }

    // toque
    const t = this.touch;
    if (t.move.id !== null) { mx = t.move.x; my = t.move.y; }
    for (const id in t.btn) h[t.btn[id]] = true;
    for (const b of this.tapBtns) h[b] = true;
    this.tapBtns.clear();

    const lm = Math.hypot(mx, my); if (lm > 1) { mx /= lm; my /= lm; }
    this.move.x = mx; this.move.y = my;
    // câmera: mouse e toque em pixels, setas/analógico em unidades por segundo
    const s = this.sens;
    this.cam.x = cx * 2.6 * dt * s + this.mouseDX * 0.0028 * s + t.cam.dx * 0.006 * s;
    this.cam.y = cy * 1.8 * dt * s + this.mouseDY * 0.0024 * s + t.cam.dy * 0.005 * s;
    if (this.invertY) this.cam.y = -this.cam.y;
    this.mouseDX = 0; this.mouseDY = 0; t.cam.dx = 0; t.cam.dy = 0;

    for (const b of BTN) {
      this.pressed[b] = h[b] && !this.prev[b];
      this.prev[b] = h[b]; this.held[b] = h[b];
    }
  }

  // botões para menus (fora do jogo)
  // tecla apertada agora ou num toque curto desde o último tick
  codeDown(c) { return this.keys.has(c) || this.polledTaps.has(c); }
  consume(b) { const v = this.pressed[b]; this.pressed[b] = false; return v; }
}
