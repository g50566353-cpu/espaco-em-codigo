// Materiais, texturas desenhadas em canvas, sol, céu e névoa.
import * as THREE from 'three';
import { semente } from 'jogo/base.js';

// O disco do sol fica mais baixo que a luz: visual de fim de tarde sem afundar as ruas na sombra.
export const SOL_CEU = new THREE.Vector3(0.93, 0.13, 0.34).normalize();
export const SOL_LUZ = new THREE.Vector3(0.80, 0.50, 0.34).normalize();
export const NEVOA = 0xd98ab0;

const vec = (v) => `vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`;
/** Cor do céu em qualquer direção: usada pelo céu, pelo mar e pela névoa. */
export const GLSL_CEU = /* glsl */`
vec3 corCeu(vec3 d){
  float h = max(d.y, 0.0), s = max(dot(d, ${vec(SOL_CEU)}), 0.0);
  vec3 c = mix(vec3(1.0,0.36,0.22), vec3(0.93,0.24,0.42), smoothstep(0.0,0.13,h));
  c = mix(c, vec3(0.46,0.17,0.55), smoothstep(0.09,0.34,h));
  c = mix(c, vec3(0.13,0.08,0.36), smoothstep(0.28,0.85,h));
  c += vec3(1.0,0.45,0.10) * pow(s, 6.0) * 0.34 * (1.0 - smoothstep(0.0,0.5,h));
  c += vec3(1.0,0.62,0.25) * pow(s, 160.0) * 0.8;
  return c;
}`;

// Névoa com direção: perto do sol ela é laranja; do outro lado, rosa e roxa.
const CH = THREE.ShaderChunk;
CH.fog_pars_vertex = `#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogDir;\n#endif`;
CH.fog_vertex = `#ifdef USE_FOG\n vFogDepth = -mvPosition.z; vFogDir = (vec4(mvPosition.xyz, 0.0) * viewMatrix).xyz;\n#endif`;
CH.fog_pars_fragment = `#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogDir; uniform float fogDensity;\n${GLSL_CEU}\n#endif`;
CH.fog_fragment = `#ifdef USE_FOG
 vec3 fd = normalize(vFogDir); fd.y = max(fd.y, 0.02);
 float ff = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
 gl_FragColor.rgb = mix(gl_FragColor.rgb, corCeu(fd), ff);
#endif`;

/** Material único da cidade, dos carros e das pessoas: cor por vértice + [rugosidade, metal, brilho]. */
export function materialGeral(op = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 0.75, ...op });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMat; varying vec3 vMat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMat;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMat.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vMat.z;');
  };
  m.customProgramCacheKey = () => 'geral';
  return m;
}

function tela(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  return c;
}
function textura(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Fachadas: parede branca (tingida por vértice), janelas escuras que refletem o céu e janelas acesas. */
export const FACHADAS = {
  torre: { uvm: [16, 27.2], nx: 8, ny: 8 },
  medio: { uvm: [24, 27.2], nx: 8, ny: 8 },
  deco: { uvm: [22, 28], nx: 6, ny: 8 },
};
export function materialFachada(tipo) {
  const { nx, ny } = FACHADAS[tipo], N = 1024, r = semente(tipo.length * 77 + tipo.charCodeAt(0)), cw = N / nx, ch = N / ny;
  const acesas = ['#ffd58a', '#ffc46b', '#ffe6b8', '#ff9fd0', '#8fe9ff'];
  const cel = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) cel.push([i, j, r() < (tipo === 'torre' ? 0.34 : 0.4), r.um(acesas), r()]);
  const janela = tipo === 'torre' ? [0.05, 0.12, 0.9, 0.74] : tipo === 'medio' ? [0.17, 0.2, 0.66, 0.52] : [0.1, 0.24, 0.8, 0.44];
  const cada = (g, fn) => cel.forEach(([i, j, on, c, q]) => fn(g, (i + janela[0]) * cw, (j + janela[1]) * ch, janela[2] * cw, janela[3] * ch, on, c, q, i, j));
  const map = textura(tela(N, N, (g) => {
    g.fillStyle = tipo === 'torre' ? '#b9bccb' : '#f3eff2'; g.fillRect(0, 0, N, N);
    for (let j = 0; j < ny; j++) {                       // lajes e faixas horizontais
      g.fillStyle = tipo === 'deco' ? '#ffffff' : 'rgba(80,60,90,.22)'; g.fillRect(0, j * ch, N, tipo === 'deco' ? 14 : 7);
      g.fillStyle = 'rgba(70,40,80,.25)'; g.fillRect(0, j * ch + (tipo === 'deco' ? 14 : 7), N, 5);
    }
    if (tipo === 'medio') cel.forEach(([i, j]) => { if (i % 2) return;       // sacadas
      g.fillStyle = 'rgba(60,40,70,.35)'; g.fillRect(i * cw + 10, (j + 0.74) * ch, cw * 1.9, 24);
      g.fillStyle = '#ffffff'; for (let k = 0; k < 14; k++) g.fillRect(i * cw + 12 + k * cw * 0.135, (j + 0.72) * ch, 4, 28); });
    cada(g, (g, x, y, w, h, on, c, q) => {
      const d = g.createLinearGradient(x, y, x, y + h);
      d.addColorStop(0, on ? '#5b4a58' : '#2a2746'); d.addColorStop(1, on ? '#7a5b52' : '#3f3560');
      g.fillStyle = d; g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + w / 2 - 2, y, 4, h);
      if (tipo !== 'torre') { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5; g.strokeRect(x, y, w, h); }
    });
  }));
  const luz = textura(tela(N, N, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
    cada(g, (g, x, y, w, h, on, c, q) => {
      if (!on) return;
      g.globalAlpha = 0.45 + q * 0.55; g.fillStyle = c; g.fillRect(x, y, w, h);
      g.globalAlpha = 0.5; g.fillStyle = '#2a1430';            // cortina ou móvel, para não ficar chapado
      if (q > 0.5) g.fillRect(x, y, w * (0.15 + q * 0.25), h); else g.fillRect(x + w * 0.2, y + h * 0.62, w * 0.5, h * 0.38);
      g.globalAlpha = 1;
    });
  }));
  const rug = textura(tela(256, 256, (g) => {
    g.fillStyle = 'rgb(255,220,0)'; g.fillRect(0, 0, 256, 256);
    g.scale(0.25, 0.25);
    cada(g, (g, x, y, w, h) => { g.fillStyle = 'rgb(255,45,90)'; g.fillRect(x, y, w, h); });
  }), false);
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap: luz, emissive: 0xffffff, emissiveIntensity: 1.05, roughnessMap: rug, metalnessMap: rug, roughness: 1, metalness: 1, vertexColors: true, envMapIntensity: 1.1 });
  return m;
}

