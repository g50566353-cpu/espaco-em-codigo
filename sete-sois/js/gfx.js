// Acabamento visual feito à mão (sem bibliotecas extras): pós-processo com brilho e raios de sol,
// correção de cor própria, vento no capim e nas copas, variação de cor no chão, água com reflexo
// e contorno de luz nos personagens. Na qualidade "baixa" nada disto liga e o jogo desenha direto.
import * as THREE from 'three';

// relógio comum a todos os sombreadores que se mexem (vento, água)
export const GFX = { time: { value: 0 }, sky: { value: new THREE.Color('#bfe4ff') }, sunDir: new THREE.Vector3(28, 36, 20).normalize() };

// ruído suave em GLSL (valor, 2D), usado pelo chão, pela água e pelo céu
const NOISE = `
float gfxHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float gfxNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gfxHash(i), gfxHash(i + vec2(1.0, 0.0)), f.x), mix(gfxHash(i + vec2(0.0, 1.0)), gfxHash(i + vec2(1.0, 1.0)), f.x), f.y); }
float gfxFbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * gfxNoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
`;

// posição no mundo, levando em conta malhas instanciadas
const WORLD_POS = `
#ifdef USE_INSTANCING
  vec4 gfxW = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
#else
  vec4 gfxW = modelMatrix * vec4(transformed, 1.0);
#endif
`;

function chain(mat, key, fn) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); fn(sh); };
  const prevKey = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => prevKey() + '|' + key;
  mat.needsUpdate = true;
  return mat;
}

// vento: a ponta balança mais que a base. 'alt' é a altura (no espaço do objeto) em que o balanço chega ao máximo.
export function addWind(mat, amp = 0.08, alt = 1) {
  return chain(mat, 'vento' + amp + ':' + alt, sh => {
    sh.uniforms.uTime = GFX.time;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      {
        ${WORLD_POS}
        float k = clamp(position.y / ${alt.toFixed(3)}, 0.0, 1.0); k *= k;
        float w = sin(uTime * 1.9 + gfxW.x * 0.45 + gfxW.z * 0.31) + 0.45 * sin(uTime * 3.7 + gfxW.x * 1.3 - gfxW.z * 0.9);
        transformed.x += w * ${amp.toFixed(3)} * k;
        transformed.z += cos(uTime * 1.5 + gfxW.z * 0.4) * ${(amp * 0.6).toFixed(3)} * k;
      }`);
  });
}

// chão com manchas grandes de cor (capim mais seco, mais escuro…) para não ficar um tapete liso
export function addGroundVariation(mat, kind) {
  const forte = kind === 'grama' ? 1.0 : 0.6;
  return chain(mat, 'chao' + kind, sh => {
    sh.vertexShader = 'varying vec3 vGfxW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { ${WORLD_POS} vGfxW = gfxW.xyz; }`);
    sh.fragmentShader = 'varying vec3 vGfxW;\n' + NOISE + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      {
        float n1 = smoothstep(0.28, 0.72, gfxFbm(vGfxW.xz * 0.075)), n2 = gfxNoise(vGfxW.xz * 0.4);
        float mx = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), mn = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
        float sat = clamp((mx - mn) * 3.0, 0.0, 1.0);
        float n3 = smoothstep(0.3, 0.7, gfxFbm(vGfxW.xz * 0.06 + 7.3));
        diffuseColor.rgb *= mix(0.55, 1.15, n1) * mix(0.86, 1.06, n2);
        // manchas mais amareladas e mais escuras-frias (só onde já existe cor: o casarão cinza continua cinza)
        float f = sat * ${forte.toFixed(2)};
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.55, 1.12, 0.5), smoothstep(0.45, 0.9, n3) * 0.75 * f);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.7, 0.9, 1.0), smoothstep(0.45, 0.05, n1) * 0.5 * f);
      }`);
  });
}

// água: ondinhas que mexem o reflexo do sol, beira mais clara contra o céu (fresnel)
export function addWaterShader(mat) {
  mat.shininess = 160; mat.specular = new THREE.Color(0xffffff);
  return chain(mat, 'agua', sh => {
    sh.uniforms.uTime = GFX.time; sh.uniforms.uSky = GFX.sky;
    sh.vertexShader = 'varying vec3 vGfxW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { ${WORLD_POS} vGfxW = gfxW.xyz; }`);
    sh.fragmentShader = 'uniform float uTime; uniform vec3 uSky; varying vec3 vGfxW;\n' + NOISE + sh.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        vec2 p = vGfxW.xz;
        float e = 0.15;
        float h0 = gfxNoise(p * 0.7 + vec2(uTime * 0.35, uTime * 0.21)) + 0.5 * gfxNoise(p * 1.9 - vec2(uTime * 0.5, -uTime * 0.3));
        float hx = gfxNoise((p + vec2(e, 0.0)) * 0.7 + vec2(uTime * 0.35, uTime * 0.21)) + 0.5 * gfxNoise((p + vec2(e, 0.0)) * 1.9 - vec2(uTime * 0.5, -uTime * 0.3));
        float hz = gfxNoise((p + vec2(0.0, e)) * 0.7 + vec2(uTime * 0.35, uTime * 0.21)) + 0.5 * gfxNoise((p + vec2(0.0, e)) * 1.9 - vec2(uTime * 0.5, -uTime * 0.3));
        vec3 dn = vec3(-(hx - h0) / e, 0.0, -(hz - h0) / e) * 0.22;
        normal = normalize(normal + (viewMatrix * vec4(dn, 0.0)).xyz);
      }`)
      .replace('#include <opaque_fragment>', `
      {
        float fr = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 3.0);
        outgoingLight = mix(outgoingLight, uSky * 0.95, fr * 0.55);
        diffuseColor.a = mix(diffuseColor.a, 0.97, fr * 0.6);
      }
      #include <opaque_fragment>`);
  });
}

