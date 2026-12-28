// Painel: estrelas, dinheiro, vida, velocímetro, rádio, avisos, missão e minimapa.
import { lojas, VIAS as X, Z, MEIA_RUA, quarteiroes, predios, PRAIA, bairro, rampas, terreno, dentroIlha, NIVEL_MAR, NOS, RUAS_ILHA, PIERES, PONTE } from 'jogo/mapa.js';
import { casas } from 'jogo/imoveis.js';
import { MISSOES } from 'jogo/missoes.js';
import { dist } from 'jogo/base.js';
import { ARMAS } from 'jogo/armas_modelo.js';
import { emServico } from 'jogo/policia.js';

const $ = (s) => document.querySelector(s), ESC = 1.5, OX = 930, OZ = 550;
const COR = { tesouro: '#ffb04a', resgate: '#ff9ad2', apoio:'#63ffab', corrida: '#19f0ff', fuga: '#ff4a68', entrega: '#ffc23a' }, LETRA = { tesouro: 'T', resgate: 'R', apoio:'A', corrida: 'C', fuga: 'F', entrega: 'E' };
export const real = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
export class Hud {
  constructor(m) {
    this.m = m; this.e = Object.fromEntries(['estrelas', 'grana', 'soma', 'vida', 'nitro', 'vel', 'radio', 'painel', 'missao', 'mtxt', 'mtempo', 'mextra', 'aviso', 'dica', 'titulo', 'conta', 'manobra', 'fim', 'bairro', 'carrovida', 'mapa', 'carronome', 'colete', 'arma', 'armanome', 'municao', 'mira', 'golpe', 'folego', 'relogio'].map((k) => [k, $('#' + k)]));
    this.e.estrelas.innerHTML = '<i></i>'.repeat(5); this.g = this.e.mapa.getContext('2d'); this.base = this.desenhaBase(); this.txt = {}; this.tm = {}; this.fr = 0; this.dinheiro = -1;
  }
  poe(k, v) { if (this.txt[k] !== v) { this.txt[k] = v; this.e[k].textContent = v; } }
  classe(k, c, on) { const q = k + c; if (this.txt[q] !== on) { this.txt[q] = on; this.e[k].classList.toggle(c, on); } }
  mostra(k, ms) { this.e[k].classList.add('on'); clearTimeout(this.tm[k]); if (ms) this.tm[k] = setTimeout(() => this.e[k].classList.remove('on'), ms); }
  aviso(t, tipo = '') { this.poe('aviso', t); this.e.aviso.className = 'on ' + tipo; clearTimeout(this.tm.aviso); this.tm.aviso = setTimeout(() => { this.e.aviso.className = ''; }, 2600); }
  dica(t) { this.poe('dica', t); this.mostra('dica', 2600); }
  titulo(a, b) { this.e.titulo.innerHTML = `<small>${b}</small>${a}`; this.e.titulo.className = 'on'; clearTimeout(this.tm.titulo); this.tm.titulo = setTimeout(() => { this.e.titulo.className = ''; }, 2600); }
  resultado(ok, nome, txt, v) { this.e.missao.classList.remove('on'); this.e.titulo.innerHTML = `<small>${nome}</small>${ok ? 'Missão cumprida' : 'Missão falhou'}<em>${ok ? '+' + real(v) + ' · ' : ''}${txt}</em>`; this.e.titulo.className = 'on ' + (ok ? 'bom' : 'ruim'); clearTimeout(this.tm.titulo); this.tm.titulo = setTimeout(() => { this.e.titulo.className = ''; }, 4200); }
  contagem(n) { this.poe('conta', String(n)); this.mostra('conta', 850); }
  pisca(t) { this.contagem(t); }
  manobra(t, fim) { if (!t) { this.e.manobra.classList.remove('on'); return; } this.poe('manobra', t); this.classe('manobra', 'fim', !!fim); this.mostra('manobra', fim ? 1700 : 400); }
  missao(t, s, extra) { this.e.missao.classList.add('on'); this.poe('mtxt', t); const q = Math.max(0, Math.ceil(s)); this.poe('mtempo', `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`); this.classe('mtempo', 'pouco', q <= 10); this.poe('mextra', extra || ''); }
  fim(tipo, multa) { this.e.fim.className = tipo ? 'on ' + tipo : ''; if (tipo) this.e.fim.innerHTML = `<b>${tipo === 'preso' ? 'PRESO' : 'APAGOU'}</b><span>${multa ? 'Perdeu ' + real(multa) : ''}</span>`; }
  carro(c) { this.poe('carronome', c.e.nome); this.mostra('carronome', 2600); }

