// Procurado: infrações somam calor, calor vira estrelas; viaturas perseguem por visão e por rota.
import { rota, ve, fundura, naIlha, alturaChao, BEIRA } from 'jogo/mapa.js';
import { acaso, limitar, difAng, dist } from 'jogo/base.js';
import { encaixa } from 'jogo/transito.js';

const FROTA = [0, 2, 3, 4, 5, 6], RAPIDEZ = [0, 34, 40, 45, 50, 55];
/** Viatura em serviço: correndo atrás ou parada com a equipe a pé. Conta como uma unidade só. */
export const emServico = (c) => c.papel === 'perseguicao' || c.papel === 'equipe';
export class Policia {
  constructor(m) { this.m = m; this.limpa(); this.t = 0; this.preso = 0; }
  limpa() { this.calor = 0; this.estrelas = 0; this.visto = false; this.oculto = 0; this.piso = 0; this.espera = 0; this.armado = 0; this.ultimo = null; this.relato=null;this.turno=0;this.preso=0; }
  /** Quem viu? Uma viatura com motorista ou um policial a pé, perto e com visão livre. */
  testemunha(x, z, raio = 65) { return this.m.frota.lista.some((c) => c.tipo === 'policia' && c.motorista === 'npc' && dist(c.x - x, c.z - z) < raio && ve(c.x, c.z, x, z)) || this.m.guardas.lista.some((g) => dist(g.x - x, g.z - z) < raio && ve(g.x, g.z, x, z)); }
  crime(valor, motivo) {
    if (this.m.jogador.estado === 'fim') return;
    const antes = this.estrelas; this.calor = Math.min(5.99, this.calor + valor); this.estrelas = Math.min(5, Math.floor(this.calor + 1e-6));
    this.oculto = 0;
    if(this.estrelas>antes){
      const j=this.m.jogador;
      this.relato={x:j.x,z:j.z,vx:j.carro?.vx||0,vz:j.carro?.vz||0};
    }
    if (this.estrelas > antes) { this.calor = Math.max(this.calor, this.estrelas); this.m.hud.aviso(motivo, 'ruim'); this.m.som?.estrela(); }
  }
  /** Crime grave: garante pelo menos n estrelas. */
  minimo(n, motivo) { this.oculto = 0; if (this.estrelas < n) this.crime(n - this.calor, motivo); }
  /** O jogador atirou: se a polícia vê ou já está atrás dele, ela passa a responder com arma. */
  disparo(x, z) { if (this.m.tempo < (this.tDisp || 0)) return; const viu = this.testemunha(x, z, 80); if (viu || this.estrelas) { this.armado = 14; } if (viu) { this.tDisp = this.m.tempo + 1.2; if (this.estrelas < 2) this.minimo(2, 'Disparos perto da polícia'); else this.crime(0.12, 'Disparos'); } else if (!this.estrelas) { this.tDisp = this.m.tempo + 2.5; this.m.pedestres.testemunham(x, z, 0.8, null); } }
  define(n) { this.calor = n; this.estrelas = n; this.oculto = 0; }
  soltaTodos() {
    for (const c of this.m.frota.lista) if (c.papel === 'perseguicao') this.devolve(c);
    this.limpa(); this.m.guardas?.dispensa();
  }
  devolve(c) { if (c.e.nautico) { c.papel = 'mar'; c.motorista = 'npc'; return; } c.papel = 'transito'; c.motorista = 'npc'; encaixa(c); this.m.transito.zera(c); }

