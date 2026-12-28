// Frota: física arcade única para jogador, trânsito e polícia, colisões e desenho dos carros.
import * as THREE from 'three';
import { voar, helice } from 'jogo/aeronautica.js';
import { navegar } from 'jogo/nautica.js';
import { MODELOS, CORES, geometriaCarro, geometriaRoda, aqueceCarros } from 'jogo/carros_modelo.js';
import { alturaChao, empurrar, NIVEL_MAR, naRua, naAreia, naRuaIlha, naPonte, naIlha, fundura } from 'jogo/mapa.js';
import { limitar, mistura, amortece, dist, sorteia } from 'jogo/base.js';

const G = 19, MAX = 88;
export const NEUTRO = Object.freeze({ acel: 0, dir: 0, freioMao: false, nitro: false });

export class Frota {
  /** eventos: { batida(carro, forca, x, z, outro), pouso(carro, tempoAr, queda) } */
  constructor(cena, material, eventos) {
    this.cena = cena; this.mat = material; this.ev = eventos; this.lista = []; this.livres = []; aqueceCarros();
    // Vidro: escuro e reflexivo de lado, mais claro de frente, para se ver quem dirige.
    this.vidro = material.clone(); this.vidro.onBeforeCompile = (s) => { material.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fv = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.2); diffuseColor.a = mix(0.54, 0.97, fv);\n#include <opaque_fragment>'); }; this.vidro.customProgramCacheKey = () => 'vidro'; this.vidro.transparent = true; this.vidro.depthWrite = false; this.vidro.envMapIntensity = 1.47;
    this.rodas = new THREE.InstancedMesh(geometriaRoda(), material, MAX * 4);
    this.rodas.castShadow = true; this.rodas.frustumCulled = false; this.rodas.count = 0; cena.add(this.rodas);
    this.rodasL = new THREE.InstancedMesh(geometriaRoda(true), material, MAX * 4); this.rodasL.castShadow = true; this.rodasL.frustumCulled = false; this.rodasL.count = 0; cena.add(this.rodasL);
  }
  criar(tipo, x, z, a, papel = 'parado', cor = sorteia(CORES[tipo])) {
    const e = MODELOS[tipo], malha = this.livres.pop() || new THREE.Mesh(undefined, this.mat), g = geometriaCarro(tipo, cor);
    malha.geometry = g.lata; if (!malha.children.length) { const v = new THREE.Mesh(g.vidro, this.vidro); v.renderOrder = 4; v.matrixAutoUpdate = false; malha.add(v); } malha.children[0].geometry = g.vidro; malha.children[0].visible = true; malha.castShadow = malha.receiveShadow = true; malha.rotation.order = 'YXZ'; malha.visible = true;
    this.cena.add(malha);
    const c = {
      tipo, e, cor, papel, malha, x, z, a, y: e.nautico ? NIVEL_MAR : alturaChao(x, z), vx: 0, vz: 0, vy: 0, w: 0, dir: 0, vf: 0, vl: 0, arfa: 0, rola: 0, incl: 0,
      ar: 0, noAr: false, giroRoda: 0, vida: e.vida, nitro: 1, usandoNitro: false, drift: false, motorista: null, fogo: 0, destruido: false, g, leve: false,
      ctl: { ...NEUTRO }, r: e.W * 0.52, off: [e.L * 0.34, 0, -e.L * 0.34], agua: false, solto: 0, luzFreio: false, raiva: 0,
    };
    this.lista.push(c);
    return c;
  }
  remover(c) {
    const i = this.lista.indexOf(c); if (i < 0) return;
    this.lista.splice(i, 1); this.cena.remove(c.malha); if(c.malha.children[1])c.malha.remove(c.malha.children[1]);this.livres.push(c.malha); c.removido = true;
  }