  /** Marca no centro da tela: o golpe ou o tiro pegou. */
  acertou(caiu) { this.tMarca = 0.16; this.e.mira.classList.toggle('caiu', caiu); }
  combate(dt, c) {
    const J = this.m.jogador, A = ARMAS[J.arma], a = J.armas[J.arma], fogo = !A.corpo && (!c || A === ARMAS.pistola || A === ARMAS.metralha), E = this.e.mira;
    this.classe('arma', 'on', J.estado !== 'fim'); this.poe('armanome', A.nome); this.poe('municao', A.pente ? (J.recarga > 0 ? 'Recarregando' : `${a.pente} / ${a.reserva}`) : ''); this.classe('arma', 'pouca', !!A.pente && a.pente <= A.pente * 0.25);
    this.barra('colete', J.colete / 100); this.classe('colete', 'tem', J.colete > 0.5);
    this.tMarca = Math.max(0, (this.tMarca || 0) - dt); this.classe('mira', 'on', fogo && J.estado !== 'fim' && J.estado !== 'entrando'); this.classe('mira', 'firme', !!J.mirando); this.classe('mira', 'marca', this.tMarca > 0);
    const ab = Math.round((J.mirando ? 5 : 11) + (J.abre || 0) * 16 + Math.min(8, J.p.vel * 1.2)); if (this.ab !== ab) { this.ab = ab; E.style.setProperty('--ab', ab + 'px'); }
    const h = J.apanhou; this.classe('golpe', 'on', !!h); if (h) this.e.golpe.style.transform = `rotate(${(this.m.camera.a - Math.atan2(h.x - J.x, h.z - J.z)).toFixed(2)}rad)`;
    if (this.fogo !== (fogo && !!c)) { this.fogo = fogo && !!c; document.body.classList.toggle('fogo', this.fogo); }
  }
  passo(dt) {
    const m = this.m, J = m.jogador, P = m.policia, c = J.carro && J.estado !== 'entrando' ? J.carro : null;
    if (J.dinheiro !== this.dinheiro) { if (this.dinheiro >= 0) { const d = J.dinheiro - this.dinheiro; this.poe('soma', (d > 0 ? '+' : '-') + real(Math.abs(d))); this.classe('soma', 'menos', d < 0); this.mostra('soma', 1800); } this.dinheiro = J.dinheiro; this.poe('grana', real(J.dinheiro)); }
    const est = P.estrelas + (P.estrelas && !P.visto ? 'o' : ''); if (this.est !== est) { this.est = est; [...this.e.estrelas.children].forEach((s, i) => s.classList.toggle('on', i < P.estrelas)); this.e.estrelas.classList.toggle('oculto', P.estrelas > 0 && !P.visto); this.e.estrelas.classList.toggle('ha', P.estrelas > 0); }
    this.barra('vida', J.vida / 100); this.barra('folego', J.folego ?? 1); this.classe('folego', 'tem', !!J.nadando || (J.folego ?? 1) < 0.99); if (m.relogio) this.poe('relogio', (m.clima?.chuva > 0.1 ? '☂ ' : m.clima?.nub > 0.4 ? '☁ ' : m.relogio.noite > 0.5 ? '☾ ' : '☀ ') + m.relogio.texto()); this.combate(dt, c); this.classe('painel', 'on', !!c);
    if (c) { this.poe('vel', String(Math.round(Math.hypot(c.vx, c.vz) * 3.6))); this.barra('nitro', c.nitro); this.barra('carrovida', c.vida / c.e.vida); this.classe('nitro', 'usa', c.usandoNitro); }
    const jeito = c ? 1 : J.nadando ? 2 : 0; if (m.entrada.toque && this.ape !== jeito) { this.ape = jeito; document.body.classList.toggle('ape', !c); document.body.classList.toggle('nada', jeito === 2); m.entrada.soltaMira(); const t = (n, v) => { $(`#toque [data-b=${n}]`).textContent = v; }; t('freio', c ? 'Freio' : J.nadando ? 'Descer' : 'Pular'); t('nitro', c ? 'Turbo' : 'Correr'); t('entra', c ? 'Sair' : 'Entrar'); t('acel', c ? 'Acelera' : J.nadando ? 'Subir' : 'Atacar'); t('re', c ? 'Ré' : 'Arma'); }
    this.poe('radio', m.som?.nomeRadio() || 'Rádio desligada');
    const b = bairro(J.x, J.z); if (b !== this.bairro) { this.bairro = b; this.poe('bairro', b); this.mostra('bairro', 3000); }
    if (J.estado === 'pe' && !m.missoes.ativa?.espera) { const k = J.carroPerto(); if (k && !J.tBriga && !J.mirando && !this.e.dica.classList.contains('on')) { this.poe('dica', (m.entrada.toque ? '' : 'E  ') + `Entrar: ${k.e.nome}`); this.mostra('dica', 350); } }
    if(c&&this.e.dica.classList.contains('on')&&this.txt.dica?.includes('Entrar: '))this.e.dica.classList.remove('on');
    this.m.nav.passo();
    if(c){const voo=c.tipo==='aviao';
      if(this.tipoAnterior!==c.tipo){
        $('#nomeIntegridade').textContent=voo?'Avião':c.e.nautico?'Barco':c.e.duas?'Moto':'Carro';
        $('#nitro').parentNode.hidden=voo;
        if(m.entrada.toque){$('#toque [data-b=acel]').textContent=voo?'Subir':'Acelera';$('#toque [data-b=re]').textContent=voo?'Descer':'Ré';}
        this.tipoAnterior=c.tipo;
      }
    }else this.tipoAnterior=null;
    if (this.fr++ % 2 === 0) this.mini();
  }
  barra(k, v) { const q = Math.round(Math.max(0, Math.min(1, v)) * 200) / 2; if (this.txt['b' + k] !== q) { this.txt['b' + k] = q; this.e[k].firstElementChild.style.width = q + '%'; this.e[k].classList.toggle('baixo', q < 30); } }

