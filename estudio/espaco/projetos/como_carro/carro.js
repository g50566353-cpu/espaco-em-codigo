// O carro do vídeo "Como é feito um carro", feito de peças separadas para poder explodir, soldar, pintar e montar.
// Coordenadas do carro: x = largura (o lado esquerdo do carro fica em +x), y = para cima (o chão é 0),
// z = comprimento (a frente fica em +z). As medidas estão em metros (4,1 × 1,8 × 1,47).
// O modelo é ilustrativo: um hatch compacto genérico, sem marca.

export const DIM = { ZR: 1.27, YR: 0.33, RA: 0.41, RR: 0.33, CINT: 0.95, LARG: 0.9, TILT: 0.21 };
const PI = Math.PI;

// altura do carro (capô, para-brisa, teto, tampa) em cada z: serve para a chuva parar na lataria
const TOPO = [[-2.05, 0.72], [-1.86, 1.0], [-1.3, 1.42], [-0.4, 1.47], [0.36, 1.44], [0.95, 0.95], [1.96, 0.775], [2.05, 0.6]];
export function yTopo(z) {
  if (z <= TOPO[0][0] || z >= TOPO[TOPO.length - 1][0]) return 0;
  for (let i = 1; i < TOPO.length; i++) if (z <= TOPO[i][0]) { const [z0, y0] = TOPO[i - 1], [z1, y1] = TOPO[i]; return y0 + ((y1 - y0) * (z - z0)) / (z1 - z0); }
  return 0;
}

function ajudantes(THREE) {
  const forma = (cmds) => { const s = new THREE.Shape(); cmds.forEach((c, i) => { if (c[0] === 'a') s.absarc(c[1], c[2], c[3], c[4], c[5], c[6]); else if (i === 0) s.moveTo(c[0], c[1]); else s.lineTo(c[0], c[1]); }); return s; };
  const furo = (pts) => { const p = new THREE.Path(); pts.forEach((c, i) => (i ? p.lineTo(c[0], c[1]) : p.moveTo(c[0], c[1]))); p.closePath(); return p; };
  // chapa: a forma (z, y) vira uma chapa fina de pé; a face de fora fica em x = 0 e a espessura vai para −x
  const chapa = (sh, esp = 0.04, bisel = 0.01) => { const g = new THREE.ExtrudeGeometry(sh, { depth: esp, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 1, curveSegments: 14 }); g.rotateY(-PI / 2); g.translate(-bisel, 0, 0); return g; };
  // perfil: a forma (z, y) atravessa o carro de um lado ao outro (largura em x, centrada)
  const perfil = (pts, larg, bisel = 0.012) => { const g = new THREE.ExtrudeGeometry(forma(pts), { depth: larg - 2 * bisel, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 1 }); g.rotateY(-PI / 2); g.translate(larg / 2 - bisel, 0, 0); return g; };
  const plano = (pts) => { const g = new THREE.ShapeGeometry(forma(pts)); g.rotateY(-PI / 2); return g; };
  const quad = (a, b, c, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return g; };
  return { forma, furo, chapa, perfil, plano, quad };
}

