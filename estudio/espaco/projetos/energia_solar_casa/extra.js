// "Do Sol até a lâmpada": o palco (a rua e a casa cortada), a luz do dia e da noite, o mascote e as ferramentas que os capítulos usam.
// Cada capítulo mora em capitulos/<letra>.js e devolve { desenhar(t) }. Tudo é função de t (os quadros saem em qualquer ordem).
//
// Os mergulhos (fábrica, célula, inversor, bateria, LED) ficam em estúdios bem longe da casa, no eixo x (ESTACAO).
// Só aparece o estúdio perto da câmera: por isso uma estação nunca entra no quadro da outra.
import { kit } from '../como_carro/fabrica.js';
import { CASA, COR, criarCasa, criarFios, criarRua, criarEstudio, criarFio, criarPainel, criarInversor, criarBateria, criarInterruptor } from './casa.js';
import { bloco } from '../como_feita_tv/fabrica.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as AUX from '../como_feita_lampada_led/pecas.js';
import * as THREE_ from 'three';
import A from './capitulos/a.js';
import B from './capitulos/b.js';
import C from './capitulos/c.js';
import D from './capitulos/d.js';
import E from './capitulos/e.js';
import F from './capitulos/f.js';
import G from './capitulos/g.js';
import H from './capitulos/h.js';
import I from './capitulos/i.js';
import J from './capitulos/j.js';

// as pessoas do pacote têm 6,5 unidades de altura; a caixa delas sai menor do que elas são
const GENTE = (altura) => ({ escala: altura / 6.5 }), va = (n, o) => carregarVila(THREE_, n, o);
const NOMES_VILA = {
  sofa: ['099-sofa-turquesa', { comprimento: 2.3 }], tv: ['133-televisor', { altura: 0.95 }], gel: ['104-geladeira', { altura: 1.75 }], mesa: ['129-mesa-de-centro', { comprimento: 1.1 }], planta: ['109-vaso-de-planta', { altura: 0.95 }],
  viz1: ['034-casa-brasileira', { altura: 6.2 }], viz2: ['037-sobrado', { altura: 8.4 }], viz3: ['032-casa-simples', { altura: 5.4 }], viz4: ['035-casa-de-praia', { altura: 6.4 }],
  poste: ['164-poste-de-iluminacao', { altura: 6.4 }], rede: ['165-rede-eletrica', { altura: 7.2 }], arvore: ['059-arvore-frondosa', { altura: 5.2 }], arbusto: ['072-arbusto', { altura: 1.0 }], carro: ['080-carro-popular', { comprimento: 4.0 }],
  sol: ['077-sol', { altura: 14 }], sol2: ['077-sol', { altura: 5.4 }], lua: ['078-lua', { altura: 9 }], nuvem: ['076-nuvem', { comprimento: 6.5 }], celular: ['130-celular', { altura: 2.4 }], chuveiro: ['110-chuveiro', { altura: 3.6 }],
  leo: ['012-leo-mecanico', GENTE(1.75)], taina: ['015-taina-engenheira', GENTE(1.75)], dora: ['023-dora-aposentada', GENTE(1.6)], gato: ['181-gato', { altura: 0.55 }], sol3: ['077-sol', { altura: 2.4 }], lua3: ['078-lua', { altura: 2.4 }],
};
const VILA = Object.fromEntries(await Promise.all(Object.entries(NOMES_VILA).map(async ([k, [n, o]]) => [k, await va(n, o)])));
export const ESTACAO = { SOL: 100, QUARTZO: 160, CADINHO: 220, FATIAS: 280, CARTAO: 340, CELULA: 400, SERIE: 460, LINGUAS: 520, CHAVES: 580, IONS: 640, MORRO: 700, CICLO: 760, DRIVER: 820, CONTRARIO: 880, CORES: 940, CONTA: 1000 };