  /** Mapa parado, desenhado uma vez só. */
  desenhaBase() {
    const c = document.createElement('canvas'); c.width = 2180 * ESC; c.height = 1100 * ESC; const g = c.getContext('2d'); g.scale(ESC, ESC); g.translate(OX, OZ);
    g.fillStyle = '#1b1430'; g.fillRect(-930, -550, 2180, 1100);
    // Mar, areia e ilha saem da mesma altura do terreno que a física usa.
    for (let x = PRAIA; x < 1250; x += 5) for (let z = -550; z < 550; z += 5) { const h = terreno(x + 2.5, z + 2.5), d = x > 500 ? dentroIlha(x + 2.5, z + 2.5) : 0; g.fillStyle = h > 0.6 ? (h > 8 ? '#5f8f55' : '#4d8050') : h > NIVEL_MAR ? (x > 500 && d > 24 ? '#3f7450' : '#c99a78') : h > -1.6 ? '#3a8c9c' : h > -4 ? '#28708c' : '#1d5a78'; g.fillRect(x, z, 5.4, 5.4); }
    g.strokeStyle = '#b9a7d6'; g.lineCap = 'round'; for (const [i, j] of RUAS_ILHA) { g.lineWidth = i ? 13 : 16; g.beginPath(); g.moveTo(NOS[i].x, NOS[i].z); g.lineTo(NOS[j].x, NOS[j].z); g.stroke(); } g.fillStyle = '#e0a868'; for (const q of PIERES) g.fillRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); g.fillStyle = '#4b3b63'; g.fillRect(-890, -509, PRAIA + 890, 1018);
    for (const q of quarteiroes) { g.fillStyle = { P: '#2f7a52', E: '#5a5070' }[q.tipo] || '#3a2d55'; g.fillRect(q.x - 35, q.z - 35, 70, 70); }
    g.fillStyle = '#6d5a94'; for (const p of predios) if (p.z > -510 && p.z < 510 && p.x > -890) g.fillRect(p.x - p.lx / 2, p.z - p.lz / 2, p.lx, p.lz);
    g.fillStyle = '#b9a7d6'; for (const x of X) g.fillRect(x - MEIA_RUA * 0.8, Z[0] - 8, MEIA_RUA * 1.6, 1006); for (const z of Z) g.fillRect(X[0] - 8, z - MEIA_RUA * 0.8, 916, MEIA_RUA * 1.6);
    g.fillStyle='#726689';g.fillRect(-823,-290,46,580);g.fillRect(-766,-270,28,540);
    g.fillStyle='#fff';for(let z=-270;z<280;z+=28)g.fillRect(-801,z,2,13);
    g.fillStyle='#2ef2bf';for(const l of lojas)g.fillRect(l.x-8,l.z-8,16,16);
    g.fillStyle = '#ff7eb6'; for (const r of rampas) g.fillRect(r.x - 3, r.z - 5, 6, 10);
    return c;
  }
  mini() {
    const g = this.g, W = this.e.mapa.width, R = W / 2, m = this.m, J = m.jogador, v = J.carro ? Math.hypot(J.carro.vx, J.carro.vz) : 0;
    this.z = (this.z ?? 1.5) + ((J.carro ? 1.5 - Math.min(0.55, v / 80) : 1.9) - (this.z ?? 1.5)) * 0.08; const k = this.z * (W / 220), a = m.camera.a;
    const tela = (x, z) => { const dx = (x - J.x) * k, dz = (z - J.z) * k, s = Math.sin(a), q = Math.cos(a); return [R - (dx * q - dz * s), R - (dx * s + dz * q)]; };
    g.save(); g.clearRect(0, 0, W, W); g.beginPath(); g.arc(R, R, R - 2, 0, 7); g.clip(); g.fillStyle = J.x > 600 ? '#1d5a78' : '#1b1430'; g.fillRect(0, 0, W, W);
    g.save(); g.translate(R, R); g.rotate(a + Math.PI); g.scale(k / ESC, k / ESC); g.drawImage(this.base, -(J.x + OX) * ESC, -(J.z + OZ) * ESC); g.restore();
    const d = m.nav.destino();
    if (d) { g.strokeStyle = '#ffe14d'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); m.nav.pontos.forEach((p, i) => { const [x, y] = tela(p.x, p.z); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
    const prende = (x, y) => { const dx = x - R, dy = y - R, l = Math.hypot(dx, dy), L = R - 13; return l > L ? [R + (dx / l) * L, R + (dy / l) * L] : [x, y]; };
    const bola = (x, y, r, c, t) => { g.fillStyle = '#150a26'; g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (t) { g.fillStyle = '#150a26'; g.font = `800 ${r * 1.5}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + 0.5); } };
    if (!d) {
      const usados = [];
      const ordem = [...MISSOES].sort((a,b) => dist(a.x-J.x,a.z-J.z)-dist(b.x-J.x,b.z-J.z));
      for (const q of ordem) {
        const p = prende(...tela(q.x, q.z));
        if (usados.some(([x,y])=>dist(p[0]-x,p[1]-y)<23)) continue;
        usados.push(p); bola(...p, 9, COR[q.tipo], LETRA[q.tipo]);
      }
    }
    if (d) bola(...prende(...tela(d.x, d.z)), 8, '#ffe14d');
    for (const it of m.combate.itens) if (!(it.volta > 0) && dist(it.x - J.x, it.z - J.z) < 75) { const [x, y] = tela(it.x, it.z); g.fillStyle = '#150a26'; g.fillRect(x - 5, y - 5, 10, 10); g.fillStyle = it.tipo === 'vida' ? '#6dffb0' : it.tipo === 'colete' ? '#7fb0ff' : '#ffffff'; g.fillRect(x - 3.4, y - 3.4, 6.8, 6.8); }
    for(const h of casas)if(dist(J.x-h.x,J.z-h.z)<90)bola(...tela(h.x,h.z),10,m.moradia.tem(h)?'#ffd776':'#fff','⌂');
    for(const l of lojas)if(dist(J.x-l.x,J.z-l.z)<90)bola(...tela(l.x,l.z),8,'#41ffcb','L');
    for(const v of m.frota.lista)if(v.fixo&&!v.motorista&&!v.destruido&&dist(J.x-v.x,J.z-v.z)<90)bola(...tela(v.x,v.z),8,'#f4eaff',v.e.nautico?'B':v.e.duas?'M':v.tipo==='aviao'?'✈':'C');
    const pis = (m.tempo * 4) % 1 < 0.5; for (const c of m.frota.lista) if ((c.tipo === 'policia' || c.tipo === 'patrulha') && (c.motorista === 'npc' || c.papel === 'equipe') && dist(c.x - J.x, c.z - J.z) < 170) { const p = tela(c.x, c.z); bola(...(emServico(c) ? prende(...p) : p), 6, emServico(c) ? (pis ? '#ff3b5c' : '#4a86ff') : '#8fb4ff'); }
    for (const p of m.pessoas.lista) if (p.papel === 'guarda' && !p.nocaute) bola(...tela(p.x, p.z), 3.4, pis ? '#ff3b5c' : '#4a86ff'); else if (p.alvoB === J.p) bola(...tela(p.x, p.z), 3.4, '#ff8a3a');
    if (m.pedestres.ligando) bola(...prende(...tela(m.pedestres.ligando.x, m.pedestres.ligando.z)), 7, pis ? '#ffe14d' : '#ffffff', '!');
    g.translate(R, R); g.rotate(a - (J.carro || J.p).a); g.fillStyle = '#fff'; g.strokeStyle = '#150a26'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -12); g.lineTo(8.5, 9); g.lineTo(0, 4.5); g.lineTo(-8.5, 9); g.closePath(); g.stroke(); g.fill(); g.restore();
    const s = Math.sin(a), q = Math.cos(a), N = [R - s * (R - 13), R + q * (R - 13)]; g.fillStyle = '#150a26cc'; g.beginPath(); g.arc(N[0], N[1], 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', N[0], N[1] + 1);
  }
}
