// Céu em degradê, reflexo do ambiente e mar com brilho do sol e espuma.
import * as THREE from 'three';
import { GLSL_CEU_SOLTO, FASE, LUA } from 'jogo/materiais.js';
import { NIVEL_MAR, terreno } from 'jogo/mapa.js';

const RUIDO = /* glsl */`
float h2(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float rn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float fb(vec2 p){ return rn(p)*0.5+rn(p*2.03+7.1)*0.25+rn(p*4.1+3.7)*0.125+rn(p*8.2+1.3)*0.0625; }`;

export function criarCeu(renderer, cena) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { t: { value: 0 }, fogColor: { value: FASE } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform float t; ${GLSL_CEU_SOLTO} ${RUIDO}
    void main(){
      vec3 n = normalize(d); vec3 c = corCeu(n);
      vec3 sol = dirSol(); float dia = fogColor.r, noite = fogColor.g;
      float s = dot(n, sol);
      if (n.y > 0.0) {
        vec2 u = n.xz / (n.y + 0.16);
        float a = fb(u * vec2(1.5, 3.6) + vec2(t * 0.004, 0.0)), k = smoothstep(0.42, 0.72, a) * smoothstep(0.015, 0.12, n.y) * (1.0 - smoothstep(0.55, 0.95, n.y));
        float borda = smoothstep(0.46, 0.60, a) - smoothstep(0.60, 0.80, a);
        vec3 nuv = mix(vec3(0.58,0.54,0.63), vec3(1.0,0.70,0.49), pow(max(s,0.0), 1.5)) + vec3(1.0,0.55,0.35) * borda * (0.28 + 0.7 * pow(max(s,0.0), 4.0));
        float nb = nublado(); nuv = mix(mix(nuv, vec3(0.93,0.96,1.0) * (0.78 + 0.35*borda), dia), vec3(0.075,0.075,0.13) + vec3(0.10,0.11,0.17)*borda, noite);
        k = mix(k, smoothstep(0.18, 0.66, a) * smoothstep(0.0, 0.12, n.y), nb); nuv = mix(nuv, cinza()*(0.62 + 0.62*a), nb);
        c = mix(c, nuv, k * 0.72);
        vec2 e = floor(n.xz / (n.y + 0.4) * 130.0); float q = h2(e);
        c += vec3(0.9,0.85,1.0) * step(0.9965, q) * mix(smoothstep(0.35, 0.8, n.y)*0.8, smoothstep(0.02, 0.3, n.y)*(0.7+0.5*sin(t*2.0+q*900.0)), noite) * (1.0 - k) * (1.0 - dia) * (1.0 - nb);
        c += vec3(0.7,0.78,1.0) * step(0.985, h2(e + 7.3)) * step(0.86, rn(n.xz*3.0 + 4.0)) * noite * 0.5 * (1.0 - k) * (1.0 - nb);
      }
      c = mix(c, mix(vec3(7.0,4.0,1.5), vec3(9.0,8.2,6.6), dia), smoothstep(0.99895, 0.99925, s) * step(-0.02, n.y) * (1.0 - smoothstep(0.25, 0.7, nublado())));
      vec3 L = vec3(${LUA.toArray().map((v) => v.toFixed(4)).join(',')}); float l = dot(n, L);
      if (l > 0.9988) { vec2 p = (n - L*l).xz * 34.0; float cr = 0.72 + 0.34*fb(p*1.7 + 5.0); c = mix(c, vec3(1.9,2.0,2.3)*cr, smoothstep(0.99885, 0.99905, l) * noite * (1.0 - smoothstep(0.25, 0.7, nublado()))); }
      gl_FragColor = vec4(c, 1.0);
    }`,
  });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), mat);
  ceu.frustumCulled = false; ceu.renderOrder = -10;
  // Reflexo: uma foto do céu, tirada uma vez, com chão roxo por baixo.
  const mini = new THREE.Scene(), c2 = new THREE.Mesh(ceu.geometry, mat), chao = new THREE.Mesh(new THREE.CircleGeometry(9, 24), new THREE.MeshBasicMaterial({ color: 0x4a2f55 }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = -0.6; mini.add(c2, chao);
  // Fileiras de prédios acesos em volta (menos no mar): é o que os carros e vidros espelham.
  for (let k = 0; k < 34; k++) { const a = 0.95 + (k / 34) * 4.4, h = 0.9 + ((k * 7) % 11) * 0.22, p = new THREE.Mesh(new THREE.BoxGeometry(0.8, h, 0.8), new THREE.MeshBasicMaterial({ color: [0x3a2b52, 0x2c2a4c, 0x4c3150][k % 3] })), n = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.07, 0.84), new THREE.MeshBasicMaterial({ color: new THREE.Color([0x19f0ff, 0xff2bd0, 0xffb02e, 0x9b5bff][k % 4]).multiplyScalar(2.4) })), v = new THREE.Mesh(new THREE.BoxGeometry(0.83, 0.16, 0.83), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc98a).multiplyScalar(1.5) })); p.position.set(Math.cos(a) * 6, h / 2 - 0.6, Math.sin(a) * 6); n.position.set(p.position.x, h - 0.6, p.position.z); v.position.set(p.position.x, -0.42, p.position.z); mini.add(p, n, v); }
  const pm = new THREE.PMREMGenerator(renderer); let rt = null; const feita = new THREE.Color(9, 9, 9);
  cena.add(ceu);
  /** O reflexo é refeito só quando a luz do céu mudou de verdade. */
  return (tempo) => {
    mat.uniforms.t.value = tempo;
    if (Math.abs(FASE.r - feita.r) + Math.abs(FASE.g - feita.g) + Math.abs((FASE.b % 1) - (feita.b % 1)) + Math.abs(Math.floor(FASE.b) - Math.floor(feita.b)) / 64 < 0.09) return;
    feita.copy(FASE); chao.material.color.set(0x4a2f55).lerp(new THREE.Color(0x8a8078), FASE.r).lerp(new THREE.Color(0x15121f), FASE.g); const novo = pm.fromScene(mini, 0.02, 0.1, 50); cena.environment = novo.texture; rt?.dispose(); rt = novo;
  };
}

/** Profundidade assada numa textura: raso, espuma e ondas na placa de vídeo usam o mesmo fundo da física. */
const AREA = { x: 290, z: -530, lx: 860, lz: 1060 };
function texturaFundo() {
  const N = 420, d = new Uint16Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) d[j * N + i] = THREE.DataUtils.toHalfFloat(NIVEL_MAR - terreno(AREA.x + ((i + 0.5) / N) * AREA.lx, AREA.z + ((j + 0.5) / N) * AREA.lz));
  const t = new THREE.DataTexture(d, N, N, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export function criarMar(cena) {
  // Grade densa perto da câmera e larga no horizonte; acompanha a câmera, e a onda vem da posição no mundo.
  const n = 120, g = new THREE.PlaneGeometry(2, 2, n, n); g.rotateX(-Math.PI / 2); const q = g.attributes.position, w = (a) => 46 * a + 1454 * a * a * a; for (let i = 0; i < q.count; i++) q.setXYZ(i, w(q.getX(i)), 0, w(q.getZ(i)));
  const mat = new THREE.ShaderMaterial({
    fog: true, transparent: true, side: THREE.DoubleSide,
    uniforms: { ...THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 } }]), fundo: { value: texturaFundo() } },
    vertexShader: `varying vec3 w; uniform float t; uniform sampler2D fundo;
      #include <fog_pars_vertex>
      void main(){ vec4 q = modelMatrix * vec4(position,1.0); q.x = max(q.x, 333.0);
        float D = texture2D(fundo, (q.xz - vec2(${AREA.x}.0, ${AREA.z}.0))/vec2(${AREA.lx}.0, ${AREA.lz}.0)).r, k = clamp(D/2.5, 0.12, 1.0) * (1.0 - smoothstep(140.0, 420.0, length(q.xz - cameraPosition.xz)));
        q.y += (sin(q.x*0.19 + t*1.15)*0.10 + sin(q.z*0.16 - t*0.95 + 1.3)*0.08 + sin((q.x+q.z)*0.31 + t*1.7)*0.05)*k;
        w = q.xyz; vec4 mvPosition = viewMatrix * q; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying vec3 w; uniform float t; uniform sampler2D fundo; ${RUIDO}
      #include <fog_pars_fragment>
      void main(){
        float dist = length(cameraPosition - w); vec3 v = (cameraPosition - w) / dist; float dia = fogColor.r, noite = fogColor.g;
        vec2 p = w.xz; float e = 0.35, lod = 1.0 / (1.0 + dist * 0.012);
        float D = texture2D(fundo, (p - vec2(${AREA.x}.0, ${AREA.z}.0))/vec2(${AREA.lx}.0, ${AREA.lz}.0)).r; if (p.x > ${AREA.x + AREA.lx}.0) D = 9.0;
        float fino = 1.0 / (1.0 + dist * 0.05);
        // Oitavas giradas e alongadas: sem isso o reflexo desenha manchas redondas perto da câmera.
        #define ON(q) (rn(mat2(0.91,0.42,-0.24,0.52)*q*0.26+vec2(t*0.45,t*0.2))*0.62 + rn(mat2(0.62,-0.78,0.55,0.44)*q*0.8-vec2(t*0.7,-t*0.45))*0.30*lod + rn(mat2(0.35,0.94,-0.66,0.25)*q*2.3+vec2(-t*1.0,t*0.8))*0.13*lod + rn(mat2(0.8,-0.6,0.6,0.8)*q*5.5+vec2(t*1.6,-t*1.2))*0.05*fino)
        float a = ON(p), b = ON(p+vec2(e,0.0)), c = ON(p+vec2(0.0,e));
        vec3 n = normalize(vec3((a-b)/e*0.42 - cos(p.x*0.19+t*1.15)*0.02, 1.0, (a-c)/e*0.42 - cos(p.y*0.16-t*0.95+1.3)*0.013));
        vec3 S = dirSol(), L = vec3(${LUA.toArray().map((v) => v.toFixed(4)).join(',')});
        if (cameraPosition.y < w.y - 0.02) {                       // vista de baixo: espelho escuro com a janela de luz por cima
          float jan = smoothstep(0.45, 0.8, abs(v.y) + (a - 0.55)*0.4); vec3 luz = mix(mix(vec3(0.75,0.55,0.42), vec3(0.65,0.92,0.95), dia), vec3(0.06,0.10,0.20), noite);
          gl_FragColor = vec4(mix(vec3(0.02,0.16,0.20)*(1.0-noite*0.7), luz, jan), 0.94); return;
        }
        float fr = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
        vec3 r = reflect(-v, n); r.y = abs(r.y) + 0.01; r = normalize(r);
        float raso = exp(-max(D, 0.0)*0.42);
        vec3 prof = mix(mix(vec3(0.030,0.105,0.215), vec3(0.018,0.16,0.33), dia), vec3(0.008,0.018,0.045), noite), claro = mix(mix(vec3(0.10,0.50,0.50), vec3(0.09,0.62,0.63), dia), vec3(0.02,0.075,0.105), noite);
        claro *= 1.0 - 0.45*nublado(); vec3 cor = mix(mix(prof, cinza()*0.34, nublado()*0.6), claro, raso);
        cor += claro * pow(max(0.0, 1.0 - abs(rn(p*0.8 + t*0.35) - rn(p*0.8 - t*0.3 + 3.0))*3.2), 6.0) * raso * 0.55;                 // cáusticas no raso
        cor += claro * smoothstep(0.68, 0.95, a) * 0.22;                                                                              // crista translúcida
        cor = mix(cor, corCeu(r), clamp(fr, 0.0, 0.9));
        cor += mix(vec3(1.0,0.55,0.25), vec3(1.0,0.96,0.88), dia) * pow(max(dot(r, S), 0.0), 260.0) * 2.4 * (1.0 - noite) * (1.0 - nublado()) + vec3(0.62,0.72,1.0) * pow(max(dot(r, L), 0.0), 150.0) * 0.9 * noite * (1.0 - nublado());
        // Espuma: duas linhas que vão e voltam na beira, mais carneirinhos ao largo.
        float vai = sin(t*0.6 + rn(p*0.05)*7.0)*0.10 + rn(p*0.22)*0.16, esp = 1.0 - smoothstep(0.02, 0.17, abs(D - 0.10 - vai)); esp = max(esp, 0.75*(1.0 - smoothstep(0.0, 0.14, abs(D - 0.62 - vai*1.6)))); esp = max(esp, 1.0 - smoothstep(0.0, 0.10, D));
        esp *= smoothstep(0.26, 0.60, fb(p*0.9 + t*0.12) + 0.14); esp = max(esp, smoothstep(0.665, 0.78, fb(p*vec2(0.10,0.055) + vec2(t*0.05, 0.0)))*smoothstep(0.42, 0.62, fb(p*1.3 - t*0.2))*0.55*lod);
        cor = mix(cor, mix(mix(vec3(1.0,0.86,0.82), vec3(0.96,1.0,1.0), dia), vec3(0.20,0.23,0.34), noite), clamp(esp, 0.0, 1.0)*0.86);
        gl_FragColor = vec4(cor, clamp(mix(0.42, 1.0, smoothstep(0.0, 3.4, D)) + fr*0.4 + esp*0.4, 0.0, 1.0));
        #include <fog_fragment>
      }`,
  });
  const m = new THREE.Mesh(g, mat); m.position.y = NIVEL_MAR; m.frustumCulled = false; m.renderOrder = 2; cena.add(m);
  return (tempo, cam) => { mat.uniforms.t.value = tempo; if (cam) { m.position.x = cam.x; m.position.z = cam.z; } m.visible = !cam || cam.x > -250; };
}
