// Interface: menus, slots, abertura em cordel, seleção de missão, pausa, opções, HUD, Juba e depuração.
import * as THREE from 'three';
import { Save } from './save.js';
import { OUTFITS } from './player.js';

const $ = id => document.getElementById(id);

// Abertura: páginas de cordel com xilogravuras em SVG (traço preto sobre papel)
const XILO = {
  sois: `<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#efdcae"/><g fill="#1b120a">
    ${Array.from({ length: 7 }, (_, i) => { const x = 30 + i * 40, y = 50 + Math.sin(i) * 12; return `<circle cx="${x}" cy="${y}" r="12"/>${Array.from({ length: 8 }, (_, k) => { const a = k / 8 * Math.PI * 2; return `<rect x="${x - 2}" y="${y - 24}" width="4" height="9" transform="rotate(${a * 57.3} ${x} ${y})"/>`; }).join('')}`; }).join('')}
    <path d="M0 200 L0 150 Q40 130 80 150 T160 145 T240 150 T300 140 L300 200Z"/>
    <path d="M40 150 l20 -30 l20 30z M120 148 l14 -22 l14 22z M210 150 l18 -26 l18 26z" fill="#1b120a"/>
    <rect x="58" y="128" width="6" height="22" fill="#efdcae"/><rect x="226" y="132" width="6" height="18" fill="#efdcae"/></g></svg>`,
  cuca: `<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#efdcae"/><g fill="#1b120a">
    <path d="M60 170 Q90 60 150 70 Q210 60 240 170 Z"/>
    <path d="M150 70 q-30 -10 -40 -40 q30 5 40 25 q10 -20 40 -25 q-10 30 -40 40z"/>
    <path d="M118 56 q32 -28 64 0 q-8 18 -32 20 q-24 -2 -32 -20z" fill="#1b120a"/>
    <path d="M120 60 l-30 6 l28 6z M180 60 l34 4 l-32 8z"/>
    <circle cx="138" cy="52" r="5" fill="#efdcae"/><circle cx="162" cy="52" r="5" fill="#efdcae"/>
    <path d="M128 66 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" stroke="#efdcae" stroke-width="2" fill="none"/>
    <path d="M200 120 q40 -10 60 -40 l10 6 q-20 40 -64 46z"/><circle cx="270" cy="70" r="16"/>
    <circle cx="40" cy="40" r="10"/><circle cx="70" cy="28" r="7"/><circle cx="268" cy="30" r="8"/>
    <path d="M240 60 q20 -30 40 -10" stroke="#1b120a" stroke-width="3" fill="none"/></g></svg>`,
  cinza: `<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#d8d0bd"/><g fill="#3a3530">
    <path d="M0 200 L0 140 L300 140 L300 200Z"/>
    <path d="M30 140 l0 -40 l30 -24 l30 24 l0 40z M110 140 l0 -50 l26 -20 l26 20 l0 50z M190 140 l0 -36 l28 -22 l28 22 l0 36z"/>
    <rect x="52" y="112" width="14" height="28" fill="#d8d0bd"/><rect x="130" y="110" width="12" height="30" fill="#d8d0bd"/>
    <path d="M250 70 q20 -20 40 0 q-20 10 -40 0z M20 50 q20 -16 40 0 q-20 8 -40 0z" opacity=".7"/>
    <text x="150" y="35" font-family="Georgia" font-size="22" text-anchor="middle">silêncio…</text></g></svg>`,
  tico: `<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#efdcae"/><g fill="#1b120a">
    <circle cx="90" cy="160" r="26" fill="none" stroke="#1b120a" stroke-width="7"/><circle cx="200" cy="160" r="26" fill="none" stroke="#1b120a" stroke-width="7"/>
    <path d="M90 160 L130 120 L190 120 L200 160 M130 120 L120 100 M190 120 L196 104 l14 0" stroke="#1b120a" stroke-width="6" fill="none"/>
    <rect x="134" y="62" width="34" height="44" rx="6"/><circle cx="151" cy="46" r="17"/>
    <path d="M134 36 q17 -16 34 0 l12 -2 l-2 6 l-44 0z"/>
    <path d="M140 104 l-8 22 M162 104 l10 22" stroke="#1b120a" stroke-width="7"/>
    <path d="M134 70 l-14 34 M168 70 l18 30" stroke="#1b120a" stroke-width="7"/>
    <circle cx="176" cy="58" r="9"/><circle cx="176" cy="46" r="10"/><path d="M180 66 q20 20 6 40" stroke="#1b120a" stroke-width="3" fill="none"/>
    <path d="M30 40 l10 0 M24 54 l14 0 M260 50 l14 0" stroke="#1b120a" stroke-width="3"/></g></svg>`,
};
const INTRO = [
  { x: 'sois', t: 'Lá no alto, sete sóis\nesquentam festa e canção:\ndeles nascem cor e ritmo\npor todo o nosso chão.' },
  { x: 'cuca', t: 'Mas a Cuca, bruxa velha,\nde inveja e de rancor,\nroubou os Sete Sóis\ne espalhou seus Raios de cor.' },
  { x: 'cinza', t: 'Sem os sóis o Brasil\nfoi ficando cinza e mudo:\nsem forró, sem samba-enredo,\nsem fitinha, sem nada, sem tudo.' },
  { x: 'tico', t: 'Mas o Tico, entregador,\ncom o Juba no ombro a pular,\njurou buscar cada Raio\npra cor e a música voltar!' },
];

