// Materiais, texturas desenhadas em canvas, sol, céu e névoa.
import * as THREE from 'three';
import { semente } from 'jogo/base.js';

// O disco do sol fica mais baixo que a luz: visual de fim de tarde sem afundar as ruas na sombra.
export const SOL_CEU = new THREE.Vector3(0.93, 0.13, 0.34).normalize();
export const SOL_LUZ = new THREE.Vector3(0.80, 0.50, 0.34).normalize();
export const NEVOA = 0xd98ab0;

const vec = (v) => `vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`;
/**
 * Hora do dia para todos os shaders de uma vez: r = quanto é dia, g = quanto é noite, b = altura do sol.
 * Viaja dentro da cor da névoa, que o three.js já entrega a cada material; a cor da névoa mesmo vem do céu.
 */
export const FASE = new THREE.Color().setRGB(0, 0, 0.379, THREE.LinearSRGBColorSpace);
export const LUA = new THREE.Vector3(0.80, 0.40, -0.45).normalize();
/**
 * Clima para os shaders. A nebulosidade (0 a 1, em 64 passos) vai na parte inteira de FASE.b; a parte com vírgula é a altura do sol.
 * molhado = água no chão; pingos = chuva caindo agora.
 */
export const CLIMA = { nub: 0, molhado: { value: 0 }, pingos: { value: 0 }, t: { value: 0 } };
/** Direção do sol no céu, com a mesma conta do shader. */
export const dirSol = (alvo) => { const e = -0.4 + 1.4 * (FASE.b % 1); return alvo.set(Math.cos(e) * 0.9393, Math.sin(e), Math.cos(e) * 0.3431); };
/** Cor do céu em qualquer direção: usada pelo céu, pelo mar e pela névoa. */
export const GLSL_CEU = /* glsl */`
float nublado(){ return floor(fogColor.b)/64.0; }
vec3 cinza(){ return mix(mix(vec3(0.36,0.31,0.37), vec3(0.47,0.53,0.60), fogColor.r), vec3(0.036,0.040,0.070), fogColor.g); }
vec3 dirSol(){ float e = -0.4 + 1.4*fract(fogColor.b); return vec3(cos(e)*0.9393, sin(e), cos(e)*0.3431); }
vec3 corCeu(vec3 d){
  float h = max(d.y, 0.0), s = max(dot(d, dirSol()), 0.0), dia = fogColor.r, noite = fogColor.g;
  vec3 c = mix(vec3(1.0,0.57,0.32), vec3(0.92,0.57,0.44), smoothstep(0.0,0.12,h));
  c = mix(c, vec3(0.33,0.44,0.66), smoothstep(0.08,0.32,h));
  c = mix(c, vec3(0.033,0.136,0.34), smoothstep(0.24,0.80,h));
  vec3 cd = mix(vec3(0.66,0.82,0.95), vec3(0.34,0.60,0.92), smoothstep(0.0,0.22,h)); cd = mix(cd, vec3(0.085,0.27,0.66), smoothstep(0.14,0.85,h));
  vec3 cn = mix(vec3(0.150,0.105,0.215), vec3(0.050,0.055,0.135), smoothstep(0.0,0.20,h)); cn = mix(cn, vec3(0.010,0.016,0.048), smoothstep(0.15,0.75,h));
  c = mix(mix(c, cd, dia), cn, noite);
  float nb = nublado(), abre = 1.0 - nb; c = mix(c, cinza()*(1.12 - 0.42*smoothstep(0.0,0.6,h)), nb*0.94);
  c += vec3(1.0,0.45,0.10) * pow(s, 6.0) * 0.34 * (1.0 - smoothstep(0.0,0.5,h)) * (1.0-dia*0.8) * (1.0-noite) * abre;
  c += mix(vec3(1.0,0.62,0.25), vec3(1.0,0.95,0.85), dia) * pow(s, 160.0) * 0.8 * (1.0-noite) * abre;
  float l = max(dot(d, ${vec(LUA)}), 0.0); c += vec3(0.45,0.55,0.85) * (pow(l, 9.0)*0.05 + pow(l, 260.0)*0.35) * noite * abre;
  return c;
}`;
/** Para shaders sem névoa, que precisam declarar a uniforme por conta própria: junte { fogColor: { value: FASE } }. */
export const GLSL_CEU_SOLTO = 'uniform vec3 fogColor;\n' + GLSL_CEU;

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

