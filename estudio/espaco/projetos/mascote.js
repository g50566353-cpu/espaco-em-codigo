// O mascote do canal: o personagem 3D do dono do canal (mascote_3d/Personagem.glb, feito no Blender), com
// cabeça quadrada arredondada, topete castanho, camiseta azul, calça marinho e sapatos grafite.
//
// O arquivo é carregado uma vez quando este módulo é importado (await no topo do módulo; o extra.js que importa
// este arquivo espera por ele). Cada peça do modelo está presa a um osso só, então as peças viram malhas comuns
// penduradas nos ossos: assim os olhos, as sobrancelhas e as bocas podem se mexer sozinhos.
//
// Uso: const m = criarMascote(THREE, kit, {}); scene.add(m.g);   (o segundo da mesma cena usa outroMascote)
// Altura total: cerca de 2,2 unidades com escala 1 (a mesma do mascote antigo, feito em código).
// Peças para animar, com o mesmo jeito do mascote antigo (rotação em volta da junta, nos eixos do personagem):
// m.pernaE, m.pernaD, m.bracoE (o do lado esquerdo da tela), m.bracoD, m.gCabeca. O que for colado nelas
// (m.bracoD.add(...)) fica nas medidas e nos eixos do mascote antigo. m.peito é o ponto da frente da camiseta.
// Expressões: m.expressao('feliz' | 'rindo' | 'surpreso' | 'chocado' | 'triste' | 'bravo' | 'neutro').
// Depois de expressao(), a cada quadro: m.piscar(k) (0 aberto, 1 fechado) e m.falar(k) (0 fechada, 1 aberta).
// m.mats tem pele, camisa, calca, cabelo, tenis (as cores podem ser trocadas, como no frio do vídeo de voar).
import { GLTFLoader } from '/motor3d/node_modules/three/examples/jsm/loaders/GLTFLoader.js';

const GLB = await new GLTFLoader().loadAsync(new URL('./mascote_3d/Personagem.glb', import.meta.url).href);

// um segundo mascote na mesma cena precisa do seu próprio arquivo: criarMascote(THREE, kit, { glb: await outroMascote() })
export const outroMascote = () => new GLTFLoader().loadAsync(new URL('./mascote_3d/Personagem.glb', import.meta.url).href);

const ALTURA = 2.2;          // altura do mascote antigo, em unidades da cena
const TOPO_GLB = 6.472;      // o topo do topete no arquivo
const SC = ALTURA / TOPO_GLB;