  passo(dt) {
    for (const c of this.lista) { c.px = c.vx; c.pz = c.vz; }        // velocidade antes da batida: diz quem bateu em quem
    this.tempo = (this.tempo || 0) + dt;
    // Passo menor para quem corre muito: assim nada pula por cima de uma parede fina entre dois passos.
    for (const c of this.lista) { const n = Math.min(4, Math.ceil((Math.hypot(c.vx, c.vz) * dt) / 0.7) || 1); for (let k = 0; k < n; k++) this.mover(c, c.ctl, dt / n); }
    this.entreCarros();
  }

  mover(c, k, dt) {
    const e = c.e, parado = c.papel === 'parado' && !c.motorista && Math.abs(c.vx) + Math.abs(c.vz) + Math.abs(c.w) < 0.02 && !c.noAr;
    if (parado) { c.vx = c.vz = c.w = c.vf = c.vl = 0; c.drift = false; c.usandoNitro = false; return; }
    if(c.tipo==='aviao')return voar(this,c,k,dt);
    if(e.nautico)return navegar(this,c,k,dt,this.tempo);
    const moto=!!e.duas, areia=naAreia(c.x,c.z);
    const praia=e.terra?.95:c.tipo==='picape'?.87:.63;
    const pista=areia?praia:naRua(c.x,c.z)||c.x<-640||c.x>300&&(naPonte(c.x,c.z)||naRuaIlha(c.x,c.z))?1:.91;
    // Filtra a transição entre pisos. Pneu em escorregamento deixa menos aderência para frear.
    c.piso=(c.piso??pista)+(pista-(c.piso??pista))*amortece(13,dt);
    // Chuva: menos aderência para frear e virar. A velocidade máxima não muda.
    const grip=c.piso*(1-(moto?.22:.17)*(this.molhado||0));
    const freio=(moto?25:e.massa>1.55?21:e.vmax>50?27:24)*grip*(1-.22*Math.min(1,Math.abs(c.vl)/8));
    const s = Math.sin(c.a), q = Math.cos(c.a);
    let vf = c.vx * s + c.vz * q, vl = -c.vx * q + c.vz * s;
    const morto = c.destruido || c.vida <= 0;
    let acel = morto ? 0 : k.acel;
    const nitro = !morto && k.nitro && c.nitro > 0.02 && acel > 0 && !c.agua;
    c.usandoNitro = nitro;
    c.nitro = limitar(c.nitro + (nitro ? -dt / (c.tanque || 3.2) : dt / 14 + (c.drift ? dt / 7 : 0)), 0, 1);
    c.dir += (k.dir - c.dir) * amortece(Math.abs(k.dir) > 0.01 ? 9 : 14, dt);
    c.luzFreio = (acel < 0 && vf > 0.5) || k.freioMao;

    if (!c.noAr) {
      const vmax = e.vmax * c.piso * (nitro ? 1.24 : 1), rap = Math.abs(vf);
      if (acel > 0) vf += (vf < -0.5 ? freio : e.acel * grip * (nitro ? 1.9 : 1) * Math.max(0, 1 - (vf / vmax) ** 2) + (vf < 12 ? 2.5 : 0)) * acel * dt;
      else if (acel < 0) vf += (vf > 0.6 ? freio : 10 * Math.max(0, 1 + vf / 12)) * acel * dt;
      else vf -= Math.sign(vf) * Math.min(rap, ((areia?5.6:1.55)+rap*rap*.00145) * dt);
      if (vf > vmax) vf += (vmax - vf) * amortece(1.2, dt);
      if (k.freioMao) vf -= Math.sign(vf) * Math.min(Math.abs(vf), (moto?10:8.5)*grip * dt);
      if (morto) vf *= Math.exp(-1.2 * dt);
      if (c.agua) { const f = Math.exp(-3.2 * dt); vf *= f; vl *= f; }
      // Direção: fecha com a velocidade e respeita um limite de aceleração lateral.
      const esterco = mistura(0.58, 0.10, Math.min(1, rap / 46)) * e.giro;
      let w = -(vf * Math.tan(c.dir * esterco)) / (e.eixo * 2);
      const usandoFreio=acel*vf<0;
      const lateral=(usandoFreio?.82:1)*(e.massa>1.55?.91:1);
      const lim = lateral*(k.freioMao ? 46 : c.drift ? 36 : moto?31:25)*grip / Math.max(rap, 6);
      if (k.freioMao && rap > 5) w *= 1.7;
      w = limitar(w, -lim, lim); w = limitar(w, -2.9, 2.9);
      c.w += (w - c.w) * amortece(k.freioMao || c.drift ? 5 : 10, dt);
      // Aderência: pouca com freio de mão, e volta aos poucos no fim do drift.
      const ader = k.freioMao ? 1.0 : c.drift ? (acel > 0 ? 1.9 : 2.8) : 9, antes = vl;
      const carga = limitar(Math.abs(c.w * vf)/32,0,1);
      // Perda progressiva de tração nas curvas e recuperação ao soltar o freio.
      c.tracao = (c.tracao ?? 1) + ((k.freioMao?.56:1)-(c.tracao??1))*amortece(k.freioMao?11:4,dt);
      vl *= Math.exp(-ader * grip * c.tracao * (1-.1*carga) * dt);
      if (Math.abs(antes) > 3 && vf > 0) vf += (Math.abs(antes) - Math.abs(vl)) * 0.24;
      c.drift = Math.abs(vl) > (c.drift ? 2.2 : 3.6) && rap > 5;
      c.incl += ((moto?limitar(-c.w*vf*.027,-.66,.66):limitar(c.w * vf * 0.0042, -0.085, 0.085)) - c.incl) * amortece(7, dt);
    } else { c.w *= Math.exp(-0.7 * dt); c.drift = false; }

    const peso=limitar((vf-(c.vx*s+c.vz*q))/dt*.003,-.078,.055);
    // Mola amortecida da suspensão. As rodas compensam o movimento da carroceria.
    const rigidez=moto?165:e.massa>1.55?85:125;
    c.osc=((c.osc||0)+(peso-(c.transferencia||0))*rigidez*dt)*Math.exp(-12*dt);
    c.transferencia=limitar((c.transferencia||0)+c.osc*dt,-.093,.076);
    c.mola=((c.mola||0)-(c.afunda||0)*152*dt)*Math.exp(-11*dt);
    c.afunda=limitar((c.afunda||0)+c.mola*dt,-.11,.06);
    c.vx = s * vf - q * vl; c.vz = q * vf + s * vl;
    c.a += c.w * dt;
    const ax = c.x, az = c.z;
    c.x += c.vx * dt; c.z += c.vz * dt;

    // Degrau alto demais à frente (lado ou costas de uma rampa) funciona como parede.
    const f = Math.sin(c.a) * e.eixo * 1.35, g = Math.cos(c.a) * e.eixo * 1.35, sent = vf >= 0 ? 1 : -1;
    if (alturaChao(c.x + f * sent, c.z + g * sent) > c.y + 0.95 + Math.max(0, c.arfa * sent) * 2 || alturaChao(c.x, c.z) > c.y + 0.7 || (naIlha(c.x, c.z) && fundura(c.x, c.z) > 0.85 && fundura(c.x, c.z) > fundura(ax, az))) {
      c.x = ax; c.z = az; const forca = Math.hypot(c.vx, c.vz); c.vx *= -0.3; c.vz *= -0.3; c.w *= 0.3;
      if (forca > 2) this.dano(c, forca, c.x + f * sent, c.z + g * sent, null);
    }
    this.paredes(c);

    const h0 = alturaChao(c.x, c.z), hf = alturaChao(c.x + f, c.z + g), hb = alturaChao(c.x - f, c.z - g), h = Math.max(h0, (hf + hb) / 2);
    const yL = c.y + c.vy * dt;
    if (yL > h + 0.03) {
      c.y = yL; c.vy -= G * dt;
      if (c.y - h > 0.32) { if (!c.noAr) c.ar = 0; c.noAr = true; }
      if (c.noAr) { c.ar += dt; c.arfa += (limitar(c.vy * 0.022, -0.3, 0.3) - c.arfa) * amortece(1.6, dt); }
    } else {
      const sobe = (h - c.y) / dt;
      if (c.noAr) { const queda = -c.vy; c.noAr = false; c.mola=-Math.min(2,queda*.21); this.ev.pouso?.(c, c.ar, queda); if (queda > 15) this.dano(c, (queda - 9) * 0.9, c.x, c.z, null); c.ar = 0; c.vy = 0; }
      else c.vy = limitar(sobe, -4, h>.18?15:1.25);
      c.y = h;
      c.arfa += (Math.atan2(hf - hb, e.eixo * 2.7) - c.arfa) * amortece(16, dt);
    }
    c.agua = c.y < NIVEL_MAR - 0.12;
    c.vf = vf; c.vl = vl; c.giroRoda = (c.giroRoda + ((k.freioMao ? 0.15 : 1) * vf * dt) / e.roda) % 6.28318;
    if (!Number.isFinite(c.x + c.z + c.a + c.vx + c.vz + c.y)) { c.x = ax; c.z = az; c.vx = c.vz = c.vy = c.w = 0; c.y = alturaChao(ax, az); c.a = Number.isFinite(c.a) ? c.a : 0; }
  }