/** Asfalto e areia: ruído em tons de cinza, usado como multiplicador. */
export function texturaRuido(escuro, claro, manchas) {
  const r = semente(99);
  return textura(tela(512, 512, (g) => {
    g.fillStyle = claro; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < manchas; i++) {
      const x = r() * 512, y = r() * 512, R = 20 + r() * 80;
      for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {
        const d = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, R);
        d.addColorStop(0, escuro); d.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = 0.22; g.fillStyle = d; g.fillRect(0, 0, 512, 512);
      }
    }
    for (let i = 0; i < 9000; i++) { g.globalAlpha = r() * 0.22; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(r() * 512, r() * 512, 2, 2); }
  }));
}

const NOMES = ['HOTEL MARESIA', 'BAR CORAL', 'DISCO LUA', 'SORVETE', 'PIZZARIA', 'CINE AURORA', 'SURF & SOL', 'KARAOKÊ', 'HOTEL ALVORADA', 'CAFÉ 24H', 'ARCADE', 'TROPICANA', 'LA PALMA', 'PASTEL', 'MOTEL ESTRELA', 'NEON CLUB', 'AÇAÍ', 'DISCOS', 'TATUAGEM', 'ONDA BAR', 'JOIAS', 'GRANDE HOTEL', 'HOSPITAL', 'POLÍCIA'];
/** Atlas de letreiros: 3 colunas por 8 linhas. */
export function atlasPlacas() {
  const cores = ['#ff3fd0', '#28eaff', '#ffb43a', '#ff5470', '#a274ff', '#3dffb4'];
  const c = tela(1536, 1024, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    NOMES.forEach((n, i) => {
      const x = (i % 3) * 512, y = Math.floor(i / 3) * 128, cor = n === 'HOSPITAL' ? '#ff4a6a' : n === 'POLÍCIA' ? '#5a94ff' : cores[i % 6];
      g.save(); g.beginPath(); g.rect(x, y, 512, 128); g.clip();
      g.fillStyle = '#150a26'; g.fillRect(x, y, 512, 128);
      g.strokeStyle = cor; g.lineWidth = 6; g.shadowColor = cor; g.shadowBlur = 16; g.strokeRect(x + 12, y + 12, 488, 104);
      let t = 74; g.font = `italic 800 ${t}px "Trebuchet MS", Arial, sans-serif`;
      while (g.measureText(n).width > 440) { t -= 3; g.font = `italic 800 ${t}px "Trebuchet MS", Arial, sans-serif`; }
      g.fillStyle = cor; g.fillText(n, x + 256, y + 67); g.shadowBlur = 5; g.fillStyle = '#fff6ff'; g.globalAlpha = 0.75; g.fillText(n, x + 256, y + 67);
      g.restore();
    });
  });
  return { tex: textura(c), uv: (i) => { const a = (i % 3) / 3, b = 1 - (Math.floor(i / 3) + 1) / 8; return [[a, b], [a + 1 / 3, b], [a + 1 / 3, b + 1 / 8], [a, b + 1 / 8]]; }, indice: (n) => NOMES.indexOf(n), comuns: 22 };
}
export function texturaBrilho() {
  return textura(tela(64, 64, (g) => {
    const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, '#fff'); d.addColorStop(0.18, '#a8a8a8'); d.addColorStop(0.45, '#383838'); d.addColorStop(1, '#000');
    g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  }));
}
