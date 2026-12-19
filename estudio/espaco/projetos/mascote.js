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
    pele: mat('#D9A574', { roughness: 0.55 }), camisa: mat('#2563D0', { roughness: 0.55 }), calca: mat('#2A4A98', { roughness: 0.65 }),
    cabelo: mat('#5A2E14', { roughness: 0.55 }), tenis: mat('#18181C', { roughness: 0.5 }), olho: new THREE.MeshPhysicalMaterial({ color: '#07070A', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
    boca: basico('#5E1410'), bocaDentro: basico('#320A06'), brilho: basico('#FFFFFF'),
    sobrancelha: mat('#4A220C', { roughness: 0.6 }), ferramenta: mat('#C3C7CE', { roughness: 0.4, metalness: 0.5 }),
  };
  for (const k of ['camisa', 'calca', 'cabelo']) mats[k].emissive = new THREE.Color('#000000');
  mats.pele.emissive = new THREE.Color('#241208'); // um calor próprio: o rosto não fica cinza na sombra

  // Pernas curtas e grossas (quadril em y 0.62).
  const perna = (x) => {
    const p = grupo(g, [x, 0.62, 0]);
    malha(caixaRedonda(0.32, 0.54, 0.34, 0.15), mats.calca, p, [0, -0.25, 0]);
    malha(caixaRedonda(0.34, 0.16, 0.44, 0.08), mats.tenis, p, [0, -0.54, 0.05]);
    return p;
  };
  const pernaE = perna(-0.19), pernaD = perna(0.19);
  // Tronco: um bloco bem arredondado.
  malha(caixaRedonda(0.86, 0.82, 0.56, 0.2), mats.camisa, g, [0, 1.0, 0]);
  // Braços: manga azul, antebraço e uma mão redonda.
  const braco = (x) => {
    // braço comprido, encostado no tronco: manga azul até o cotovelo, antebraço grosso e uma mão de luva
    const b = grupo(g, [x, 1.28, 0]);
    malha(new THREE.CapsuleGeometry(0.13, 0.26, 10, 24), mats.camisa, b, [0, -0.15, 0]);
    malha(new THREE.CapsuleGeometry(0.112, 0.24, 10, 24), mats.pele, b, [0, -0.46, 0]);
    malha(caixaRedonda(0.25, 0.22, 0.25, 0.11), mats.pele, b, [0, -0.64, 0.01]);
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
  const gCabeca = grupo(g, [0, 1.76, 0]);
  const F = 0.405; // frente do rosto
  malha(caixaRedonda(0.88, 0.84, 0.8, 0.22), mats.pele, gCabeca);
  // Cabelo em duas camadas: a de cima e um rolo na frente, um pouco maiores que a cabeça.
  malha(caixaRedonda(0.92, 0.2, 0.84, 0.1), mats.cabelo, gCabeca, [0, 0.45, -0.02]);
  malha(caixaRedonda(0.94, 0.14, 0.2, 0.07), mats.cabelo, gCabeca, [0, 0.35, 0.34]);
  // Olhos grandes e brilhantes.
  for (const x of [-0.185, 0.185]) {
    const o = malha(new THREE.SphereGeometry(0.08, 40, 28), mats.olho, gCabeca, [x, 0.0, F - 0.012]); o.scale.set(1, 1.18, 0.28);
    const b = malha(new THREE.SphereGeometry(0.022, 20, 14), mats.brilho, gCabeca, [x + 0.02, 0.025, F + 0.012]); b.scale.z = 0.4;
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
  const expressao = (nome = 'feliz') => {
    const e = EXPR[nome] || EXPR.feliz;
    for (const [k, b] of Object.entries(bocas)) b.visible = k === e.b;
    boca.rotation.z = e.triste ? 0 : PI;
    boca.position.y = e.triste ? -0.27 : -0.2;
    boca.children.forEach((c) => { c.visible = !e.triste && !e.achata; });
    boca.scale.set(1, e.achata ? 0.45 : 1, 1);
    sobrancelhas.forEach((s, i) => { s.position.y = e.y; s.rotation.z = (i === 0 ? 1 : -1) * e.inc; });
  };
  expressao('feliz');
  return { g, pernaE, pernaD, bracoE, bracoD, gCabeca, boca, bocas, sobrancelhas, expressao, chave, peito, mats, caixaRedonda };
}