// as formas do lado do carro (z, y); a parte de cima usa a altura acima da linha de cintura
function formas() {
  const { ZR, YR, RA, CINT } = DIM;
  const da = Math.asin((YR - 0.2) / RA), cx = RA * Math.cos(da);
  const a1 = Math.acos(0.15 / 0.47), a1p = Math.acos(0.162 / 0.482), a0p = Math.asin(0.012 / 0.482);
  return {
    ladoBaixo: [[-1.95, 0.24], [-ZR - cx, 0.2], ['a', -ZR, YR, RA, PI + da, -da, true], [ZR - cx, 0.2], ['a', ZR, YR, RA, PI + da, -da, true], [1.8, 0.24], [1.8, 0.806],
      [0.95, CINT], [0.78, CINT], [0.78, 0.33], [-0.22, 0.33], [-0.22, CINT], [-0.3, CINT], [-0.3, 0.33], [-ZR + 0.47, 0.33], ['a', -ZR, YR, 0.47, 0, a1, false], [-1.12, CINT], [-1.896, CINT], [-1.95, 0.86]],
    ladoCima: [[0.95, 0], [0.36, 0.49], [-0.4, 0.52], [-1.3, 0.47], [-1.896, 0], [-1.12, 0], [-1.0, 0.41], [-0.3, 0.437], [-0.3, 0], [-0.22, 0], [-0.22, 0.435], [0.27, 0.415], [0.78, 0]],
    vidroQ: [[-1.21, 0.05], [-1.11, 0.39], [-1.33, 0.38], [-1.72, 0.05]],
    portaFBaixo: [[-0.208, 0.342], [0.768, 0.342], [0.768, CINT], [-0.208, CINT]],
    portaFCima: [[0.768, 0], [0.262, 0.403], [-0.208, 0.423], [-0.208, 0]],
    janelaF: [[0.67, 0.035], [0.245, 0.36], [-0.165, 0.378], [-0.165, 0.035]],
    portaTBaixo: [[-0.312, 0.342], [-0.312, CINT], [-1.108, CINT], [-1.108, 0.784], ['a', -ZR, YR, 0.482, a1p, a0p, true]],
    portaTCima: [[-0.312, 0], [-0.312, 0.425], [-0.995, 0.398], [-1.108, 0]],
    janelaT: [[-0.355, 0.035], [-0.355, 0.38], [-0.96, 0.357], [-1.055, 0.035]],
    silhueta: [[-1.98, 0.24], [-ZR - cx, 0.2], ['a', -ZR, YR, RA, PI + da, -da, true], [ZR - cx, 0.2], ['a', ZR, YR, RA, PI + da, -da, true], [1.98, 0.24], [2.05, 0.38], [2.05, 0.6], [1.96, 0.775],
      [0.95, 0.95], [0.36, 1.44], [-0.4, 1.47], [-1.3, 1.42], [-1.86, 1.0], [-2.03, 0.72], [-2.05, 0.45]],
    janelaLod1: [[0.7, 1.0], [0.3, 1.36], [-0.22, 1.385], [-0.22, 1.0]],
    janelaLod2: [[-0.32, 1.0], [-0.32, 1.385], [-1.0, 1.36], [-1.5, 1.0]],
  };
}

