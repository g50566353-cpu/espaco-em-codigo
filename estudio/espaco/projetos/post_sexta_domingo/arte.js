// A arte do aviso "vídeos às sextas e aos domingos": o protagonista da Vila Coral entre duas folhas de calendário,
// uma para cada dia, com o botão de tocar. O balão de fala está no arte.html.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '/motor3d/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { kit } from '../como_carro/fabrica.js';

THREE.ColorManagement.enabled = false; // como no estúdio: a cor do design é a cor da tela
try {
  const { criarMascote } = await import('../mascote.js');
  await document.fonts.load("900 200px Outfit"); await document.fonts.load("700 60px Outfit");
  const L = 1080, PI = Math.PI, r = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(devicePixelRatio); r.setSize(L, L, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const cena = new THREE.Scene(); cena.background = new THREE.Color('#4A37C9');
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 100); cam.position.set(0, 2.1, 11.6); cam.lookAt(0, 2.0, 0);
  cena.add(new THREE.HemisphereLight('#FFFFFF', '#B9A6FF', 1.75));
  const sol = new THREE.DirectionalLight('#FFF3DC', 2.1); sol.position.set(-3.5, 7.5, 7); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.radius = 6; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 6, bottom: -3, near: 1, far: 25 }); cena.add(sol);

  const k = kit(THREE), { mat, malha, tela, grupo, basico } = k;
  const bloco = (w, h, d, raio) => new RoundedBoxGeometry(w, h, d, 6, raio);

  // o cenário da série: parede roxa, faixa verde-água e piso amarelo
  malha(new THREE.PlaneGeometry(40, 20), mat('#5340DB'), cena, [0, 5, -2.2]);
  malha(new THREE.BoxGeometry(40, 0.13, 0.1), mat('#16B5A4'), cena, [0, 1.15, -2.15]);
  const piso = malha(new THREE.PlaneGeometry(40, 14), mat('#FFC21C'), cena, [0, 0, 4.6]); piso.rotation.x = -PI / 2;
  malha(new THREE.BoxGeometry(40, 0.16, 0.2), mat('#FFFFFF'), cena, [0, 0.08, -2.0]);

  // as duas folhas de calendário, uma de cada lado
  const LARG = 1.72, ALT = 1.9, PX = 900;
  const folha = (dia, cor, x, giro) => {
    const cal = grupo(cena, [x, 0.95, -0.55]); cal.rotation.y = giro;
    malha(bloco(LARG + 0.14, ALT + 0.14, 0.22, 0.11), mat('#FFFFFF', { roughness: 0.5 }), cal, [0, ALT / 2, 0]);
    const desenho = tela(Math.round(LARG * PX), Math.round(ALT * PX), (g, w, h) => {
      const alto = h * 0.42; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
      g.fillStyle = cor; g.beginPath(); g.roundRect(0, 0, w, alto, [60, 60, 0, 0]); g.fill();
      g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '-4px';
      let t = 420; do { g.font = `900 ${t}px Outfit`; t -= 4; } while (g.measureText(dia).width > w - 130); g.fillText(dia, w / 2, alto * 0.6);
      const m = 80, tx = m, ty = alto + m, tw = w - 2 * m, th = h - alto - 2 * m, dg = g.createLinearGradient(tx, ty, tx + tw, ty + th);
      dg.addColorStop(0, '#2A1C97'); dg.addColorStop(1, '#17104F'); g.fillStyle = dg; g.beginPath(); g.roundRect(tx, ty, tw, th, 60); g.fill();
      const cx = w / 2, cy = ty + th / 2, R = th * 0.33; g.fillStyle = '#FFC21C'; g.beginPath(); g.arc(cx, cy, R, 0, 2 * PI); g.fill();
      g.fillStyle = g.strokeStyle = '#17104F'; g.lineJoin = 'round'; g.lineWidth = 36; g.beginPath(); g.moveTo(cx - R * 0.27, cy - R * 0.42); g.lineTo(cx + R * 0.5, cy); g.lineTo(cx - R * 0.27, cy + R * 0.42); g.closePath(); g.fill(); g.stroke();
    });
    desenho.anisotropy = r.capabilities.getMaxAnisotropy();
    malha(new THREE.PlaneGeometry(LARG, ALT), basico('#FFFFFF', { map: desenho }), cal, [0, ALT / 2, 0.115]);
    for (const a of [-0.55, 0.55]) { const o = malha(new THREE.TorusGeometry(0.14, 0.042, 20, 60), mat('#FFC21C', { roughness: 0.35 }), cal, [a, ALT + 0.09, 0]); o.rotation.y = PI / 2; }
  };
  folha('SEXTA', '#0E9E8E', -1.52, 0.12); folha('DOMINGO', '#E8371F', 1.52, -0.12);

  // o protagonista, falando e mostrando os dois dias
  const m = criarMascote(THREE, k, {}); cena.add(m.g); m.g.position.set(0, 0, 1.15); m.g.scale.setScalar(1.08);
  for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
  m.expressao('rindo'); m.piscar(0); m.falar(1);
  m.bracoD.rotation.set(-0.25, 0, 1.0); m.bracoE.rotation.set(-0.25, 0, -1.0); m.gCabeca.rotation.set(-0.06, 0, 0.04); m.pernaE.rotation.z = -0.06; m.pernaD.rotation.z = 0.06;

  cena.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = !(o.material.isMeshBasicMaterial); } });
  r.render(cena, cam); r.render(cena, cam);
  window.__pronto = true;
} catch (e) { window.__erro = String(e.stack || e); console.error(window.__erro); }
