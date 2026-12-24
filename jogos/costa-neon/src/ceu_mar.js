// Céu em degradê, reflexo do ambiente e mar com brilho do sol e espuma.
import * as THREE from 'three';
import { GLSL_CEU, SOL_CEU } from 'jogo/materiais.js';
import { NIVEL_MAR } from 'jogo/mapa.js';

const RUIDO = /* glsl */`
float h2(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float rn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float fb(vec2 p){ return rn(p)*0.5+rn(p*2.03+7.1)*0.25+rn(p*4.1+3.7)*0.125+rn(p*8.2+1.3)*0.0625; }`;

export function criarCeu(renderer, cena) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform float t; ${GLSL_CEU} ${RUIDO}
    void main(){
      vec3 n = normalize(d); vec3 c = corCeu(n);
      vec3 sol = vec3(${SOL_CEU.toArray().map((v) => v.toFixed(4)).join(',')});
      float s = dot(n, sol);
      if (n.y > 0.0) {
        vec2 u = n.xz / (n.y + 0.16);
        float a = fb(u * vec2(1.5, 3.6) + vec2(t * 0.004, 0.0)), k = smoothstep(0.42, 0.72, a) * smoothstep(0.015, 0.12, n.y) * (1.0 - smoothstep(0.55, 0.95, n.y));
        float borda = smoothstep(0.46, 0.60, a) - smoothstep(0.60, 0.80, a);
        vec3 nuv = mix(vec3(0.58,0.54,0.63), vec3(1.0,0.70,0.49), pow(max(s,0.0), 1.5)) + vec3(1.0,0.55,0.35) * borda * (0.28 + 0.7 * pow(max(s,0.0), 4.0));
        c = mix(c, nuv, k * 0.72);
        vec2 e = floor(n.xz / (n.y + 0.4) * 130.0); float q = h2(e);
        c += vec3(0.9,0.85,1.0) * step(0.9965, q) * smoothstep(0.35, 0.8, n.y) * (1.0 - k) * 0.8;
      }
      c = mix(c, vec3(7.0,4.0,1.5), smoothstep(0.99895, 0.99925, s));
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
  const pm = new THREE.PMREMGenerator(renderer);
  cena.environment = pm.fromScene(mini, 0.02, 0.1, 50).texture;
  pm.dispose();
  cena.add(ceu);
  return (tempo) => { mat.uniforms.t.value = tempo; };
}

export function criarMar(cena) {
  const g = new THREE.PlaneGeometry(1500, 2400, 1, 1); g.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    fog: true, transparent: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 } }]),
    vertexShader: `varying vec3 w; #include <fog_pars_vertex>
      void main(){ vec4 q = modelMatrix * vec4(position,1.0); w = q.xyz; vec4 mvPosition = viewMatrix * q; gl_Position = projectionMatrix * mvPosition; #include <fog_vertex>
      }`.replace(/; #include/g, ';\n#include'),
    fragmentShader: `varying vec3 w; uniform float t; ${RUIDO}
      #include <fog_pars_fragment>
      void main(){
        float dist = length(cameraPosition - w); vec3 v = (cameraPosition - w) / dist;
        vec2 p = w.xz; float e = 0.35, lod = 1.0 / (1.0 + dist * 0.012);
        #define ON(q) (rn(q*0.22+vec2(t*0.55,t*0.2))*1.2 + rn(q*0.7-vec2(t*0.8,-t*0.5))*0.45*lod + rn(q*2.1+vec2(-t*1.1,t*0.9))*0.16*lod)
        float a = ON(p), b = ON(p+vec2(e,0.0)), c = ON(p+vec2(0.0,e));
        vec3 n = normalize(vec3((a-b)/e*0.42, 1.0, (a-c)/e*0.42));
        float fr = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
        vec3 r = reflect(-v, n); r.y = abs(r.y) + 0.01;
        float raso = 1.0 - smoothstep(340.0, 400.0, p.x);
        vec3 fundo = mix(vec3(0.045,0.10,0.24), vec3(0.10,0.50,0.52), raso);
        vec3 cor = mix(fundo, corCeu(normalize(r)), clamp(fr, 0.0, 0.92));
        vec3 sol = normalize(vec3(${SOL_CEU.toArray().map((v) => v.toFixed(4)).join(',')}));
        cor += vec3(1.0,0.55,0.25) * pow(max(dot(normalize(r), sol), 0.0), 220.0) * 3.0;
        float linha = 348.0 + sin(t*0.55 + p.y*0.045)*2.2 + rn(p*0.18)*3.5, d = p.x - linha;
        float esp = (1.0 - smoothstep(0.0, 2.6, abs(d))) + 0.7*(1.0 - smoothstep(0.0, 1.3, abs(d - 9.0 - sin(t*0.4+p.y*0.03)*2.0)));
        esp *= smoothstep(0.30, 0.62, fb(p*0.9 + t*0.12) + 0.12);
        cor = mix(cor, vec3(1.0,0.86,0.86), clamp(esp, 0.0, 1.0)*0.85);
        gl_FragColor = vec4(cor, mix(0.72, 1.0, smoothstep(344.0, 372.0, p.x)));
        #include <fog_fragment>
      }`,
  });
  const m = new THREE.Mesh(g, mat);
  m.position.set(340 + 750, NIVEL_MAR, 0);
  cena.add(m);
  return (tempo) => { mat.uniforms.t.value = tempo; };
}