// mCorpo: o material da lataria (o chamador decide: o do herói muda de cor por dentro do shader)
export function criarCarro(THREE, { mCorpo, corPlastico = '#E5322D' } = {}) {
  const { forma, furo, chapa, perfil, plano, quad } = ajudantes(THREE);
  const F = formas();
  const { ZR, YR, RR, CINT, LARG, TILT } = DIM;
  const mat = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(cor), roughness: 0.8, metalness: 0, ...o });
  const M = {
    corpo: mCorpo,
    para: mat(corPlastico, { roughness: 0.3 }),
    vidro: mat('#0F1826', { roughness: 0.06, transparent: true, opacity: 0.52, depthWrite: false, side: THREE.DoubleSide }),
    preto: mat('#15171C', { roughness: 0.85 }),
    caixa: mat('#0D0F13', { roughness: 0.95 }),
    borracha: mat('#0B0C0F', { roughness: 0.9 }),
    aro: mat('#CDD2DA', { roughness: 0.28, metalness: 0.55 }),
    farol: mat('#F4F8FF', { emissive: new THREE.Color('#DCEBFF'), emissiveIntensity: 1.3, roughness: 0.2 }),
    lanterna: mat('#B81C1A', { emissive: new THREE.Color('#FF2A20'), emissiveIntensity: 0.9, roughness: 0.3 }),
    banco: mat('#C6B7A1', { roughness: 0.9 }),
    painel: mat('#2A2E38', { roughness: 0.8 }),
    tela: mat('#0A1A2A', { emissive: new THREE.Color('#3FB7FF'), emissiveIntensity: 1.0 }),
    metal: mat('#A3ABB6', { roughness: 0.42, metalness: 0.45 }),
    metal2: mat('#5A626E', { roughness: 0.55, metalness: 0.35 }),
    mola: mat('#2F7BD6', { roughness: 0.5 }),
    placa: mat('#E9ECF1', { roughness: 0.6 }),
  };
  const raiz = new THREE.Group();
  const P = {};
  const peca = (nome) => { const g = new THREE.Group(); raiz.add(g); P[nome] = g; return g; };
  const malha = (geo, m, pai, pos) => { const me = new THREE.Mesh(geo, m); if (pos) me.position.set(pos[0], pos[1], pos[2]); pai.add(me); return me; };
  const caixa = (x0, x1, y0, y1, z0, z1, m, pai) => malha(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, pai, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  const cil = (r, comp, eixo, m, pai, pos, seg = 16) => { const me = malha(new THREE.CylinderGeometry(r, r, comp, seg), m, pai, pos); if (eixo === 'x') me.rotation.z = PI / 2; if (eixo === 'z') me.rotation.x = PI / 2; return me; };
  const deCima = (pai) => { const g = new THREE.Group(); g.position.y = CINT; g.rotation.z = TILT; g.scale.y = 1 / Math.cos(TILT); pai.add(g); return g; };   // a parte de cima do lado, inclinada para dentro

  // ---------- as duas laterais (soldadas ao assoalho) ----------
  const gLadoBaixo = chapa(forma(F.ladoBaixo));
  const shCima = forma(F.ladoCima); shCima.holes.push(furo(F.vidroQ));
  const gLadoCima = chapa(shCima), gVidroQ = plano(F.vidroQ);
  const vidrosQ = [];
  for (const [nome, s] of [['ladoE', 1], ['ladoD', -1]]) {
    const g = peca(nome); g.position.x = s * LARG; g.scale.x = s; g.userData.lado = s;
    malha(gLadoBaixo, M.corpo, g);
    const c = deCima(g); malha(gLadoCima, M.corpo, c);
    const v = malha(gVidroQ, M.vidro, c, [-0.03, 0, 0]); vidrosQ.push(v);
  }

  // ---------- as quatro portas ----------
  const shFC = forma(F.portaFCima); shFC.holes.push(furo(F.janelaF));
  const shTC = forma(F.portaTCima); shTC.holes.push(furo(F.janelaT));
  const gP = { F: [chapa(forma(F.portaFBaixo)), chapa(shFC), plano(F.janelaF)], T: [chapa(forma(F.portaTBaixo)), chapa(shTC), plano(F.janelaT)] };
  const acabPortas = [];
  for (const [nome, s, tipo] of [['portaFE', 1, 'F'], ['portaTE', 1, 'T'], ['portaFD', -1, 'F'], ['portaTD', -1, 'T']]) {
    const g = peca(nome); g.position.x = s * LARG; g.scale.x = s; g.userData.lado = s; g.userData.tipo = tipo;
    malha(gP[tipo][0], M.corpo, g);
    const c = deCima(g); malha(gP[tipo][1], M.corpo, c);
    const acab = new THREE.Group(); g.add(acab); acabPortas.push(acab);              // vidro, maçaneta e retrovisor: chegam na montagem final
    const c2 = deCima(acab); malha(gP[tipo][2], M.vidro, c2, [-0.03, 0, 0]);
    caixa(0, 0.035, 0.86, 0.895, tipo === 'F' ? -0.17 : -1.07, tipo === 'F' ? -0.02 : -0.92, M.preto, acab);
    if (tipo === 'F') { caixa(0.0, 0.2, 0.97, 1.08, 0.6, 0.74, M.para, acab); caixa(0.0, 0.06, 0.95, 1.0, 0.62, 0.72, M.preto, acab); }
  }

  // ---------- teto, capô e tampa traseira ----------
  malha(perfil([[0.36, 1.445], [-0.4, 1.475], [-1.3, 1.425], [-1.3, 1.385], [-0.4, 1.435], [0.36, 1.405]], 1.6), M.corpo, peca('teto'));
  malha(perfil([[0.95, 0.952], [1.95, 0.782], [1.95, 0.742], [0.95, 0.912]], 1.69), M.corpo, peca('capo'));
  { const g = peca('tampa');
    malha(perfil([[-1.855, 1.005], [-2.03, 0.72], [-1.985, 0.72], [-1.81, 1.005]], 1.68), M.corpo, g);
    const gCol = perfil([[-1.3, 1.425], [-1.86, 1.005], [-1.82, 0.975], [-1.26, 1.395]], 0.15);
    malha(gCol, M.corpo, g, [0.76, 0, 0]); malha(gCol, M.corpo, g, [-0.76, 0, 0]);
    malha(perfil([[-1.3, 1.425], [-1.4, 1.35], [-1.37, 1.325], [-1.27, 1.4]], 1.5), M.corpo, g);
    malha(perfil([[-1.76, 1.08], [-1.86, 1.005], [-1.82, 0.975], [-1.72, 1.05]], 1.5), M.corpo, g); }

  // ---------- assoalho (com a parede do motor e as caixas de roda) ----------
  { const g = peca('assoalho');
    caixa(-0.84, 0.84, 0.22, 0.3, -1.9, 1.0, M.corpo, g);
    caixa(-0.12, 0.12, 0.3, 0.42, -0.9, 0.9, M.corpo, g);
    caixa(-0.84, 0.84, 0.3, 0.93, 0.93, 0.98, M.corpo, g);
    caixa(-0.5, -0.4, 0.38, 0.48, 0.98, 1.76, M.corpo, g); caixa(0.4, 0.5, 0.38, 0.48, 0.98, 1.76, M.corpo, g);
    caixa(-0.84, 0.84, 0.3, 0.4, 1.7, 1.78, M.corpo, g); caixa(-0.84, 0.84, 0.68, 0.74, 1.7, 1.78, M.corpo, g);
    caixa(-0.84, 0.84, 0.3, 0.5, -1.9, -1.0, M.corpo, g); caixa(-0.84, 0.84, 0.3, 0.72, -1.95, -1.9, M.corpo, g);
    for (const s of [-1, 1]) for (const z of [ZR, -ZR]) caixa(s * 0.5, s * 0.84, 0.22, 0.78, z - 0.4, z + 0.4, M.caixa, g); }

  // ---------- frente e traseira (para-choques, grade, faróis e lanternas) ----------
  { const g = peca('frente');
    malha(perfil([[1.76, 0.22], [1.98, 0.22], [2.05, 0.38], [2.05, 0.6], [1.96, 0.775], [1.76, 0.805]], 1.84), M.para, g);
    caixa(-0.4, 0.4, 0.56, 0.66, 1.99, 2.06, M.preto, g);
    caixa(-0.56, 0.56, 0.28, 0.4, 1.99, 2.062, M.preto, g);
    caixa(-0.2, 0.2, 0.43, 0.53, 2.04, 2.066, M.placa, g);
    for (const s of [-1, 1]) { caixa(s * 0.46, s * 0.88, 0.63, 0.74, 1.9, 2.04, M.farol, g); caixa(s * 0.66, s * 0.84, 0.3, 0.37, 2.0, 2.064, M.farol, g); } }
  { const g = peca('traseira');
    malha(perfil([[-1.76, 0.22], [-1.76, 0.72], [-2.03, 0.72], [-2.05, 0.45], [-1.98, 0.22]], 1.84), M.para, g);
    caixa(-0.22, 0.22, 0.44, 0.55, -2.066, -2.03, M.placa, g);
    caixa(-0.7, 0.7, 0.24, 0.3, -2.06, -1.98, M.preto, g);
    for (const s of [-1, 1]) caixa(s * 0.72, s * 0.915, 0.76, 0.94, -1.975, -1.86, M.lanterna, g); }

  // ---------- vidros fixos ----------
  malha(quad([-0.865, 0.935, 0.937], [0.865, 0.935, 0.937], [0.766, 1.425, 0.347], [-0.766, 1.425, 0.347]), M.vidro, peca('parabrisa'));
  malha(quad([0.8, 0.984, -1.848], [-0.8, 0.984, -1.848], [-0.72, 1.404, -1.288], [0.72, 1.404, -1.288]), M.vidro, peca('vidroTras'));
  { const g = peca('vidrosQ'); g.visible = true; g.userData.vidros = vidrosQ; }   // os dois vidros de trás ficam presos nas laterais

  // ---------- por dentro: painel, volante e bancos ----------
  { const g = peca('painel');
    malha(perfil([[0.93, 0.6], [0.93, 0.93], [0.6, 0.95], [0.5, 0.84], [0.56, 0.6]], 1.64, 0.01), M.painel, g);
    caixa(-0.11, 0.11, 0.3, 0.58, -0.25, 0.6, M.painel, g);
    const tl = malha(new THREE.BoxGeometry(0.26, 0.14, 0.02), M.tela, g, [0, 0.9, 0.53]); tl.rotation.x = -0.35;
    const vol = malha(new THREE.TorusGeometry(0.17, 0.021, 8, 24), M.preto, g, [0.38, 0.93, 0.33]); vol.rotation.x = 0.36;
    const ra = malha(new THREE.BoxGeometry(0.32, 0.035, 0.03), M.preto, g, [0.38, 0.93, 0.33]); ra.rotation.x = 0.36;
    const col = cil(0.022, 0.26, 'z', M.preto, g, [0.38, 0.9, 0.45]); col.rotation.x = PI / 2 + 0.36; }
  const banco = (nome, x) => { const g = peca(nome);
    caixa(x - 0.25, x + 0.25, 0.42, 0.56, -0.3, 0.22, M.banco, g);
    const e = malha(new THREE.BoxGeometry(0.48, 0.62, 0.12), M.banco, g, [x, 0.86, -0.36]); e.rotation.x = -0.26;
    const c = malha(new THREE.BoxGeometry(0.26, 0.17, 0.1), M.banco, g, [x, 1.25, -0.46]); c.rotation.x = -0.2; };
  banco('bancoE', 0.38); banco('bancoD', -0.38);
  { const g = peca('bancoT');
    caixa(-0.66, 0.66, 0.44, 0.57, -1.2, -0.72, M.banco, g);
    const e = malha(new THREE.BoxGeometry(1.32, 0.56, 0.12), M.banco, g, [0, 0.84, -1.27]); e.rotation.x = -0.3;
    for (const s of [-1, 1]) { const c = malha(new THREE.BoxGeometry(0.24, 0.15, 0.09), M.banco, g, [s * 0.38, 1.19, -1.37]); c.rotation.x = -0.25; } }

  // ---------- por baixo: motor, eixos, escapamento e tanque ----------
  { const g = peca('motor');
    caixa(-0.42, 0.2, 0.36, 0.72, 1.12, 1.6, M.metal, g);                       // bloco
    caixa(-0.4, 0.18, 0.72, 0.8, 1.16, 1.56, M.preto, g);                        // tampa do cabeçote
    for (let k = 0; k < 4; k++) cil(0.035, 0.03, 'y', M.metal, g, [-0.33 + k * 0.145, 0.81, 1.36], 10);
    caixa(0.2, 0.56, 0.34, 0.62, 1.16, 1.54, M.metal2, g);                       // câmbio
    caixa(-0.36, 0.14, 0.56, 0.7, 1.02, 1.12, M.metal2, g);                      // coletor
    cil(0.09, 0.03, 'x', M.preto, g, [-0.45, 0.5, 1.4], 14); cil(0.06, 0.03, 'x', M.preto, g, [-0.45, 0.66, 1.26], 12);
    caixa(-0.4, 0.4, 0.34, 0.74, 1.64, 1.69, M.preto, g);                        // radiador
    caixa(0.42, 0.66, 0.62, 0.78, 1.02, 1.26, M.preto, g); }                     // bateria
  { const g = peca('eixoF');
    caixa(-0.6, 0.6, 0.2, 0.27, 1.02, 1.5, M.preto, g);
    cil(0.022, 1.5, 'x', M.metal, g, [0, 0.33, ZR], 8);
    for (const s of [-1, 1]) { cil(0.15, 0.03, 'x', M.metal, g, [s * 0.72, YR, ZR], 18); cil(0.035, 0.5, 'y', M.metal2, g, [s * 0.63, 0.6, ZR - 0.02], 8); cil(0.07, 0.26, 'y', M.mola, g, [s * 0.63, 0.66, ZR - 0.02], 10); caixa(s * 0.3, s * 0.7, 0.24, 0.29, ZR - 0.14, ZR - 0.06, M.preto, g); } }
  { const g = peca('eixoT');
    caixa(-0.7, 0.7, 0.27, 0.34, -ZR - 0.04, -ZR + 0.04, M.preto, g);
    for (const s of [-1, 1]) { cil(0.15, 0.05, 'x', M.metal, g, [s * 0.72, YR, -ZR], 18); cil(0.07, 0.22, 'y', M.mola, g, [s * 0.56, 0.45, -ZR], 10); caixa(s * 0.6, s * 0.68, 0.26, 0.32, -ZR, -0.92, M.preto, g); } }
  { const g = peca('escape');
    cil(0.03, 1.3, 'z', M.metal2, g, [-0.25, 0.2, 0.42], 8); cil(0.075, 0.34, 'z', M.metal, g, [-0.25, 0.2, 0.55], 12);
    cil(0.03, 1.5, 'z', M.metal2, g, [-0.25, 0.2, -0.95], 8); cil(0.095, 0.5, 'x', M.metal, g, [-0.2, 0.21, -1.7], 12);
    cil(0.032, 0.3, 'z', M.metal, g, [-0.46, 0.2, -1.88], 8); }
  caixa(-0.45, 0.45, 0.12, 0.215, -1.05, -0.5, M.preto, peca('tanqueC'));

  // ---------- as quatro rodas ----------
  const rodas = [];
  for (const [s, zr] of [[1, ZR], [1, -ZR], [-1, ZR], [-1, -ZR]]) {
    const g = peca('roda' + rodas.length); g.position.set(s * 0.8, YR, zr); g.userData.lado = s; g.userData.casa = [s * 0.8, YR, zr];
    const giro = new THREE.Group(); giro.scale.x = s; g.add(giro);
    const a = malha(new THREE.CylinderGeometry(RR, RR, 0.215, 28), M.borracha, giro); a.rotation.z = PI / 2;
    const b = malha(new THREE.CylinderGeometry(0.228, 0.228, 0.222, 24), M.preto, giro); b.rotation.z = PI / 2;
    const c = malha(new THREE.TorusGeometry(0.214, 0.018, 8, 28), M.aro, giro, [0.106, 0, 0]); c.rotation.y = PI / 2;
    for (let k = 0; k < 5; k++) { const an = (k * 2 * PI) / 5, r = malha(new THREE.BoxGeometry(0.024, 0.2, 0.05), M.aro, giro, [0.112, Math.cos(an) * 0.105, Math.sin(an) * 0.105]); r.rotation.x = an; }
    const d = malha(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12), M.aro, giro, [0.118, 0, 0]); d.rotation.z = PI / 2;
    rodas.push({ g, giro });
  }

  return { raiz, P, M, rodas, acabPortas, vidrosQ };
}