// contorno de luz (rim) para destacar personagens e coisas para pegar do cenário
export function addRim(root, força = 0.45, cor = 0xfff2d0) {
  const c = new THREE.Color(cor);
  root.traverse(o => {
    for (const m of [].concat(o.material || [])) {
      if (!m || m.userData.gfxRim || !(m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial)) continue;
      m.userData.gfxRim = true;
      chain(m, 'rim', sh => {
        sh.uniforms.uRimCol = { value: c }; sh.uniforms.uRimF = { value: força };
        sh.fragmentShader = 'uniform vec3 uRimCol; uniform float uRimF;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
          {
            vec3 gV = normalize(vViewPosition);
            float rim = pow(1.0 - clamp(dot(normal, gV), 0.0, 1.0), 2.5);
            outgoingLight += uRimCol * rim * uRimF * (0.35 + 0.65 * clamp(normal.y * 0.5 + 0.6, 0.0, 1.0));
          }
          #include <opaque_fragment>`);
        // o Lambert não declara vViewPosition: declara e preenche
        if (!/varying vec3 vViewPosition/.test(sh.vertexShader)) {
          sh.vertexShader = 'varying vec3 vViewPosition;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vViewPosition = - mvPosition.xyz;');
          sh.fragmentShader = 'varying vec3 vViewPosition;\n' + sh.fragmentShader;
        }
      });
    }
  });
}

