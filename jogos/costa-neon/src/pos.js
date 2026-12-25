// Acabamento da imagem: brilho dos neons, tons de filme, vinheta e borrão do nitro.
import * as THREE from 'three';

const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export class Pos {
  constructor(renderer) {
    this.r = renderer; this.brilho = true; this.nitro = 0; this.dano = 0;
    const op = { type: THREE.HalfFloatType, depthBuffer: false };
    this.alvo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.alvo.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.ao = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.ao2 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.raio = new THREE.WebGLRenderTarget(4, 4, op); this.sombra = true; this.raios = true; this.sol = new THREE.Vector3();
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
    // Sombra de contato: quanto cada ponto está cercado de geometria próxima. Metade da resolução, depois borrada sem passar das bordas.
    this.mAo = M(`uniform sampler2D z; uniform mat4 pi; uniform vec2 px; uniform float esc;
      vec3 P(vec2 q){ vec2 fp = px*0.5; q = (floor(q/fp)+0.5)*fp; vec4 v = pi*vec4(vec3(q, texture2D(z,q).r)*2.0-1.0, 1.0); return v.xyz/v.w; }
      void main(){ vec3 p = P(u); float d = -p.z; if (d > 95.0) { gl_FragColor = vec4(1.0, 1.0, 0.0, 1.0); return; }
        vec3 dx = P(u+vec2(px.x,0.0))-p, dx2 = p-P(u-vec2(px.x,0.0)), dy = P(u+vec2(0.0,px.y))-p, dy2 = p-P(u-vec2(0.0,px.y)); if (abs(dx2.z) < abs(dx.z)) dx = dx2; if (abs(dy2.z) < abs(dy.z)) dy = dy2;
        vec3 n = normalize(cross(dx, dy)); float g = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715))))*6.2831, s = 0.0, R = 0.75, raio = min(R*esc/d, 0.11);
        for (int i=0;i<10;i++){ float k = (float(i)+0.5)/10.0, a = g + float(i)*2.4; vec2 o = vec2(cos(a), sin(a))*k*raio; o.x *= px.x/px.y; vec3 v = P(u+o)-p; float l2 = dot(v,v); s += max(0.0, dot(n,v)/sqrt(l2+1e-4) - 0.12)*smoothstep(R*R*2.2, 0.0, l2); }
        gl_FragColor = vec4(mix(clamp(1.0 - s*0.30, 0.0, 1.0), 1.0, smoothstep(55.0,95.0,d)), clamp(d/95.0,0.0,1.0), 0.0, 1.0); }`, { z: { value: null }, pi: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() }, esc: { value: 1 } });
    this.mAoB = M(`uniform sampler2D m; uniform vec2 px; void main(){ vec2 c = texture2D(m,u).rg; float s = c.r, w = 1.0; for (int i=-2;i<2;i++) for (int j=-2;j<2;j++){ vec2 q = texture2D(m, u+(vec2(float(i),float(j))+0.5)*px).rg; float k = max(0.0, 1.0-abs(q.g-c.g)*140.0); s += q.r*k; w += k; } gl_FragColor = vec4(s/w, c.g, 0.0, 1.0); }`, { m: { value: null }, px: { value: new THREE.Vector2() } });
    // Raios de sol: o que é claro no céu escorre para longe do disco; prédios e copas cortam a luz.
    this.mRaio = M(`uniform sampler2D m, z; uniform vec2 sol; void main(){ vec2 q = u, d = (sol-u)/14.0*0.8; float s = 0.0, k = 1.0; for (int i=0;i<14;i++){ q += d; float ceu = step(0.99999, texture2D(z, clamp(q,0.0,1.0)).r); s += ceu*k*(0.25+smoothstep(0.35,0.0,length(q-sol))*2.2); k *= 0.93; } gl_FragColor = vec4(vec3(1.0,0.56,0.28)*s/14.0, 1.0); }`, { m: { value: null }, z: { value: null }, sol: { value: new THREE.Vector2() } });
    this.fim = M(`uniform sampler2D m,b1,b2,ao,rs; uniform float forca,nitro,dano,pb,fao,frs,agua,t; uniform vec2 px,lente; uniform sampler2D zz; uniform vec3 mar;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
      void main(){ vec2 U = u; if (agua > 0.0) U += vec2(sin(u.y*19.0+t*2.1), cos(u.x*17.0+t*1.7))*0.0022*agua; vec2 q = U-0.5; float l = dot(q,q); vec3 c;
        if (nitro > 0.01) { c = vec3(0.0); for (int i=0;i<8;i++){ float k = float(i)/8.0*nitro*0.11*smoothstep(0.02,0.4,l); vec2 p = 0.5+q*(1.0-k); c += vec3(texture2D(m,p+q*nitro*0.006).r, texture2D(m,p).g, texture2D(m,p-q*nitro*0.006).b); } c /= 8.0; }
        else { c = texture2D(m,U).rgb; vec3 viz = (texture2D(m,U+vec2(px.x,0.0)).rgb+texture2D(m,U-vec2(px.x,0.0)).rgb+texture2D(m,U+vec2(0.0,px.y)).rgb+texture2D(m,U-vec2(0.0,px.y)).rgb)*0.25; c = max(vec3(0.0), c + clamp(c-viz, -0.12, 0.12)*0.55); }
        float o = mix(1.0, texture2D(ao,u).r, fao); c *= mix(vec3(o*o, o*sqrt(o), o*1.0), vec3(1.0), smoothstep(0.9, 2.5, max(c.r,c.g)));
        c += texture2D(rs,u).rgb*frs;
        c += (texture2D(b1,u).rgb*0.55+texture2D(b2,u).rgb*0.75)*forca;
        // Debaixo d'água a luz some com a distância e puxa para o azul-esverdeado.
        if (agua > 0.0) { float z = texture2D(zz,U).r, d = lente.x*lente.y/(lente.y - z*(lente.y - lente.x)); c = mix(c, mix(c*vec3(0.42,0.86,0.95), mar, 1.0-exp(-d*0.062)), agua); }
        c = aces(c*0.74);
        float y = dot(c, vec3(0.3,0.59,0.11)); c = mix(vec3(y), c, 1.015);
        c = mix(c*vec3(0.94,1.0,1.08)+vec3(0.0,0.004,0.014), c*vec3(1.05,1.0,0.94), smoothstep(0.08,0.65,y));   // sombra fria, luz quente
        c *= 1.0 - l*0.48; c = mix(c, vec3(0.75,0.02,0.08), dano*smoothstep(0.08,0.5,l)*0.75);
        c = mix(vec3(dot(c,vec3(0.33))), c, 1.0-pb);
        c = mix(c*12.92, 1.055*pow(max(c,0.0),vec3(0.41666))-0.055, step(0.0031308,c));
        gl_FragColor = vec4(c,1.0); }`, { m: { value: null }, b1: { value: null }, b2: { value: null }, forca: { value: 0.9 }, nitro: { value: 0 }, dano: { value: 0 }, pb: { value: 0 }, ao: { value: null }, rs: { value: null }, fao: { value: 0 }, frs: { value: 0 }, agua: { value: 0 }, t: { value: 0 }, zz: { value: null }, lente: { value: new THREE.Vector2(0.25, 1500) }, mar: { value: new THREE.Color(0.03, 0.27, 0.33) }, px: { value: new THREE.Vector2() } });
    this.pb = 0;
  }
  tamanho(w, h) {
    this.alvo.setSize(w, h);
    const f = (n) => [Math.max(2, Math.round(w / n)), Math.max(2, Math.round(h / n))];
    this.ao.setSize(...f(2)); this.ao2.setSize(...f(2)); this.raio.setSize(...f(5)); this.a.setSize(...f(4)); this.b.setSize(...f(4)); this.c.setSize(...f(10)); this.d.setSize(...f(10));
  }
  amostras(n) { if (this.alvo.samples !== n) { this.alvo.samples = n; this.alvo.dispose(); } }
  passa(mat, alvo) { this.q.material = mat; this.r.setRenderTarget(alvo); this.r.render(this.q, this.cam); }
  desenha(cena, camera) {
    const r = this.r;
    r.setRenderTarget(this.alvo); r.render(cena, camera);
    const u = this.fim.uniforms, Z = this.alvo.depthTexture; u.zz.value = Z; u.agua.value = this.agua || 0; u.t.value = this.tempo || 0; u.px.value.set(1 / this.alvo.width, 1 / this.alvo.height); u.fao.value = this.sombra ? 1 : 0; u.frs.value = 0;
    if (this.sombra) {
      const a = this.mAo.uniforms; a.z.value = Z; a.pi.value.copy(camera.projectionMatrixInverse); a.px.value.set(1 / this.ao.width, 1 / this.ao.height); a.esc.value = 0.5 / Math.tan((camera.fov * Math.PI) / 360); this.passa(this.mAo, this.ao);
      this.mAoB.uniforms.m.value = this.ao.texture; this.mAoB.uniforms.px.value.set(1 / this.ao.width, 1 / this.ao.height); this.passa(this.mAoB, this.ao2);
    }
    if (this.raios && (this.forcaSol ?? 1) > 0.02 && !this.agua) {
      camera.getWorldDirection(DV); const frente = DV.dot(this.sol); if (frente > 0.12) { PV.copy(camera.position).addScaledVector(this.sol, 500).project(camera); this.mRaio.uniforms.z.value = Z; this.mRaio.uniforms.sol.value.set(PV.x * 0.5 + 0.5, PV.y * 0.5 + 0.5); this.passa(this.mRaio, this.raio); u.frs.value = 0.42 * Math.min(1, (frente - 0.12) * 2.2) * (this.forcaSol ?? 1); }
    }
    u.ao.value = this.ao2.texture; u.rs.value = this.raio.texture;
    if (this.brilho) {
      this.claro.uniforms.m.value = this.alvo.texture; this.claro.uniforms.px.value.set(1 / this.alvo.width, 1 / this.alvo.height);
      this.passa(this.claro, this.a);
      const bl = (de, para, x, y) => { this.borra.uniforms.m.value = de.texture; this.borra.uniforms.dir.value.set(x / de.width, y / de.height); this.passa(this.borra, para); };
      bl(this.a, this.b, 1, 0); bl(this.b, this.a, 0, 1);
      bl(this.a, this.c, 1.4, 0); bl(this.c, this.d, 0, 1); bl(this.d, this.c, 1.6, 0); bl(this.c, this.d, 0, 1.6);
    }
    u.m.value = this.alvo.texture; u.b1.value = this.a.texture; u.b2.value = this.d.texture;
    u.forca.value = this.brilho ? 0.58 : 0; u.nitro.value = this.nitro; u.dano.value = this.dano; u.pb.value = this.pb;
    this.passa(this.fim, null);
  }
}
const DV = new THREE.Vector3(), PV = new THREE.Vector3();