  paredes(c) {
    const p = { x: 0, z: 0 };
    for (const o of c.off) {
      const s = Math.sin(c.a), q = Math.cos(c.a);
      const ox = c.x + s * o, oz = c.z + q * o;
      p.x = ox; p.z = oz;
      const b = empurrar(p, c.r, c.y, !!c.e.nautico);
      if (!b) continue;
      c.x += p.x - ox; c.z += p.z - oz;
      const vn = c.vx * b.nx + c.vz * b.nz;
      if (vn < 0) {
        const j = -vn * (1.08 + Math.min(.12, -vn*.005));
        c.vx += b.nx * j; c.vz += b.nz * j;
        const tx = -b.nz, tz = b.nx, vt = c.vx * tx + c.vz * tz, at = Math.min(Math.abs(vt), -vn * 0.25) * Math.sign(vt);
        c.vx -= tx * at; c.vz -= tz * at;
        c.w = limitar(c.w + (q * o * b.nx - s * o * b.nz) * j * 0.16, -3, 3);
        if (-vn > 2.2) this.dano(c, -vn, ox - b.nx * c.r, oz - b.nz * c.r, null);
      }
    }
  }

  entreCarros() {
    const l = this.lista, tocou = new Set();
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j], dx = b.x - a.x, dz = b.z - a.z;
      const alcance = (a.e.L + b.e.L) / 2 + 0.6; if (dx * dx + dz * dz > alcance * alcance || Math.abs(a.y - b.y) > 1.3) continue;
      const sa = Math.sin(a.a), ca = Math.cos(a.a), sb = Math.sin(b.a), cb = Math.cos(b.a);
      const m = sobrepoe(a, b); if (!m) continue;
      tocou.add(a).add(b);
      const ia = 1 / a.e.massa, ib = 1 / b.e.massa, t = ia + ib;
      a.x -= m.nx * m.f * (ia / t); a.z -= m.nz * m.f * (ia / t); b.x += m.nx * m.f * (ib / t); b.z += m.nz * m.f * (ib / t);
      const vn = (b.vx - a.vx) * m.nx + (b.vz - a.vz) * m.nz;
      if (vn >= 0) continue;
      // Impulso no ponto de contato: uma pancada fora do centro também gira os veículos.
      const ra=m.o*(ca*m.nx-sa*m.nz),rb=m.p*(cb*m.nx-sb*m.nz);
      const invA=12*ia/(a.e.L*a.e.L+a.e.W*a.e.W),invB=12*ib/(b.e.L*b.e.L+b.e.W*b.e.W);
      const J = -vn*(1.09+.12*Math.exp(vn/10))/(t+ra*ra*invA+rb*rb*invB);
      const vt=(b.vz-a.vz)*m.nx-(b.vx-a.vx)*m.nz;
      const atrito=limitar(-vt/t,-.26*J,.26*J);
      a.vx+=m.nz*atrito*ia;a.vz-=m.nx*atrito*ia;
      b.vx-=m.nz*atrito*ib;b.vz+=m.nx*atrito*ib;
      a.vx -= m.nx * J * ia; a.vz -= m.nz * J * ia; b.vx += m.nx * J * ib; b.vz += m.nz * J * ib;
      a.w = limitar(a.w - ra*J*invA, -3.4, 3.4);
      b.w = limitar(b.w + rb*J*invB, -3.4, 3.4);
      if (b.papel === 'parado' && !b.motorista) b.vx += 1e-3;
      if (-vn > 2) { a.solto = b.solto = Math.min(1.2, -vn * 0.07); // Dano acompanha a variação de velocidade, menor para o veículo mais pesado.
        this.dano(a, Math.min(-vn*1.05,J*ia*1.34), m.x, m.z, b);
        this.dano(b, Math.min(-vn*1.05,J*ib*1.34), m.x, m.z, a); }
    }
    // Engavetamento: separa de novo quem ainda encosta e devolve para fora das paredes quem foi empurrado.
    for (let k = 0; k < 3 && tocou.size; k++) {
      const v = [...tocou]; for (const c of v) this.paredes(c);
      for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) { const a = v[i], b = v[j]; if (Math.abs(a.y - b.y) > 1.3) continue; const m = sobrepoe(a, b); if (!m) continue; const ia = 1 / a.e.massa, ib = 1 / b.e.massa, t = ia + ib; a.x -= m.nx * m.f * ia / t; a.z -= m.nz * m.f * ia / t; b.x += m.nx * m.f * ib / t; b.z += m.nz * m.f * ib / t; }
    }
  }
  dano(c, forca, x, z, outro) {
    if (forca > 5 && !c.destruido) c.vida = Math.max(0, c.vida - (forca - 4) * 0.95 * (c.blindagem ?? 1));
    this.ev.batida?.(c, forca, x, z, outro);
  }

  /** Longe do olho (x, z) o carro usa a malha leve, sem vidro transparente. */
  desenha(ox = 0, oz = 0) {
    let n = 0, nl = 0;
    for (const c of this.lista) {
      const m = c.malha, e = c.e;
      m.position.set(c.x, c.y+(c.afunda||0), c.z); m.rotation.set(-c.arfa-(c.transferencia||0), c.a, c.incl);
      m.updateMatrix(); m.matrixAutoUpdate = false; m.matrixWorldNeedsUpdate = true;
      const d = dist(c.x - ox, c.z - oz), leve = d > (c.leve ? 40 : 46); if (leve !== c.leve) { c.leve = leve; m.geometry = leve ? c.g.longe : c.g.lata; m.children[0].visible = !leve && !!c.g.vidro; }
      if(c.tipo==='aviao') {
        if(!m.children[1]){
          m.add(helice(this.mat));
        }
        m.children[1].rotation.z=c.motorista?performance.now()*.034:0.6;m.children[1].children[0].visible=!!c.motorista;continue;
      }
      if (e.nautico || n + nl + 4 > MAX * 4 || d > 260) continue; const R = leve ? this.rodasL : this.rodas;
      for (let k = 0; k < 4; k++) {
        if(e.duas && k%2)continue;
        const f = k < 2 ? 1 : -1, s = k % 2 ? 1 : -1;
        E.set(c.giroRoda, k < 2 ? -c.dir * 0.42 : 0, 0, 'YXZ'); Q.setFromEuler(E);
        A.compose(P.set(e.duas?0:s * (e.W / 2 - 0.1), e.roda-(c.afunda||0)-f*e.eixo*(c.transferencia||0)-(e.duas?0:s*(e.W/2-.1)*c.incl), f * e.eixo), Q, S.set(1, e.roda, e.roda)); A.premultiply(m.matrix);
        R.setMatrixAt(leve ? nl++ : n++, A);
      }
    }
    this.rodas.count = n; this.rodasL.count = nl; this.rodas.instanceMatrix.needsUpdate = this.rodasL.instanceMatrix.needsUpdate = true;
  }
}
const A = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler();

