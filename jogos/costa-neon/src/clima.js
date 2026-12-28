// Clima da baía: céu limpo, nuvens, chuva e tempestade. Cuida da água que cai, do chão molhado, do relâmpago e dos guarda-chuvas.
import * as THREE from 'three';
import { CLIMA, materialGeral } from 'jogo/materiais.js';
import { lojas, alturaChao, fundura } from 'jogo/mapa.js';
import { Malha, V } from 'jogo/malha.js';
import { acaso, limitar, sorteia } from 'jogo/base.js';

const TIPOS = {
  limpo: { nome: 'Céu limpo', nub: 0, chuva: 0, dura: [300, 480] },
  nublado: { nome: 'Nublado', nub: 0.62, chuva: 0, dura: [50, 90] },
  chuva: { nome: 'Chuva', nub: 0.88, chuva: 0.62, dura: [120, 200] },
  tempestade: { nome: 'Tempestade', nub: 1, chuva: 1, dura: [100, 160] },
};
const CAIXA = { x: 26, y: 14, z: 26 };
const CORES_GC = [0xe0344a, 0x19a7c9, 0xffc23a, 0x7a5cff, 0x2f9b67, 0xff7eb6, 0x2a3350].map((c) => new THREE.Color(c));

export class Clima {
  constructor(m, cena, leve) {
    this.m = m; this.tipo = 'limpo'; this.fixo = null; this.t = acaso(...TIPOS.limpo.dura); this.nub = this.chuva = this.molhado = 0; this.luz = 0; this.tRaio = 9; this.pinga = 0; this.casa = null;
    // Cada gota é um risco com duas pontas. A placa de vídeo repete a caixa de gotas em volta da câmera, presa ao mundo.
    const n = leve ? 1600 : 4600, b = new Float32Array(n * 6), f = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const p = [Math.random(), Math.random(), Math.random()]; for (let k = 0; k < 2; k++) { b.set(p, i * 6 + k * 3); f[i * 2 + k] = k; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(b, 3)); g.setAttribute('ponta', new THREE.BufferAttribute(f, 1)); this.n = n; this.g = g;
    this.u = { t: { value: 0 }, risco: { value: new THREE.Vector3() }, vento: { value: new THREE.Vector2(2.2, 0.8) }, forca: { value: 0 }, sala: { value: new THREE.Vector4(0, 0, 0, 0) }, cor: { value: new THREE.Color() } };
    this.gotas = new THREE.LineSegments(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `attribute float ponta; uniform float t; uniform vec3 risco; uniform vec2 vento; varying vec3 w; varying float a;
        void main(){ vec3 L = vec3(${CAIXA.x}.0, ${CAIXA.y}.0, ${CAIXA.z}.0), v = vec3(vento.x, -17.0 - 5.0*fract(position.x*37.0), vento.y);
          w = mod(position*L + v*t - cameraPosition, L) - L*0.5 + cameraPosition; vec3 d = w - cameraPosition; w += risco*ponta;
          a = (1.0 - ponta*0.75) * smoothstep(0.6, 2.4, length(d)) * (1.0 - smoothstep(8.5, 12.8, length(d.xz)));
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      fragmentShader: `uniform float forca; uniform vec4 sala; uniform vec3 cor; varying vec3 w; varying float a;
        void main(){ if (abs(w.x-sala.x) < sala.z && abs(w.z-sala.y) < sala.w) discard; gl_FragColor = vec4(cor, a*forca); }`,
    }));
    this.gotas.frustumCulled = false; this.gotas.renderOrder = 7; this.gotas.visible = false; cena.add(this.gotas);
    const c = new Malha(), T = [0.55, 0, 0], N = 8, R = 0.72;
    for (let k = 0; k < N; k++) { const a = (k / N) * 6.2832, b2 = ((k + 1) / N) * 6.2832, A = V(Math.sin(a) * R, 0.84, Math.cos(a) * R), B = V(Math.sin(b2) * R, 0.84, Math.cos(b2) * R), a1 = V(Math.sin(a) * R * 0.55, 1.04, Math.cos(a) * R * 0.55), b1 = V(Math.sin(b2) * R * 0.55, 1.04, Math.cos(b2) * R * 0.55), O = V(0, 1.11, 0), cor = k % 2 ? 0xffffff : 0xe4e4e4; c.tri(A, B, a1, cor, T); c.tri(B, b1, a1, cor, T); c.tri(a1, b1, O, cor, T); }
    this.panos = new THREE.InstancedMesh(c.geo(), materialGeral({ side: THREE.DoubleSide }), 40);
    const h = new Malha(); h.cilindro(0, -0.08, 0, 0.012, 0.012, 1.26, 0x2a2834, [0.35, 0.6, 0], 6); h.cilindro(0, -0.1, 0, 0.022, 0.022, 0.14, 0x4a3020, T, 6);
    this.cabos = new THREE.InstancedMesh(h.geo(), materialGeral(), 40);
    for (const i of [this.panos, this.cabos]) { i.frustumCulled = false; i.castShadow = true; i.count = 0; cena.add(i); }
    this.panos.setColorAt(0, CORES_GC[0]);
  }
  get nome() { return TIPOS[this.tipo].nome; }
  /** Muda o tempo. `ja` pula a transição; `fixo` impede a troca automática. */
  vai(tipo, ja = false) { this.tipo = tipo; this.t = acaso(...TIPOS[tipo].dura); this.tRaio = acaso(6, 12); if (ja) { this.nub = TIPOS[tipo].nub; this.chuva = TIPOS[tipo].chuva; this.molhado = this.chuva ? 1 : 0; this.publica(); } }
  escolhe(tipo) { this.fixo = tipo; if (tipo) this.vai(tipo); else this.t = Math.min(this.t, 60); }
  proximo() { const c = this.tipo; if (c === 'limpo') { this.seco = false; return 'nublado'; } if (c === 'nublado') return this.seco ? 'limpo' : Math.random() < 0.35 ? 'tempestade' : 'chuva'; this.seco = true; return 'nublado'; }
  /** Entrega os valores a quem desenha: a nebulosidade viaja junto da hora do dia. */
  publica() { CLIMA.nub = this.nub; CLIMA.molhado.value = this.molhado; CLIMA.pingos.value = this.chuva; }
  passo(dt) {
    const m = this.m, q = TIPOS[this.tipo];
    // Missão e trabalho em andamento terminam com o mesmo tempo em que começaram.
    if (!this.fixo && !m.missoes.ativa && !m.vidaUrbana.trabalho && (this.t -= dt) <= 0) this.vai(this.proximo());
    const anda = (v, alvo, s) => v + limitar(alvo - v, -dt / s, dt / s);
    this.nub = anda(this.nub, q.nub, 28); this.chuva = anda(this.chuva, this.nub > q.nub - 0.25 ? q.chuva : 0, 14); this.molhado = anda(this.molhado, this.chuva > 0.08 ? 1 : 0, this.chuva > 0.08 ? 22 : 75);
    m.frota.molhado = this.molhado; this.publica();
    const j = m.jogador, l = m.vidaUrbana.interior(), h = m.moradia.dentro(); this.casa = l ? { x: l.x, z: l.z, w: 8, d: 8 } : h ? { x: h.x, z: h.z, w: 8.5, d: 7 } : null;
    this.luz = Math.max(0, this.luz - dt * 1.5);
    if (this.tipo === 'tempestade' && this.chuva > 0.7 && (this.tRaio -= dt) <= 0) { this.tRaio = acaso(14, 26); this.alvoLuz = 1; m.som.trovao(acaso(0.6, 2.4), acaso(0.5, 1)); }
    // O clarão sobe e desce uma vez só, devagar: relâmpago não pisca a tela.
    if (this.alvoLuz) { this.luz = Math.min(1, this.luz + dt * 5.5); if (this.luz >= 1) this.alvoLuz = 0; }
    if (this.chuva > 0.1) { this.pinga += dt * 70 * this.chuva; while (this.pinga > 1) { this.pinga--; const x = m.foco.x + acaso(-13, 13), z = m.foco.z + acaso(-13, 13); if (this.coberto(x, z)) continue; m.efeitos.solta('pingo', x, fundura(x, z) > 0.1 ? -0.36 : alturaChao(x, z) + 0.05, z, acaso(-0.5, 0.5), 1.1, acaso(-0.5, 0.5)); } }
    for (const p of m.pessoas.lista) {
      if (p.papel !== 'pedestre') continue; if (this.chuva < 0.15) { p.guardaChuva = 0; p.sorteou = 0; continue; }
      if (!p.sorteou) { p.sorteou = 1; p.temGC = Math.random() < 0.68; p.corGC = sorteia(CORES_GC); }
      p.guardaChuva = p.temGC && p.chao && !p.sentado && !p.nocaute && !p.nadando && !p.rende && !p.golpe && !p.celular && !p.aponta && !p.danca && !p.agacha && !p.luta && p.estado !== 'caido' && p.vel < 3 && fundura(p.x, p.z) < 0.05 && !this.coberto(p.x, p.z) ? 1 : 0;
    }
  }
  coberto(x, z) { return lojas.some((l) => Math.abs(l.x - x) < 8 && Math.abs(l.z - z) < 8); }
  desenha(t, cam, vel, relogio, submerso) {
    const u = this.u, on = this.chuva > 0.02 && !submerso; this.gotas.visible = on; relogio.hemi.intensity = relogio.hemiBase * (1 + this.luz * 0.7);
    if (on) {
      u.t.value = t % 3600; u.forca.value = 0.72 * Math.min(1, this.chuva * 1.6); this.g.setDrawRange(0, Math.round(this.n * (0.35 + 0.65 * this.chuva)) * 2);
      // Risco = movimento aparente da gota: dirigindo, a chuva vem inclinada de frente.
      u.risco.value.set((2.2 - vel.x) * 0.026, -0.5, (0.8 - vel.z) * 0.026).clampLength(0, 1.5); u.cor.value.setRGB(0.62, 0.70, 0.80).multiplyScalar(0.34 + 0.72 * relogio.claro + 0.2 * (1 - relogio.noite) + this.luz * 0.4);
      const s = this.casa; u.sala.value.set(s ? s.x : 0, s ? s.z : 0, s ? s.w : 0, s ? s.d : 0);
    }
    let n = 0; if (this.chuva > 0.1) for (const p of this.m.pessoas.lista) {
      if (!p.guardaChuva || n >= 40 || !p.visivel || Math.hypot(p.x - cam.x, p.z - cam.z) > 90) continue; const s = Math.sin(p.a), c = Math.cos(p.a), lx = -0.2, lz = 0.36;
      M.compose(P.set(p.x + c * lx + s * lz, p.y + 1.27 * p.esc, p.z - s * lx + c * lz), Q.setFromEuler(E.set(-0.16, p.a, 0, 'YXZ')), S.setScalar(p.esc)); this.panos.setMatrixAt(n, M); this.panos.setColorAt(n, p.corGC); this.cabos.setMatrixAt(n++, M);
    }
    this.panos.count = this.cabos.count = n; if (n) { this.panos.instanceMatrix.needsUpdate = this.cabos.instanceMatrix.needsUpdate = this.panos.instanceColor.needsUpdate = true; }
  }
}
const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3();
