// A arte da thumbnail: a rua no escuro, só a casa do painel acesa, e o mascote com a lâmpada de LED na mão.
import { kit } from '../../como_carro/fabrica.js';
import { criarMascote } from '../../mascote.js?thumbnail'; // cópia própria do módulo: a do vídeo já usou o modelo dela
import { criarLampada } from '../../como_feita_lampada_led/pecas.js';

export async function arte() {
  const { THREE, scene, camera } = window.__mundo, PI = Math.PI, L = 1280, A = 720;
  window.__desenhar(383.2);
  scene.traverse((o) => { if (['mascote', 'dora', 'lua'].includes(o.userData.corpo) || (o.isMesh && o.geometry.type === 'CircleGeometry' && o.material.opacity === 0.28)) o.visible = false; });
  const quadro = document.createElement('div'); quadro.style.cssText = `position:fixed;inset:0;width:${L}px;height:${A}px;z-index:99999;overflow:hidden;background:#000`;
  const c = document.createElement('canvas'); c.style.cssText = `position:absolute;inset:0;width:${L}px;height:${A}px`; quadro.append(c); document.body.append(quadro);
  const r = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true });
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(2); r.setSize(L, A, false); r.autoClear = false;

  // o fundo: a casa inteira à direita, com céu livre em cima para o texto
  const fundo = new THREE.PerspectiveCamera(27.5, L / A, 0.5, 900); fundo.position.set(-3.0, 4.6, 27); fundo.lookAt(-3.0, 5.35, 0);
  // os vizinhos estão sem luz: ficam bem mais escuros do que a casa do painel
  scene.traverse((o) => { if (/^viz/.test(o.userData.corpo || '')) o.traverse((q) => { if (q.isMesh) q.material = [].concat(q.material).map((x) => { const n = x.clone(); n.color?.multiplyScalar(0.42); n.emissiveIntensity = 0; return n; })[0]; }); });
  r.clear(); r.render(scene, fundo);

  // a frente: o mascote e a lâmpada, com a luz quente da própria lâmpada
  const f = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, L / A, 0.1, 100); cam.position.set(0, 1.9, 9); cam.lookAt(0, 1.9, 0);
  f.environment = scene.environment; f.add(new THREE.HemisphereLight('#FFFFFF', '#8C7BE0', 1.25));
  const luz = new THREE.DirectionalLight('#FFE9B8', 1.9); luz.position.set(4, 4.5, 6); f.add(luz);
  const recorte = new THREE.DirectionalLight('#7FB6FF', 1.4); recorte.position.set(-6, 4, -4); f.add(recorte);
  const k = kit(THREE), m = criarMascote(THREE, k, {}); f.add(m.g); m.g.position.set(-2.2, -0.8, 0); m.g.rotation.y = 0.2; m.g.scale.setScalar(1.75);
  m.expressao('rindo'); m.piscar(0); m.falar(1); m.bracoD.rotation.set(-0.35, 0, 2.5); m.bracoE.rotation.z = -0.35; m.gCabeca.rotation.set(-0.04, 0.12, 0.05);
  const lamp = criarLampada(k, f); lamp.g.scale.setScalar(0.31); lamp.g.position.set(-0.79, 2.5, 0.35); lamp.g.rotation.z = -0.12; lamp.acende(1);
  f.traverse((o) => { if (o.isMesh) for (const q of [].concat(o.material)) if (q.isMeshStandardMaterial) q.envMapIntensity = 0.36; });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.radial([[0, 'rgba(255,240,180,0.95)'], [0.3, 'rgba(255,214,90,0.45)'], [0.65, 'rgba(255,190,60,0.12)'], [1, 'rgba(255,190,60,0)']]), transparent: true, depthWrite: false })); halo.position.set(-0.78, 3.2, -1.2); halo.scale.setScalar(4.2); f.add(halo);
  r.clearDepth(); r.render(f, cam);

  await document.fonts.load('900 100px Outfit');
  const t = document.createElement('div'); t.style.cssText = 'position:absolute;right:36px;top:22px;text-align:right;font-family:Outfit,sans-serif;font-weight:900;line-height:1.08;letter-spacing:-3px;paint-order:stroke fill;-webkit-text-stroke:22px #10133F;text-shadow:0 10px 0 #10133F';
  t.innerHTML = '<div style="font-size:130px;color:#FFD21F">APAGÃO?</div><div style="font-size:122px;color:#fff">AQUI NÃO!</div>'; quadro.append(t);
}