/** Duas carrocerias como retângulos girados: menor recuo que as separa, normal de a para b e ponto de contato. */
export function sobrepoe(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, sa = Math.sin(a.a), ca = Math.cos(a.a), sb = Math.sin(b.a), cb = Math.cos(b.a), La = a.e.L / 2 - 0.05, Wa = a.e.W / 2, Lb = b.e.L / 2 - 0.05, Wb = b.e.W / 2; let f = 1e9, nx = 0, nz = 0;
  for (const [x, z] of [[sa, ca], [-ca, sa], [sb, cb], [-cb, sb]]) {
    const d = dx * x + dz * z, r = La * Math.abs(sa * x + ca * z) + Wa * Math.abs(-ca * x + sa * z) + Lb * Math.abs(sb * x + cb * z) + Wb * Math.abs(-cb * x + sb * z), p = r - Math.abs(d);
    if (p <= 0) return null; if (p < f) { f = p; const s = d < 0 ? -1 : 1; nx = x * s; nz = z * s; }
  }
  let x = 0, z = 0, n = 0; for (const [p, o, L, W, Lo, Wo] of [[a, b, La, Wa, Lb, Wb], [b, a, Lb, Wb, La, Wa]]) { const s = Math.sin(p.a), q = Math.cos(p.a), so = Math.sin(o.a), qo = Math.cos(o.a); for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = p.x + s * L * i - q * W * j, Z = p.z + q * L * i + s * W * j, u = X - o.x, v = Z - o.z; if (Math.abs(u * so + v * qo) <= Lo + 0.02 && Math.abs(-u * qo + v * so) <= Wo + 0.02) { x += X; z += Z; n++; } } }
  if (n) { x /= n; z /= n; } else { x = (a.x + b.x) / 2; z = (a.z + b.z) / 2; }
  return { f, nx, nz, x, z, o: limitar((x - a.x) * sa + (z - a.z) * ca, -a.e.L * 0.34, a.e.L * 0.34), p: limitar((x - b.x) * sb + (z - b.z) * cb, -b.e.L * 0.34, b.e.L * 0.34) };
}
/** Altura da lataria sob o ponto: capô, teto ou convés. Fora do veículo, -99. */
export function tetoCarro(c, x, z, folga = 0) {
  const s = Math.sin(c.a), q = Math.cos(c.a), dx = x - c.x, dz = z - c.z, f = dx * s + dz * q, l = Math.abs(-dx * q + dz * s); if (Math.abs(f) > c.e.L / 2 + folga || l > c.e.W / 2 + folga) return -99;
  const e = c.e, k = e.duas || e.monta ? 0.8 : e.nautico ? (c.tipo === 'traineira' ? (f > -0.4 && f < 2.1 ? 0.7 : 0.26) : 0.42) : c.tipo === 'aviao' ? 0.72 : c.tipo === 'van' ? 0.98 : c.tipo === 'conversivel' ? 0.72 : Math.abs(f + e.L * 0.04) < e.L * 0.23 ? 0.97 : 0.66;
  return c.y + e.H * k;
}
/** Distância do ponto à lataria (aprox.), para saber se dá para entrar. */
export function distCarro(c, x, z) {
  const s = Math.sin(c.a), q = Math.cos(c.a), dx = x - c.x, dz = z - c.z;
  const f = Math.max(0, Math.abs(dx * s + dz * q) - c.e.L / 2), l = Math.max(0, Math.abs(-dx * q + dz * s) - c.e.W / 2);
  return Math.hypot(f, l);
}
