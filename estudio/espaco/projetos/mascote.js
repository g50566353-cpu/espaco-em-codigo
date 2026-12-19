// O mascote do canal (cabeça quadrada bem arredondada, topete marrom em duas camadas, camisa azul viva),
// feito em código para qualquer extra.js. Proporções atarracadas: cabeça grande, corpo e pernas curtos.
// Altura total: cerca de 2,2 unidades com escala 1.
//
// Uso: const m = criarMascote(THREE, kit, { chave: true }); scene.add(m.g);
// Peças para animar: m.pernaE, m.pernaD, m.bracoE (o da chave, lado esquerdo da tela), m.bracoD,
// m.gCabeca, m.boca (o sorriso: rotation.z = PI sorri, 0 fica triste), m.peito (o ponto do peito,
// para colar coisas), m.mats (os materiais), m.sobrancelhas ([esquerda, direita]).
// Expressões: m.expressao('feliz' | 'rindo' | 'surpreso' | 'chocado' | 'triste' | 'bravo' | 'neutro').
export function criarMascote(THREE, kit, op = {}) {
  const { mat, basico, malha, grupo } = kit;
  const PI = Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const caixaRedonda = (w, h, d, r, seg = 16) => {
    r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
    const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    const iw = w / 2 - r, ih = h / 2 - r, id = d / 2 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); c.set(clamp(v.x, -iw, iw), clamp(v.y, -ih, ih), clamp(v.z, -id, id));
      v.sub(c); if (v.lengthSq() > 1e-9) v.normalize().multiplyScalar(r); c.add(v); p.setXYZ(i, c.x, c.y, c.z);
    }
    g.computeVertexNormals(); return g;
  };
  const g = grupo(null);
  // Cores vivas e quentes: pele bronzeada, camisa azul saturada, calça jeans azul, cabelo chocolate.
  const mats = {
    pele: new THREE.MeshPhysicalMaterial({ color: '#D9A574', roughness: 0.7, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color('#FFD2B0') }),
    camisa: new THREE.MeshPhysicalMaterial({ color: '#2563D0', roughness: 0.8, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#9CC2FF') }), calca: mat('#2A4A98', { roughness: 0.65 }),
    cabelo: mat('#4A2410', { roughness: 0.7 }), tenis: mat('#1C1C22', { roughness: 0.55 }), sola: mat('#2E2E36', { roughness: 0.7 }), olho: new THREE.MeshPhysicalMaterial({ color: '#07070A', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
    boca: basico('#5E1410'), bocaDentro: basico('#320A06'), brilho: basico('#FFFFFF'),
    sobrancelha: mat('#4A220C', { roughness: 0.6 }), ferramenta: mat('#C3C7CE', { roughness: 0.4, metalness: 0.5 }),
  };
  for (const k of ['camisa', 'calca', 'cabelo']) mats[k].emissive = new THREE.Color('#000000');
  mats.pele.emissive = new THREE.Color('#241208'); // um calor próprio: o rosto não fica cinza na sombra

  // Pernas curtas e grossas (quadril em y 0.62).
  const perna = (x) => {
    const p = grupo(g, [x, 0.62, 0]);
    malha(caixaRedonda(0.32, 0.54, 0.34, 0.15), mats.calca, p, [0, -0.25, 0]);
    malha(caixaRedonda(0.34, 0.07, 0.36, 0.034), mats.calca, p, [0, -0.43, 0]);
    malha(caixaRedonda(0.34, 0.15, 0.44, 0.07), mats.tenis, p, [0, -0.52, 0.05]);
    malha(caixaRedonda(0.36, 0.05, 0.46, 0.024), mats.sola, p, [0, -0.595, 0.05]);
    malha(new THREE.SphereGeometry(0.16, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mats.tenis, p, [0, -0.57, 0.16]).scale.set(1.05, 0.6, 0.75);
    return p;
  };
  const pernaE = perna(-0.19), pernaD = perna(0.19);
  // Tronco: um bloco bem arredondado.
  malha(caixaRedonda(0.86, 0.82, 0.56, 0.2), mats.camisa, g, [0, 1.0, 0]);
  const gola = malha(new THREE.TorusGeometry(0.2, 0.035, 12, 40), mats.camisa, g, [0, 1.41, 0.0]); gola.rotation.x = PI / 2; gola.scale.set(1.25, 1, 1);
  // Braços: manga azul, antebraço e uma mão redonda.
  const braco = (x) => {
    // braço comprido, encostado no tronco: manga azul até o cotovelo, antebraço grosso e uma mão de luva
    const b = grupo(g, [x, 1.28, 0]);
    malha(new THREE.CapsuleGeometry(0.13, 0.26, 10, 24), mats.camisa, b, [0, -0.15, 0]);
    const barra = malha(new THREE.TorusGeometry(0.118, 0.028, 10, 32), mats.camisa, b, [0, -0.33, 0]); barra.rotation.x = PI / 2;
    malha(new THREE.CapsuleGeometry(0.112, 0.24, 10, 24), mats.pele, b, [0, -0.46, 0]);
    malha(caixaRedonda(0.25, 0.22, 0.25, 0.11), mats.pele, b, [0, -0.64, 0.01]);
    malha(new THREE.SphereGeometry(0.06, 20, 14), mats.pele, b, [-Math.sign(x) * 0.08, -0.6, 0.07]); // o polegar, colado na mão
    return b;
  };
  const bracoE = braco(-0.54), bracoD = braco(0.54);
  let chave = null;
  if (op.chave) {
    chave = grupo(bracoE, [0, -0.66, 0.12]); chave.rotation.x = 0.75;
    malha(caixaRedonda(0.07, 0.6, 0.04, 0.02), mats.ferramenta, chave, [0, 0.33, 0]);
    const bc = malha(new THREE.TorusGeometry(0.09, 0.035, 10, 24, 1.6 * PI), mats.ferramenta, chave, [0, 0.7, 0]); bc.rotation.z = -0.3 * PI;
  }

  // Cabeça grande, quase do tamanho do tronco.
  const gCabeca = grupo(g, [0, 1.8, 0]); gCabeca.scale.setScalar(1.06);
  const F = 0.405; // frente do rosto
  malha(caixaRedonda(0.88, 0.84, 0.8, 0.22), mats.pele, gCabeca);
  // Cabelo em duas camadas: a de cima e um rolo na frente, um pouco maiores que a cabeça.
  malha(caixaRedonda(0.93, 0.3, 0.84, 0.13), mats.cabelo, gCabeca, [0, 0.5, -0.02]);
  malha(caixaRedonda(0.97, 0.16, 0.88, 0.08), mats.cabelo, gCabeca, [0, 0.35, 0.0]); // a borda enrolada, na frente e nos lados
  // Olhos grandes e brilhantes.
  const olhos = [];
  for (const ox of [-0.185, 0.185]) {
    const go = grupo(gCabeca, [ox, 0, 0]); olhos.push(go); // cada olho num grupo, para piscar
    const o = malha(new THREE.SphereGeometry(0.08, 40, 28), mats.olho, go, [0, 0.0, F - 0.012]); o.scale.set(1, 1.18, 0.28);
    const b = malha(new THREE.SphereGeometry(0.022, 20, 14), mats.brilho, go, [0.02, 0.025, F + 0.012]); b.scale.z = 0.4;
    const b2 = malha(new THREE.SphereGeometry(0.009, 12, 8), mats.brilho, go, [-0.022, -0.035, F + 0.01]); b2.scale.z = 0.4;
  }
  const sobrancelhas = [-1, 1].map((s) => {
    const sg = grupo(gCabeca, [0.18 * s, 0.19, F]);
    // uma barra reta e arredondada, como nas referências
    malha(caixaRedonda(0.18, 0.046, 0.035, 0.022), mats.sobrancelha, sg);
    return sg;
  });
  // Bocas: o sorriso (m.boca) e as outras, trocadas por m.expressao.
  const boca = malha(new THREE.TorusGeometry(0.092, 0.024, 14, 40, PI), mats.boca, gCabeca, [0, -0.2, F + 0.002]);
  // covinhas: um gancho pequeno em cada ponta do sorriso, como na foto
  for (const sx of [-1, 1]) { const c = malha(new THREE.CapsuleGeometry(0.01, 0.012, 6, 12), mats.boca, boca, [sx * 0.104, -0.006, 0]); c.rotation.z = sx * PI / 3; } boca.rotation.z = PI;
  const meioDisco = new THREE.CircleGeometry(0.11, 28, PI, PI);
  const bocaRindo = grupo(gCabeca, [0, -0.19, F + 0.006]);
  malha(meioDisco, mats.bocaDentro, bocaRindo);
  const contorno = malha(new THREE.TorusGeometry(0.11, 0.018, 8, 28, PI), mats.boca, bocaRindo, [0, 0, 0.002]); contorno.rotation.z = PI;
  malha(caixaRedonda(0.22, 0.035, 0.03, 0.015), mats.boca, bocaRindo, [0, 0, 0.002]);
  const bocaO = malha(new THREE.TorusGeometry(0.045, 0.022, 10, 24), mats.boca, gCabeca, [0, -0.22, F + 0.005]);
  const bocaChoque = malha(caixaRedonda(0.12, 0.12, 0.03, 0.03), mats.bocaDentro, gCabeca, [0, -0.22, F]);
  const bocas = { boca, bocaRindo, bocaO, bocaChoque };
  const peito = grupo(g, [0, 1.08, 0.29]);

  // Sobrancelhas: [altura, inclinação]; inclinação positiva levanta o lado de dentro (cara triste).
  const EXPR = {
    feliz: { b: 'boca', y: 0.19, inc: 0 },
    neutro: { b: 'boca', y: 0.185, inc: 0, achata: true },
    rindo: { b: 'bocaRindo', y: 0.2, inc: 0 },
    surpreso: { b: 'bocaO', y: 0.21, inc: 0 },
    chocado: { b: 'bocaChoque', y: 0.2, inc: -0.08 },
    triste: { b: 'boca', y: 0.18, inc: 0.12, triste: true },
    bravo: { b: 'boca', y: 0.16, inc: -0.28, triste: true, achata: true },
  };
  let atual = EXPR.feliz;
  const expressao = (nome = 'feliz') => {
    const e = EXPR[nome] || EXPR.feliz; atual = e;
    for (const b of Object.values(bocas)) b.scale.set(1, 1, 1);
    for (const [k, b] of Object.entries(bocas)) b.visible = k === e.b;
    boca.rotation.z = e.triste ? 0 : PI;
    boca.position.y = e.triste ? -0.27 : -0.2;
    boca.children.forEach((c) => { c.visible = !e.triste && !e.achata; });
    boca.scale.set(1, e.achata ? 0.45 : 1, 1);
    sobrancelhas.forEach((s, i) => { s.position.y = e.y; s.rotation.z = (i === 0 ? 1 : -1) * e.inc; });
  };
  expressao('feliz');
  // piscar(k): 0 aberto, 1 fechado. Chame depois de expressao(), a cada quadro.
  const piscar = (k = 0) => { olhos.forEach((go) => { go.scale.y = Math.max(0.08, 1 - k); }); };
  // falar(k): a boca abre na fala (k de 0 a 1), dentro da expressão atual. Chame depois de expressao().
  const falar = (k = 0) => {
    if (k < 0.08) return;
    if (atual.b === 'boca' && !atual.triste) { boca.visible = false; bocaRindo.visible = true; bocaRindo.scale.set(1, 0.25 + 0.75 * k, 1); }
    else if (atual.b === 'boca') { boca.visible = false; bocaO.visible = true; bocaO.scale.set(1.1, 0.6 + 0.6 * k, 1); }
    else bocas[atual.b].scale.set(1, 0.7 + 0.6 * k, 1);
  };
  return { olhos, piscar, falar, g, pernaE, pernaD, bracoE, bracoD, gCabeca, boca, bocas, sobrancelhas, expressao, chave, peito, mats, caixaRedonda };
}
