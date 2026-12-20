// Carregador do pacote Vila Coral 3D (os 209 GLBs de Modelos/): o elenco fixo de todo vídeo.
//
// Uso, no topo de um extra.js (o await no topo do módulo funciona, o video.js importa com await):
//   import { carregarVila } from '../vila_coral_3d/vila.js';
//   const aviao = await carregarVila(THREE, '091-aviao', { altura: 12, eixo: 'z' });
//   scene.add(aviao.g);
// O modelo vem em unidades próprias (a pessoa tem uns 6,5 de altura). `altura` e `comprimento` escolhem a escala
// final, em unidades da cena; o pé do modelo (a base da caixa dele) fica em y = 0.
// As cores do glTF são lineares e o index.html desliga a gestão de cor, então elas são convertidas aqui à mão.
// Animações: `v.animar('Andar', t)` põe o clipe no tempo t (em segundos, em laço) sem precisar de relógio.
import { GLTFLoader } from '/motor3d/node_modules/three/examples/jsm/loaders/GLTFLoader.js';

const base = new URL('./Modelos/', import.meta.url).href;

export async function carregarVila(THREE, arquivo, op = {}) {
  const gltf = await new GLTFLoader().loadAsync(base + arquivo + '.glb');
  const raiz = gltf.scene;
  const mats = new Set();
  raiz.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    for (const m of [].concat(o.material)) mats.add(m);
  });
  for (const m of mats) {
    for (const k of ['color', 'emissive', 'sheenColor', 'specularColor', 'attenuationColor']) if (m[k] && m[k].isColor) m[k].convertLinearToSRGB();
  }
  const caixa = new THREE.Box3().setFromObject(raiz);
  const tam = caixa.getSize(new THREE.Vector3());
  let s = 1;
  if (op.altura) s = op.altura / tam.y;
  else if (op.comprimento) s = op.comprimento / Math.max(tam.x, tam.z);
  else if (op.escala) s = op.escala;
  const g = new THREE.Group();
  g.add(raiz);
  raiz.position.set(-(caixa.min.x + caixa.max.x) / 2, -caixa.min.y, -(caixa.min.z + caixa.max.z) / 2);
  g.scale.setScalar(s);
  const mixer = gltf.animations.length ? new THREE.AnimationMixer(raiz) : null;
  const clipes = Object.fromEntries(gltf.animations.map((a) => [a.name, a]));
  let atual = null;
  const animar = (nome, t) => {
    if (!mixer || !clipes[nome]) return;
    if (atual !== nome) { mixer.stopAllAction(); mixer.clipAction(clipes[nome]).play(); atual = nome; }
    mixer.setTime(((t % clipes[nome].duration) + clipes[nome].duration) % clipes[nome].duration);
  };
  const peca = (nome) => raiz.getObjectByName(nome.replace(/\./g, ''));
  return { g, raiz, escala: s, tam, caixa, mats: [...mats], mixer, clipes, animar, peca, gltf };
}
