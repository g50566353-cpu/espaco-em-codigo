// Física própria, simples e previsível: o Tico é um cilindro vertical (raio R, altura H)
// e o mundo é feito de caixas (com giro em Y), rampas, cilindros e volumes de água.
// Tudo roda num passo fixo de 60 Hz (ver main.js).

export const R = 0.32;
export const H = 1.15;
const STEP = 0.32; // degrau que se sobe andando

function toLocal(c, x, z) {
  const dx = x - c.cx, dz = z - c.cz;
  const co = c.cos, si = c.sin;
  return [dx * co - dz * si, dx * si + dz * co];
}
function toWorldDir(c, lx, lz) {
  const co = c.cos, si = -c.sin;
  return [lx * co - lz * si, lx * si + lz * co];
}

export class World {
  constructor() {
    this.solids = [];
    this.waters = [];
    this.poles = [];
    this.triggers = [];
    this.killY = -30;
  }
  clear() { this.solids.length = 0; this.waters.length = 0; this.poles.length = 0; this.triggers.length = 0; }

  // caixa: centro (x,y,z), tamanho (w,h,d), giro em Y (rad)
  addBox(x, y, z, w, h, d, yaw = 0, extra = {}) {
    const c = { kind: 'box', cx: x, cy: y, cz: z, hx: w / 2, hy: h / 2, hz: d / 2, yaw,
      cos: Math.cos(yaw), sin: Math.sin(yaw), vx: 0, vy: 0, vz: 0, ...extra };
    c.top = y + h / 2; c.bottom = y - h / 2;
    this.solids.push(c); return c;
  }
  // rampa: sobe ao longo do +z local, de 'y' (base) até y+h
  addRamp(x, y, z, w, h, d, yaw = 0, extra = {}) {
    const c = { kind: 'ramp', cx: x, cy: y, cz: z, hx: w / 2, hz: d / 2, rise: h, yaw,
      cos: Math.cos(yaw), sin: Math.sin(yaw), vx: 0, vy: 0, vz: 0, ...extra };
    c.top = y + h; c.bottom = y - 0.2;
    const len = Math.hypot(d, h);
    c.slope = h / d;
    // direção de descida em mundo (para o deslize de barriga)
    const [dx, dz] = toWorldDir(c, 0, -1);
    c.down = [dx, dz];
    c.len = len;
    this.solids.push(c); return c;
  }
  addCyl(x, y0, z, r, y1, extra = {}) {
    const c = { kind: 'cyl', cx: x, cz: z, r, bottom: y0, top: y1, vx: 0, vy: 0, vz: 0, ...extra };
    this.solids.push(c); return c;
  }
  addWater(x0, z0, x1, z1, y0, surface, extra = {}) {
    const w = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0, surface, ...extra };
    this.waters.push(w); return w;
  }
  addPole(x, z, y0, y1, r = 0.18, extra = {}) {
    const p = { x, z, y0, y1, r, ...extra }; this.poles.push(p); return p;
  }

  moveSolid(c, nx, ny, nz) {
    c.cx = nx; c.cz = nz;
    if (c.kind === 'box') { c.cy = ny; c.top = ny + c.hy; c.bottom = ny - c.hy; }
    else if (c.kind === 'ramp') { c.cy = ny; c.top = ny + c.rise; c.bottom = ny - 0.2; }
    else { const hgt = c.top - c.bottom; c.bottom = ny; c.top = ny + hgt; }
  }

  // altura da superfície do sólido no ponto (x,z), ou null se fora da pegada
  surfaceAt(c, x, z, margin) {
    if (c.disabled) return null;
    if (c.kind === 'cyl') {
      const dx = x - c.cx, dz = z - c.cz;
      return dx * dx + dz * dz <= (c.r + margin) * (c.r + margin) ? c.top : null;
    }
    const [lx, lz] = toLocal(c, x, z);
    if (Math.abs(lx) > c.hx + margin || Math.abs(lz) > c.hz + margin) return null;
    if (c.kind === 'box') return c.top;
    const t = Math.min(1, Math.max(0, (lz + c.hz) / (2 * c.hz)));
    return c.cy + t * c.rise;
  }

  // chão mais alto abaixo de (x, yMax, z)
  groundBelow(x, z, yMax, margin = R * 0.55) {
    let best = -Infinity, bc = null;
    for (const c of this.solids) {
      if (c.noFloor) continue;
      const s = this.surfaceAt(c, x, z, margin);
      if (s !== null && s <= yMax && s > best) { best = s; bc = c; }
    }
    return { y: best, c: bc };
  }

  // empurra o cilindro do jogador para fora das paredes; devolve a normal da parede mais forte
  pushOutXZ(p, feet, head, prevFeet) {
    let wall = null, wallDepth = 0;
    for (let iter = 0; iter < 2; iter++) {
      for (const c of this.solids) {
        if (c.disabled || c.ghost) continue;
        const top = c.kind === 'ramp' ? null : c.top;
        if (c.kind === 'ramp') {
          // rampa: só as laterais/frente alta servem de parede; superfície é chão
          const s = this.surfaceAt(c, p.x, p.z, 0);
          if (s !== null) continue;
          const s2 = this.surfaceAt(c, p.x, p.z, R);
          if (s2 === null) continue;
          if (s2 <= feet + STEP) continue;
          if (feet > s2 - 0.05) continue;
        } else {
          if (head <= c.bottom + 0.02 || feet >= top - 0.001) continue;
          if (top - feet <= STEP && prevFeet >= top - STEP - 0.05) continue; // degrau: vira chão
        }
        let nx = 0, nz = 0, depth = 0;
        if (c.kind === 'cyl') {
          const dx = p.x - c.cx, dz = p.z - c.cz;
          const d = Math.hypot(dx, dz), m = c.r + R;
          if (d >= m) continue;
          if (d < 1e-5) { nx = 1; nz = 0; } else { nx = dx / d; nz = dz / d; }
          depth = m - d;
        } else {
          const [lx, lz] = toLocal(c, p.x, p.z);
          const qx = Math.max(-c.hx, Math.min(c.hx, lx));
          const qz = Math.max(-c.hz, Math.min(c.hz, lz));
          let ux = lx - qx, uz = lz - qz;
          const d = Math.hypot(ux, uz);
          if (d > 1e-5) {
            if (d >= R) continue;
            ux /= d; uz /= d; depth = R - d;
          } else {
            const ex = c.hx - Math.abs(lx), ez = c.hz - Math.abs(lz);
            if (ex < ez) { ux = Math.sign(lx) || 1; uz = 0; depth = ex + R; }
            else { ux = 0; uz = Math.sign(lz) || 1; depth = ez + R; }
          }
          [nx, nz] = toWorldDir(c, ux, uz);
        }
        p.x += nx * depth; p.z += nz * depth;
        if (depth > wallDepth * 0.5) { wall = { nx, nz, c }; wallDepth = depth; }
      }
    }
    return wall;
  }

  ceilingAbove(x, z, headPrev, headNow) {
    let best = null;
    for (const c of this.solids) {
      if (c.disabled || c.ghost || c.kind === 'ramp') continue;
      if (this.surfaceAt(c, x, z, R * 0.4) === null) continue;
      if (c.bottom >= headPrev - 0.02 && c.bottom < headNow) {
        if (best === null || c.bottom < best) best = c.bottom;
      }
    }
    return best;
  }

  waterAt(x, y, z) {
    for (const w of this.waters) {
      if (x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1 && y >= w.y0 - 0.5 && y <= w.surface + 0.05) return w;
    }
    return null;
  }

  // raio (origem o, direção d normalizada) até distância max: devolve distância do primeiro choque
  raycast(o, d, max, skipGhost = true) {
    let best = max;
    for (const c of this.solids) {
      if (c.disabled || (skipGhost && (c.ghost || c.noCam))) continue;
      let t = null;
      if (c.kind === 'cyl') t = rayCyl(o, d, c, best);
      else t = rayBox(o, d, c, best);
      if (t !== null && t < best) best = t;
    }
    return best;
  }
}

