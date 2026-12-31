// Entrada única: teclado, mouse e toque viram as mesmas intenções. O jogo não sabe de onde vieram.
import { limitar } from 'jogo/base.js';

/** Com o celular em pé a página é desenhada girada 90°; os dedos chegam nas medidas da janela e precisam da volta. */
export const giro = { ligado: false };
export const desgira = (dx, dy) => (giro.ligado ? [dy, -dx] : [dx, dy]);

/** Com a página girada, a rolagem do navegador falha. Aqui o jogo rola a lista que está sob o dedo, com embalo no fim. */
export function ligaRolagem() {
  let id = null, lista = null, x = 0, y = 0, andou = 0, vel = 0, quando = 0, embalo = 0;
  const rolavel = (e) => { for (; e && e !== document.body; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return null; };
  addEventListener('pointerdown', (e) => { cancelAnimationFrame(embalo); if (id !== null) return; andou = 0; if (!giro.ligado || !(lista = rolavel(e.target))) return; id = e.pointerId; x = e.clientX; y = e.clientY; vel = 0; quando = e.timeStamp; }, true);
  addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const d = -desgira(e.clientX - x, e.clientY - y)[1]; andou += Math.abs(d); if (andou > 8) lista.scrollTop += d; vel = d / Math.max(1, e.timeStamp - quando); quando = e.timeStamp; x = e.clientX; y = e.clientY; }, true);
  const fim = (e) => { if (e.pointerId !== id) return; id = null; if (andou <= 8 || e.timeStamp - quando > 90) return; const l = lista; let t = performance.now(); const passo = (a) => { const dt = Math.min(40, a - t); t = a; l.scrollTop += vel * dt; vel *= Math.exp(-dt / 320); if (Math.abs(vel) > 0.02) embalo = requestAnimationFrame(passo); }; embalo = requestAnimationFrame(passo); };
  addEventListener('pointerup', fim, true); addEventListener('pointercancel', fim, true);
  // Quem estava rolando não quis tocar no botão em que o dedo parou.
  addEventListener('click', (e) => { if (giro.ligado && andou > 8) { e.stopPropagation(); e.preventDefault(); andou = 0; } }, true);
}

export const PARADO = Object.freeze({ x: 0, y: 0, corre: false, pula: false, freioMao: false, entra: false, buzina: false, mergulha: false, acena: false, ox: 0, oy: 0 });

