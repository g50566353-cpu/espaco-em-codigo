// "No tempo dos dinossauros, o dia tinha 23 horas e meia": o que o plano não tem pronto.
//
// Desenha e registra para a conferência:
//   - "relogio": um mostrador de 24 horas sem números, de frente para a câmera, em volta da Terra.
//       A1: o dia vai até 23h30, e a meia hora que falta fica tracejada em vermelho;
//       A2 "quatro": o arco completa as 24 horas;
//       C1 "milésimos": um ponto dourado pisca no fim do dia (o tiquinho por século, exagerado);
//       C2 "somando": a última meia hora vai ficando dourada (o que somou desde os dinossauros);
//       E1 "vinte e cinco": um arco dourado por fora, a 25ª hora, que brilha em "hora a mais" (Q1).
//   - "giro": a seta curva do giro da Terra, no equador, no sentido de verdade (anti-horário visto do norte).
//       Anda rápido em B3 ("gira bem mais rápido") e desacelera em B4 "devagar".
//   - "regua": a régua dourada entre a órbita velha da Lua e a nova (escala ilustrativa).
//   - "espelho": o refletor da Apollo no lado da Lua virado para a Terra, que brilha quando o laser chega.
import { linhaGorda } from '../../linhas.js';

export function montar({ THREE, scene, W, H, OBJ, tempo, posDe, registrar }) {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, e) => a + (b - a) * e;
  const rad = THREE.MathUtils.degToRad;
  const T = (x) => tempo(x, 'extra');
  const J = (lista) => lista.map(([a, b]) => [T(a), b == null ? 1e9 : T(b)]);
  const presente = (jan, t, d = 0.35) => { let v = 0; for (const [a, b] of jan) v = Math.max(v, suave(entre(t, a, a + d)) * (1 - suave(entre(t, b, b + d)))); return v; };

  // cada linha nasce com o número de pontos que vai usar sempre (o Line2 guarda a contagem do primeiro desenho)
  const mkLinha = (cor, largura, op = 1, extra = {}, n = 2) => {
    const pts = Array.from({ length: n }, (_, i) => new THREE.Vector3(i * 1e-3, 0, 0));
    const l = linhaGorda(pts, { cor, largura, opacidade: op, W, H, ...extra });
    l.visible = false; l.renderOrder = 8; scene.add(l); return l;
  };
  const Y = new THREE.Vector3(0, 1, 0);
  const cabeca = (cor) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(1, 2.2, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor), transparent: true, depthWrite: false }));
    m.visible = false; m.renderOrder = 9; scene.add(m); return m;
  };
  const porCabeca = (m, p, tang, tam, op) => { m.visible = op > 0.01; m.position.copy(p); m.quaternion.setFromUnitVectors(Y, tang.clone().normalize()); m.scale.setScalar(tam); m.material.opacity = op; };
  const texBrilho = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const brilho = (cor) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho, color: new THREE.Color(cor), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.visible = false; s.renderOrder = 10; scene.add(s); return s;
  };
  // no plano da órbita: ângulo a (graus) vira (cos a, 0, -sen a); cresce no sentido anti-horário visto de cima
  const dirDe = (graus) => { const a = rad(graus); return new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)); };

  // ---------- janelas (presas à fala) ----------
  const JAN = {
    relogio: J([['inicio', 'A2.3'], ['C1-0.25', 'C2.fim+0.3'], ['E1-0.25', null]]),
    giro: J([['B3', 'B4.fim+0.2']]),
    regua: J([['D2.2-0.15', 'D3.2']]),
    espelho: J([['D3.3-0.15', 'E1']]),
  };
  const tMeia = T('A1:meia'), tQuatro = T('A2:quatro'), tMil = T('C1:milesimos');
  const tSom0 = T('C2:somando'), tSom1 = T('C2.fim');
  const tCinco = T('E1.4'), tMais = T('Q1.2');
  const tB3 = T('B3'), tDev = T('B4:devagar');
  const tLaserVolta = T('D3.3');

  // ---------- 1. o relógio do dia ----------
  const RR = 1.62;                       // raio do mostrador (a Terra tem raio 1; a água chega a uns 1,45 nas pontas)
  const ND = 145, NF = 25, NO = 25, NE = 25;
  const ticks = Array.from({ length: 24 }, (_, i) => mkLinha('#FFFFFF', i % 6 === 0 ? 4 : 2, i % 6 === 0 ? 0.8 : 0.5, {}, 2));
  const dia = mkLinha('#BFE3FF', 7, 1, {}, ND);
  const falta = mkLinha('#FF5A4E', 11, 1, { tracejada: true, traco: 0.05, espaco: 0.035 }, NF);
  const brilhoFalta = brilho('#FF5A4E');
  const ouro = mkLinha('#FFD166', 13, 1, {}, NO);
  const extraHora = mkLinha('#FFD166', 11, 1, {}, NE);
  const pontaExtra = cabeca('#FFD166');
  const tique = brilho('#FFD166');
  const pontoHora = (h, raio, R, U, c) => { const a = rad(90 - 15 * h); return c.clone().addScaledVector(R, raio * Math.cos(a)).addScaledVector(U, raio * Math.sin(a)); };
  const arcoHoras = (h0, h1, raio, n, R, U, c) => Array.from({ length: n }, (_, i) => pontoHora(lerp(h0, h1, i / (n - 1)), raio, R, U, c));

  // ---------- 2. a seta do giro da Terra ----------
  const RG = 1.42, NS = 121;
  const giro = { linha: mkLinha('#62B0FF', 6, 1, {}, NS), ponta: cabeca('#62B0FF') };
  const V1 = 260, V2 = 85;               // graus por segundo do "fluxo" da seta: rápido, e depois do freio, devagar
  const fluxo = (t) => {
    const ta = Math.max(t, tB3);
    if (ta <= tDev) return V1 * (ta - tB3);
    const d = 0.8, x = Math.min(ta - tDev, d);  // desacelera em 0,8 s
    return V1 * (tDev - tB3) + (V1 * x - (V1 - V2) * x * x / (2 * d)) + V2 * Math.max(0, ta - tDev - d);
  };

  // ---------- 3. a régua entre a órbita velha e a nova ----------
  const regua = { linha: mkLinha('#FFD166', 6, 1, {}, 2), t0: mkLinha('#FFD166', 5, 1, {}, 2), t1: mkLinha('#FFD166', 5, 1, {}, 2) };
  const AR = -16;                         // um pouco atrás da Lua na órbita, para a régua não ficar escondida por ela

  // ---------- 4. o espelho da Apollo ----------
  const espelho = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color('#E8FFFF'), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  espelho.visible = false; espelho.renderOrder = 9; scene.add(espelho);
  const brilhoEsp = brilho('#9CFFC0');
  const RL = OBJ.lua ? OBJ.lua.raio : 0.4;

  return {
    desenhar(t, { camera }) {
      const centro = posDe('terra', t);
      const R = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      const U = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);

      // ---------- relógio ----------
      const kR = presente(JAN.relogio, t);
      const mostra = kR > 0.01;
      dia.visible = mostra;
      ticks.forEach((l) => { l.visible = mostra; });
      if (mostra) {
        ticks.forEach((l, i) => {
          const longo = i % 6 === 0;
          l.userData.definir([pontoHora(i, RR - (longo ? 0.13 : 0.07), R, U, centro), pontoHora(i, RR + (longo ? 0.13 : 0.07), R, U, centro)]);
          l.material.opacity = (longo ? 0.8 : 0.5) * kR;
        });
        // quanto o dia dura nesta hora do vídeo: 23,5 h até "quatro", depois 24 h
        const horas = 23.5 + 0.5 * suave(entre(t, tQuatro, tQuatro + 0.7));
        dia.userData.definir(arcoHoras(0, horas, RR, ND, R, U, centro)); dia.material.opacity = kR;
        registrar('relogio', centro, RR, true);
      }
      // a meia hora que falta (A1 "meia" até se completar em A2 "quatro")
      const kF = kR * suave(entre(t, tMeia - 0.1, tMeia + 0.3)) * (1 - suave(entre(t, tQuatro, tQuatro + 0.7)));
      falta.visible = brilhoFalta.visible = kF > 0.01;
      if (falta.visible) {
        falta.userData.definir(arcoHoras(23.5, 24, RR, NF, R, U, centro)); falta.material.opacity = kF;
        brilhoFalta.position.copy(pontoHora(23.75, RR, R, U, centro)); brilhoFalta.scale.setScalar(0.85 * (1 + 0.18 * Math.sin(t * 9))); brilhoFalta.material.opacity = 0.9 * kF;
      }
      // C2 "somando": a última meia hora fica dourada, devagar
      const eO = suave(entre(t, tSom0, tSom1));
      const kO = (t >= tSom0 - 0.05 && t < T('E1-0.25') + 0.35) ? kR : 0;
      ouro.visible = kO > 0.01 && eO > 0.002;
      if (ouro.visible) { ouro.userData.definir(arcoHoras(23.5, 23.5 + 0.5 * Math.max(eO, 0.01), RR, NO, R, U, centro)); ouro.material.opacity = kO; }
      // C1 "milésimos": um ponto dourado pisca no fim do dia
      const kT = kR * (t >= tMil - 0.05 ? Math.exp(-Math.max(0, t - tMil - 0.9) * 2.5) * suave(entre(t, tMil - 0.05, tMil + 0.15)) : 0);
      tique.visible = kT > 0.01 && t < tSom0 + 1.0;
      if (tique.visible) { tique.position.copy(pontoHora(24, RR, R, U, centro)); tique.scale.setScalar(0.5 * (1 + 0.25 * Math.sin((t - tMil) * 14))); tique.material.opacity = kT; }
      // E1 "vinte e cinco": a 25ª hora, por fora, e o brilho em "hora a mais"
      const eX = suave(entre(t, tCinco - 0.05, tCinco + 0.9));
      const kX = kR * (t >= tCinco - 0.1 ? 1 : 0);
      extraHora.visible = kX > 0.01 && eX > 0.002;
      if (extraHora.visible) {
        const pulso = t >= tMais ? 1 + 0.35 * Math.abs(Math.sin((t - tMais) * 5)) * Math.exp(-Math.max(0, t - tMais - 1.2) * 1.5) : 1;
        const pts = arcoHoras(0, Math.max(eX, 0.02), RR + 0.17, NE, R, U, centro);
        extraHora.userData.definir(pts); extraHora.material.opacity = kX;
        extraHora.material.linewidth = 11 * pulso;
        const pf = pts[pts.length - 1], tang = pf.clone().sub(pts[pts.length - 2]);
        porCabeca(pontaExtra, pf.clone().addScaledVector(tang.clone().normalize(), 0.05), tang, 0.06 * pulso, kX);
      } else pontaExtra.visible = false;

      // ---------- seta do giro ----------
      const kG = presente(JAN.giro, t);
      giro.linha.visible = kG > 0.01;
      if (giro.linha.visible) {
        const a0 = 20 + fluxo(t), a1 = a0 + 250;
        const pts = Array.from({ length: NS }, (_, i) => centro.clone().add(dirDe(lerp(a0, a1, i / (NS - 1))).multiplyScalar(RG)));
        giro.linha.userData.definir(pts); giro.linha.material.opacity = kG;
        const pf = pts[pts.length - 1], tang = pf.clone().sub(pts[pts.length - 2]);
        porCabeca(giro.ponta, pf.clone().addScaledVector(tang.clone().normalize(), 0.1), tang, 0.11 * (0.6 + 0.4 * kG), kG);
        registrar('giro', centro, RG, true);
      } else giro.ponta.visible = false;

      // ---------- régua ----------
      const kRg = presente(JAN.regua, t);
      const vis = kRg > 0.01;
      regua.linha.visible = regua.t0.visible = regua.t1.visible = vis;
      if (vis) {
        const r0 = 2.7, r1 = Math.max(posDe('lua', t).distanceTo(centro), r0 + 0.05);
        const d = dirDe(AR), n = dirDe(AR + 90);
        const p0 = centro.clone().addScaledVector(d, r0), p1 = centro.clone().addScaledVector(d, r1);
        const cresce = suave(entre(t, JAN.regua[0][0], JAN.regua[0][0] + 0.5));
        const pm = p0.clone().lerp(p1, cresce);
        regua.linha.userData.definir([p0, pm]);
        regua.t0.userData.definir([p0.clone().addScaledVector(n, -0.09), p0.clone().addScaledVector(n, 0.09)]);
        regua.t1.userData.definir([pm.clone().addScaledVector(n, -0.09), pm.clone().addScaledVector(n, 0.09)]);
        [regua.linha, regua.t0, regua.t1].forEach((l) => { l.material.opacity = kRg; });
        registrar('regua', p0.clone().lerp(p1, 0.5), 0.3, true);
      }

      // ---------- espelho da Apollo ----------
      const kE = presente(JAN.espelho, t);
      espelho.visible = brilhoEsp.visible = kE > 0.01;
      if (espelho.visible) {
        const pl = posDe('lua', t);
        const paraTerra = centro.clone().sub(pl).normalize();
        const p = pl.clone().addScaledVector(paraTerra, RL * 1.01);
        espelho.position.copy(p); espelho.lookAt(centro); espelho.material.opacity = kE;
        const flash = 1 + 2.2 * Math.exp(-Math.max(0, t - tLaserVolta) * 3) * (t >= tLaserVolta ? 1 : 0);
        brilhoEsp.position.copy(p.clone().addScaledVector(paraTerra, 0.02));
        brilhoEsp.scale.setScalar(0.22 * flash); brilhoEsp.material.opacity = 0.85 * kE;
        registrar('espelho', p, 0.12, true);
      }
    },
  };
}