// cordel do final (depois de vencer a Cuca)
const FINAL = [
  { x: 'cuca', t: 'E a Cuca, derrotada,\nfoi-se embora num tufão:\nmontou na sua vassoura\ne sumiu na escuridão.' },
  { x: 'sois', t: 'Os Sete Sóis, libertos,\nvoltaram pro seu lugar:\nbrilhou de novo o Brasil\ndo sertão até o mar.' },
  { x: 'festa', t: 'Voltou a cor e a música,\nvoltou forró e baião,\nbandeirinha no casarão\ne fogueira de São João.' },
  { x: 'tico', t: 'E o Tico, com o Juba,\nvirou herói do lugar.\nAqui termina o cordel…\nmas ainda tem muito a brincar!' },
];
XILO.festa = `<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#efdcae"/><g fill="#1b120a">
    <path d="M0 30 Q75 70 150 30 T300 30" stroke="#1b120a" stroke-width="2" fill="none"/>
    ${Array.from({ length: 11 }, (_, i) => { const x = 10 + i * 27, y = 30 + 20 * Math.sin(Math.PI * x / 150); /* segue a curva do cordão */ return `<path d="M${x - 8} ${y} l16 0 l-8 14z"/>`; }).join('')}
    <path d="M0 200 L0 168 L300 168 L300 200Z"/>
    <path d="M140 168 l10 -34 l10 34z M132 168 l18 -12 l18 12z" />
    <path d="M150 134 q-8 -14 0 -26 q8 12 0 26z" fill="#efdcae" stroke="#1b120a" stroke-width="3"/>
    <circle cx="60" cy="98" r="10"/><path d="M60 108 l0 30 M60 116 l-16 -10 M60 116 l16 -14 M60 138 l-12 26 M60 138 l14 24" stroke="#1b120a" stroke-width="6"/>
    <path d="M44 132 q16 18 32 0z"/>
    <circle cx="240" cy="96" r="10"/><path d="M240 106 l0 30 M240 114 l-18 -12 M240 114 l14 -12 M240 136 l-14 24 M240 136 l10 26" stroke="#1b120a" stroke-width="6"/>
    <circle cx="100" cy="112" r="8"/><path d="M100 120 l0 24 M100 126 l-12 -8 M100 126 l12 6 M100 144 l-8 22 M100 144 l10 22" stroke="#1b120a" stroke-width="5"/>
    <circle cx="200" cy="112" r="8"/><path d="M200 120 l0 24 M200 126 l12 -8 M200 126 l-12 6 M200 144 l8 22 M200 144 l-10 22" stroke="#1b120a" stroke-width="5"/>
    </g></svg>`;