// céu: degradê, halo e disco do sol (forte o bastante para brilhar no pós) e nuvens finas que andam
export function makeSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color('#3f8fe0') }, horizon: { value: new THREE.Color('#bfe4ff') }, sunDir: { value: GFX.sunDir }, sunCol: { value: new THREE.Color('#fff3c4') }, uTime: GFX.time },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunCol; uniform float uTime; varying vec3 vDir;
      ${NOISE}
      void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, -0.2, 1.0);
        vec3 c = mix(horizon, top, pow(max(h, 0.0), 0.5));
        c = mix(c, horizon * 1.08, exp(-max(h, 0.0) * 14.0) * 0.6);          // faixa clara rente ao horizonte
        float s = max(dot(d, sunDir), 0.0);
        c += sunCol * (pow(s, 12.0) * 0.22 + pow(s, 90.0) * 0.45);           // halo
        // nuvens altas (projetadas num plano): somem perto do horizonte
        if (d.y > 0.02) {
          vec2 uv = d.xz / (d.y + 0.12) * 1.6 + vec2(uTime * 0.012, uTime * 0.004);
          float n = gfxFbm(uv) * 0.75 + gfxFbm(uv * 2.7 + 3.1) * 0.35;
          float cl = smoothstep(0.52, 0.86, n) * smoothstep(0.02, 0.25, d.y);
          vec3 ccol = mix(vec3(1.0), horizon, 0.25) + sunCol * pow(s, 6.0) * 0.35;
          c = mix(c, ccol, cl * 0.75);
        }
        c += sunCol * smoothstep(0.9993, 0.99965, s) * 5.0;                 // disco do sol
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 16), mat);
  m.renderOrder = -10; m.frustumCulled = false;
  m.setColors = (ceu, neblina) => {
    const hz = new THREE.Color(neblina || ceu);
    mat.uniforms.horizon.value.copy(hz);
    mat.uniforms.top.value.copy(new THREE.Color(ceu)).lerp(new THREE.Color('#1f5fbf'), 0.45);
    GFX.sky.value.copy(hz).lerp(mat.uniforms.top.value, 0.35);
  };
  m.setSun = (col) => mat.uniforms.sunCol.value.copy(new THREE.Color(col)).lerp(new THREE.Color('#fff3c4'), 0.5);
  return m;
}