export function montar({ THREE, scene, camera, tempo, registrar }) {
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (t, a, b) => clamp((t - a) / (b - a)), CS = CURVAS.suave, ease = (t, a, b) => CS(entre(t, a, b)), lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.25, dout = 0.3) => CS(entre(t, a - din, a)) * (1 - CS(entre(t, b, b + dout)));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const kt = kit(THREE), { mat, basico, malha, caixa, tela, radial, grupo } = kt;
  // T('A1:apagou') = o instante da palavra; guardado, porque é chamado a cada quadro
  const memo = {}, T = (n) => (memo[n] ??= tempo(n, 'extra'));
  // trilha([[t, v], ...]): valor suave entre marcos
  const trilha = (t, m) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t < m[i][0]) return lerp(m[i - 1][1], m[i][1], ease(t, m[i - 1][0], m[i][0])); return m[m.length - 1][1]; };

  // ---------- céu e luz: noite de 0 a 1, nublado de 0 a 1 ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; }); scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.2; });
  scene.background = new THREE.Color('#A9DCFF'); scene.fog = null;
  const hemi = new THREE.HemisphereLight(0xEFF3FF, 0xC9BFAE, 0.98); scene.add(hemi); const solL = new THREE.DirectionalLight(0xFFF3DC, 1.18); solL.position.set(-40, 90, 70); scene.add(solL); const contra = new THREE.DirectionalLight(0xBFDFFF, 0.3); contra.position.set(60, 60, -40); scene.add(contra);
  const amb = tela(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#DDEBF7'); gr.addColorStop(0.5, '#9DB2C6'); gr.addColorStop(1, '#6E7B88'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 8, 34, 44, 10); }); amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  const uC = { uN: { value: 0 }, uG: { value: 0 }, uP: { value: 0 } }, ceu = malha(new THREE.SphereGeometry(420, 32, 24), new THREE.ShaderMaterial({ uniforms: uC, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uN, uG, uP; varying vec3 vP; float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); } void main(){ float y = clamp(vP.y * 2.2, 0.0, 1.0); vec3 dia = mix(vec3(0.80, 0.94, 1.0), vec3(0.16, 0.52, 0.93), pow(y, 0.6)); vec3 noi = mix(vec3(0.20, 0.26, 0.62), vec3(0.05, 0.07, 0.27), pow(y, 0.7)); vec3 por = mix(vec3(1.0, 0.62, 0.30), vec3(0.45, 0.28, 0.62), pow(y, 0.6)); vec3 cin = mix(vec3(0.82, 0.86, 0.92), vec3(0.55, 0.63, 0.76), y); vec3 c = mix(mix(dia, cin, uG), noi, uN); c = mix(c, por, uP); vec3 q = floor(vP * 130.0); float e = step(0.9965, h(q)); vec3 f = fract(vP * 130.0) - 0.5; c += e * smoothstep(0.42, 0.1, length(f)) * uN * step(0.02, vP.y) * 0.9; gl_FragColor = vec4(c, 1.0); }' }), scene); ceu.renderOrder = -10;

  // ---------- brilhos, estouros e plaquinhas (renovados a cada quadro) ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]), texHalo = radial([[0, 'rgba(255,255,255,0.95)'], [0.25, 'rgba(255,255,255,0.55)'], [0.6, 'rgba(255,255,255,0.16)'], [1, 'rgba(255,255,255,0)']]);
  const texEstrela = tela(64, 64, (g) => { g.translate(32, 32); g.fillStyle = '#FFFFFF'; for (const a of [0, PI / 2, PI / 4, -PI / 4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -4); g.lineTo(31, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore(); } });
  const texRaios = tela(512, 512, (g) => { g.translate(256, 256); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * PI / 6); const gr = g.createLinearGradient(130, 0, 250, 0); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.roundRect(135, i % 2 ? -7 : -11, i % 2 ? 70 : 112, i % 2 ? 14 : 22, 8); g.fill(); g.restore(); } });
  const sprite = (tex, cor, op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, fog: false, ...op })); s.visible = false; scene.add(s); return s; };
  const estrelas = Array.from({ length: 30 }, () => { const s = sprite(texEstrela, '#FFFFFF', { depthTest: false }); s.renderOrder = 15; return s; }); let nEst = 0;
  const estoura = (t, t0, p, raio, cor = '#FFFFFF', n = 8, tam = 0.5) => { const u = entre(t, t0, t0 + 0.5); if (u <= 0 || u >= 1) return; for (let i = 0; i < n && nEst < estrelas.length; i++) { const s = estrelas[nEst++], a = (i / n) * 2 * PI + 0.4; s.visible = true; s.material.color.set(cor); s.material.opacity = 1 - u * u; s.position.set(p.x + Math.cos(a) * raio * Math.sqrt(u), p.y + Math.sin(a) * raio * Math.sqrt(u), p.z + 0.1); s.scale.setScalar(tam * (1 - 0.6 * u)); } };
  const luzes = Array.from({ length: 14 }, () => ({ h: sprite(texHalo, '#FFFFFF'), r: sprite(texRaios, '#FFFFFF') })); let nLuz = 0;
  const brilha = (p, tam, cor, a, t = 0, raios = 1) => { if (a <= 0.01 || nLuz >= luzes.length) return; const l = luzes[nLuz++]; l.h.visible = true; l.h.position.copy(p); l.h.scale.setScalar(tam); l.h.material.color.set(cor); l.h.material.opacity = 0.85 * Math.min(1, a); if (raios) { l.r.visible = true; l.r.position.set(p.x, p.y, p.z + 0.02); l.r.scale.setScalar(tam * raios * (0.92 + 0.03 * Math.sin(t * 6))); l.r.material.color.set(cor); l.r.material.opacity = Math.min(1, a); l.r.material.rotation = 0.15 * t; } };
  // uma plaquinha por vez na tela: por(texto, posição, 0 a 1, altura em metros)
  const placas = Array.from({ length: 3 }, () => { const cv = document.createElement('canvas'); cv.width = 768; cv.height = 170; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv), s = sprite(tx, '#FFFFFF', { depthTest: false }); s.renderOrder = 20; return { g, tx, s, antes: null, w: 512 }; }); let nPl = 0;
  const placa = (texto, p, k, alt = 0.7) => { if (k <= 0.01 || nPl >= placas.length) return; const q = placas[nPl++]; if (texto !== q.antes) { q.antes = texto; const g = q.g; g.clearRect(0, 0, 768, 170); g.font = '900 112px Arial, sans-serif'; const w = Math.min(752, Math.max(220, g.measureText(texto).width + 90)); g.fillStyle = '#17205E'; g.beginPath(); g.roundRect(384 - w / 2, 8, w, 154, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = '#FFC22E'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.fillText(texto, 384, 92, 660); q.tx.needsUpdate = true; } q.s.visible = true; q.s.position.copy(p); q.s.scale.set(alt * k * 768 / 170, alt * k, 1); };
  // setas grossas de desenho, deitadas no plano da tela
  const formaSeta = (L, e, c) => { const s = new THREE.Shape(); s.moveTo(-L / 2, -e / 2); s.lineTo(L / 2 - c, -e / 2); s.lineTo(L / 2 - c, -c * 0.8); s.lineTo(L / 2, 0); s.lineTo(L / 2 - c, c * 0.8); s.lineTo(L / 2 - c, e / 2); s.lineTo(-L / 2, e / 2); s.closePath(); return s; };
  const seta = (pai, cor, L = 1.4, e = 0.22, c = 0.42) => malha(new THREE.ExtrudeGeometry(formaSeta(L, e, c), { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), mat(cor, { roughness: 0.4, emissive: new THREE.Color(cor), emissiveIntensity: 0.35 }), pai);
  // bolinhas com carinha: elétron (amarelo) e íon (verde)
  const bolinha = (pai, cor, r = 0.24, cara = true) => { const e = grupo(pai); malha(new THREE.SphereGeometry(r, 26, 18), mat(cor, { roughness: 0.35, emissive: new THREE.Color(cor), emissiveIntensity: 0.22 }), e); if (cara) { for (const q of [-1, 1]) malha(new THREE.SphereGeometry(r * 0.2, 12, 10), mat('#1B2140'), e, [q * r * 0.36, r * 0.22, r * 0.87]); malha(new THREE.TorusGeometry(r * 0.3, r * 0.06, 6, 18, PI), mat('#1B2140'), e, [0, -r * 0.12, r * 0.94]).rotation.z = PI; } return e; };
  // o fóton: uma ondinha dourada com ponta, que aponta para onde anda (o eixo x)
  const geoOnda = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 33 }, (_, i) => V(-0.8 + i / 32 * 1.1, 0.13 * Math.sin(i / 32 * 5 * PI), 0))), 70, 0.055, 9), geoPonta = new THREE.ConeGeometry(0.16, 0.3, 20);
  const foton = (pai, cor = '#FFD23E') => { const g = grupo(pai), m = basico(cor); malha(geoOnda, m, g); malha(geoPonta, m, g, [0.44, 0, 0]).rotation.z = -PI / 2; g.mCor = m; return g; };

  // ---------- a rua, a casa e os vizinhos ----------
  const mundo = grupo(scene); criarRua(kt, mundo); const casa = criarCasa(kt, mundo), fios = criarFios(kt, mundo), P = VILA;
  const por = (v, x, y, z, ry = 0) => { v.g.position.set(x, y, z); v.g.rotation.y = ry; mundo.add(v.g); return v; };
  por(P.sofa, -4.3, 0.15, -2.2, 0.0); por(P.tv, -0.55, 0.83, -3.2, 0); { const g = grupo(mundo); caixa(-1.35, 0.25, 0.15, 0.82, -3.5, -2.9, mat('#7A4BD8', { roughness: 0.5 }), g); caixa(-1.3, 0.2, 0.25, 0.72, -2.9, -2.87, mat('#9A6BF2', { roughness: 0.5 }), g); } por(P.gel, 1.6, 0.15, -2.9, 0); por(P.mesa, -3.4, 0.15, -0.75, 0); por(P.planta, -6.0, 0.15, -2.9, 0); por(P.gato, -3.9, 0.15, -0.2, -0.5);
  por(P.viz1, -20, 0, -4, 0.15); por(P.viz2, 21, 0, -4.5, -0.15); por(P.viz3, -37, 0, -3, 0.2); por(P.viz4, 38, 0, -4, -0.2);
  const clone = (v, x, z, ry) => { const g = v.g.clone(); g.position.set(x, 0, z); g.rotation.y = ry; mundo.add(g); return g; }; clone(P.viz3, 7, -24, 0.05); clone(P.viz2, -11, -25, 0.1); clone(P.viz4, -30, -26, 0.2); clone(P.viz1, 26, -26, -0.2);
  por(P.rede, 10.2, 0, 1.2, PI / 2); por(P.poste, -9.6, 0, 4.2, 0); const postes = [P.poste.g, clone(P.poste, 25, 4.2, 0), clone(P.poste, -27, 4.2, 0)]; por(P.arvore, -11.2, 0, -5.5); clone(P.arvore, 13.6, -8, 1); clone(P.arvore, -29, -11, 2); clone(P.arvore, 31, -10, 0.5); por(P.arbusto, -7.4, 0, 1.6); clone(P.arbusto, 7.6, 1.8, 1); clone(P.arbusto, 3.6, 2.6, 2); por(P.carro, -14.5, 0, 8.2, PI / 2);
  por(P.leo, 0, -50, 0); por(P.taina, 0, -50, 0); por(P.dora, 0, -50, 0); const longe = [P.sol, P.lua]; longe.forEach((v) => mundo.add(v.g)); const nuvens = [[-34, 25, -60], [8, 31, -70], [46, 23, -62], [-70, 19, -66], [82, 28, -74]].map(([x, y, z], i) => { const g = i ? P.nuvem.g.clone() : P.nuvem.g; g.position.set(x, y, z); g.scale.multiplyScalar(i % 2 ? 2.4 : 1.9); mundo.add(g); return g; });
  const vidros = [P.viz1, P.viz2, P.viz3, P.viz4].map((v) => v.mats.filter((m) => /sky|glass/.test(m.name))), difusor = P.poste.mats.filter((m) => m.name === 'cream');
  const { criarLampada } = AUX; const lamp = criarLampada(kt, mundo); lamp.g.scale.setScalar(0.2); lamp.g.rotation.x = PI; lamp.g.position.set(CASA.LAMP[0], CASA.LAMP[1] + 0.3, CASA.LAMP[2]);
  const luzSala = new THREE.PointLight(0xFFF6E2, 0, 14, 1.2); luzSala.position.set(CASA.LAMP[0], 2.0, -1.2); mundo.add(luzSala); const luzTec = new THREE.PointLight(0xDDF4FF, 0, 9, 1.2); luzTec.position.set(4.4, 2.7, -0.8); mundo.add(luzTec);
  const mTv = P.tv.mats.filter((m) => /pool|glass/.test(m.name));

  // ---------- os mergulhos ----------
  const estacoes = []; const estudio = (x, centro, borda, chao) => { const g = criarEstudio(kt, scene, x, centro, borda, chao); estacoes.push({ x, g }); return g; };
  // ---------- o mascote (some em todo quadro; o capítulo que quiser chama) ----------
  const m = criarMascote(THREE, kt, { chave: false }); scene.add(m.g); m.g.visible = false; const sM = malha(new THREE.CircleGeometry(1, 40), basico('#10163C', { transparent: true, opacity: 0.28, depthWrite: false }), scene); sM.rotation.x = -PI / 2;
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.7) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  // op: { ry, s, cara, d: ângulo do braço direito da tela (0 = solto, 1.6 = na horizontal, 2.8 = para cima), e: idem esquerdo, anda: 0 a 1 }
  const mascote = (t, x, y, z, op = {}) => { const { ry = 0, s = 0.8, cara = 'feliz', d = 0.15, e = 0.15, anda = 0 } = op; m.g.visible = true; m.g.scale.setScalar(s); m.g.position.set(x, y + 0.03 * s * Math.abs(Math.sin(t * 2.6)) + 0.05 * anda * Math.abs(Math.sin(t * 9)), z); m.g.rotation.set(0, ry, 0); m.expressao(cara); m.piscar(piscada(t)); m.falar(abertura(t)); m.gCabeca.rotation.set(0, 0, 0.05 * Math.sin(t * 1.7)); m.bracoD.rotation.set(0.6 * anda * Math.sin(t * 9), 0, d + 0.05 * Math.sin(t * 2.3)); m.bracoE.rotation.set(-0.6 * anda * Math.sin(t * 9), 0, -e - 0.05 * Math.sin(t * 2.1)); m.pernaD.rotation.set(-0.6 * anda * Math.sin(t * 9), 0, 0); m.pernaE.rotation.set(0.6 * anda * Math.sin(t * 9), 0, 0); sM.visible = op.sombra !== false; sM.position.set(x, y + 0.02, z); sM.scale.set(0.62 * s, 0.42 * s, 1); REG('mascote', V(x, y + 1.1 * s, z), 1.1 * s); };
  const REG = (n, p, r) => registrar(n, p, r, true);

  // ---------- o estado da casa em cada instante; os capítulos mexem antes de o palco ser desenhado ----------
  const E0 = () => ({ noite: 0, por: 0, nublado: 0, rua: 1, casa: 0, lampada: 0, tv: 1, carga: 0.6, paineis: 1, trilhos: 1, telha: 0, desce: 1, entra: 1, bat: 0, batSent: 1, quadro: 0, sobe: 0, lamp: 0, fioTv: 0, ruaFio: 0, ruaSent: 1, clique: 0, tampa: 0, modo: 1, leds: 1, sol: null, lua: null, atraso: 0 });
  let S = E0();
  const ctx = { THREE, scene, camera, kt, mundo, casa, fios, P, CASA, COR, ESTACAO, PI, clamp, entre, ease, lerp, pop, janela, hash, V, T, trilha, sprite, texHalo, texPonto, estoura, brilha, placa, seta, bolinha, foton, estudio, mascote, REG, lamp, longe, criarLampada, criarFio, criarPainel, criarInversor, criarBateria, criarInterruptor, AUX, bloco };
  const caps = [A, B, C, D, E, F, G, H, I, J].map((f) => f(ctx)), inicio = caps.map((c) => T(c.de));
  // para a conferência de atravessamento: cada pessoa ou objeto do pacote é um corpo só, e os filhos diretos dos palcos são montagens separadas
  Object.entries(P).forEach(([n, v]) => { v.g.userData.corpo = n; }); m.g.userData.corpo = 'mascote'; scene.userData.palcos = [mundo, ...estacoes.map((e) => e.g)];
  scene.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (a.isMeshStandardMaterial) a.envMapIntensity = 0.36; });

  const palco = (t) => {
    const nCasa = S.noite, ha = (v) => v > 0.002; uC.uN.value = nCasa; uC.uG.value = S.nublado; uC.uP.value = S.por; luzSala.intensity = 2.6 * S.lampada * nCasa; luzTec.intensity = 1.6 * S.casa * nCasa; hemi.intensity = lerp(0.98 - 0.12 * S.nublado, 0.5, nCasa); hemi.color.set('#EFF3FF').lerp(new THREE.Color('#8FA6FF'), nCasa); hemi.groundColor.set('#C9BFAE').lerp(new THREE.Color('#4A5AB0'), nCasa); solL.intensity = lerp(1.18 - 0.5 * S.nublado, 0.3, nCasa); solL.color.set('#FFF3DC').lerp(new THREE.Color('#9FB6FF'), nCasa);
    vidros.forEach((ms, i) => { const a = clamp(S.rua * 5 - i) * nCasa; ms.forEach((q) => { q.emissive.set('#FFC24A'); q.emissiveIntensity = 1.1 * a; }); }); difusor.forEach((q) => { q.emissive.set('#FFE9A8'); q.emissiveIntensity = 1.2 * nCasa * clamp(S.rua * 5); });
    if (nCasa > 0.05) postes.forEach((g) => { const p = g.position; brilha(V(p.x + 0.9, 6.0, p.z), 4.2, '#FFE9A8', 0.8 * nCasa * clamp(S.rua * 5), t, 0); });
    casa.mSala.emissive.set('#FFC87A'); casa.mSala.emissiveIntensity = nCasa * (0.04 + 0.2 * S.lampada); casa.mTec.emissive.set('#8FD0FF'); casa.mTec.emissiveIntensity = nCasa * (0.04 + 0.16 * S.casa); casa.mVid.emissiveIntensity = 0.35 * (1 - nCasa) + 0.05; casa.mT.emissiveIntensity = 0.75 * S.telha;
    casa.paineis.forEach((p, i) => { const e = S.paineis === 1 ? 1 : S.paineis * 10 - i; p.g.visible = e > 0.01; const q = ease(clamp(e), 0, 0.55); p.g.scale.setScalar(Math.max(0.01, q)); p.g.position.set(p.base[0], p.base[1], p.base[2] + 1.3 * (1 - clamp(e))); p.mV.emissiveIntensity = lerp(0.14, 0.05, nCasa); }); casa.tampa.position.z = -0.05 + 1.5 * S.tampa; casa.tampa.position.y = -0.05 + 1.1 * S.tampa; casa.caibros.visible = S.tampa > 0.01; casa.ganchos.visible = S.trilhos > 0.9 && S.tampa > 0.01; casa.trilhos.visible = S.trilhos > 0.01; casa.trilhos.scale.set(Math.max(0.01, S.trilhos), 1, 1);
    casa.bat.carga(S.carga); casa.inv.tela(S.modo, t); casa.inv.leds.forEach((q) => { q.emissiveIntensity = S.leds; q.color.set(S.leds > 0.5 ? COR.ion : '#2B3566'); }); casa.int.liga(S.clique); lamp.acende(S.lampada); if (S.lampada > 0.02) brilha(V(CASA.LAMP[0], CASA.LAMP[1] - 0.12, CASA.LAMP[2] + 0.3), 1.9, '#FFFFFF', S.lampada * (0.4 + 0.3 * nCasa), t, nCasa > 0.5 ? 0.9 : 0); mTv.forEach((q) => { q.emissive.set('#5FD0FF'); q.emissiveIntensity = 0.8 * S.tv; });
    fios.desce.tubo.visible = S.paineis > 0;   // o cabo só existe depois que há painel
    fios.desce.set(S.desce, t, 1); fios.entra.set(S.entra, t, 1); fios.bat.set(S.bat, t, S.batSent); fios.quadro.set(S.quadro, t, 0); fios.sobe.set(S.sobe, t, 0); fios.lamp.set(S.lamp, t, 0); fios.tv.set(S.fioTv, t, 0); fios.rua.set(S.ruaFio, t, 0);
    P.sol.g.visible = !!S.sol; if (S.sol) { P.sol.g.position.set(...S.sol); brilha(V(S.sol[0], S.sol[1] + 7, S.sol[2] + 3), 34, '#FFE27A', 0.7 * (1 - 0.8 * S.nublado), t, 0); } P.lua.g.visible = !!S.lua; if (S.lua) P.lua.g.position.set(...S.lua); nuvens.forEach((g, i) => { g.visible = nCasa < 0.6; g.position.x += 0; });
  };
  return {
    desenhar(t) {
      nEst = 0; estrelas.forEach((s) => { s.visible = false; }); nLuz = 0; luzes.forEach((l) => { l.h.visible = l.r.visible = false; }); nPl = 0; placas.forEach((p) => { p.s.visible = false; }); m.g.visible = false; sM.visible = false;
      const cx = camera.position.x, naCasa = cx < 60; mundo.visible = naCasa; ceu.position.set(cx, 0, 0); estacoes.forEach((e) => { e.g.visible = Math.abs(cx - e.x) < 28; });
      S = E0(); for (const v of [P.leo, P.taina, P.dora]) { v.g.position.set(0, -50, 0); v.g.rotation.set(0, 0, 0); v.animar('Andar', 0); }
      let i = inicio.length - 1; while (i > 0 && t < inicio[i] - 0.001) i--;   // o capítulo do instante
      if (!naCasa) { hemi.intensity = 0.98; hemi.color.set('#EFF3FF'); hemi.groundColor.set('#C9BFAE'); solL.intensity = 1.18; solL.color.set('#FFF3DC'); }
      ctx.esconderLuz(); for (const f of ['esconderE', 'esconderF', 'esconderG', 'esconderH', 'esconderI', 'esconderJ']) if (ctx[f]) ctx[f](); casa.cx.mao.rotation.z = 0; caps[i].desenhar(t, S); if (naCasa) palco(t);
    },
  };
}
