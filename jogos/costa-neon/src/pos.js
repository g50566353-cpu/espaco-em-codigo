// Acabamento da imagem: brilho dos neons, tons de filme, vinheta e borrão do nitro.
import * as THREE from 'three';

const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export class Pos {
  constructor(renderer) {
    this.r = renderer; this.brilho = true; this.nitro = 0; this.dano = 0;
    const op = { type: THREE.HalfFloatType, depthBuffer: false };
    this.alvo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.a = new THREE.WebGLRenderTarget(4, 4, op); this.b = new THREE.WebGLRenderTarget(4, 4, op);
    this.c = new THREE.WebGLRenderTarget(4, 4, op); this.d = new THREE.WebGLRenderTarget(4, 4, op);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false;
    const M = (fs, un) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;' + fs, uniforms: un, depthTest: false, depthWrite: false });
    this.claro = M(`uniform sampler2D m; uniform vec2 px; void main(){ vec3 c = vec3(0.0);
      for (int i=0;i<4;i++){ vec2 o = vec2(i<2?-1.0:1.0, mod(float(i),2.0)<0.5?-1.0:1.0); vec3 s = min(texture2D(m,u+o*px).rgb, vec3(6.0)); c += s*smoothstep(0.95,1.7,max(s.r,max(s.g,s.b))); }
      gl_FragColor = vec4(c*0.25,1.0); }`, { m: { value: null }, px: { value: new THREE.Vector2() } });
    this.borra = M(`uniform sampler2D m; uniform vec2 dir; void main(){ vec3 c = texture2D(m,u).rgb*0.227;
      c += (texture2D(m,u+dir*1.385).rgb+texture2D(m,u-dir*1.385).rgb)*0.316; c += (texture2D(m,u+dir*3.23).rgb+texture2D(m,u-dir*3.23).rgb)*0.0703; gl_FragColor = vec4(c,1.0); }`, { m: { value: null }, dir: { value: new THREE.Vector2() } });
    this.fim = M(`uniform sampler2D m,b1,b2; uniform float forca,nitro,dano,pb;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
      void main(){ vec2 q = u-0.5; float l = dot(q,q); vec3 c;
        if (nitro > 0.01) { c = vec3(0.0); for (int i=0;i<8;i++){ float k = float(i)/8.0*nitro*0.11*smoothstep(0.02,0.4,l); vec2 p = 0.5+q*(1.0-k); c += vec3(texture2D(m,p+q*nitro*0.006).r, texture2D(m,p).g, texture2D(m,p-q*nitro*0.006).b); } c /= 8.0; }
        else c = texture2D(m,u).rgb;
        c += (texture2D(b1,u).rgb*0.55+texture2D(b2,u).rgb*0.75)*forca;
        c = aces(c*0.70);
        float y = dot(c, vec3(0.3,0.59,0.11)); c = mix(vec3(y), c, 1.14);
        c = mix(c, c*vec3(1.04,0.97,1.03)+vec3(0.012,0.0,0.022), 0.7);
        c *= 1.0 - l*0.62; c = mix(c, vec3(0.75,0.02,0.08), dano*smoothstep(0.08,0.5,l)*0.75);
        c = mix(vec3(dot(c,vec3(0.33))), c, 1.0-pb);
        c = mix(c*12.92, 1.055*pow(max(c,0.0),vec3(0.41666))-0.055, step(0.0031308,c));
        gl_FragColor = vec4(c,1.0); }`, { m: { value: null }, b1: { value: null }, b2: { value: null }, forca: { value: 0.9 }, nitro: { value: 0 }, dano: { value: 0 }, pb: { value: 0 } });
    this.pb = 0;
  }
  tamanho(w, h) {
    this.alvo.setSize(w, h);
    const f = (n) => [Math.max(2, Math.round(w / n)), Math.max(2, Math.round(h / n))];
    this.a.setSize(...f(4)); this.b.setSize(...f(4)); this.c.setSize(...f(10)); this.d.setSize(...f(10));
  }
  amostras(n) { if (this.alvo.samples !== n) { this.alvo.samples = n; this.alvo.dispose(); } }
  passa(mat, alvo) { this.q.material = mat; this.r.setRenderTarget(alvo); this.r.render(this.q, this.cam); }
  desenha(cena, camera) {
    const r = this.r;
    r.setRenderTarget(this.alvo); r.render(cena, camera);
    const u = this.fim.uniforms;
    if (this.brilho) {
      this.claro.uniforms.m.value = this.alvo.texture; this.claro.uniforms.px.value.set(1 / this.alvo.width, 1 / this.alvo.height);
      this.passa(this.claro, this.a);
      const bl = (de, para, x, y) => { this.borra.uniforms.m.value = de.texture; this.borra.uniforms.dir.value.set(x / de.width, y / de.height); this.passa(this.borra, para); };
      bl(this.a, this.b, 1, 0); bl(this.b, this.a, 0, 1);
      bl(this.a, this.c, 1.4, 0); bl(this.c, this.d, 0, 1); bl(this.d, this.c, 1.6, 0); bl(this.c, this.d, 0, 1.6);
    }
    u.m.value = this.alvo.texture; u.b1.value = this.a.texture; u.b2.value = this.d.texture;
    u.forca.value = this.brilho ? 0.9 : 0; u.nitro.value = this.nitro; u.dano.value = this.dano; u.pb.value = this.pb;
    this.passa(this.fim, null);
  }
}