// poeirinha de sol flutuando em volta do jogador (brilha um pouco no pós)
export class Motes {
  constructor(scene, n = 140) {
    const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), ph = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 30; p[i * 3 + 1] = Math.random() * 8; p[i * 3 + 2] = (Math.random() - 0.5) * 30; ph[i] = Math.random() * 6.28; }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('fase', new THREE.BufferAttribute(ph, 1));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uTime: GFX.time, uCenter: { value: new THREE.Vector3() }, uCol: { value: new THREE.Color('#fff1b8') }, uSize: { value: 1 } },
      vertexShader: `attribute float fase; uniform float uTime; uniform vec3 uCenter; uniform float uSize; varying float vA;
        void main(){
          vec3 q = position + vec3(sin(uTime * 0.3 + fase) * 1.2, sin(uTime * 0.21 + fase * 2.0) * 0.8 + uTime * 0.15, cos(uTime * 0.27 + fase) * 1.2);
          q.xz = mod(q.xz - uCenter.xz + 15.0, 30.0) - 15.0 + uCenter.xz;   // a nuvem de pó acompanha o jogador
          q.y = mod(q.y - uCenter.y + 2.0, 8.0) - 2.0 + uCenter.y;
          vec4 mv = modelViewMatrix * vec4(q, 1.0);
          vA = (0.5 + 0.5 * sin(uTime * 1.3 + fase * 3.0)) * smoothstep(40.0, 8.0, -mv.z);
          gl_PointSize = uSize * 70.0 / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uCol; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.0, length(d)); gl_FragColor = vec4(uCol * 1.6, a * vA * 0.55); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.pts = new THREE.Points(geo, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 5;
    scene.add(this.pts);
  }
  update(center, pr) { this.mat.uniforms.uCenter.value.copy(center); this.mat.uniforms.uSize.value = pr; }
}

// ---------- pós-processo ----------
const VS = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';

export class Post {
  constructor(renderer) {
    this.r = renderer; this.on = false; this.rays = false;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.quad = new THREE.Mesh(tri); this.quad.frustumCulled = false;
    this.qs = new THREE.Scene(); this.qs.add(this.quad);
    const ext = renderer.extensions;
    this.type = (ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float')) ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.thr = this.type === THREE.HalfFloatType ? 1.0 : 0.85;   // sem cor HDR o limite do brilho desce
    this.bright = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, thr: { value: this.thr } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D t; uniform float thr; varying vec2 vUv;
        void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b));
          float k = clamp((l - thr) / max(l, 1e-4), 0.0, 1.0) ; k = smoothstep(0.0, 1.0, k);
          gl_FragColor = vec4(min(c * k, vec3(8.0)), 1.0); }` });
    // descer: 4 amostras em X (filtro de caixa com deslocamento de meio texel)
    this.down = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
        void main(){ vec3 c = texture2D(t, vUv).rgb * 4.0;
          c += texture2D(t, vUv + px * vec2(-1.0, -1.0)).rgb + texture2D(t, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(t, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(t, vUv + px * vec2(1.0, 1.0)).rgb;
          gl_FragColor = vec4(c / 8.0, 1.0); }` });
    // subir: tenda 3x3 somada por cima do nível maior
    this.up = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
      blending: THREE.AdditiveBlending, transparent: true,
      fragmentShader: `uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
        void main(){ vec3 c = texture2D(t, vUv).rgb * 4.0;
          c += (texture2D(t, vUv + vec2(px.x, 0.0)).rgb + texture2D(t, vUv - vec2(px.x, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, px.y)).rgb + texture2D(t, vUv - vec2(0.0, px.y)).rgb) * 2.0;
          c += texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv + vec2(-px.x, px.y)).rgb;
          gl_FragColor = vec4(c / 16.0, 1.0); }` });
    // sombra de contato (SSAO): olha a profundidade em volta de cada ponto e escurece cantos, pés de parede e frestas
    this.ao = new THREE.ShaderMaterial({ uniforms: { tDepth: { value: null }, projInv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, radius: { value: 1.0 }, force: { value: 1.9 } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tDepth; uniform mat4 projInv; uniform mat4 proj; uniform float radius; uniform float force; varying vec2 vUv;
        vec3 viewPos(vec2 uv){ float d = texture2D(tDepth, uv).x; vec4 p = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          float d0 = texture2D(tDepth, vUv).x;
          if (d0 >= 0.99999) { gl_FragColor = vec4(1.0); return; }
          vec3 P = viewPos(vUv);
          vec3 N = normalize(cross(dFdx(P), dFdy(P)));
          float a = hash(gl_FragCoord.xy) * 6.2831;
          vec3 rv = vec3(cos(a), sin(a), 0.0);
          vec3 T = normalize(rv - N * dot(rv, N)); vec3 B = cross(N, T);
          float occ = 0.0; float rad = radius * (0.6 + 0.4 * clamp(-P.z / 6.0, 0.0, 1.0));
          for (int i = 0; i < 12; i++) {
            float fi = float(i);
            float r = (fi + 0.5) / 12.0; r = mix(0.12, 1.0, r * r);
            float an = fi * 2.399 + a;
            float h = fract(fi * 0.618 + hash(gl_FragCoord.yx)) * 0.85 + 0.15;
            vec3 dir = T * cos(an) * sqrt(1.0 - h * h) + B * sin(an) * sqrt(1.0 - h * h) + N * h;
            vec3 S = P + dir * rad * r;
            vec4 q = proj * vec4(S, 1.0); vec2 suv = q.xy / q.w * 0.5 + 0.5;
            if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) continue;
            float sz = viewPos(suv).z;
            float range = smoothstep(0.0, 1.0, rad * 0.55 / max(abs(P.z - sz), 1e-3));
            occ += step(S.z + 0.03, sz) * range;
          }
          float ao = 1.0 - occ / 12.0 * force;
          ao = mix(ao, 1.0, smoothstep(35.0, 70.0, -P.z));   // longe some (a neblina já cobre)
          gl_FragColor = vec4(vec3(pow(clamp(ao, 0.0, 1.0), 1.3)), 1.0);
        }` });
    this.comp = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: null }, tBloom: { value: null }, tAO: { value: null }, useAO: { value: 0 }, aoPx: { value: new THREE.Vector2() }, bloom: { value: 0.6 }, sunUv: { value: new THREE.Vector2(0.5, 0.8) }, sunVis: { value: 0 }, rays: { value: 0 },
        sunCol: { value: new THREE.Color('#ffe9b0') }, aspect: { value: 1 }, time: GFX.time },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tScene; uniform sampler2D tBloom; uniform sampler2D tAO; uniform float useAO; uniform vec2 aoPx; uniform float bloom; uniform vec2 sunUv; uniform float sunVis; uniform float rays; uniform vec3 sunCol; uniform float aspect; uniform float time; varying vec2 vUv;
        vec3 shoulder(vec3 x){ const float k = 0.78; vec3 o = x - k; return mix(x, k + o / (1.0 + o / (1.0 - k)), step(k, x)); }
        vec3 toSrgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
        void main(){
          vec3 c = texture2D(tScene, vUv).rgb;
          if (useAO > 0.5) {   // borra o AO num 3x3 leve (ele vem em meia resolução e com ruído)
            float ao = texture2D(tAO, vUv).r * 4.0;
            ao += texture2D(tAO, vUv + vec2(aoPx.x, 0.0)).r + texture2D(tAO, vUv - vec2(aoPx.x, 0.0)).r + texture2D(tAO, vUv + vec2(0.0, aoPx.y)).r + texture2D(tAO, vUv - vec2(0.0, aoPx.y)).r;
            ao += texture2D(tAO, vUv + aoPx * 1.5).r + texture2D(tAO, vUv - aoPx * 1.5).r + texture2D(tAO, vUv + vec2(aoPx.x, -aoPx.y) * 1.5).r + texture2D(tAO, vUv + vec2(-aoPx.x, aoPx.y) * 1.5).r;
            c *= ao / 12.0;
          }
          vec3 b = texture2D(tBloom, vUv).rgb;
          c += b * bloom;
          // raios de sol: borra o brilho em direção ao sol (só quando ele está na tela)
          if (rays > 0.0 && sunVis > 0.001) {
            vec2 d = (sunUv - vUv) / 22.0; vec2 uv = vUv; float w = 1.0; vec3 acc = vec3(0.0);
            float j = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453);
            uv += d * j;
            for (int i = 0; i < 22; i++) { acc += texture2D(tBloom, uv).rgb * w; w *= 0.93; uv += d; }
            vec2 q = (vUv - sunUv) * vec2(aspect, 1.0);
            c += acc / 22.0 * sunCol * rays * sunVis * (0.6 + 0.4 * exp(-dot(q, q) * 2.0));
          }
          c = shoulder(max(c, 0.0));
          c = toSrgb(clamp(c, 0.0, 1.0));
          // cor: um pouco mais de contraste e de saturação, luz quente e sombra levemente fria
          float l = dot(c, vec3(0.299, 0.587, 0.114));
          c = mix(vec3(l), c, 1.03);
          c = mix(c, c * c * (3.0 - 2.0 * c), 0.3);
          c += vec3(0.025, 0.012, -0.02) * smoothstep(0.45, 1.0, l) + vec3(-0.012, 0.0, 0.018) * (1.0 - smoothstep(0.0, 0.45, l));
          // vinheta suave
          vec2 v = (vUv - 0.5) * vec2(aspect, 1.0); c *= 1.0 - smoothstep(0.45, 1.25, length(v)) * 0.28;
          // pontilhado contra faixas no degradê do céu
          c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
          gl_FragColor = vec4(c, 1.0);
        }` });
    this.mips = []; this.w = 0; this.h = 0;
  }

  setQuality(q) {
    this.on = q !== 'baixa'; this.rays = q === 'alta'; this.useAO = q !== 'baixa'; this.levels = q === 'alta' ? 5 : 4;
    this.comp.uniforms.bloom.value = q === 'alta' ? 0.75 : 0.6;
    this.dispose(); if (this.w) this.setSize(this.w, this.h);
  }
  dispose() { if (this.rt) { this.rt.depthTexture && this.rt.depthTexture.dispose(); this.rt.dispose(); } this.rt = null; if (this.aoRT) this.aoRT.dispose(); this.aoRT = null; for (const m of this.mips) m.dispose(); this.mips = []; }
  setSize(w, h) {
    this.w = w; this.h = h; this.comp.uniforms.aspect.value = w / h;
    if (!this.on) { this.dispose(); return; }
    const o = { type: this.type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    if (!this.rt) { this.rt = new THREE.WebGLRenderTarget(w, h, { type: this.type, samples: 4 }); this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); }
    else this.rt.setSize(w, h);
    const aw = Math.max(1, w >> 1), ah = Math.max(1, h >> 1);
    if (this.useAO) { if (!this.aoRT) this.aoRT = new THREE.WebGLRenderTarget(aw, ah, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); else this.aoRT.setSize(aw, ah); }
    for (const m of this.mips) m.dispose(); this.mips = [];
    let mw = w >> 1, mh = h >> 1;
    for (let i = 0; i < this.levels && mw > 4 && mh > 4; i++) { this.mips.push(new THREE.WebGLRenderTarget(mw, mh, o)); mw >>= 1; mh >>= 1; }
  }
  pass(mat, target, clear = true) { this.quad.material = mat; this.r.setRenderTarget(target); if (clear) this.r.clear(); this.r.render(this.qs, this.cam); }

  render(scene, camera) {
    const r = this.r;
    if (!this.on || !this.rt) { r.setRenderTarget(null); r.render(scene, camera); return; }
    r.setRenderTarget(this.rt); r.render(scene, camera);
    const ac = r.autoClear; r.autoClear = false;
    // brilho: separa o que passa do limite, desce a pirâmide e volta somando
    this.bright.uniforms.t.value = this.rt.texture; this.pass(this.bright, this.mips[0]);
    for (let i = 1; i < this.mips.length; i++) { const s = this.mips[i - 1]; this.down.uniforms.t.value = s.texture; this.down.uniforms.px.value.set(1 / s.width, 1 / s.height); this.pass(this.down, this.mips[i]); }
    for (let i = this.mips.length - 1; i > 0; i--) { const s = this.mips[i]; this.up.uniforms.t.value = s.texture; this.up.uniforms.px.value.set(1 / s.width, 1 / s.height); this.pass(this.up, this.mips[i - 1], false); }
    // posição do sol na tela para os raios
    const u = this.comp.uniforms;
    if (this.useAO && this.aoRT) {
      const a = this.ao.uniforms; a.tDepth.value = this.rt.depthTexture; a.proj.value.copy(camera.projectionMatrix); a.projInv.value.copy(camera.projectionMatrixInverse);
      this.pass(this.ao, this.aoRT); u.tAO.value = this.aoRT.texture; u.useAO.value = 1; u.aoPx.value.set(1 / this.aoRT.width, 1 / this.aoRT.height);
    } else u.useAO.value = 0;
    if (this.rays) {
      const sp = _v.copy(GFX.sunDir).multiplyScalar(300).add(camera.position).project(camera);
      const vis = sp.z < 1 && sp.z > -1 ? 1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(sp.x), Math.abs(sp.y)), 0.9, 1.6) : 0;
      camera.getWorldDirection(_d);
      u.sunUv.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); u.sunVis.value = vis * THREE.MathUtils.clamp(_d.dot(GFX.sunDir) * 2, 0, 1); u.rays.value = 0.9;
    } else u.rays.value = 0;
    u.tScene.value = this.rt.texture; u.tBloom.value = this.mips[0].texture;
    this.pass(this.comp, null);
    r.autoClear = ac;
  }
}
const _v = new THREE.Vector3(), _d = new THREE.Vector3();
