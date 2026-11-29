// "Em Vênus, um dia dura mais que um ano": a volta no Sol e o giro de Vênus saem da MESMA conta.
//
// S(t) = dias de Vênus passados no tempo acelerado do vídeo, por trechos presos à fala (PLANO.conta.trechos).
// Com S saem, nas velocidades de verdade (NASA, Venus Fact Sheet):
//   - a posição de Vênus na órbita: anti-horária vista de cima, uma volta em 224,701 dias;
//   - o giro de Vênus: ao contrário (horário visto de cima), uma volta em 243,025 dias.
// Por isso o dia de nascer a nascer do Sol (116,75 dias) aparece sozinho, sem ser desenhado à mão.
//
// O que este arquivo faz, além do que o plano já tem:
//   1. troca os movimentos e o giro de Vênus pela conta acima (OBJ.venus.movs e OBJ.venus.giros, lidos pelo motor);
//   2. nos planos com "corrotar", a câmera acompanha Vênus e mantém o Sol sempre embaixo na tela
//      (o "para cima" da tela é a direção Sol → Vênus);
//   3. desenha e registra para a conferência:
//      - a trilha dourada da volta no Sol;
//      - o anel do giro, com quanto a marca já girou desde o começo da volta;
//      - "inicio": o risco de onde a marca saiu, fixo em relação às estrelas;
//      - "giro" e "normal": as setas curvas do giro (vermelha: Vênus, horária; azul: quase todos, anti-horária);
//      - "rumo": a seta dourada do sentido da volta no Sol.
import { linhaGorda } from '../../linhas.js';
import { CURVAS } from '../../camera.js';