// ---------- o carro simples (para a fila de centenas) e o ícone chato (para os trezentos) ----------
function fundir(THREE, itens) {
  const pos = [], nor = [], col = [];
  for (const { g, cor } of itens) {
    const h = g.index ? g.toNonIndexed() : g; const p = h.attributes.position, n = h.attributes.normal;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); const c = typeof cor === 'function' ? cor(p.getX(i), p.getY(i), p.getZ(i)) : cor; col.push(c[0], c[1], c[2]); }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return o;
}
export function geoSimples(THREE) {
  const { forma, quad, plano } = ajudantes(THREE);
  const F = formas(); const { ZR, YR, RR } = DIM;
  const corpo = new THREE.ExtrudeGeometry(forma(F.silhueta), { depth: 1.76, bevelEnabled: false, curveSegments: 8 }); corpo.rotateY(-PI / 2); corpo.translate(0.88, 0, 0);
  const esc = [0.07, 0.08, 0.11], itens = [{ g: corpo, cor: [1, 1, 1] }];
  for (const s of [-1, 1]) for (const j of [F.janelaLod1, F.janelaLod2]) { const g = plano(j); g.translate(s * 0.888, 0, 0); itens.push({ g, cor: esc }); }   // o material do carro simples é de dois lados
  itens.push({ g: quad([-0.8, 0.975, 0.93], [0.8, 0.975, 0.93], [0.8, 1.44, 0.375], [-0.8, 1.44, 0.375]), cor: esc });
  itens.push({ g: quad([0.8, 1.02, -1.86], [-0.8, 1.02, -1.86], [-0.8, 1.425, -1.31], [0.8, 1.425, -1.31]), cor: esc });
  const rodas = [];
  for (const s of [-1, 1]) for (const z of [ZR, -ZR]) { const g = new THREE.CylinderGeometry(RR, RR, 0.22, 14); g.rotateZ(PI / 2); g.translate(s * 0.8, YR, z); rodas.push({ g, cor: (x, y, zz) => { const r = Math.hypot(y - YR, zz - z); return r < 0.24 ? [0.62, 0.64, 0.68] : [0.05, 0.05, 0.06]; } }); }
  return { corpo: fundir(THREE, itens), rodas: fundir(THREE, rodas) };
}
export function geoIcone(THREE) {
  const { forma, furo } = ajudantes(THREE);
  const F = formas(); const { ZR, YR } = DIM;
  const sh = forma(F.silhueta); sh.holes.push(furo(F.janelaLod1), furo(F.janelaLod2));
  const g = new THREE.ShapeGeometry(sh, 6);
  const itens = [{ g, cor: [1, 1, 1] }];
  for (const z of [ZR, -ZR]) { const c = new THREE.CircleGeometry(0.3, 14); c.translate(z, YR, 0); itens.push({ g: c, cor: [1, 1, 1] }); }
  const o = fundir(THREE, itens); o.translate(0, -0.78, 0);   // centrado mais ou menos no meio do desenho (x = comprimento, y = altura)
  return o;
}
