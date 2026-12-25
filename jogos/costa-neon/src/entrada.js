// Entrada única: teclado, mouse e toque viram as mesmas intenções. O jogo não sabe de onde vieram.
import { limitar } from 'jogo/base.js';

/** Nenhuma intenção. Quem simula parte daqui; ações de um toque só ficam em UNICAS. */
export const PARADO = Object.freeze({ x: 0, y: 0, corre: false, pula: false, freioMao: false, entra: false, radio: false, buzina: false, ox: 0, oy: 0, mergulha: false, atira: false, atirou: false, mira: false, recarrega: false, troca: 0, arma: -1 });
export const UNICAS = Object.freeze({ pousa:false, pula: false, entra: false, radio: false, atirou: false, recarrega: false, troca: 0, arma: -1 });

export class Entrada {
  constructor(tela, alem) {
    this.tela = tela; this.t = new Set(); this.apertou = new Set(); this.ox = 0; this.oy = 0; this.trava = false; this.arrasta = false; this.ativo = false;
    this.pino = { x: 0, y: 0 }; this.bot = {}; this.alem = alem; this.toque = false; this.recusou = false; this.roda = 0; this.ape = true;
    addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) && this.ativo) e.preventDefault();
      if (e.repeat) return;
      if(e.code==='KeyC'){e.preventDefault();alem.celular();return;}
      if (e.code === 'KeyM') { e.preventDefault(); alem.mapa(); return; }
      if (e.code === 'Escape' || e.code === 'KeyP') { alem.pausa(); return; }
      this.t.add(e.code); this.apertou.add(e.code);
    });
    addEventListener('keyup', (e) => this.t.delete(e.code));
    addEventListener('blur', () => { this.limpa(); alem.perdeuFoco(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.limpa(); alem.perdeuFoco(); } });
    // Com o mouse preso, o navegador usa o ESC para soltar: soltar o mouse é o próprio pedido de pausa.
    document.addEventListener('pointerlockchange', () => { const tinha = this.trava; this.trava = document.pointerLockElement === tela; if (this.trava) this.recusou = false; if (tinha && !this.trava && this.ativo) alem.soltouMouse(); });
    document.addEventListener('pointerlockerror', () => { this.trava = false; this.recusou = true; alem.semMouse(); });
    addEventListener('mousemove', (e) => { if (!this.ativo || !(this.trava || this.arrasta || this.recusou)) return; this.ox += limitar(e.movementX || 0, -160, 160); this.oy += limitar(e.movementY || 0, -160, 160); });
    // O primeiro clique só prende o mouse; atirar vem depois. Sem trava (navegador recusou), o clique já vale.
    tela.addEventListener('mousedown', (e) => { if (!this.ativo || this.toque) return; const vale = this.trava || this.recusou; if (!this.trava) this.prende(); if (vale) { this.t.add('M' + e.button); this.apertou.add('M' + e.button); } else this.arrasta = true; });
    addEventListener('mouseup', (e) => { this.arrasta = false; this.t.delete('M' + e.button); });
    addEventListener('wheel', (e) => { if (this.ativo) this.roda = Math.sign(e.deltaY); }, { passive: true });
    tela.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  /** Prende o mouse. Se o navegador recusar, girar arrastando continua funcionando. */
  prende() {
    if (this.toque || !this.tela.requestPointerLock) return;
    try { const r = this.tela.requestPointerLock(); r?.catch?.(() => { this.recusou = true; this.alem.semMouse(); }); } catch { this.recusou = true; this.alem.semMouse(); }
  }
  solta() { if (document.pointerLockElement) document.exitPointerLock(); }
  limpa() { this.t.clear(); this.apertou.clear(); this.ox = this.oy = this.roda = 0; this.pino.x = this.pino.y = 0; this.bot = {}; this.arrasta = false; }
  tem(...c) { return c.some((k) => this.t.has(k)); }
  foi(...c) { return c.some((k) => this.apertou.has(k)); }
  /** Lê as intenções do quadro e zera os toques únicos. */
  le() {
    const b = this.bot, e = (a, c) => (a ? 1 : 0) - (c ? 1 : 0), pe = this.ape, n = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].findIndex((k) => this.apertou.has(k));
    const i = {
      x: limitar(e(this.tem('KeyD', 'ArrowRight'), this.tem('KeyA', 'ArrowLeft')) + this.pino.x, -1, 1),
      y: limitar(e(this.tem('KeyW', 'ArrowUp') || (!pe && b.acel), this.tem('KeyS', 'ArrowDown') || (!pe && b.re)) + this.pino.y, -1, 1),
      corre: this.tem('ShiftLeft', 'ShiftRight') || !!b.nitro, pula: this.foi('Space') || !!b.pulou, freioMao: this.tem('Space') || !!b.freio,
      assalta:this.tem("KeyG"),mergulha:this.tem("KeyX","KeyV")||!!(this.nadando&&b.freio),pousa:this.foi("KeyO"),entra: this.foi('KeyE', 'KeyF') || !!b.entrou, radio: this.foi('KeyR') || !!b.radio, buzina: this.tem('KeyH'), ox: this.ox, oy: this.oy,
      atira: this.tem('M0', 'KeyJ') || !!(pe && b.acel) || !!b.fogo, atirou: this.foi('M0', 'KeyJ') || !!(pe && b.bateu), mira: this.tem('M2', 'KeyK') || !!(pe && b.mira), recarrega: this.foi('KeyR'), troca: this.foi('KeyQ') || b.trocou ? 1 : this.roda, arma: n,
    };
    this.ox = this.oy = 0; this.apertou.clear(); this.roda = 0; b.pulou = b.entrou = b.radio = b.bateu = b.trocou = false;
    return i;
  }
  /** Controles de toque: alavanca à esquerda, câmera arrastando, botões à direita. */
  ligaToque(raiz) {
    this.toque = true; document.body.classList.add('toque');
    const base = raiz.querySelector('#pino'), bola = base.firstElementChild; let id = null, cam = null, ux = 0, uy = 0;
    const move = (e) => { const r = base.getBoundingClientRect(), R = r.width / 2, dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R, d = Math.max(1, Math.hypot(dx, dy)); this.pino.x = dx / d; this.pino.y = -dy / d; bola.style.transform = `translate(${(dx / d) * R * 0.6}px,${(dy / d) * R * 0.6}px)`; };
    base.addEventListener('pointerdown', (e) => { id = e.pointerId; base.setPointerCapture(id); move(e); });
    base.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    const fim = (e) => { if (e.pointerId !== id) return; id = null; this.pino.x = this.pino.y = 0; bola.style.transform = ''; };
    base.addEventListener('pointerup', fim); base.addEventListener('pointercancel', fim);
    this.tela.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { cam = e.pointerId; ux = e.clientX; uy = e.clientY; } });
    this.tela.addEventListener('pointermove', (e) => { if (e.pointerId !== cam) return; this.ox += (e.clientX - ux) * 2.2; this.oy += (e.clientY - uy) * 2.2; ux = e.clientX; uy = e.clientY; });
    addEventListener('pointerup', (e) => { if (e.pointerId === cam) cam = null; });
    for (const b of raiz.querySelectorAll('[data-b]')) {
      const n = b.dataset.b;
      b.addEventListener('pointerdown', () => { if (n === 'pausa') return this.alem.pausa(); this.bot[n] = true; if (n === 'freio') this.bot.pulou = true; if (n === 'entra') this.bot.entrou = true; if (n === 'acel') this.bot.bateu = true; if (n === 're') this.bot.trocou = true; b.classList.add('on'); });
      for (const f of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(f, () => { if (n !== 'radio') this.bot[n] = false; b.classList.remove('on'); });
    }
    // Safari: sem zoom por pinça nem por toque duplo na área do jogo.
    raiz.addEventListener('touchstart', (e) => { if (!e.target.closest('button.tela')) e.preventDefault(); }, { passive: false });
    this.tela.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    for (const g of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(g, (e) => e.preventDefault());
  }
}