export function montar({ THREE, scene, W, H, OBJ, tempo, posDe, registrar, PLANO }) {
  const K = PLANO.conta;
  const R = K.raio_orbita, ANO = K.ano, GIRO = K.giro;
  const SOLAR = 1 / (1 / ANO + 1 / GIRO);              // 116,75 dias: de um nascer do Sol ao outro
  const ALFA0 = K.alfa0;                                // hora solar da marca no começo (0 = meio-dia, 90 = nascer)
  const RV = OBJ.venus.raio;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, e) => a + (b - a) * e;
  const rad = THREE.MathUtils.degToRad;
  const curvaDe = (n) => (n === 'linear' ? (x) => clamp(x) : CURVAS[n || 'suave'] || CURVAS.suave);

  // ---------- S(t): os trechos de tempo acelerado ----------
  // { de, ate, dias }  soma "dias" entre de e ate (velocidade constante)
  // { de, ate, nascer: true, minimo }  anda até o próximo nascer do Sol da marca (com pelo menos "minimo" dias)
  const trechos = [];
  let S = 0;
  for (const tr of K.trechos) {
    const t0 = tempo(tr.de, 'conta'), t1 = tempo(tr.ate, 'conta');
    let S1;
    if (tr.nascer) {
      // nascer do Sol: hora solar = 90 graus. hora(S) = ALFA0 - 360 S / SOLAR  =>  S = SOLAR ((ALFA0 - 90)/360 + k)
      const base = (ALFA0 - 90) / 360;
      let k = Math.ceil((S + (tr.minimo ?? 20)) / SOLAR - base);
      S1 = SOLAR * (base + k);
    } else S1 = S + tr.dias;
    trechos.push({ t0, t1, S0: S, S1 });
    S = S1;
  }
  const diasEm = (t) => { let v = 0; for (const tr of trechos) { if (t < tr.t0) break; v = lerp(tr.S0, tr.S1, entre(t, tr.t0, tr.t1)); } return v; };
  const theta = (s) => (360 * s) / ANO;                 // graus, anti-horário visto de cima
  const ANG0 = ALFA0 + 270;                             // giro inicial do corpo (graus) para a marca começar na hora ALFA0
  const angGiro = (s) => ANG0 - (360 * s) / GIRO;       // ao contrário
  const posOrbita = (s) => { const a = rad(theta(s)); return new THREE.Vector3(R * Math.cos(a), 0, -R * Math.sin(a)); };

  // ---------- 1. Vênus segue a conta (o motor lê movs e giros) ----------
  const V = OBJ.venus;
  V.sp.pos = posOrbita(0).toArray();
  V.sp.giro_inicial = ANG0;
  const movs = [];
  for (const tr of trechos) {
    const dT = Math.abs(theta(tr.S1) - theta(tr.S0));
    const n = Math.max(1, Math.ceil(dT / 1.5));        // um trecho reto a cada 1,5 grau de órbita
    for (let i = 1; i <= n; i++) movs.push({ t0: lerp(tr.t0, tr.t1, (i - 1) / n), t1: lerp(tr.t0, tr.t1, i / n), para: posOrbita(lerp(tr.S0, tr.S1, i / n)).toArray(), curva: 'linear' });
  }
  V.movs = movs;
  V.giros = trechos.map((tr) => ({ t0: tr.t0, t1: tr.t1, para: angGiro(tr.S1), curva: 'linear' }));

  // direções da marca: ângulo "beta" no mesmo sentido de theta (vetor (cos, 0, -sen))
  const lonMarca = OBJ.marca ? (OBJ.marca.sp.lon ?? 0) : 0;
  const betaDe = (s) => lonMarca + angGiro(s) - 90;
  const dirDe = (graus) => { const a = rad(graus); return new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)); };
  const BETA0 = betaDe(0);                              // de onde a marca saiu (fixo nas estrelas)

  // ---------- desenhos ----------
  // cada linha nasce com o número de pontos que vai usar sempre (o Line2 guarda a contagem do primeiro desenho)
  const mkLinha = (cor, largura, op = 1, extra = {}, n = 2) => { const pts = Array.from({ length: n }, (_, i) => new THREE.Vector3(i * 1e-3, 0, 0)); const l = linhaGorda(pts, { cor, largura, opacidade: op, W, H, ...extra }); l.visible = false; scene.add(l); return l; };
  const arco = (centro, raio, a0, a1, n = 96) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(centro.clone().add(dirDe(lerp(a0, a1, i / n)).multiplyScalar(raio))); return pts; };
  const cabeca = (cor) => { const m = new THREE.Mesh(new THREE.ConeGeometry(1, 2.2, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor), transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 9; scene.add(m); return m; };
  const Y = new THREE.Vector3(0, 1, 0);
  const porCabeca = (m, p, tang, tam, op) => { m.visible = op > 0.01; m.position.copy(p); m.quaternion.setFromUnitVectors(Y, tang.clone().normalize()); m.scale.setScalar(tam); m.material.opacity = op; };

  const NT = 181, NA = 181, NS = 121, NR = 41;
  const trilha = mkLinha('#FFD166', 5, 0.95, {}, NT);
  const anel = mkLinha('#FFFFFF', 5, 0.9, {}, NA);
  const risco = mkLinha('#FFFFFF', 3, 0.95, { tracejada: true, traco: 0.12, espaco: 0.08 });
  const setas = {
    giro: { linha: mkLinha('#FF5A4E', 6, 1, {}, NS), ponta: cabeca('#FF5A4E'), sentido: -1, raio: 1.72 },
    normal: { linha: mkLinha('#62B0FF', 6, 1, {}, NS), ponta: cabeca('#62B0FF'), sentido: +1, raio: 1.98 },
  };
  const rumo = { linha: mkLinha('#FFD166', 7, 1, {}, NR), ponta: cabeca('#FFD166') };

  // janelas (presas à fala): [[de, ate], ...]; cada uma entra e sai em 0,35 s
  const J = (lista) => lista.map(([a, b]) => [tempo(a, 'extra'), b == null ? 1e9 : tempo(b, 'extra')]);
  const JAN = {
    trilha: J(K.janelas.trilha), anel: J(K.janelas.anel), giro: J(K.janelas.giro), normal: J(K.janelas.normal), rumo: J(K.janelas.rumo),
  };
  const presente = (jan, t, d = 0.35) => { let v = 0; for (const [a, b] of jan) v = Math.max(v, suave(entre(t, a, a + d)) * (1 - suave(entre(t, b, b + d)))); return v; };
  const tPulsoRisco = tempo(K.pulso_risco, 'extra');

  const dirsCam = (t) => { const p = posDe('venus', t); const r = p.clone().normalize(); const tg = Y.clone().cross(r).normalize(); return { p, r, tg }; };

  return {
    desenhar(t, { plano, camera }) {
      const s = diasEm(t);
      const { p: pv, r: rr } = dirsCam(t);

      // ---------- 2. câmera que acompanha Vênus com o Sol embaixo ----------
      const cr = plano.corrotar;
      if (cr) {
        const e = curvaDe(cr.curva)(entre(t, plano.t0, plano.t1));
        const a = cr.de, b = { ...cr.de, ...(cr.para || {}) };
        const L = (k, d) => lerp(a[k] ?? d, b[k] ?? d, e);
        const dist = L('dist', 5), fi = rad(L('phi', 10)), be = rad(L('beta', 0)), mira = L('mira', -0.3);
        const { tg } = dirsCam(t);
        const dir = tg.clone().multiplyScalar(-Math.cos(fi)).addScaledVector(Y, Math.sin(fi));
        const c = pv.clone().addScaledVector(dir, dist * Math.cos(be)).addScaledVector(rr, dist * Math.sin(be));
        const dd = dist * 0.0016; c.add(new THREE.Vector3(Math.sin(t * 0.9) * dd, Math.sin(t * 0.7 + 1.3) * dd, Math.sin(t * 0.5 + 2.1) * dd));
        camera.position.copy(c); camera.up.copy(rr); camera.lookAt(pv.clone().addScaledVector(rr, mira)); camera.updateMatrixWorld();
      }

      // ---------- 3. trilha dourada da volta no Sol ----------
      const kT = presente(JAN.trilha, t);
      trilha.visible = kT > 0.01;
      if (trilha.visible) {
        const fim = Math.min(theta(s), 360);
        trilha.userData.definir(arco(new THREE.Vector3(), R, 0, Math.max(fim, 0.2), NT - 1));
        trilha.material.opacity = 0.95 * kT;
      }

      // ---------- o anel do giro e o risco de onde a marca saiu ----------
      const kA = presente(JAN.anel, t);
      anel.visible = risco.visible = kA > 0.01;
      if (anel.visible) {
        const girou = Math.min((360 * s) / GIRO, 360);   // quanto a marca já girou (ao contrário) desde o começo da volta
        const ka = cr ? 1.42 : 2.1;                       // na vista de cima (longe), o anel fica maior para dar para ler
        anel.userData.definir(arco(pv, RV * ka, BETA0, BETA0 - Math.max(girou, 0.3), NA - 1));
        anel.material.opacity = 0.92 * kA;
        const pulso = 1 + 0.35 * Math.exp(-Math.max(0, t - tPulsoRisco) * 3) * (t >= tPulsoRisco ? Math.abs(Math.sin((t - tPulsoRisco) * 9)) : 0);
        const d0 = dirDe(BETA0);
        risco.userData.definir([pv.clone().addScaledVector(d0, RV * ka * 0.76), pv.clone().addScaledVector(d0, RV * ka * 1.37 * pulso)]);
        risco.material.opacity = 0.95 * kA;
        registrar('inicio', pv.clone().addScaledVector(d0, RV * ka * 1.06), RV * ka * 0.32, true);
      }

      // ---------- setas curvas do giro (em volta de Vênus, no equador) ----------
      for (const [nome, sa] of Object.entries(setas)) {
        const k = presente(JAN[nome], t);
        sa.linha.visible = k > 0.01;
        if (!sa.linha.visible) { sa.ponta.visible = false; continue; }
        const corre = sa.sentido * 40 * t;                // a seta "anda" no sentido do giro
        const a0 = 30 + corre, a1 = a0 + sa.sentido * 250;
        const pts = arco(pv, RV * sa.raio, a0, a1, NS - 1);
        sa.linha.userData.definir(pts); sa.linha.material.opacity = k;
        const pf = pts[pts.length - 1], tang = pf.clone().sub(pts[pts.length - 2]);
        porCabeca(sa.ponta, pf.clone().addScaledVector(tang.clone().normalize(), RV * 0.12), tang, RV * 0.13 * (0.6 + 0.4 * k), k);
        registrar(nome, pv, RV * sa.raio, true);
      }

      // ---------- seta dourada do rumo (o sentido da volta no Sol) ----------
      const kR = presente(JAN.rumo, t);
      rumo.linha.visible = kR > 0.01;
      if (rumo.linha.visible) {
        const th = theta(s), fl = 6 * Math.sin(t * 2.2);
        const pts = arco(new THREE.Vector3(), R, th + 7 + fl * 0.15, th + 20 + fl * 0.15, NR - 1);
        rumo.linha.userData.definir(pts); rumo.linha.material.opacity = kR;
        const pf = pts[pts.length - 1], tang = pf.clone().sub(pts[pts.length - 2]);
        porCabeca(rumo.ponta, pf.clone().addScaledVector(tang.clone().normalize(), 0.15), tang, 0.18 * (0.6 + 0.4 * kR), kR);
        registrar('rumo', pts[Math.floor(pts.length / 2)], 1.6, true);
      } else rumo.ponta.visible = false;
    },
  };
}