export function criarMascote(THREE, kit, op = {}) {
  const { grupo } = kit;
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

  // ---------- o modelo: ossos e peças ----------
  const modelo = (op.glb || GLB).scene;
  // (o GLTFLoader tira os pontos dos nomes: 'Braco.R' chega como 'BracoR')
  const nome = (n) => n.replace(/\./g, '');
  modelo.updateMatrixWorld(true);
  const osso = {};
  modelo.traverse((o) => { if (o.isBone) osso[nome(o.name)] = o; });
  // as cores do arquivo estão em luz linear; o estúdio desliga a gestão de cor, então elas viram cor de tela aqui
  const mats = {};
  const vistos = new Set();
  modelo.traverse((o) => {
    if (!o.isMesh || vistos.has(o.material)) return; vistos.add(o.material);
    const m = o.material;
    for (const k of ['color', 'emissive', 'sheenColor', 'specularColor', 'attenuationColor']) if (m[k] && m[k].isColor) m[k].convertLinearToSRGB();
    const n = m.name || '';
    if (n.startsWith('Pele')) mats.pele = m; else if (n.startsWith('Camiseta')) mats.camisa = m; else if (n.startsWith('Calça')) mats.calca = m;
    else if (n.startsWith('Cabelo')) mats.cabelo = m; else if (n.startsWith('Sapatos')) mats.tenis = m; else if (n.startsWith('Olhos')) mats.olho = m;
  });
  // um calor próprio na pele, para o rosto não ficar cinza na sombra (como no mascote antigo)
  if (mats.pele) mats.pele.emissive = new THREE.Color('#2A1608');
  // cada peça presa a um osso vira uma malha comum, filha desse osso, no mesmo lugar
  const pecas = {};
  const skinned = [];
  modelo.traverse((o) => { if (o.isSkinnedMesh) skinned.push(o); });
  for (const sm of skinned) {
    const si = sm.geometry.attributes.skinIndex, sw = sm.geometry.attributes.skinWeight;
    let j = si.getX(0), w = sw.getX(0);
    for (const [ji, wi] of [[si.getY(0), sw.getY(0)], [si.getZ(0), sw.getZ(0)], [si.getW(0), sw.getW(0)]]) if (wi > w) { j = ji; w = wi; }
    const b = sm.skeleton.bones[j];
    const local = sm.skeleton.boneInverses[j].clone().multiply(sm.bindMatrix);
    const me = new THREE.Mesh(sm.geometry, sm.material);
    me.name = nome(sm.name.replace(/^Peca_/, ''));
    local.decompose(me.position, me.quaternion, me.scale);
    sm.parent.remove(sm); b.add(me);
    pecas[me.name] = me;
  }
  // as bocas ficam nos ossos de expressão (no arquivo, os que não aparecem estão encolhidos)
  for (const n of ['Sorriso', 'Surpresa', 'Espanto', 'Tristeza']) osso[n].scale.set(1, 1, 1);
  modelo.updateMatrixWorld(true);

  // ---------- o rosto: olhos que piscam, sobrancelhas que mexem, bocas ----------
  const cab = osso.Cabeca;
  const centroEm = (pai, me) => { me.geometry.computeBoundingBox(); return pai.worldToLocal(me.localToWorld(me.geometry.boundingBox.getCenter(new THREE.Vector3()))); };
  // um pivô no centro de cada olho (com o seu brilho) e de cada sobrancelha, sem mudar o lugar das peças
  const pivo = (pai, centro, lista) => {
    const p = new THREE.Group(); p.position.copy(centro); pai.add(p); p.updateMatrixWorld(true);
    for (const me of lista) p.attach(me);
    return p;
  };
  const olhos = ['R', 'L'].map((s) => pivo(cab, centroEm(cab, pecas['Olho' + s]), [pecas['Olho' + s], pecas['Brilho' + s]]));
  // sobrancelhas: [0] é a do lado esquerdo da tela (x < 0), como no mascote antigo
  const sobrancelhas = ['R', 'L'].map((s) => pivo(cab, centroEm(cab, pecas['Sobrancelha' + s]), [pecas['Sobrancelha' + s]]));
  const ySob = sobrancelhas.map((p) => p.position.y);
  // as bocas do arquivo, cada uma num pivô no seu centro (para abrir na fala)
  const pivoBoca = (n) => pivo(cab, centroEm(cab, pecas[n]), [pecas[n]]);
  const bSorriso = pivoBoca('Sorriso'), bSurpresa = pivoBoca('Surpresa'), bEspanto = pivoBoca('Espanto'), bTristeza = pivoBoca('Tristeza');
  // No arquivo, só o sorriso está na superfície do rosto; as outras três ficam dentro da cabeça e sumiam.
  // Traz a frente de cada uma para a mesma profundidade da frente do sorriso (medida nos eixos da cabeça).
  const frenteBoca = (n) => { cab.updateWorldMatrix(true, true); const me = pecas[n], P = me.geometry.attributes.position, v = new THREE.Vector3(); let z = -Infinity; for (let i = 0; i < P.count; i++) z = Math.max(z, cab.worldToLocal(me.localToWorld(v.fromBufferAttribute(P, i))).z); return z; };
  const zFrente = frenteBoca('Sorriso'); for (const [b, n] of [[bSurpresa, 'Surpresa'], [bEspanto, 'Espanto'], [bTristeza, 'Tristeza']]) b.position.z += zFrente - frenteBoca(n);
  // a boca rindo (aberta, com dentes e língua), feita aqui, nas cores das bocas do arquivo
  const mBocaDentro = pecas.Espanto.material, mLabio = pecas.Sorriso.material;
  const bocaRindo = new THREE.Group(); bocaRindo.position.set(0, bSorriso.position.y + 0.1, bSorriso.position.z - 0.02); cab.add(bocaRindo);
  {
    const sh = new THREE.Shape(); sh.moveTo(-0.28, 0); sh.lineTo(0.28, 0);
    sh.absellipse(0, 0, 0.28, 0.26, 0, -PI, true);
    const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 32 });
    bocaRindo.add(new THREE.Mesh(ge, mBocaDentro));
    const lingua = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 12, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#E0606A', roughness: 0.5 }));
    lingua.position.set(0, -0.19, 0.03); lingua.rotation.x = PI / 2; lingua.scale.set(1.15, 1, 0.35); bocaRindo.add(lingua);
    const dentes = new THREE.Mesh(caixaRedonda(0.4, 0.07, 0.03, 0.02, 4), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.35 }));
    dentes.position.set(0, -0.045, 0.035); bocaRindo.add(dentes);
    const contorno = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 40, PI), mLabio);
    contorno.rotation.z = PI; contorno.scale.y = 0.93; contorno.position.z = 0.03; bocaRindo.add(contorno);
  }
  const bocas = { boca: bSorriso, bocaRindo, bocaO: bSurpresa, bocaChoque: bEspanto, bocaTriste: bTristeza };
  // m.boca era o sorriso de toro do mascote antigo; aqui é só um objeto que os extra.js podem zerar sem efeito
  const boca = new THREE.Object3D();

  // ---------- o grupo, nas medidas do mascote antigo ----------
  const g = grupo(null);
  const escala = grupo(g); escala.scale.setScalar(SC); escala.add(modelo);

  // ---------- as juntas: m.bracoD e cia., com a rotação nos eixos do personagem ----------
  // Cada junta é um objeto preso ao osso que desfaz a rotação de repouso do osso e a escala do modelo; a rotação
  // que o extra.js põe nele (junta.rotation) é aplicada ao osso a cada quadro, antes das matrizes do mundo.
  const juntas = [];
  const junta = (nomeOsso) => {
    const b = osso[nome(nomeOsso)], q0 = b.quaternion.clone();
    const j = new THREE.Object3D(); j.matrixAutoUpdate = false;
    j.matrix.compose(new THREE.Vector3(), q0.clone().invert(), new THREE.Vector3(1 / SC, 1 / SC, 1 / SC));
    b.add(j); juntas.push({ b, q0, j }); return j;
  };
  // o lado esquerdo da tela é o lado direito do personagem (ele olha para a câmera)
  const bracoE = junta('Braco.R'), bracoD = junta('Braco.L'), pernaE = junta('Coxa.R'), pernaD = junta('Coxa.L'), gCabeca = junta('Cabeca');
  const qR = new THREE.Quaternion();
  const aplicar = () => { for (const { b, q0, j } of juntas) { qR.setFromEuler(j.rotation); b.quaternion.copy(qR).multiply(q0); } };
  const atualizar = g.updateMatrixWorld.bind(g);
  g.updateMatrixWorld = (force) => { aplicar(); atualizar(force); };
  const peito = grupo(g, [0, 1.06, 0.245]);

  // Sobrancelhas: [altura, inclinação]; inclinação positiva levanta o lado de dentro (cara triste).
  // Altura em unidades do mascote antigo, em volta de 0.19 (o lugar de repouso do arquivo).
  const EXPR = {
    feliz: { b: 'boca', y: 0.19, inc: 0 },
    neutro: { b: 'boca', y: 0.185, inc: 0, achata: true },
    rindo: { b: 'bocaRindo', y: 0.2, inc: 0 },
    surpreso: { b: 'bocaO', y: 0.215, inc: 0 },
    chocado: { b: 'bocaChoque', y: 0.21, inc: -0.06 },
    triste: { b: 'bocaTriste', y: 0.18, inc: 0.16 },
    bravo: { b: 'bocaTriste', y: 0.165, inc: -0.3, achata: true },
  };
  const DY = 2.27;   // unidades do arquivo por unidade do mascote antigo, na cabeça
  let atual = EXPR.feliz;
  const expressao = (nome = 'feliz') => {
    const e = EXPR[nome] || EXPR.feliz; atual = e;
    for (const [k, b] of Object.entries(bocas)) { b.visible = k === e.b; b.scale.set(1, 1, 1); }
    if (e.achata) bocas[e.b].scale.set(1, 0.55, 1);
    sobrancelhas.forEach((s, i) => { s.position.y = ySob[i] + (e.y - 0.19) * DY; s.rotation.z = (i === 0 ? 1 : -1) * e.inc; });
  };
  expressao('feliz');
  const piscar = (k = 0) => { olhos.forEach((go) => { go.scale.y = Math.max(0.08, 1 - k); }); };
  const falar = (k = 0) => {
    if (k < 0.08) return;
    if (atual.b === 'boca') { bSorriso.visible = false; bocaRindo.visible = true; bocaRindo.scale.set(1, 0.3 + 0.7 * k, 1); }
    else if (atual.b === 'bocaTriste') { bTristeza.visible = false; bSurpresa.visible = true; bSurpresa.scale.set(1.1, 0.6 + 0.6 * k, 1); }
    else bocas[atual.b].scale.set(1, 0.7 + 0.6 * k, 1);
  };

  return { olhos, piscar, falar, g, pernaE, pernaD, bracoE, bracoD, gCabeca, boca, bocas, sobrancelhas, expressao, chave: null, peito, mats, caixaRedonda, ossos: osso };
}