  passo(dt) {
    const m = this.m, J = m.jogador, alvo = J.carro || J.p, vj = J.carro ? Math.hypot(J.carro.vx, J.carro.vz) : 0;
    // Com a busca fria, só reconhece de perto: quem está a pé se mistura na rua.
    const alcance = this.oculto < 3 || J.carro ? 115 : 38; let perto = 1e9, visto = false, pertoG = 1e9, contato=1e9,agente=1e9; this.armado = Math.max(0, this.armado - dt);
    for (const c of m.frota.lista) {
      if (c.papel === 'equipe') c.ve = !!c.equipe?.some((g) => g.ve);
      if ((c.tipo !== 'policia' && c.tipo !== 'patrulha') || c.motorista !== 'npc') continue;
      const d = dist(c.x - alvo.x, c.z - alvo.z); perto = Math.min(perto, d);
      if (c.papel === 'perseguicao') { c.vejo -= dt; if (c.vejo <= 0) { c.vejo = 0.2 + Math.random() * 0.1; c.ve = alvo.y<13 && d < alcance && ve(c.x,c.z,alvo.x,alvo.z); } if (c.ve) { contato=Math.min(contato,d); visto = true; this.ultimo = { x: alvo.x, z: alvo.z }; } }
    }
    for (const g of m.guardas.lista) { const d = dist(g.x - alvo.x, g.z - alvo.z); pertoG = Math.min(pertoG, d); if (g.ve && g.estado !== 'caido'){agente=Math.min(agente,d);visto=true;} }
    if(alvo.y>13){perto=pertoG=1e9;visto=false;}
    this.perto = Math.min(perto, pertoG); this.pertoG = pertoG;
    // Correr perto da polícia: mais de 108 km/h a menos de 45 m.
    if (vj > 30 && perto < 45 && !this.estrelas && J.estado === 'carro' && this.testemunha(alvo.x,alvo.z,45)) this.crime(dt * 0.75, 'Excesso de velocidade perto da polícia'); else if (!this.estrelas) this.calor = Math.max(0, this.calor - dt * 0.03);

    if (this.estrelas) {
      this.visto = visto;
      if(visto||!this.relato)this.relato={x:alvo.x,z:alvo.z,vx:alvo.vx||0,vz:alvo.vz||0};
      if (visto) { this.oculto = 0; this.espera += dt; } else this.oculto += dt;
      if (this.oculto > 7) { this.oculto = 3.2; this.estrelas--; this.calor = this.estrelas; if (!this.estrelas) { this.soltaTodos(); m.hud.aviso('Você despistou a polícia', 'bom'); m.som?.livre(); } }
      if(this.estrelas)this.frotaPolicial(dt);
    }
    for (const c of [...m.frota.lista]) if (c.papel === 'perseguicao' && !c.e.nautico) { this.persegue(c, alvo, dt); m.guardas.tentaDescer(c, alvo, dist(c.x - alvo.x, c.z - alvo.z), dt); }
    // Preso: a pé, só com um policial encostado e sem reagir; no carro, parado e cercado.
    const brigou = J.tBriga > 0 || J.tMira > 0 || J.mirando; let cerca = false;
    if (J.estado === 'carro') cerca = vj < 2.2 && (contato < 6.2 || agente < 4.5); else if (J.nadando) cerca = contato < 6.5 && J.mergulho < 0.6; else if (J.estado === 'pe') cerca = agente < 1.75 && !brigou && J.p.vel < 4.2;
    this.preso = this.estrelas && visto && cerca ? this.preso + dt : Math.max(0, this.preso - dt * 2); if (this.preso > 0.35 && !this.avisou) { this.avisou = true; m.hud.dica(J.carro ? 'Saia daí: estão te prendendo' : 'Fuja ou reaja: estão te prendendo'); } if (!this.preso) this.avisou = false;
    if (this.preso > (J.carro ? 2.6 : 1.5)) { this.preso = 0; J.encerra('preso'); }
  }

  frotaPolicial(dt) {
    const m = this.m, l = m.frota.lista; this.t -= dt; if (this.t > 0) return; this.t = this.estrelas>=3 && this.oculto<2 ? .38 : .6;
    // Enquanto a busca está quente, quem ficou muito para trás sai e um reforço entra na frente do jogador.
    const quente = this.oculto < 3, a = m.jogador.carro || m.jogador.p, v = Math.hypot(a.vx || 0, a.vz || 0);
    let n = 0;
    for (const c of [...l]) {
      if (c.e.nautico) continue;
      if (quente && c.papel === 'transito' && c.tipo === 'policia' && dist(c.x - m.foco.x, c.z - m.foco.z) < 160) this.recruta(c);
      if (!emServico(c)) continue;
      const d = dist(c.x - m.foco.x, c.z - m.foco.z);
      if (c.vida <= 0) { if (c.papel === 'equipe') { for (const g of c.equipe || []) g.carro = null; c.equipe = null; } c.papel = 'largado'; c.motorista = null; continue; }
      if (d > 230 && !m.visivel(c.x, c.z, 170)) { if (c.equipe) m.guardas.recolhe(c); m.frota.remover(c); continue; }
      c.longe = d > 105 && !c.ve ? (c.longe || 0) + 0.6 : 0;
      if (quente && c.longe > 3.5 && !m.visivel(c.x, c.z, 170)) { if (c.equipe) m.guardas.recolhe(c); m.frota.remover(c); continue; }
      n++;
    }
    const naFrente = (x, z, d) => d < 150 && (v < 8 || ((x - a.x) * a.vx + (z - a.z) * a.vz) / (d * v) > 0.2);
    // Reforço nasce em volta do jogador; se ele está escondido a pé, seria entregar o esconderijo.
    if (n < FROTA[this.estrelas] && quente) { const c = m.transito.nascer('policia', 75, naFrente, 165) || m.transito.nascer('policia', 75); if (c) this.recruta(c); }
  }
  recruta(c) { c.papel = 'perseguicao'; c.motorista = 'npc'; c.vejo = 0; c.ve = false; c.longe = 0; c.travado = 0; c.re = 0; c.rt = 0; c.setor=this.turno++%3;c.lado=[0,1,-1][c.setor];c.cam=null; }