export class Entrada {
  constructor(tela, alem) {
    this.tela = tela; this.t = new Set(); this.apertou = new Set(); this.ox = this.oy = 0; this.trava = this.arrasta = this.ativo = this.toque = this.recusou = false; this.pino = { x: 0, y: 0 }; this.bot = {}; this.alem = alem; this.modo = 'pe';
    addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) && this.ativo) e.preventDefault(); if (e.repeat) return;
      if (e.code === 'KeyM') { e.preventDefault(); alem.mapa(); return; } if (e.code === 'KeyC') { e.preventDefault(); alem.mochila(); return; } if (e.code === 'Escape' || e.code === 'KeyP') { alem.pausa(); return; }
      this.t.add(e.code); this.apertou.add(e.code);
    });
    addEventListener('keyup', (e) => this.t.delete(e.code)); addEventListener('blur', () => { this.limpa(); alem.perdeuFoco(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.limpa(); alem.perdeuFoco(); } });
    // Com o mouse preso, o navegador usa o ESC para soltar: soltar o mouse é o próprio pedido de pausa.
    document.addEventListener('pointerlockchange', () => { const tinha = this.trava; this.trava = document.pointerLockElement === tela; if (this.trava) this.recusou = false; if (tinha && !this.trava && this.ativo) alem.soltouMouse(); });
    document.addEventListener('pointerlockerror', () => { this.trava = false; this.recusou = true; });
    addEventListener('mousemove', (e) => { if (!this.ativo || !(this.trava || this.arrasta || this.recusou)) return; this.ox += limitar(e.movementX || 0, -160, 160); this.oy += limitar(e.movementY || 0, -160, 160); });
    tela.addEventListener('mousedown', () => { if (!this.ativo || this.toque) return; if (!this.trava) this.prende(); this.arrasta = true; }); addEventListener('mouseup', () => { this.arrasta = false; }); tela.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('wheel', (e) => { if (this.ativo) alem.zoom(Math.sign(e.deltaY)); }, { passive: true });
  }
  prende() { if (this.toque || !this.tela.requestPointerLock) return; try { const r = this.tela.requestPointerLock(); r?.catch?.(() => { this.recusou = true; }); } catch { this.recusou = true; } }
  solta() { if (document.pointerLockElement) document.exitPointerLock(); }
  limpa() { this.t.clear(); this.apertou.clear(); this.ox = this.oy = 0; this.pino.x = this.pino.y = 0; this.bot = {}; this.arrasta = false; }
  tem(...c) { return c.some((k) => this.t.has(k)); } foi(...c) { return c.some((k) => this.apertou.has(k)); }
  /** Lê as intenções do quadro e zera os toques únicos. No ar, os botões Subir e Descer tomam o lugar de Acelera e Ré. */
  le() {
    const b = this.bot, e = (a, c) => (a ? 1 : 0) - (c ? 1 : 0), ar = this.modo === 'ar', chao = this.modo === 'chao';
    const i = { x: limitar(e(this.tem('KeyD', 'ArrowRight'), this.tem('KeyA', 'ArrowLeft')) + this.pino.x, -1, 1), y: limitar(e(this.tem('KeyW', 'ArrowUp') || (chao && b.acel), this.tem('KeyS', 'ArrowDown') || (chao && b.re)) + this.pino.y * (chao && (b.acel || b.re) ? 0 : 1), -1, 1),
      corre: this.tem('ShiftLeft', 'ShiftRight') || !!b.nitro, pula: this.foi('Space') || !!b.pulou, freioMao: this.tem('Space') || !!b.freio || (ar && !!b.acel), mergulha: this.tem('KeyX', 'ControlLeft') || !!b.desce || (ar && !!b.re), entra: this.foi('KeyE', 'KeyF', 'Enter') || !!b.entrou, buzina: this.tem('KeyH') || !!b.buzina, acena: this.foi('KeyG') || !!b.aguou, ox: this.ox, oy: this.oy };
    this.ox = this.oy = 0; this.apertou.clear(); b.pulou = b.entrou = b.aguou = false; return i;
  }
  /** Controles de toque: alavanca à esquerda, câmera arrastando, botões à direita. */
  ligaToque(raiz) {
    this.toque = true; document.body.classList.add('toque'); const base = raiz.querySelector('#pino'), bola = base.firstElementChild; let id = null; const olhos = new Map();
    const move = (e) => { const r = base.getBoundingClientRect(), R = r.width / 2, [dx, dy] = desgira((e.clientX - r.left - R) / R, (e.clientY - r.top - R) / R), d = Math.max(1, Math.hypot(dx, dy)); this.pino.x = dx / d; this.pino.y = -dy / d; bola.style.transform = `translate(${(dx / d) * R * 0.6}px,${(dy / d) * R * 0.6}px)`; };
    base.addEventListener('pointerdown', (e) => { id = e.pointerId; base.setPointerCapture(id); move(e); }); base.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    const fim = (e) => { if (e.pointerId !== id) return; id = null; this.pino.x = this.pino.y = 0; bola.style.transform = ''; }; base.addEventListener('pointerup', fim); base.addEventListener('pointercancel', fim);
    const olha = (e) => olhos.set(e.pointerId, [e.clientX, e.clientY]); this.tela.addEventListener('pointerdown', olha);
    addEventListener('pointermove', (e) => { const u = olhos.get(e.pointerId); if (!u) return; const [dx, dy] = desgira(e.clientX - u[0], e.clientY - u[1]); this.ox += dx * 2.2; this.oy += dy * 2.2; olha(e); }); for (const f of ['pointerup', 'pointercancel']) addEventListener(f, (e) => olhos.delete(e.pointerId));
    for (const b of raiz.querySelectorAll('[data-b]')) { const n = b.dataset.b; b.addEventListener('pointerdown', () => { this.bot[n] = true; if (n === 'freio') this.bot.pulou = true; if (n === 'entra') this.bot.entrou = true; if (n === 'agua') this.bot.aguou = true; b.classList.add('on'); }); for (const f of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(f, () => { this.bot[n] = false; b.classList.remove('on'); }); }
    raiz.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false }); this.tela.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); for (const g of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(g, (e) => e.preventDefault());
  }
}