function rayBox(o, d, c, max) {
  const [lx, lz] = toLocal(c, o.x, o.z);
  const co = c.cos, si = c.sin;
  const dx = d.x * co - d.z * si, dz = d.x * si + d.z * co;
  let y0, y1;
  if (c.kind === 'ramp') { y0 = c.cy - 0.2; y1 = c.cy + c.rise; } else { y0 = c.bottom; y1 = c.top; }
  const lo = [-c.hx, y0 - c.cy, -c.hz], hi = [c.hx, y1 - c.cy, c.hz];
  const oo = [lx, o.y - c.cy, lz], dd = [dx, d.y, dz];
  let tmin = 0, tmax = max;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dd[i]) < 1e-8) { if (oo[i] < lo[i] || oo[i] > hi[i]) return null; continue; }
    let t1 = (lo[i] - oo[i]) / dd[i], t2 = (hi[i] - oo[i]) / dd[i];
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  return tmin;
}
function rayCyl(o, d, c, max) {
  const ox = o.x - c.cx, oz = o.z - c.cz;
  const a = d.x * d.x + d.z * d.z;
  if (a < 1e-8) return null;
  const b = 2 * (ox * d.x + oz * d.z), cc = ox * ox + oz * oz - c.r * c.r;
  const disc = b * b - 4 * a * cc;
  if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  if (t < 0 || t > max) return null;
  const y = o.y + d.y * t;
  if (y < c.bottom || y > c.top) return null;
  return t;
}