export class UI {
  constructor(game) {
    this.game = game;
    this.dbg = { on: false, god: false };
    this.stack = [];
    this.jubaT = 0; this.toastT = 0; this.dialogOpen = false;
    this.wire();
    this.buildVida();
  }

  show(id) {
    // sem nenhum jogo salvo, Continuar levava a uma lista só de baús vazios
    if (id === 'menu') { const c = $(id).querySelector('[data-act="continuar"]'); if (c) c.disabled = ![0, 1, 2].some(i => Save.peek(i)); }
    $(id).classList.add('on'); const s = $(id); const f = s.querySelector('button:not([disabled])'); if (f && id !== 'loading') setTimeout(() => f.focus({ preventScroll: true }), 30); }
  hide(id) { $(id).classList.remove('on'); }
  loading(t) { $('loadTxt').textContent = t; this.show('loading'); }
  hudOn(v) { $('hud').classList.toggle('on', v); $('touch').classList.toggle('play', v); }

  wire() {
    document.body.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      this.game.audio.sfxPlay('menu'); this.act(b.dataset.act);
    });
    $('introNext').onclick = () => this.introStep(1);
    $('introSkip').onclick = () => this.introEnd();
    const o = this.game.opts;
    const bind = (id, key, cast = Number) => { const el = $(id); if (el.type === 'checkbox') el.checked = !!o[key]; else el.value = o[key]; el.oninput = el.onchange = () => { o[key] = el.type === 'checkbox' ? el.checked : cast(el.value); this.game.applyOpts(); }; };
    bind('optMus', 'musica'); bind('optSfx', 'efeitos'); bind('optSens', 'sens'); bind('optInv', 'inverter'); bind('optQual', 'qualidade', String); bind('optLeg', 'legendas');
    // depuração
    $('dbgFly').onchange = e => { this.game.player.flying = e.target.checked; };
    $('dbgCol').onchange = e => this.showColliders(e.target.checked);
    $('dbgGod').onchange = e => { this.dbg.god = e.target.checked; };
    $('dbgHub').onclick = () => this.warp('hub');
    $('dbgTreino').onclick = () => this.warp('treino');
    $('dbgAma').onclick = () => this.warp('amazonia');
    $('dbgRio').onclick = () => this.warp('rio');
    $('dbgCarnaval').onclick = () => this.warp('carnaval');
    $('dbgLencois').onclick = () => this.warp('lencois');
    $('dbgCataratas').onclick = () => this.warp('cataratas');
    $('dbgPantanal').onclick = () => this.warp('pantanal');
    $('dbgSertao').onclick = () => this.warp('sertao');
    $('dbgCastelo').onclick = () => this.warp('castelo');
    $('dbgRaio').onclick = () => { const g = this.game; if (!g.save.data) return; const l = g.save.level(g.levelName || 'treino'); const i = l.indexOf(false); if (i >= 0) g.save.setRaio(g.levelName || 'treino', i + 1); this.hud(); };
    $('dbgRaioAll').onclick = () => { const g = this.game; if (!g.save.data || !g.levelName) return; for (let i = 1; i <= 7; i++) g.save.setRaio(g.levelName, i); this.hud(); };
    $('dialog').addEventListener('pointerdown', () => this.dialogNext());
  }

  warp(name) { const g = this.game; if (!g.save.data) g.save.use(0); this.closeAll(); g.loadLevel(name); }

  act(a) {
    const g = this.game;
    switch (a) {
      case 'novo': this.openSlots(true); break;
      case 'continuar': this.openSlots(false); break;
      case 'opcoes': this.push('opcoes'); break;
      case 'creditos': $('creditosFim').style.display = 'none'; this.push('creditos'); break;
      case 'voltar': this.hide('slots'); this.show('menu'); g.state = 'menu'; break;
      case 'fecharOpcoes': this.pop('opcoes'); break;
      case 'fecharCreditos':
        // créditos do final: ao fechar, o jogador volta ao casarão em festa (e não ao menu)
        if (this.creditosFinal) { this.creditosFinal = false; $('creditosFim').style.display = 'none'; g.voltaDaFesta(); }
        else this.pop('creditos');
        break;
      case 'fecharAjuda': this.pop('ajuda'); break;
      case 'fecharRoupas': this.pop('roupas'); break;
      case 'ajuda': this.push('ajuda'); break;
      case 'roupas': this.openRoupas(); break;
      case 'retomar': this.closePause(); break;
      case 'sairFase': this.closePause(); g.loadLevel('hub', 1, g.levelName !== 'hub' ? g.levelName : null); break;
      case 'menuInicial': this.closeAll(); this.hudOn(false); g.state = 'menu'; g.player.root.visible = false; g.audio.play('titulo'); this.show('menu'); break;
      case 'voltarHub': this.hide('missoes'); g.state = 'play'; g.panelCD = 1.2; break;
    }
  }
  push(id) { const top = document.querySelector('.screen.on:not(#loading)'); if (top) { this.stack.push(top.id); top.classList.remove('on'); } this.show(id); }
  pop(id) { this.hide(id); const prev = this.stack.pop(); if (prev) this.show(prev); }
  closeAll() { document.querySelectorAll('.screen.on').forEach(s => { if (s.id !== 'loading') s.classList.remove('on'); }); this.stack = []; }

  openSlots(novo) {
    const g = this.game; g.state = 'slots';
    this.hide('menu'); this.show('slots');
    $('slotsTitle').textContent = novo ? 'Novo jogo: escolha um baú' : 'Continuar: escolha um baú';
    const list = $('slotList'); list.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const d = Save.peek(i);
      const row = document.createElement('div'); row.className = 'slot';
      const b = document.createElement('button'); b.className = 'main';
      b.innerHTML = d ? `Baú ${i + 1} — ☀ ${Save.total(d)} · vidas ${d.vidas}${d.zerou ? ' · 🏆 zerado' : ''}<br><small>${new Date(d.atualizado).toLocaleString('pt-BR')}</small>` : `Baú ${i + 1} — vazio`;
      if (!novo && !d) b.disabled = true;
      b.onclick = () => {
        if (novo && d && !b.dataset.ok) { b.dataset.ok = '1'; b.innerHTML = `Baú ${i + 1}: clique de novo para apagar e começar do zero`; return; }
        g.save.use(i, novo); this.hide('slots');
        if (novo || !g.save.data.introVista) this.introStart(); else g.loadLevel('hub');
      };
      row.appendChild(b);
      if (d) { const del = document.createElement('button'); del.className = 'del'; del.textContent = 'Apagar'; del.onclick = () => { if (!del.dataset.ok) { del.dataset.ok = '1'; del.textContent = 'Certeza?'; return; } g.save.erase(i); this.openSlots(novo); }; row.appendChild(del); }
      list.appendChild(row);
    }
  }

  introStart(slides = INTRO, onEnd = null, ultimo = 'Começar!') { this.game.state = 'intro'; this.slides = slides; this.onIntroEnd = onEnd; this.ultimo = ultimo; this.introI = -1; this.show('intro'); this.introStep(1); }
  finalStart(onEnd) { this.introStart(FINAL, onEnd, 'Fim!'); }
  openCreditosFinal() { this.closeAll(); this.creditosFinal = true; $('creditosFim').style.display = 'block'; this.show('creditos'); }
  introStep(d) {
    this.introI += d;
    const sl = this.slides || INTRO;
    if (this.introI >= sl.length) return this.introEnd();
    const p = sl[this.introI];
    $('xilo').innerHTML = XILO[p.x]; $('introTxt').textContent = p.t;
    $('introNext').textContent = this.introI === sl.length - 1 ? (this.ultimo || 'Começar!') : 'Continuar ›';
    $('introNext').focus({ preventScroll: true });
  }
  introEnd() {
    if (this.onIntroEnd) { const f = this.onIntroEnd; this.onIntroEnd = null; this.slides = null; this.hide('intro'); f(); return; }
    const g = this.game; this.hide('intro'); g.save.data.introVista = true; g.save.write(); g.loadLevel('hub'); }

  openMissions(fase, titulo) {
    const g = this.game; g.state = 'missoes';
    g.levels.load(fase).then(d => {
      $('missTitle').textContent = titulo;
      const got = g.save.level(fase);
      const ol = $('missList'); ol.innerHTML = '';
      d.missoes.forEach((m, i) => {
        const li = document.createElement('li'); const b = document.createElement('button');
        b.innerHTML = `${got[i] ? '<span class="ok">☀</span>' : '○'} ${i + 1}. ${m.nome}`;
        b.onclick = () => { this.hide('missoes'); g.audio.sfxPlay('ok'); g.loadLevel(fase, i + 1); };
        li.appendChild(b); ol.appendChild(li);
      });
      this.show('missoes');
    }).catch(() => { g.state = 'play'; this.juba('Não consegui abrir essa fase.', 2); });
  }

  openPause() {
    const g = this.game; if (g.state !== 'play') return;
    g.state = 'pause'; this.show('pause');
    const d = g.levelData;
    $('pauseInfo').innerHTML = g.levelName === 'hub' ? `Casarão · ☀ ${g.save.totalRaios()}` : `${d.nome} · Missão ${g.mission}: ${d.missoes[g.mission - 1].nome}<br><small>${d.missoes[g.mission - 1].dica || ''}</small>`;
    $('btnSair').disabled = g.levelName === 'hub';
    if (document.pointerLockElement) document.exitPointerLock();
  }
  closePause() { this.closeAll(); this.game.state = 'play'; }

  openRoupas() {
    const g = this.game; const lib = g.save.roupasLiberadas(); const list = $('roupaList'); list.innerHTML = '';
    const req = { padrao: 0, futebol: 2, quadrilha: 4, carnaval: 6 };
    for (const k in OUTFITS) {
      const b = document.createElement('button'); b.className = 'main';
      const ok = lib.includes(k);
      b.innerHTML = `${g.save.data.roupa === k ? '✔ ' : ''}${OUTFITS[k].nome}${ok ? '' : ` — precisa de ${req[k]} ☀`}`;
      b.disabled = !ok;
      b.onclick = () => { g.save.data.roupa = k; g.save.write(); g.player.setOutfit(k); this.openRoupas(); };
      const row = document.createElement('div'); row.className = 'slot'; row.appendChild(b); list.appendChild(row);
    }
    if (!$('roupas').classList.contains('on')) this.push('roupas');
  }

  // navegação de menus por teclado/controle
  tickMenus(inp) {
    const scr = document.querySelector('.screen.on:not(#loading)');
    if (!scr) return;
    const btns = [...scr.querySelectorAll('button:not([disabled]), input, select')].filter(b => b.offsetParent !== null);
    if (!btns.length) return;
    const my = inp.move.y;
    if (Math.abs(my) > 0.6) { if (!this.navHeld) { this.navHeld = true; let i = btns.indexOf(document.activeElement); i = (i + (my > 0 ? 1 : -1) + btns.length) % btns.length; btns[i].focus({ preventScroll: true }); this.game.audio.sfxPlay('menu'); } }
    else this.navHeld = false;
    const kbd = inp.codeDown('Space') || inp.codeDown('Enter');
    if (inp.pressed.jump || inp.pressed.interact) {
      const el = document.activeElement;
      if (el && btns.includes(el) && el.tagName === 'BUTTON' && !(kbd && inp.lastDevice === 'teclado')) { el.click(); }
      // o mesmo aperto que fecha um menu não pode virar pulo ou conversa no jogo
      inp.consume('jump'); inp.consume('interact');
    }
    // consome o aperto: sem isso o tick que fecha a pausa (ou volta de um menu) já reabria a pausa no jogo
    if (inp.pressed.pause && this.game.state === 'pause' && scr.id === 'pause') { inp.consume('pause'); this.closePause(); }
    else if (inp.pressed.pause && scr.id !== 'menu' && scr.id !== 'pause') { inp.consume('pause'); const back = scr.querySelector('.back'); if (back) back.click(); }
    if ((inp.pressed.attack) && scr.id !== 'menu') { const back = scr.querySelector('.back'); if (back && inp.lastDevice === 'controle') back.click(); }
  }

  // ---------- HUD ----------
  buildVida() {
    const svg = $('vida'); let h = '';
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 8) * Math.PI * 2 - Math.PI / 2;
      const r = 30, x0 = Math.cos(a0) * r, y0 = Math.sin(a0) * r, x1 = Math.cos(a1) * r, y1 = Math.sin(a1) * r;
      const am = (a0 + a1) / 2, rx = Math.cos(am) * 46, ry = Math.sin(am) * 46;
      h += `<g class="pv" data-i="${i}"><path d="M0 0 L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}Z" stroke="#2a1a0e" stroke-width="2"/><path d="M${Math.cos(am - 0.12) * 32} ${Math.sin(am - 0.12) * 32} L${rx} ${ry} L${Math.cos(am + 0.12) * 32} ${Math.sin(am + 0.12) * 32}Z" stroke="#2a1a0e" stroke-width="2"/></g>`;
    }
    h += '<circle r="13" fill="#fff4d6" stroke="#2a1a0e" stroke-width="2"/><text id="vidaN" y="6" text-anchor="middle" font-size="17" font-weight="800" fill="#2a1a0e">8</text>';
    svg.innerHTML = h; this.pvs = [...svg.querySelectorAll('.pv')];
  }
  hud() {
    const g = this.game; if (!g.save.data) return;
    $('hudRaios').textContent = g.save.totalRaios();
    $('hudMoedas').textContent = g.levels.coinCount || 0;
    $('hudVidas').textContent = Math.max(0, g.save.data.vidas);
    const fitas = g.levelData && g.levelData.missoes && g.levelData.missoes.some(m => m.tipo === 'fitas') && g.levelName !== 'hub';
    $('hudFitas').hidden = !fitas; $('hudFitasN').textContent = g.levels.fitas || 0;
  }
  hudTick(dt) {
    const p = this.game.player;
    const hp = Math.ceil(p.health);
    if (hp !== this.lastHp) {
      this.lastHp = hp;
      const col = hp >= 6 ? '#ffc400' : hp >= 3 ? '#ff9a1f' : '#e53935';
      this.pvs.forEach((g, i) => g.querySelectorAll('path').forEach(pa => pa.setAttribute('fill', i < hp ? col : '#5a4a3a')));
      $('vidaN').textContent = hp;
    }
    const fol = $('folego');
    if (p.state === 'swim' || p.breath < 1) { fol.style.display = 'block'; fol.firstElementChild.style.width = (p.breath * 100) + '%'; fol.firstElementChild.style.background = p.breath < 0.3 ? '#e53935' : '#38bdf8'; }
    else fol.style.display = 'none';
    if (this.jubaT > 0) { this.jubaT -= dt; if (this.jubaT <= 0) $('juba').classList.remove('on'); }
    if (this.toastT > 0) { this.toastT -= dt; if (this.toastT <= 0) $('toast').classList.remove('on'); }
  }
  flashVida() { const v = $('vida'); v.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300 }); }
  juba(txt, t = 3.5, key) {
    if (!this.game.opts.legendas) return;
    if (key) { this.jubaSeen = this.jubaSeen || {}; if (this.jubaSeen[key]) return; this.jubaSeen[key] = true; }
    $('jubaTxt').textContent = txt; $('juba').classList.add('on'); this.jubaT = t;
  }
  toast(big, small = '', t = 2) { $('toast').innerHTML = `${big}${small ? `<small>${small}</small>` : ''}`; $('toast').classList.add('on'); this.toastT = t; }
  objetivo(t) { const o = $('objetivo'); o.textContent = t; o.style.display = t ? 'block' : 'none'; }
  prompt(t) { const p = $('prompt'); if (p.textContent !== t) p.textContent = t; p.style.display = t && !this.dialogOpen ? 'block' : 'none'; }
  boss(name, frac) { const b = $('bossbar'); if (frac < 0) { b.hidden = true; return; } b.hidden = false; if (name) $('bossName').textContent = name; $('bossFill').style.width = Math.max(0, frac * 100) + '%'; }

  dialog(nome, linhas, done) {
    this.dialogOpen = true; this.dlg = { linhas, i: 0, done };
    $('dlgName').textContent = nome; $('dlgTxt').textContent = linhas[0]; $('dialog').classList.add('on'); this.game.audio.sfxPlay('falar');
  }
  dialogTick(inp) { if (inp.pressed.interact || inp.pressed.jump || inp.pressed.attack) this.dialogNext(); }
  dialogNext() {
    if (!this.dialogOpen) return;
    this.dlg.i++;
    if (this.dlg.i >= this.dlg.linhas.length) { this.dialogOpen = false; $('dialog').classList.remove('on'); const d = this.dlg.done; this.dlg = null; if (d) d(); this.game.input.lastPress = -1e9; this.game.player.lastPress = -1e9; return; }
    $('dlgTxt').textContent = this.dlg.linhas[this.dlg.i]; this.game.audio.sfxPlay('falar');
  }

  // ---------- depuração ----------
  toggleDebug() { this.dbg.on = !this.dbg.on; $('debug').classList.toggle('on', this.dbg.on); if (this.dbg.on && document.pointerLockElement) document.exitPointerLock(); }
  debugInfo(dt) {
    this.fps = (this.fps || 60) * 0.95 + (1 / Math.max(dt, 1e-3)) * 0.05;
    const p = this.game.player;
    $('dbgInfo').textContent = `fps ${this.fps.toFixed(0)}\nestado ${p.state} ${p.airKind || ''}\npos ${p.pos.x.toFixed(1)} ${p.pos.y.toFixed(1)} ${p.pos.z.toFixed(1)}\nvel ${Math.hypot(p.vel.x, p.vel.z).toFixed(1)} vy ${p.vel.y.toFixed(1)}\nfase ${this.game.levelName || '-'} m${this.game.mission || '-'}\nsólidos ${this.game.world.solids.length}`;
  }
  showColliders(on) {
    const g = this.game;
    if (this.colGroup) { g.scene.remove(this.colGroup); this.colGroup = null; }
    if (!on) return;
    const grp = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ color: 0x00ff88, wireframe: true });
    for (const c of g.world.solids) {
      let m;
      if (c.kind === 'cyl') { m = new THREE.Mesh(new THREE.CylinderGeometry(c.r, c.r, c.top - c.bottom, 10), mat); m.position.set(c.cx, (c.top + c.bottom) / 2, c.cz); }
      else if (c.kind === 'box') { m = new THREE.Mesh(new THREE.BoxGeometry(c.hx * 2, c.hy * 2, c.hz * 2), mat); m.position.set(c.cx, c.cy, c.cz); m.rotation.y = c.yaw; }
      else { m = new THREE.Mesh(new THREE.BoxGeometry(c.hx * 2, c.rise, c.hz * 2), new THREE.MeshBasicMaterial({ color: 0xff00ff, wireframe: true })); m.position.set(c.cx, c.cy + c.rise / 2, c.cz); m.rotation.y = c.yaw; }
      grp.add(m);
    }
    for (const w of g.world.waters) { const m = new THREE.Mesh(new THREE.BoxGeometry(w.x1 - w.x0, w.surface - w.y0, w.z1 - w.z0), new THREE.MeshBasicMaterial({ color: 0x3388ff, wireframe: true })); m.position.set((w.x0 + w.x1) / 2, (w.surface + w.y0) / 2, (w.z0 + w.z1) / 2); grp.add(m); }
    for (const p of g.world.poles) { const m = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, p.y1 - p.y0, 6), new THREE.MeshBasicMaterial({ color: 0xffff00, wireframe: true })); m.position.set(p.x, (p.y0 + p.y1) / 2, p.z); grp.add(m); }
    g.scene.add(grp); this.colGroup = grp;
  }
}
