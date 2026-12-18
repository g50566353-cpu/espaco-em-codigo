// O mascote do canal (cabeça quadrada, topete marrom, camisa azul, chave inglesa), feito em código para
// qualquer extra.js. Mesmo desenho do vídeo do micro-ondas. Altura total: 2,6 unidades com escala 1.
//
// Uso: const m = criarMascote(THREE, kit, { chave: true }); scene.add(m.g);
// Peças para animar: m.pernaE, m.pernaD, m.bracoE (o da chave, lado esquerdo da tela), m.bracoD,
// m.gCabeca, m.boca, m.peito (o ponto do peito, para colar coisas), m.mats (os materiais).
export function criarMascote(THREE, kit, op = {}) {
  const { mat, basico, malha, grupo } = kit;
  const PI = Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const caixaRedonda = (w, h, d, r, seg = 6) => {
    const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    const iw = w / 2 - r, ih = h / 2 - r, id = d / 2 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); c.set(clamp(v.x, -iw, iw), clamp(v.y, -ih, ih), clamp(v.z, -id, id));
      v.sub(c); if (v.lengthSq() > 1e-9) v.normalize().multiplyScalar(r); c.add(v); p.setXYZ(i, c.x, c.y, c.z);
    }
    g.computeVertexNormals(); return g;
  };
  const g = grupo(null);
  const mats = {
    pele: mat('#EBC9A2', { roughness: 0.55 }), camisa: mat('#3A7BD5', { roughness: 0.6 }), calca: mat('#26324A', { roughness: 0.7 }),
    cabelo: mat('#5A3418', { roughness: 0.6 }), tenis: mat('#1E2228', { roughness: 0.6 }), olho: mat('#0B0C10', { roughness: 0.15 }),
    boca: basico('#8E1F25'), brilho: basico('#FFFFFF'), ferramenta: mat('#C3C7CE', { roughness: 0.4, metalness: 0.5 }),
  };
  for (const k of ['pele', 'camisa', 'calca', 'cabelo']) mats[k].emissive = new THREE.Color('#000000');
  const perna = (x) => { const p = grupo(g, [x, 0.95, 0]); malha(caixaRedonda(0.26, 0.85, 0.28, 0.08), mats.calca, p, [0, -0.45, 0]); malha(caixaRedonda(0.28, 0.12, 0.38, 0.05), mats.tenis, p, [0, -0.89, 0.05]); return p; };
  const pernaE = perna(-0.16), pernaD = perna(0.16);
  malha(caixaRedonda(0.78, 0.86, 0.46, 0.14), mats.camisa, g, [0, 1.38, 0]);
  const braco = (x) => {
    const b = grupo(g, [x, 1.7, 0]);
    malha(caixaRedonda(0.2, 0.42, 0.22, 0.08), mats.camisa, b, [0, -0.17, 0]);
    malha(caixaRedonda(0.17, 0.34, 0.18, 0.07), mats.pele, b, [0, -0.5, 0]);
    malha(caixaRedonda(0.2, 0.18, 0.2, 0.08), mats.pele, b, [0, -0.72, 0]);
    return b;
  };
  const bracoE = braco(-0.5), bracoD = braco(0.5);
  let chave = null;
  if (op.chave) {
    chave = grupo(bracoE, [0, -0.74, 0.1]); chave.rotation.x = 0.75;
    malha(caixaRedonda(0.07, 0.6, 0.04, 0.02), mats.ferramenta, chave, [0, 0.33, 0]);
    const bc = malha(new THREE.TorusGeometry(0.09, 0.035, 10, 24, 1.6 * PI), mats.ferramenta, chave, [0, 0.7, 0]); bc.rotation.z = -0.3 * PI;
  }
  const gCabeca = grupo(g, [0, 2.16, 0]); gCabeca.scale.setScalar(1.15);
  malha(caixaRedonda(0.62, 0.56, 0.56, 0.12), mats.pele, gCabeca);
  malha(caixaRedonda(0.66, 0.17, 0.6, 0.07), mats.cabelo, gCabeca, [0, 0.31, -0.01]);
  for (const x of [-0.13, 0.13]) {
    const o = malha(new THREE.SphereGeometry(0.065, 20, 14), mats.olho, gCabeca, [x, 0.03, 0.27]); o.scale.set(1, 1.1, 0.55);
    malha(new THREE.SphereGeometry(0.018, 10, 8), mats.brilho, gCabeca, [x + 0.02, 0.06, 0.305]);
    malha(caixaRedonda(0.13, 0.03, 0.03, 0.01), mats.cabelo, gCabeca, [x, 0.15, 0.285]);
  }
  const boca = malha(new THREE.TorusGeometry(0.065, 0.014, 8, 20, PI), mats.boca, gCabeca, [0, -0.11, 0.282]); boca.rotation.z = PI;
  const peito = grupo(g, [0, 1.5, 0.24]);
  return { g, pernaE, pernaD, bracoE, bracoD, gCabeca, boca, chave, peito, mats, caixaRedonda };
}