  persegue(c, alvo, dt) {
    const k = c.ctl, m = this.m, d = dist(alvo.x - c.x, alvo.z - c.z), aPe = !m.jogador.carro; k.nitro = false; k.freioMao = false;
    if (c.solto > 0) { c.solto -= dt * 1.6; k.acel = 0; return; }
    if (c.re > 0) { c.re -= dt; k.acel = -1; k.dir = c.reDir; return; }
    let x, z, vmax = RAPIDEZ[this.estrelas] || 34;
    if (c.ve && d < 95) {
      const ad = Math.min(c.setor && this.estrelas>=3?1.45:.76, d / 32), of = d > 14 && !aPe ? c.lado * 3.4 : 0, a = Math.atan2(alvo.x - c.x, alvo.z - c.z);
      x = alvo.x + (alvo.vx || 0) * ad + Math.cos(a) * of; z = alvo.z + (alvo.vz || 0) * ad - Math.sin(a) * of;
      // Não mire através de um prédio na saída de uma curva.
      if(!ve(c.x,c.z,x,z)){x=alvo.x;z=alvo.z;}
      // Na mesma faixa, aproxime sem transformar a viatura em um aríete.
      if(!aPe && d<32){
        const ux=(alvo.x-c.x)/Math.max(.01,d),uz=(alvo.z-c.z)/Math.max(.01,d);
        const proj=alvo.vx*ux+alvo.vz*uz;
        if(ux*Math.sin(c.a)+uz*Math.cos(c.a)>.8)
          vmax=Math.min(vmax, Math.max(0,proj)+Math.max(0,d-5.2)*.76);
      }
      if (aPe) vmax = Math.min(vmax, Math.max(0, d - (m.guardas.hostil ? 13 : 7)) * 0.9); else if (Math.hypot(alvo.vx, alvo.vz) < 4) vmax = Math.min(vmax, Math.max(0, d - 4.9) * 0.8);
    } else {
      // Rádio: ao perder contato, projetar a última trajetória e dividir a busca.
      const r=this.relato||alvo;
      const t=Math.min(this.oculto,c.setor===1?2.1:c.setor===2?1.15:.45);
      let u={x:r.x+(r.vx||0)*t,z:r.z+(r.vz||0)*t};
      if(!ve(r.x,r.z,u.x,u.z))u=r;
      if(this.oculto>2&&c.setor&&dist(c.x-u.x,c.z-u.z)<21){
        const sinal=c.lado*32;
        const p=Math.abs(r.vz)>Math.abs(r.vx)?{x:r.x+sinal,z:r.z}:{x:r.x,z:r.z+sinal};
        if(ve(r.x,r.z,p.x,p.z))u=p;
      }
       c.rt -= dt; if (c.rt <= 0 || !c.cam) { c.rt = 0.35; c.cam = rota(c.x, c.z, u.x, u.z); }
      const p = c.cam.find((q) => dist(q.x - c.x, q.z - c.z) > 9) || u; x = p.x; z = p.z;
      vmax = Math.min(vmax, 9 + dist(x - c.x, z - c.z) * 0.62);
    }
    // Mantém distância da viatura da frente e abre espaço para a segunda equipe.
    for(const b of m.frota.lista){
      if(b===c||!emServico(b))continue;
      const dx=b.x-c.x,dz=b.z-c.z;
      const f=dx*Math.sin(c.a)+dz*Math.cos(c.a);
      if(f>0&&f<13&&Math.abs(dx*Math.cos(c.a)-dz*Math.sin(c.a))<2.15)
        vmax=Math.min(vmax,Math.max(0,f-4)*1.8+Math.max(0,b.vf*Math.cos(b.a-c.a)));
    }
    // Alvo na água: a viatura vai até a areia e espera; não entra no mar.
    if (alvo.x > 330 && fundura(alvo.x, alvo.z) > 0.6 && !naIlha(c.x, c.z)) { x = Math.min(x, 332); if (d < 90) vmax = Math.min(vmax, Math.max(0, Math.hypot(x - c.x, z - c.z) - 3) * 0.8); }
    if (c.x > 300 && fundura(c.x + Math.sin(c.a) * (4 + Math.max(0, c.vf) * 0.7), c.z + Math.cos(c.a) * (4 + Math.max(0, c.vf) * 0.7)) > 0.35) vmax = Math.min(vmax, 1.5);
    const dif = difAng(c.a, Math.atan2(x - c.x, z - c.z)), ab = Math.abs(dif);
    k.dir = limitar(-dif * 2.3, -1, 1);
    if (ab > 0.7) vmax = Math.min(vmax, 13); if (ab > 1.3 && c.vf > 11) k.freioMao = true;
    k.acel = c.vf > vmax + 1.5 ? -0.9 : c.vf > vmax ? 0 : 1; if (vmax < 0.6 && c.vf < 1) { k.acel = 0; k.freioMao = true; }
    c.travado = Math.abs(c.vf) < 1.3 && vmax > 4 && d > 6 ? c.travado + dt : 0;
    if (c.travado > 0.9) { c.travado = 0; c.re = acaso(0.8, 1.4); c.reDir = dif > 0 ? 1 : -1; }
  }
}