/** Ruído contínuo de 256 pixels: R = manchas grandes, G = grão fino. Serve a parede, calçada e asfalto. */
export const RUIDO = (() => {
  const N = 256, d = new Uint8Array(N * N * 4), r = semente(41), oit = (c) => { const g = Array.from({ length: c * c }, () => r()); return (x, y) => { const u = (x / N) * c, v = (y / N) * c, i = Math.floor(u), j = Math.floor(v), s = (t) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j), G = (p, q) => g[(q % c) * c + (p % c)]; return (G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b; }; };
  const a = [4, 8, 16, 32].map(oit), b = [32, 64, 128].map(oit);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4, p = a[0](x, y) * 0.45 + a[1](x, y) * 0.28 + a[2](x, y) * 0.17 + a[3](x, y) * 0.1, q = b[0](x, y) * 0.4 + b[1](x, y) * 0.35 + b[2](x, y) * 0.25; d[k] = p * 255; d[k + 1] = q * 255; d[k + 2] = r() * 255; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
/** Posição e normal do mundo no fragmento; só para malhas paradas na origem. */
const mundo = (s) => {
  s.uniforms.rd = { value: RUIDO };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw; varying vec3 vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPw = position; vNw = normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw; varying vec3 vNw; uniform sampler2D rd;\nvec2 plano(){ return abs(vNw.y) > 0.5 ? vPw.xz : vec2(vPw.x + vPw.z, vPw.y); }');
};
/** Desgaste: manchas, grão, escorridos sob as lajes e pé de parede sujo. */
const DESGASTE = `{ vec2 q = plano(); float mg = texture2D(rd, q*0.021).r, gr = texture2D(rd, q*0.31).g; diffuseColor.rgb *= 0.80 + mg*0.26 + gr*0.16;
  if (abs(vNw.y) < 0.5) { float esc = texture2D(rd, vec2(q.x*0.22, q.y*0.012)).g; diffuseColor.rgb *= 1.0 - smoothstep(0.55,0.85,esc)*0.10; diffuseColor.rgb *= mix(vec3(0.72,0.66,0.66), vec3(1.0), smoothstep(0.1,1.5,vPw.y + mg*0.8)); } }`;
/** Relevo miúdo no chão, para a luz rasante do sol pegar. */
const RELEVO = (f, k) => `if (vNw.y > 0.5) { float a = texture2D(rd, vPw.xz*${f}).g, b = texture2D(rd, vPw.xz*${f} + vec2(0.004,0.0)).g, c = texture2D(rd, vPw.xz*${f} + vec2(0.0,0.004)).g; float longe = 1.0 - smoothstep(18.0, 60.0, length(vViewPosition)); normal = normalize(normal + (viewMatrix * vec4(a-b, 0.0, a-c, 0.0)).xyz * ${k} * longe); }`;
/** Luz somada que respeita a névoa: some com a distância em vez de clarear o horizonte. */
export function somaComNevoa(m) { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n gl_FragColor.rgb *= exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*1.6);\n#endif'); }; m.customProgramCacheKey = () => 'soma'; return m; }

/** Anéis de pingo: em cada célula um círculo nasce, abre e some, com atraso próprio. Devolve a inclinação da água. */
const ANEIS = `vec2 aneis(vec2 p){ vec2 r = vec2(0.0); for (int k=0;k<2;k++){ vec2 q = p*(k==0?2.1:3.3) + float(k)*0.37, c = floor(q); float h = fract(sin(dot(c, vec2(12.9898,78.233)))*43758.5453), f = fract(agT*(0.9 + h*0.5) + h*7.0); vec2 d = fract(q) - 0.5 - (vec2(fract(h*13.0), fract(h*29.0)) - 0.5)*0.4; float l = length(d) + 1e-4; r += d/l*sin((l - f*0.42)*46.0)*smoothstep(0.075, 0.0, abs(l - f*0.42))*(1.0 - f)*0.34; } return r; }`;
/** Asfalto: remendos, trincas, poças que espelham o céu. */
export function materialAsfalto(map) {
  const m = new THREE.MeshStandardMaterial({ map, color: 0x9d97a6, roughness: 0.72, metalness: 0, envMapIntensity: 0.9 });
  m.onBeforeCompile = (s) => {
    s.uniforms.rd = { value: RUIDO }; s.uniforms.agW = CLIMA.molhado; s.uniforms.agP = CLIMA.pingos; s.uniforms.agT = CLIMA.t;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw; varying vec3 vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPw = (modelMatrix*vec4(position,1.0)).xyz; vNw = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw; varying vec3 vNw; uniform sampler2D rd; float molhado; uniform float agW, agP, agT;\n' + ANEIS)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float A1 = texture2D(rd, vPw.xz*0.013).r, A2 = texture2D(rd, vPw.xz*0.047 + 0.3).r, A3 = texture2D(rd, vPw.xz*0.9).g;
        molhado = smoothstep(0.545 - agW*0.11, 0.64 - agW*0.10, A1*0.62 + A2*0.38); float umido = max(molhado, agW*0.74); diffuseColor.rgb *= 0.74 + A2*0.30 + A3*0.26;
        float tr = abs(texture2D(rd, vPw.xz*0.034 + 0.7).r - 0.5); diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(0.0, 0.0045 + fwidth(tr), tr));
        vec2 eixo = abs(mod(vPw.xz+vec2(45.,0.),90.)-45.);
        float via=mod(min(eixo.x,eixo.y),4.4);
        float faixa=1.-smoothstep(.13,.58,abs(abs(via-2.2)-.8));
        float borda=smoothstep(8.8,10.1,min(eixo.x,eixo.y));
        diffuseColor.rgb *= (1.-faixa*(.11+.13*A2))*(1.-.43*borda)*(1.-umido*.47);
        diffuseColor.rgb += vec3(.024,.021,.017)*A3*borda;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.53 + A3*0.29, 0.118, umido);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + RELEVO('0.8', '(1.5 * (1.0 - umido))') + '\nif (agP > 0.02) { vec2 an = aneis(vPw.xz)*agP*(0.35 + 0.65*molhado)*(1.0 - smoothstep(9.0, 24.0, length(vViewPosition))); normal = normalize(normal + (viewMatrix*vec4(an.x, 0.0, an.y, 0.0)).xyz); }');
  };
  m.customProgramCacheKey = () => 'asfalto'; return m;
}
/** Uma sala vista pela janela: paredes, teto com luz, piso e móveis, calculados no próprio vidro. */
const SALA = `
float hs(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec3 sala(vec2 p, vec2 t, float prof, vec3 d, float h, float loja){
  d.z = max(d.z, 0.04); d.x = abs(d.x) < 1e-3 ? 1e-3 : d.x; d.y = abs(d.y) < 1e-3 ? 1e-3 : d.y;
  float tx = ((d.x > 0.0 ? t.x : 0.0) - p.x)/d.x, ty = ((d.y > 0.0 ? t.y : 0.0) - p.y)/d.y, tz = prof/d.z, m = min(tx, min(ty, tz));
  vec3 q = vec3(p, 0.0) + d*m, base = mix(mix(vec3(0.95,0.80,0.62), vec3(0.62,0.80,0.84), step(0.45,h)), vec3(0.92,0.62,0.70), step(0.78,h)), c = base;
  float u = q.x/t.x, v = q.y/t.y;
  if (m == tz) {
    if (loja > 0.5) { float pr = step(0.10, fract(v*4.0)), it = hs(floor(vec2(u*13.0, v*4.0)) + h*91.0); c = mix(vec3(0.25,0.16,0.14), mix(base, 0.5 + 0.5*cos(6.28*(it + vec3(0.0,0.33,0.67))), 0.75), pr*step(0.16, fract(u*13.0))*step(it*0.7, 1.0 - fract(v*4.0) + 0.25)); }
    else { if (v < 0.30 && u > 0.12 + h*0.2 && u < 0.62 + h*0.3) c = mix(vec3(0.28,0.12,0.22), vec3(0.12,0.24,0.34), h); else if (abs(u - 0.4 - h*0.2) < 0.15 && abs(v - 0.62) < 0.13) c = 0.5 + 0.4*cos(6.28*(h*3.0 + vec3(0.0,0.3,0.6))); else if (u > 0.86) c = vec3(0.30,0.18,0.14); }
  } else if (m == ty) { if (d.y > 0.0) { float l = length((q.xz - vec2(t.x*0.5, prof*0.45))); c = vec3(0.9) + vec3(1.0,0.86,0.6)*3.5*smoothstep(0.42, 0.28, l); } else c = mix(vec3(0.42,0.26,0.18), vec3(0.30,0.18,0.13), step(0.5, fract(q.x*3.0))); }
  else if (loja > 0.5) { float w = q.z/prof*9.0, it = hs(floor(vec2(w, v*4.0)) + h*57.0); c = mix(vec3(0.25,0.16,0.14), mix(base, 0.5 + 0.5*cos(6.28*(it + vec3(0.0,0.33,0.67))), 0.7), step(0.10, fract(v*4.0))*step(0.16, fract(w))*step(it*0.7, 1.25 - fract(v*4.0)))*0.8; }
  else c = base*0.62;
  vec3 L = vec3(t.x*0.5, t.y*0.92, prof*0.45); return c*(1.25/(1.0 + 0.22*dot(q-L, q-L)));
}`;
/** Vitrine: loja com prateleiras atrás do vidro. A UV chega em metros. */
export function materialVitrine() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xffffff, roughness: 0.07, metalness: 0.0, envMapIntensity: 1.2 });
  m.onBeforeCompile = (s) => {
    mundo(s); s.vertexShader = s.vertexShader.replace('varying vec3 vPw;', 'varying vec3 vPw; varying vec2 vM;').replace('vPw = position;', 'vPw = position; vM = uv;');
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vPw;', 'varying vec3 vPw; varying vec2 vM;').replace('void main() {', SALA + '\nvoid main() {')
      .replace('#include <emissivemap_fragment>', `{ vec3 vd = normalize(vPw - cameraPosition), tg = vec3(vNw.z, 0.0, -vNw.x); float h = hs(floor(vPw.xz*0.23) + 3.1); vec3 cl = vColor.rgb; diffuseColor.rgb = vec3(0.03,0.035,0.05);
        totalEmissiveRadiance += sala(vM, vec2(3.4, 2.1), 3.2, vec3(dot(vd,tg), vd.y, -dot(vd,vNw)), h, 1.0) * mix(vec3(1.0), cl*1.5, 0.55) * 0.95; }`);
  };
  m.customProgramCacheKey = () => 'vitrine'; return m;
}

/** Material único da cidade, dos carros e das pessoas: cor por vértice + [rugosidade, metal, brilho]. */
export function materialGeral({ cidade = false, ...op } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 0.75, ...op });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMat; varying vec3 vMat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMat;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMat.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vMat.z;');
    if (cidade) { mundo(s); s.uniforms.agW = CLIMA.molhado; s.fragmentShader = s.fragmentShader.replace('uniform sampler2D rd;', 'uniform sampler2D rd; uniform float agW;').replace('float roughnessFactor = vMat.x;', 'float agua = agW*step(0.5, vNw.y)*step(vMat.z, 0.3); diffuseColor.rgb *= 1.0 - agua*0.30; float roughnessFactor = mix(vMat.x, min(vMat.x, 0.30), agua);').replace('#include <color_fragment>', '#include <color_fragment>\nif (vMat.z < 0.3 && vMat.x > 0.45) ' + DESGASTE).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + RELEVO('0.55', '1.1')); }
  };
  m.customProgramCacheKey = () => (cidade ? 'cidade' : 'geral');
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
  const [W, H] = FACHADAS[tipo].uvm, g = (v) => v.toFixed(4), m = new THREE.MeshStandardMaterial({ map, emissiveMap: luz, emissive: 0xffffff, emissiveIntensity: 1.05, roughnessMap: rug, metalnessMap: rug, roughness: 1, metalness: 1, vertexColors: true, envMapIntensity: 1.1 });
  // De perto, cada janela mostra uma sala com profundidade; de longe fica a textura, que é mais barata e não cintila.
  m.onBeforeCompile = (s) => {
    mundo(s); s.fragmentShader = s.fragmentShader.replace('void main() {', SALA + '\nvoid main() {')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 cu = vMapUv*vec2(${g(nx)},${g(ny)}), cf = fract(cu), ci = floor(cu); vec2 J0 = vec2(${g(janela[0])}, ${g(1 - janela[1] - janela[3])}), J1 = vec2(${g(janela[0] + janela[2])}, ${g(1 - janela[1])});
        bool vidro = abs(vNw.y) < 0.5 && cf.x > J0.x && cf.x < J1.x && cf.y > J0.y && cf.y < J1.y; if (!vidro) ${DESGASTE}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 vd = vPw - cameraPosition; float dc = length(vd); vd /= dc;
        if (vidro && dc < 125.0) {
          vec2 q = (cf - J0)/(J1 - J0), tam = (J1 - J0)*vec2(${g(W / nx)},${g(H / ny)}); vec3 tg = vec3(vNw.z, 0.0, -vNw.x); float k = 1.0 - smoothstep(70.0, 122.0, dc), h = hs(ci + floor(dot(vPw, vNw)*0.5)*1.7);
          vec3 lz = texture2D(emissiveMap, (ci + vec2(J0.x + (J1.x - J0.x)*0.06, J1.y - (J1.y - J0.y)*0.1))/vec2(${g(nx)},${g(ny)}), -3.0).rgb, lz2 = texture2D(emissiveMap, (ci + vec2(J1.x - (J1.x - J0.x)*0.06, J1.y - (J1.y - J0.y)*0.1))/vec2(${g(nx)},${g(ny)}), -3.0).rgb; lz = max(lz, lz2); float on = step(0.12, max(lz.r, lz.b));
          vec3 sl = sala(q*tam, tam, 3.4, vec3(dot(vd,tg), vd.y, -dot(vd,vNw)), h, 0.0) * mix(vec3(0.035,0.045,0.085), lz*1.15 + 0.06, on);
          float ct = h > 0.55 ? 0.10 + (h - 0.55)*0.7 : 0.0, dobra = 0.75 + 0.25*sin(q.x*tam.x*42.0); if (q.x < ct || q.x > 1.0 - ct) sl = mix(vec3(0.05,0.04,0.07), vec3(0.62,0.44,0.42)*max(lz, 0.25), on)*dobra;
          float cx = min(min(q.x, 1.0-q.x)*tam.x, min(q.y, 1.0-q.y)*tam.y), mt = abs(q.x - 0.5)*tam.x, fr = smoothstep(0.035, 0.05, min(cx, mt + 0.012));
          totalEmissiveRadiance = mix(totalEmissiveRadiance, sl*fr, k); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vColor.rgb*0.75, vec3(0.02,0.025,0.04), fr), k);
        }`);
  };
  m.customProgramCacheKey = () => 'fachada-' + tipo;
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
/** Leque de luz do farol: nasce estreito embaixo e abre para cima. */
export function texturaLeque() {
  return textura(tela(64, 128, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 1 - y / h, ab = 0.16 + v * 0.34, u = Math.abs(x / w - 0.5), k = Math.max(0, 1 - (u / ab) ** 2) * Math.min(1, v * 9) * (1 - v) ** 1.5 * 255, i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = k; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }));
}
