// Inimigos do folclore (design original) e o chefe Mapinguari.
import * as THREE from 'three';
import { lambert } from './art.js';

function m(c, e = 0) { return new THREE.MeshLambertMaterial({ color: c, emissive: e, flatShading: true }); }
function mesh(geo, mat, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; return o; }
// junta várias peças paradas numa malha só, com a cor nos vértices: uma chamada de desenho em vez de uma por peça.
// Cada peça: [geometria, cor, posição, giro (x, y, z), escala].
const _jm = new THREE.Matrix4(), _je = new THREE.Euler(), _jq = new THREE.Quaternion(), _jv = new THREE.Vector3(), _js = new THREE.Vector3();
function juntar(parts) {
  const pos = [], nor = [], col = [], idx = []; let off = 0; const c = new THREE.Color();
  for (const [geo, cor, p = [0, 0, 0], r = [0, 0, 0], sc = [1, 1, 1]] of parts) {
    geo.applyMatrix4(_jm.compose(_jv.set(...p), _jq.setFromEuler(_je.set(...r)), _js.set(...sc)));
    const P = geo.attributes.position.array, N = geo.attributes.normal.array, n = P.length / 3; c.setHex(cor);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < n; i++) col.push(c.r, c.g, c.b);
    if (geo.index) for (const k of geo.index.array) idx.push(k + off); else for (let i = 0; i < n; i++) idx.push(i + off);
    off += n; geo.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); o.castShadow = true; return o;
}

class Enemy {
  constructor(game, d) {
    this.game = game; this.d = d;
    this.pos = new THREE.Vector3(d.p[0], d.p[1], d.p[2]);
    this.home = this.pos.clone();
    this.vel = new THREE.Vector3();
    this.hp = 1; this.alive = true; this.r = 0.5; this.h = 0.8; this.dmg = 1; this.t = Math.random() * 3; this.hitCD = 0;
    this.root = new THREE.Group(); game.scene.add(this.root);
    this.coins = 1; this.stompable = true; this.yaw = 0;
  }
  groundY(x = this.pos.x, z = this.pos.z) { const g = this.game.world.groundBelow(x, z, this.pos.y + 1.2, 0.1); return g.c ? g.y : this.home.y; }
  // d nunca é 0: com o Tico bem em cima, dx / d dava NaN e o inimigo sumia do mapa (e o pisão nunca acertava)
  toPlayer() { const p = this.game.player.pos; return { dx: p.x - this.pos.x, dz: p.z - this.pos.z, dy: p.y - this.pos.y, d: Math.hypot(p.x - this.pos.x, p.z - this.pos.z) || 1e-6 }; }
  update(dt) {
    this.t += dt; if (this.hitCD > 0) this.hitCD -= dt;
    if (!this.alive) { this.deadT += dt; this.root.scale.setScalar(Math.max(0.01, 1 - this.deadT * 3)); if (this.deadT > 0.4) { this.root.visible = false; } return; }
    this.think(dt);
    this.root.position.copy(this.pos); this.root.rotation.y = this.yaw;
    this.contact();
  }
  contact() {
    const pl = this.game.player; if (pl.state === 'dead') return;
    const { dx, dz, d } = this.toPlayer();
    const dy = pl.pos.y - this.pos.y;
    if (d < this.r + 0.35 && dy > -1.2 && dy < this.h + 0.1) {
      // pisão: caindo em cima
      if (this.stompable && pl.vel.y < -1 && dy > this.h * 0.55) {
        this.hit(pl.state === 'gp' ? 3 : 1, 'pisao');
        pl.vel.y = pl.state === 'gp' ? 6 : 10.5; pl.state = 'air'; pl.airKind = 'normal'; pl.cutDone = false; this.game.emit('stomp');
        return;
      }
      if (pl.state === 'slide' || pl.state === 'dive') { this.hit(1, 'slide'); return; }
      this.touchPlayer(dx, dz);
    }
  }
  touchPlayer() { this.game.player.hurt(this.dmg, this.pos.x, this.pos.z); }
  hit(dmg, kind) {
    if (!this.alive || this.hitCD > 0) return false;
    this.hitCD = 0.35; this.hp -= dmg;
    this.game.emit('enemy-hit', { pos: this.pos });
    if (this.hp <= 0) this.die(); else this.onHurt(kind);
    return true;
  }
  onHurt() { const p = this.game.player; const dx = this.pos.x - p.pos.x, dz = this.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1; this.vel.set(dx / d * 6, 5, dz / d * 6); }
  die() {
    this.alive = false; this.deadT = 0;
    this.game.emit('enemy-die', { pos: this.pos.clone() });
    for (let i = 0; i < this.coins; i++) this.game.levels.spawnCoin([this.pos.x + (Math.random() - 0.5), this.pos.y + 0.6, this.pos.z + (Math.random() - 0.5)], 1, true);
    if (this.onDie) this.onDie();
  }
  physics(dt, grav = 30) {
    this.vel.y -= grav * dt;
    const ox = this.pos.x, oz = this.pos.z, oy = this.pos.y;
    this.pos.addScaledVector(this.vel, dt);
    if (!this.boss) {
      // paredes: sem isto o inimigo atravessava muros, casas e o lado das rampas
      const W = this.game.world;
      W.pushOutXZ(this.pos, this.pos.y + 0.05, this.pos.y + this.h, oy);
      const g = W.groundBelow(this.pos.x, this.pos.z, this.pos.y + this.h, 0.1);
      if (g.c && g.y > Math.max(oy, this.pos.y) + 0.6) { this.pos.x = ox; this.pos.z = oz; this.vel.x = 0; this.vel.z = 0; }
    }
    const gy = this.groundY();
    if (this.pos.y <= gy) { this.pos.y = gy; this.vel.y = 0; this.onGround = true; } else this.onGround = false;
    this.vel.x *= 0.92; this.vel.z *= 0.92;
    if (this.pos.y < this.game.world.killY) { this.alive = false; this.deadT = 1; this.root.visible = false; }
    // não se afasta demais de casa
    const hx = this.pos.x - this.home.x, hz = this.pos.z - this.home.z, hd = Math.hypot(hx, hz), lim = this.d.range || 9;
    if (hd > lim) { this.pos.x = this.home.x + hx / hd * lim; this.pos.z = this.home.z + hz / hd * lim; }
  }
}

// Sapo-cururu: pula na direção do Tico
class Sapo extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.55; this.h = 0.7;
    const body = mesh(new THREE.IcosahedronGeometry(0.5, 0), m(0x6b7d2a), 0, 0.4, 0); body.scale.set(1.1, 0.75, 1.1); this.root.add(body);
    for (const s of [-0.22, 0.22]) { this.root.add(mesh(new THREE.SphereGeometry(0.12, 6, 4), m(0xf5e663), s, 0.75, 0.25)); this.root.add(mesh(new THREE.BoxGeometry(0.06, 0.08, 0.04), m(0x111111), s, 0.78, 0.36)); }
    this.root.add(mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), m(0x3a1f1f), 0, 0.42, 0.48));
    this.body = body; this.jumpT = 1 + Math.random();
  }
  think(dt) {
    const { dx, dz, d } = this.toPlayer();
    this.jumpT -= dt;
    if (this.onGround && this.jumpT <= 0) {
      if (d < 11) { this.vel.set(dx / d * 4.5, 8, dz / d * 4.5); this.yaw = Math.atan2(dx, dz); }
      else { const a = Math.random() * 6.28; this.vel.set(Math.cos(a) * 2, 6, Math.sin(a) * 2); this.yaw = Math.atan2(Math.cos(a), Math.sin(a)); }
      this.jumpT = 1.1 + Math.random() * 0.6; this.game.emit('sapo', { pos: this.pos });
    }
    this.physics(dt);
    this.body.scale.y = 0.75 + (this.onGround ? Math.sin(this.t * 6) * 0.04 : 0.15);
  }
}

// Marimbondo: voa em círculos e dá rasante
class Marimbondo extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.45; this.h = 0.6; this.stompable = true;
    const body = mesh(new THREE.SphereGeometry(0.28, 6, 5), m(0xf2b705), 0, 0, 0); body.scale.set(0.8, 0.8, 1.4); this.root.add(body);
    for (let i = 0; i < 3; i++) this.root.add(mesh(new THREE.BoxGeometry(0.46, 0.06, 0.06), m(0x111111), 0, 0.02, -0.15 + i * 0.15));
    this.root.add(mesh(new THREE.ConeGeometry(0.06, 0.25, 4), m(0x111111), 0, 0, -0.5)).rotation.x = -Math.PI / 2;
    this.wings = [mesh(new THREE.BoxGeometry(0.5, 0.02, 0.25), m(0xe0f2fe), 0.28, 0.2, 0), mesh(new THREE.BoxGeometry(0.5, 0.02, 0.25), m(0xe0f2fe), -0.28, 0.2, 0)];
    this.wings.forEach(w => this.root.add(w));
    this.mode = 'patrol'; this.baseY = this.pos.y + 1.8;
  }
  think(dt) {
    const { dx, dz, dy, d } = this.toPlayer();
    this.wings[0].rotation.z = Math.sin(this.t * 40) * 0.6; this.wings[1].rotation.z = -this.wings[0].rotation.z;
    if (this.mode === 'patrol') {
      const a = this.t * 0.9; const tx = this.home.x + Math.cos(a) * 3, tz = this.home.z + Math.sin(a) * 3;
      this.pos.x += (tx - this.pos.x) * dt * 2; this.pos.z += (tz - this.pos.z) * dt * 2; this.pos.y += (this.baseY + Math.sin(this.t * 3) * 0.3 - this.pos.y) * dt * 2;
      this.yaw = a + Math.PI;
      if (d < 7 && Math.abs(dy) < 4) { this.mode = 'aim'; this.mt = 0; this.game.emit('zumbido', { pos: this.pos }); }
    } else if (this.mode === 'aim') {
      this.mt += dt; this.yaw = Math.atan2(dx, dz);
      if (this.mt > 0.6) { const p = this.game.player.pos; const ex = p.x - this.pos.x, ey = p.y + 0.6 - this.pos.y, ez = p.z - this.pos.z, l = Math.hypot(ex, ey, ez) || 1; this.vel.set(ex / l * 9, ey / l * 9, ez / l * 9); this.mode = 'dash'; this.mt = 0; }
    } else if (this.mode === 'dash') {
      this.mt += dt; this.pos.addScaledVector(this.vel, dt);
      const gy = this.groundY(); if (this.pos.y < gy + 0.3) this.pos.y = gy + 0.3;
      if (this.mt > 0.8) { this.mode = 'back'; this.mt = 0; }
    } else { this.pos.y += (this.baseY - this.pos.y) * dt * 2; this.pos.x += (this.home.x - this.pos.x) * dt; this.pos.z += (this.home.z - this.pos.z) * dt; this.mt += dt; if (this.mt > 1.6) this.mode = 'patrol'; }
  }
  contact() {
    const pl = this.game.player; const p = pl.pos;
    const d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z), dy = this.pos.y - p.y;
    if (d < 0.7 && dy > -0.3 && dy < 1.5) {
      if (pl.vel.y < -1 && dy < 0.25) { this.hit(1); pl.vel.y = 10; this.game.emit('stomp'); return; }
      pl.hurt(1, this.pos.x, this.pos.z);
    }
  }
}

// Assombração cinza (criatura da Cuca): vaga e persegue
class Assombracao extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.55; this.h = 1.3; this.hp = 2; this.coins = 2;
    const mat = new THREE.MeshLambertMaterial({ color: 0x8a8f98, transparent: true, opacity: 0.85, flatShading: true });
    const body = mesh(new THREE.ConeGeometry(0.55, 1.3, 7), mat, 0, 0.65, 0); this.root.add(body);
    const head = mesh(new THREE.IcosahedronGeometry(0.4, 0), mat, 0, 1.25, 0); this.root.add(head);
    for (const s of [-0.14, 0.14]) this.root.add(mesh(new THREE.BoxGeometry(0.1, 0.14, 0.05), m(0x111111, 0x330000), s, 1.3, 0.35));
    this.body = body;
  }
  think(dt) {
    const { dx, dz, d } = this.toPlayer();
    let sp = 1.2, tx = Math.cos(this.t * 0.5), tz = Math.sin(this.t * 0.5);
    if (d < 9) { sp = 2.8; tx = dx / d; tz = dz / d; }
    this.pos.x += tx * sp * dt; this.pos.z += tz * sp * dt; this.yaw = Math.atan2(tx, tz);
    this.physics(dt);
    this.root.children[0].position.y = 0.65 + Math.sin(this.t * 3) * 0.08;
  }
}

// Saci-Pererê: pula numa perna só, rouba o boné e foge num redemoinho
class Saci extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.45; this.h = 1.1; this.hp = 2; this.coins = 5; this.stompable = true;
    const skin = m(0x5b3a24), red = m(0xd62828);
    this.root.add(mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), red, 0, 0.75, 0));
    this.root.add(mesh(new THREE.IcosahedronGeometry(0.2, 1), skin, 0, 1.16, 0));
    this.root.add(mesh(new THREE.ConeGeometry(0.2, 0.45, 6), red, 0, 1.45, 0)); // gorro vermelho
    this.root.add(mesh(new THREE.BoxGeometry(0.12, 0.55, 0.12), skin, 0, 0.27, 0)); // uma perna só
    this.root.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 5), m(0x8b5e34), 0.12, 1.08, 0.18)).rotation.x = 1.2; // cachimbo
    const swirl = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xd9c9a3, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    swirl.position.y = 0.8; swirl.rotation.x = Math.PI; swirl.visible = false; this.root.add(swirl); this.swirl = swirl;
    this.hasCap = false; this.hopT = 0;
  }
  think(dt) {
    const { dx, dz, d } = this.toPlayer();
    this.hopT -= dt;
    let dirx, dirz, sp;
    if (this.hasCap) { dirx = -dx / (d || 1); dirz = -dz / (d || 1); sp = 4.2; }
    else if (d < 10) { dirx = dx / d; dirz = dz / d; sp = 3.6; }
    else { dirx = Math.cos(this.t * 0.4); dirz = Math.sin(this.t * 0.4); sp = 1.5; }
    if (this.onGround && this.hopT <= 0) { this.vel.set(dirx * sp * 1.6, 5.5, dirz * sp * 1.6); this.hopT = 0.32; this.yaw = Math.atan2(dirx, dirz); }
    this.physics(dt, 26);
    this.swirl.visible = this.hasCap; this.swirl.rotation.y += dt * 12;
  }
  touchPlayer(dx, dz) {
    const pl = this.game.player;
    if (!pl.capStolen && !this.hasCap && pl.invuln <= 0) {
      pl.capStolen = true; this.hasCap = true; this.game.emit('boné', { roubado: true });
      pl.invuln = 1.0; const d = Math.hypot(dx, dz) || 1; pl.vel.x += dx / d * 4; pl.vel.z += dz / d * 4;
    } else pl.hurt(1, this.pos.x, this.pos.z);
  }
  onDie() { if (this.hasCap) { this.game.player.capStolen = false; this.game.emit('boné', { roubado: false }); } }
}

// Chefe: Mapinguari. Bate no chão e fica preso: é a hora de bater nele.
class Mapinguari extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 1.4; this.h = 3.4; this.hp = 3; this.coins = 0; this.stompable = false; this.boss = true;
    const fur = lambert(0x5b3f2a, 'folha'), dark = m(0x2a1a10);
    const body = new THREE.Group(); this.root.add(body); this.bodyG = body;
    body.add(mesh(new THREE.IcosahedronGeometry(1.25, 1), fur, 0, 1.9, 0)).scale.set(1, 1.25, 0.85);
    // boca na barriga (a lenda) e um olho só
    body.add(mesh(new THREE.BoxGeometry(0.9, 0.35, 0.2), m(0x7a1010, 0x220000), 0, 1.6, 1.0));
    body.add(mesh(new THREE.IcosahedronGeometry(0.62, 0), fur, 0, 3.35, 0));
    const eye = mesh(new THREE.SphereGeometry(0.2, 8, 6), m(0xfff2a8, 0x664400), 0, 3.45, 0.5); body.add(eye); this.eye = eye;
    body.add(mesh(new THREE.SphereGeometry(0.08, 6, 4), dark, 0, 3.45, 0.68));
    this.arms = [];
    for (const s of [-1, 1]) {
      const pv = new THREE.Group(); pv.position.set(s * 1.25, 2.6, 0); body.add(pv);
      pv.add(mesh(new THREE.BoxGeometry(0.5, 1.8, 0.5), fur, 0, -0.9, 0));
      pv.add(mesh(new THREE.ConeGeometry(0.35, 0.5, 4), dark, 0, -1.95, 0.1)).rotation.x = Math.PI;
      this.arms.push(pv);
    }
    for (const s of [-0.6, 0.6]) body.add(mesh(new THREE.BoxGeometry(0.55, 0.9, 0.6), fur, s, 0.45, 0));
    this.mode = 'idle'; this.mt = 0; this.ring = null;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 4, 32), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.8 }));
    ring.rotation.x = Math.PI / 2; ring.visible = false; g.scene.add(ring); this.ringM = ring;
    this.active = false;
  }
  think(dt) {
    const { dx, dz, d } = this.toPlayer();
    const pl = this.game.player;
    if (!this.active) { if (d < 13 && Math.abs(pl.pos.y - this.pos.y) < 4) { this.active = true; this.game.emit('boss-start', { nome: 'Mapinguari' }); } else { this.physics(dt); return; } }
    this.mt += dt;
    const speed = 1.8 + (3 - this.hp) * 0.6;
    const arms = this.arms;
    if (this.mode === 'idle' || this.mode === 'walk') {
      this.mode = 'walk';
      this.yaw += (Math.atan2(dx, dz) - this.yaw) * Math.min(1, dt * 3);
      if (d > 2.2) { this.pos.x += Math.sin(this.yaw) * speed * dt; this.pos.z += Math.cos(this.yaw) * speed * dt; }
      arms[0].rotation.x = Math.sin(this.t * 4) * 0.4; arms[1].rotation.x = -arms[0].rotation.x;
      this.bodyG.rotation.x = 0;
      if (this.mt > 2.4 - (3 - this.hp) * 0.4 || d < 3) { this.mode = 'windup'; this.mt = 0; this.game.emit('rugido'); }
    } else if (this.mode === 'windup') {
      const k = Math.min(1, this.mt / 0.8);
      arms.forEach(a => a.rotation.x = -2.9 * k); this.bodyG.rotation.x = -0.25 * k;
      if (this.mt > 0.85) { this.mode = 'slam'; this.mt = 0; this.ringR = 1; this.ringM.visible = true; this.game.emit('slam', { pos: this.pos.clone() }); }
    } else if (this.mode === 'slam') {
      const k = Math.min(1, this.mt / 0.12);
      arms.forEach(a => a.rotation.x = -2.9 + 3.6 * k); this.bodyG.rotation.x = 0.55 * k;
      this.ringR += dt * 11; this.ringM.scale.setScalar(this.ringR); this.ringM.position.set(this.pos.x, this.pos.y + 0.15, this.pos.z);
      this.ringM.material.opacity = Math.max(0, 0.9 - this.mt);
      // onda de choque: pule por cima!
      if (pl.ground && Math.abs(d - this.ringR) < 0.6 && Math.abs(pl.pos.y - this.pos.y) < 0.6) pl.hurt(2, this.pos.x, this.pos.z);
      if (this.mt > 0.75) { this.mode = 'stuck'; this.mt = 0; this.ringM.visible = false; this.game.emit('juba', { txt: 'Ele ficou preso! Bate nele agora!' }); }
    } else if (this.mode === 'stuck') {
      arms.forEach(a => a.rotation.x = 0.7 + Math.sin(this.t * 20) * 0.05); this.bodyG.rotation.x = 0.55;
      this.eye.material.emissive.setHex(Math.floor(this.t * 6) % 2 ? 0xff2200 : 0x664400);
      if (this.mt > 2.6) { this.mode = 'recover'; this.mt = 0; this.eye.material.emissive.setHex(0x664400); }
    } else if (this.mode === 'recover') {
      const k = Math.min(1, this.mt / 0.5); this.bodyG.rotation.x = 0.55 * (1 - k);
      if (this.mt > 0.6) { this.mode = 'walk'; this.mt = 0; }
    } else if (this.mode === 'hurt') {
      this.bodyG.rotation.x = -0.4 * Math.sin(this.mt * 10);
      if (this.mt > 0.9) { this.mode = 'walk'; this.mt = 0; }
    }
    this.physics(dt);
  }
  hit(dmg, kind) {
    if (this.mode !== 'stuck') { if (this.hitCD <= 0) { this.hitCD = 0.4; this.game.emit('bonk'); } return false; }
    this.hitCD = 0; this.hp -= 1; this.mode = 'hurt'; this.mt = 0;
    this.game.emit('boss-hit', { hp: this.hp });
    if (this.hp <= 0) { this.die(); this.game.emit('boss-die', { nome: 'Mapinguari', pos: this.pos.clone() }); }
    return true;
  }
  touchPlayer(dx, dz) { if (this.mode === 'stuck') { const pl = this.game.player; const d = Math.hypot(dx, dz) || 1; pl.vel.x += dx / d * 3; pl.vel.z += dz / d * 3; return; } this.game.player.hurt(2, this.pos.x, this.pos.z); }
}


// Caranguejo: anda de lado na areia e belisca
class Caranguejo extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.5; this.h = 0.55;
    const shell = m(0xe2552d), dark = m(0x7a2410);
    const body = mesh(new THREE.IcosahedronGeometry(0.42, 0), shell, 0, 0.32, 0); body.scale.set(1.3, 0.6, 1); this.root.add(body);
    for (const s of [-1, 1]) {
      const claw = mesh(new THREE.BoxGeometry(0.22, 0.18, 0.28), shell, s * 0.55, 0.38, 0.25); this.root.add(claw);
      for (let i = 0; i < 3; i++) this.root.add(mesh(new THREE.BoxGeometry(0.3, 0.05, 0.05), dark, s * 0.5, 0.12, -0.15 + i * 0.15));
      this.root.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 4), dark, s * 0.12, 0.55, 0.25));
      this.root.add(mesh(new THREE.SphereGeometry(0.06, 5, 4), m(0x111111), s * 0.12, 0.66, 0.25));
    }
    this.side = 1; this.turnT = 2;
  }
  think(dt) {
    const { dx, dz, d } = this.toPlayer();
    this.turnT -= dt; if (this.turnT <= 0) { this.side = -this.side; this.turnT = 1.5 + Math.random(); }
    let vx, vz, sp;
    if (d < 8) { vx = dx / d; vz = dz / d; sp = 2.6; } else { vx = Math.cos(this.t * 0.3); vz = Math.sin(this.t * 0.3); sp = 1.4 * this.side; }
    this.pos.x += vx * sp * dt; this.pos.z += vz * sp * dt;
    this.yaw = Math.atan2(vx, vz) + Math.PI / 2; // de lado
    this.physics(dt);
    this.root.children[0].position.y = 0.32 + Math.abs(Math.sin(this.t * 14)) * 0.04;
  }
}

// Chefe: Caranguejo-Rei. Dá investidas em linha reta; se bater numa pedra, vira de barriga pra cima.
class CaranguejoRei extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 1.6; this.h = 1.7; this.hp = 3; this.coins = 0; this.stompable = false; this.boss = true; this.nome = 'Caranguejo-Rei';
    const shell = m(0xd93b1f), dark = m(0x5c1a0a), gold = m(0xffd23f, 0x664400);
    const body = new THREE.Group(); this.root.add(body); this.bodyG = body;
    const sh = mesh(new THREE.IcosahedronGeometry(1.5, 1), shell, 0, 1.0, 0); sh.scale.set(1.35, 0.6, 1); body.add(sh);
    for (let i = 0; i < 5; i++) body.add(mesh(new THREE.ConeGeometry(0.16, 0.4, 4), gold, -0.8 + i * 0.4, 1.95, -0.1)); // coroa
    this.claws = [];
    for (const s of [-1, 1]) {
      const pv = new THREE.Group(); pv.position.set(s * 1.8, 1.0, 0.9); body.add(pv);
      pv.add(mesh(new THREE.BoxGeometry(0.7, 0.55, 0.9), shell, 0, 0, 0.3));
      const pinch = mesh(new THREE.BoxGeometry(0.25, 0.25, 0.6), shell, s * -0.2, 0.3, 0.7); pv.add(pinch);
      this.claws.push(pv);
      for (let i = 0; i < 3; i++) body.add(mesh(new THREE.BoxGeometry(1.0, 0.14, 0.14), dark, s * 1.7, 0.35, -0.7 + i * 0.4));
      body.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 5), dark, s * 0.4, 1.55, 1.0));
      body.add(mesh(new THREE.SphereGeometry(0.16, 6, 5), m(0x111111), s * 0.4, 1.85, 1.0));
    }
    this.mode = 'walk'; this.mt = 0; this.active = false; this.dir = new THREE.Vector3();
  }
  think(dt) {
    const { dx, dz, d } = this.toPlayer(); const pl = this.game.player;
    if (!this.active) { if (d < 14 && Math.abs(pl.pos.y - this.pos.y) < 3) { this.active = true; this.game.emit('boss-start', { nome: this.nome, dica: 'É o Caranguejo-Rei! Fique na frente de uma pedra: quando ele investir e bater, vira de barriga pra cima!' }); } else { this.physics(dt); return; } }
    this.mt += dt;
    const fury = 3 - this.hp;
    if (this.mode === 'walk') {
      this.yaw += (Math.atan2(dx, dz) - this.yaw) * Math.min(1, dt * 3);
      const side = Math.sin(this.t * 1.5) * 2.4; // anda de lado, encarando o Tico
      this.pos.x += Math.cos(this.yaw) * side * dt; this.pos.z -= Math.sin(this.yaw) * side * dt;
      this.claws.forEach((c, i) => c.rotation.x = Math.sin(this.t * 6 + i) * 0.3);
      if (this.mt > 2.2 - fury * 0.4) { this.mode = 'aim'; this.mt = 0; this.game.emit('rugido'); }
    } else if (this.mode === 'aim') {
      this.yaw += (Math.atan2(dx, dz) - this.yaw) * Math.min(1, dt * 6);
      this.claws.forEach(c => c.rotation.x = -1.2 + Math.sin(this.t * 30) * 0.15);
      if (this.mt > 0.9) { this.mode = 'charge'; this.mt = 0; this.dir.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
    } else if (this.mode === 'charge') {
      const sp = 11 + fury * 2;
      const hit = this.game.world.raycast(new THREE.Vector3(this.pos.x, this.pos.y + 0.7, this.pos.z), this.dir, this.r + 0.4);
      if (hit < this.r + 0.4 && this.mt > 0.1) { this.mode = 'flip'; this.mt = 0; this.game.emit('slam', { pos: this.pos.clone() }); this.game.emit('juba', { txt: 'Virou de barriga pra cima! Bate nele agora!' }); }
      else { this.pos.addScaledVector(this.dir, sp * dt); this.game.puff(this.pos, 0xf3e2b5, 1, 1.5); }
      if (this.mt > 2.2) { this.mode = 'walk'; this.mt = 0; }
    } else if (this.mode === 'flip') {
      const k = Math.min(1, this.mt / 0.3); this.bodyG.rotation.z = Math.PI * k; this.bodyG.position.y = 1.9 * k;
      this.claws.forEach((c, i) => c.rotation.x = Math.sin(this.t * 18 + i) * 0.6);
      if (this.mt > 3.0) { this.mode = 'recover'; this.mt = 0; }
    } else if (this.mode === 'recover' || this.mode === 'hurt') {
      const k = Math.min(1, this.mt / 0.4); this.bodyG.rotation.z = Math.PI * (1 - k); this.bodyG.position.y = 1.9 * (1 - k);
      if (this.mt > 0.6) { this.mode = 'walk'; this.mt = 0; }
    }
    this.physics(dt);
  }
  hit(dmg, kind) {
    if (this.mode !== 'flip') { if (this.hitCD <= 0) { this.hitCD = 0.4; this.game.emit('bonk'); } return false; }
    if (this.hitCD > 0) return false;
    this.hitCD = 0.5; this.hp -= 1; this.mode = 'hurt'; this.mt = 0;
    this.game.emit('boss-hit', { hp: this.hp });
    if (this.hp <= 0) { this.die(); this.game.emit('boss-die', { nome: this.nome, pos: this.pos.clone() }); }
    return true;
  }
  touchPlayer(dx, dz) { if (this.mode === 'flip' || this.mode === 'hurt') return; this.game.player.hurt(this.mode === 'charge' ? 2 : 1, this.pos.x, this.pos.z); }
}

// Chefe: Boneco Gigante enfeitiçado pela Cuca. Rodopia com os braços abertos (corra!), depois fica
// tonto e senta no chão: é a hora de pular na cabeça dele (ou dar a ginga).
class BonecoGigante extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 1.3; this.h = 4.8; this.hp = 3; this.coins = 0; this.stompable = false; this.boss = true; this.nome = 'Boneco Gigante';
    const roupa = m(0x7c3aed), faixa = m(0xfacc15, 0x332200), pele = m(0xe0a878), cabelo = m(0x3b2414), branco = m(0xffffff), preto = m(0x111111);
    const body = new THREE.Group(); this.root.add(body); this.bodyG = body;
    // saia longa até o chão (quem carrega o boneco fica lá dentro) e tronco
    body.add(mesh(new THREE.CylinderGeometry(0.95, 1.5, 2.6, 10), roupa, 0, 1.3, 0));
    body.add(mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.3, 10), faixa, 0, 2.55, 0));
    body.add(mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.9, 10), roupa, 0, 3.15, 0));
    for (let i = 0; i < 5; i++) body.add(mesh(new THREE.BoxGeometry(0.16, 0.16, 0.05), faixa, -0.3 + i * 0.15, 3.25, 0.8));   // botões dourados
    // cabeção de papel machê
    const head = new THREE.Group(); head.position.y = 4.1; body.add(head); this.head = head;
    head.add(mesh(new THREE.IcosahedronGeometry(0.95, 1), pele, 0, 0, 0));
    head.add(mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.35, 12), cabelo, 0, 0.62, 0));
    head.add(mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.08, 14), m(0xef4444), 0, 0.84, 0));   // chapéu
    head.add(mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.55, 12), m(0xef4444), 0, 1.15, 0));
    for (const s of [-1, 1]) {
      head.add(mesh(new THREE.SphereGeometry(0.2, 8, 6), branco, s * 0.34, 0.15, 0.8));
      head.add(mesh(new THREE.SphereGeometry(0.1, 6, 4), preto, s * 0.34, 0.15, 0.97));
      head.add(mesh(new THREE.SphereGeometry(0.14, 6, 4), m(0xf472b6), s * 0.55, -0.2, 0.72));   // bochecha
    }
    head.add(mesh(new THREE.BoxGeometry(0.5, 0.12, 0.1), m(0xb91c1c), 0, -0.38, 0.86));
    // braços de pano: pivô no ombro, caídos ao lado do corpo
    this.arms = [];
    for (const s of [-1, 1]) {
      const pv = new THREE.Group(); pv.position.set(s * 0.95, 3.45, 0); body.add(pv);
      pv.add(mesh(new THREE.BoxGeometry(0.32, 2.2, 0.32), roupa, 0, -1.1, 0));
      pv.add(mesh(new THREE.SphereGeometry(0.26, 6, 5), pele, 0, -2.3, 0));
      this.arms.push({ pv, s });
    }
    // estrelinhas da tontura
    const stars = new THREE.Group(); stars.visible = false; this.root.add(stars); this.stars = stars;
    for (let i = 0; i < 4; i++) stars.add(mesh(new THREE.OctahedronGeometry(0.2, 0), m(0xffd23f, 0x886600), Math.cos(i * Math.PI / 2) * 0.9, 0, Math.sin(i * Math.PI / 2) * 0.9));
    this.mode = 'walk'; this.mt = 0; this.active = false; this.sink = 0;
  }
  setArms(open) { for (const a of this.arms) a.pv.rotation.z = a.s * open * Math.PI / 2; }
  think(dt) {
    const { dx, dz, d } = this.toPlayer(); const pl = this.game.player;
    if (!this.active) {
      this.bodyG.rotation.z = Math.sin(this.t * 1.5) * 0.06;
      if (d < 14 && Math.abs(pl.pos.y - this.pos.y) < 4) { this.active = true; this.game.emit('boss-start', { nome: this.nome, dica: 'A Cuca enfeitiçou o Boneco Gigante! Quando ele rodopiar, corre pra longe. Depois ele fica tonto e senta: pula na cabeça dele!' }); }
      else { this.physics(dt); return; }
    }
    this.mt += dt;
    const fury = 3 - this.hp;
    let sinkTo = 0;
    if (this.mode === 'walk') {
      this.yaw += (Math.atan2(dx, dz) - this.yaw) * Math.min(1, dt * 3);
      if (d > 2.5) { const sp = 1.6 + fury * 0.4; this.pos.x += Math.sin(this.yaw) * sp * dt; this.pos.z += Math.cos(this.yaw) * sp * dt; }
      this.setArms(0.12 + Math.abs(Math.sin(this.t * 3)) * 0.15);
      this.bodyG.rotation.z = Math.sin(this.t * 6) * 0.08;
      if (this.mt > 2.4 - fury * 0.4) { this.mode = 'windup'; this.mt = 0; this.game.emit('rugido'); }
    } else if (this.mode === 'windup') {
      const k = Math.min(1, this.mt / 0.7); this.setArms(k);
      this.bodyG.rotation.z = Math.sin(this.t * 25) * 0.05;
      if (this.mt > 0.75) { this.mode = 'spin'; this.mt = 0; this.r = 3.0; }
    } else if (this.mode === 'spin') {
      // rodopio: gira rápido e vem atrás do Tico com os braços abertos
      this.setArms(1); this.bodyG.rotation.z = 0;
      this.yaw += dt * (9 + fury * 2);
      const sp = 3.2 + fury * 0.7, dd = d || 1;
      if (d > 0.5) { this.pos.x += dx / dd * sp * dt; this.pos.z += dz / dd * sp * dt; }
      if (Math.floor(this.mt * 4) !== Math.floor((this.mt - dt) * 4)) this.game.puff(this.pos, 0xc4b5fd, 2, 2);
      if (this.mt > 2.4 + fury * 0.4) {
        this.mode = 'tonto'; this.mt = 0; this.r = 1.4; this.h = 2.2; this.stompable = true;
        this.game.emit('juba', { txt: 'Ficou tonto e sentou! Pula na cabeça dele agora!' });
      }
    } else if (this.mode === 'tonto') {
      sinkTo = 2.0; this.setArms(0.35);
      this.bodyG.rotation.z = Math.sin(this.t * 3) * 0.18; this.bodyG.rotation.x = Math.sin(this.t * 2.3) * 0.1;
      if (this.mt > 3.0) this.standUp();
    } else if (this.mode === 'hurt') {
      sinkTo = 2.0; this.bodyG.rotation.z = Math.sin(this.mt * 30) * 0.12;
      if (this.mt > 0.9) this.standUp();
    } else if (this.mode === 'levanta') {
      // levantando: ainda não machuca, dá tempo do Tico se afastar
      this.bodyG.rotation.z *= 0.9; this.setArms(0.2);
      if (this.mt > 0.6) { this.mode = 'walk'; this.mt = 0; }
    }
    // senta e levanta devagar
    this.sink += (sinkTo - this.sink) * Math.min(1, dt * 6);
    this.bodyG.position.y = -this.sink; this.bodyG.scale.y = 1 - this.sink * 0.08;
    this.stars.visible = this.mode === 'tonto';
    if (this.stars.visible) { this.stars.position.y = 5.3 - this.sink; this.stars.rotation.y = this.t * 4; }
    this.physics(dt);
  }
  standUp() { this.mode = 'levanta'; this.mt = 0; this.r = 1.3; this.h = 4.8; this.stompable = false; this.bodyG.rotation.x = 0; }
  hit(dmg, kind) {
    if (this.mode !== 'tonto') { if (this.hitCD <= 0) { this.hitCD = 0.4; this.game.emit('bonk'); } return false; }
    if (this.hitCD > 0) return false;
    this.hitCD = 0.5; this.hp -= 1; this.mode = 'hurt'; this.mt = 0; this.stompable = false;
    this.game.emit('boss-hit', { hp: this.hp });
    if (this.hp <= 0) { this.stars.visible = false; this.die(); this.game.emit('boss-die', { nome: this.nome, pos: this.pos.clone() }); }
    return true;
  }
  touchPlayer(dx, dz) {
    // sentado e tonto ele não empurra (senão o pisão na cabeça nunca acerta); levantando, empurra de leve
    if (this.mode === 'tonto' || this.mode === 'hurt') return;
    if (this.mode === 'levanta') { const pl = this.game.player; const d = Math.hypot(dx, dz) || 1; pl.vel.x += dx / d * 2; pl.vel.z += dz / d * 2; return; }
    this.game.player.hurt(this.mode === 'spin' ? 2 : 1, this.pos.x, this.pos.z);
  }
}

// Chefe: Serpente das Dunas (da lenda da serpente que dorme debaixo da ilha). Anda por baixo da areia
// como um monte que segue o Tico; o monte para, treme e ela sai de repente (sai de perto!). Depois fica
// com a cabeça pra fora, cansada: é a hora do pisão na cabeça ou da ginga. Aí mergulha de novo.
class SerpenteDasDunas extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.9; this.h = 0.5; this.hp = 3; this.coins = 0; this.stompable = false; this.boss = true; this.nome = 'Serpente das Dunas';
    const areia = m(0xe9dcb8), escama = m(0xc89b3c), listra = m(0x5c3d12), olho = m(0xfff2a8, 0x886600), preto = m(0x111111);
    // monte de areia (o que se vê quando ela está enterrada)
    const monte = mesh(new THREE.IcosahedronGeometry(1.15, 1), areia, 0, 0.1, 0); monte.scale.set(1, 0.38, 1); this.root.add(monte); this.monte = monte;
    // corpo: pescoço em pé saindo da areia, com a cabeça na frente (+z local), e o resto enrolado em S
    // por cima da areia, para os lados, de modo que dá para ver o corpo mesmo de frente
    const corpo = new THREE.Group(); this.root.add(corpo); this.corpo = corpo; corpo.visible = false;
    const gomos = [[0, 0.12, -0.55, 0.52], [0, 0.42, -0.42, 0.48], [0, 0.7, -0.26, 0.45], [0, 0.92, -0.1, 0.43],
      [0.95, 0.22, -1.0, 0.48], [1.55, 0.2, -1.8, 0.46], [1.15, 0.18, -2.6, 0.43], [0.2, 0.15, -3.0, 0.4], [-0.8, 0.12, -3.0, 0.37], [-1.5, 0.1, -2.4, 0.33]];
    gomos.forEach(([x, y, z, r], i) => corpo.add(mesh(new THREE.IcosahedronGeometry(r, 1), i % 2 ? listra : escama, x, y, z)));
    const rabo = mesh(new THREE.ConeGeometry(0.26, 0.9, 6), escama, -1.95, 0.1, -1.75); rabo.rotation.set(Math.PI / 2, 0, -0.9); corpo.add(rabo);
    // cabeça de cobra: losango achatado, mais comprido que largo, com a faixa escura em cima
    const cab = new THREE.Group(); cab.position.set(0, 1.15, 0.25); corpo.add(cab); this.cab = cab;
    const crane = mesh(new THREE.IcosahedronGeometry(0.62, 1), escama, 0, 0, 0.15); crane.scale.set(1.0, 0.6, 1.3); cab.add(crane);
    const faixa = mesh(new THREE.IcosahedronGeometry(0.5, 1), listra, 0, 0.2, 0.05); faixa.scale.set(0.8, 0.35, 1.15); cab.add(faixa);
    for (const sx of [-1, 1]) {
      cab.add(mesh(new THREE.SphereGeometry(0.14, 8, 6), olho, sx * 0.42, 0.16, 0.42));
      cab.add(mesh(new THREE.SphereGeometry(0.065, 6, 4), preto, sx * 0.46, 0.17, 0.52));
      const dente = mesh(new THREE.ConeGeometry(0.06, 0.22, 4), m(0xffffff), sx * 0.18, -0.3, 0.72); dente.rotation.x = Math.PI; cab.add(dente);
    }
    const lingua = mesh(new THREE.BoxGeometry(0.08, 0.04, 0.55), m(0xdc2626), 0, -0.12, 1.08); cab.add(lingua); this.lingua = lingua;
    this.mode = 'idle'; this.mt = 0; this.active = false; this.subida = 0;
  }
  setExposed(on) { this.r = on ? 1.3 : 0.9; this.h = on ? 1.6 : 0.5; this.stompable = on; }
  think(dt) {
    const { dx, dz, d } = this.toPlayer(); const pl = this.game.player;
    if (!this.active) {
      if (Math.floor(this.t * 2) !== Math.floor((this.t - dt) * 2)) this.game.puff(this.pos, 0xf3e2b5, 2, 1);
      if (d < 14 && Math.abs(pl.pos.y - this.pos.y) < 4) { this.active = true; this.mode = 'hunt'; this.mt = 0; this.game.emit('boss-start', { nome: this.nome, dica: 'É a Serpente das Dunas! Quando o monte de areia parar e tremer, sai de perto. Quando ela ficar com a cabeça pra fora, pula na cabeça dela!' }); }
      else { this.physics(dt); this.pose(dt); return; }
    }
    this.mt += dt;
    const fury = 3 - this.hp;
    if (this.mode === 'hunt') {
      // o monte persegue o Tico por baixo da areia
      const sp = 3.6 + fury * 0.8, dd = d || 1;
      if (d > 0.3) { this.pos.x += dx / dd * sp * dt; this.pos.z += dz / dd * sp * dt; this.yaw = Math.atan2(dx, dz); }
      if (Math.floor(this.mt * 6) !== Math.floor((this.mt - dt) * 6)) this.game.puff(this.pos, 0xf3e2b5, 2, 1.5);
      if (d < 0.9 || this.mt > 3.2 - fury * 0.4) { this.mode = 'warn'; this.mt = 0; this.game.emit('rugido'); }
    } else if (this.mode === 'warn') {
      // para e treme: aviso pra sair de perto
      if (this.mt > 0.85 - fury * 0.1) { this.mode = 'emerge'; this.mt = 0; this.setExposed(true); this.stompable = false; this.yaw = Math.atan2(dx, dz); this.game.emit('slam', { pos: this.pos.clone() }); this.game.puff(this.pos, 0xf3e2b5, 14, 4); }
    } else if (this.mode === 'emerge') {
      if (this.mt > 0.35) { this.mode = 'exposed'; this.mt = 0; this.stompable = true; this.game.emit('juba', { txt: 'Ela ficou com a cabeça pra fora! Pula na cabeça dela!' }); }
    } else if (this.mode === 'exposed') {
      this.yaw += (Math.atan2(dx, dz) - this.yaw) * Math.min(1, dt * 2);
      if (this.mt > 2.8 - fury * 0.3) this.mergulha();
    } else if (this.mode === 'hurt') {
      if (this.mt > 0.8) this.mergulha();
    } else if (this.mode === 'dive') {
      if (this.mt > 0.5) { this.mode = 'hunt'; this.mt = 0; this.setExposed(false); }
    }
    this.pose(dt);
    this.physics(dt);
  }
  mergulha() { this.mode = 'dive'; this.mt = 0; this.stompable = false; this.game.puff(this.pos, 0xf3e2b5, 8, 3); }
  pose(dt) {
    const fora = this.mode === 'emerge' || this.mode === 'exposed' || this.mode === 'hurt' || this.mode === 'dive';
    const alvo = this.mode === 'emerge' ? Math.min(1, this.mt / 0.3) : this.mode === 'dive' ? Math.max(0, 1 - this.mt / 0.45) : fora ? 1 : 0;
    this.subida += (alvo - this.subida) * Math.min(1, dt * 20);
    this.corpo.visible = this.subida > 0.02;
    this.corpo.position.y = -2.6 * (1 - this.subida);
    // fora da areia, o monte vira um anel de areia revirada em volta do pescoço
    const anel = fora && this.mode !== 'dive';
    this.monte.position.x = this.mode === 'warn' ? Math.sin(this.t * 60) * 0.12 : 0;
    this.monte.scale.set(anel ? 1.5 : 1, this.mode === 'warn' ? 0.5 + Math.sin(this.t * 40) * 0.08 : anel ? 0.13 : 0.38, anel ? 1.5 : 1);
    this.cab.rotation.x = this.mode === 'exposed' ? Math.sin(this.t * 3) * 0.12 : this.mode === 'hurt' ? Math.sin(this.mt * 30) * 0.3 : 0;
    this.lingua.visible = Math.sin(this.t * 7) > 0.3;
  }
  hit(dmg, kind) {
    if (this.mode !== 'exposed') { if (this.subida > 0.5 && this.hitCD <= 0) { this.hitCD = 0.4; this.game.emit('bonk'); } return false; }
    if (this.hitCD > 0) return false;
    this.hitCD = 0.5; this.hp -= 1; this.mode = 'hurt'; this.mt = 0; this.stompable = false;
    this.game.emit('boss-hit', { hp: this.hp });
    if (this.hp <= 0) { this.die(); this.game.emit('boss-die', { nome: this.nome, pos: this.pos.clone() }); }
    return true;
  }
  touchPlayer() {
    // só machuca no bote, quando sai da areia; enterrada ou cansada ela não faz nada
    if (this.mode === 'emerge') this.game.player.hurt(2, this.pos.x, this.pos.z);
  }
}

// Quati: o bicho das trilhas do Iguaçu. Fuça o chão perto de casa; se o Tico chega perto, corre até ele,
// rouba umas moedas e foge com elas na boca. Pegou o quati (pisão ou ginga), as moedas voltam.
class Quati extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.45; this.h = 0.6; this.coins = 2; this.stompable = true;
    const pelo = 0x8a5a2b, claro = 0xd9b98a, escuro = 0x3b2414;
    // corpo e patas numa malha; cabeça (focinho comprido e claro, de ponta escura) em outra; rabo listrado em pé em outra
    const corpo = [[new THREE.IcosahedronGeometry(0.36, 1), pelo, [0, 0.4, 0], [0, 0, 0], [0.85, 0.75, 1.35]]];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) corpo.push([new THREE.BoxGeometry(0.09, 0.24, 0.09), escuro, [sx * 0.17, 0.12, sz * 0.25]]);
    const body = juntar(corpo); this.root.add(body); this.body = body;
    const head = new THREE.Group(); head.position.set(0, 0.5, 0.45); this.root.add(head); this.head = head;
    const cab = [[new THREE.IcosahedronGeometry(0.2, 1), pelo], [new THREE.ConeGeometry(0.1, 0.42, 6), claro, [0, -0.04, 0.27], [Math.PI / 2, 0, 0]], [new THREE.SphereGeometry(0.05, 5, 4), escuro, [0, -0.04, 0.48]]];
    for (const sx of [-1, 1]) cab.push([new THREE.SphereGeometry(0.045, 5, 4), escuro, [sx * 0.1, 0.07, 0.14]], [new THREE.ConeGeometry(0.06, 0.1, 4), pelo, [sx * 0.12, 0.2, -0.02]]);
    head.add(juntar(cab));
    const rabo = new THREE.Group(); rabo.position.set(0, 0.5, -0.42); rabo.rotation.x = -0.5; this.root.add(rabo); this.rabo = rabo;
    rabo.add(juntar([0, 1, 2, 3, 4, 5].map(i => [new THREE.CylinderGeometry(0.068 - i * 0.006, 0.074 - i * 0.006, 0.17, 6), i % 2 ? escuro : claro, [0, 0.08 + i * 0.16, 0]])));
    // as moedas roubadas aparecem na boca
    const boca = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 10), m(0xffd23f, 0x664400), 0, -0.12, 0.36); boca.rotation.x = Math.PI / 2; boca.visible = false; head.add(boca); this.boca = boca;
    this.roubo = 0; this.cd = 0;
  }
  think(dt) {
    const { dx, dz, d } = this.toPlayer(); const pl = this.game.player;
    if (this.cd > 0) this.cd -= dt;
    let vx, vz, sp;
    // foge com as moedas (o Tico corre a 7,6), mas a cada 2,4 s para 0,7 s e olha para trás: dá para pisar nele
    if (this.roubo > 0) { this.fuga = (this.fuga || 0) + dt; vx = -dx / (d || 1); vz = -dz / (d || 1); sp = this.fuga % 2.4 > 1.7 ? 0 : 5.0; if (sp === 0) { vx = dx / (d || 1); vz = dz / (d || 1); } }
    else if (d < 7 && Math.abs(pl.pos.y - this.pos.y) < 2.5 && this.cd <= 0 && pl.state !== 'dead') { vx = dx / (d || 1); vz = dz / (d || 1); sp = 4.2; }   // d 0 (Tico bem em cima) dava NaN e o quati sumia
    else { const a = this.t * 0.6; vx = Math.cos(a); vz = Math.sin(a); sp = 1.1; }   // fuça em volta de casa
    this.pos.x += vx * sp * dt; this.pos.z += vz * sp * dt; this.yaw = Math.atan2(vx, vz);
    this.physics(dt);
    if (!this.alive) { this.devolve(); return; }   // caiu de alguma beirada: as moedas voltam mesmo assim
    const corre = sp > 2, olha = this.roubo > 0 && sp === 0;
    this.body.position.y = Math.abs(Math.sin(this.t * (corre ? 16 : 7))) * (corre ? 0.06 : 0.02);
    this.head.rotation.x = corre || olha ? 0 : 0.35 + Math.sin(this.t * 5) * 0.15;   // fuçando o chão (parado com as moedas, só olha)
    this.rabo.rotation.z = Math.sin(this.t * (corre ? 10 : 3)) * 0.25;
    this.boca.visible = this.roubo > 0;
  }
  touchPlayer(dx, dz) {
    const pl = this.game.player, L = this.game.levels;
    if (this.roubo > 0 || pl.invuln > 0) return;   // com as moedas na boca ele só quer fugir
    const n = Math.min(3, L.coinCount || 0);
    if (n <= 0) { pl.hurt(1, this.pos.x, this.pos.z); this.cd = 1.5; return; }
    L.coinCount -= n; this.roubo = n; this.fuga = 0;
    this.game.emit('roubo', { n });
    pl.invuln = 1.0; const d = Math.hypot(dx, dz) || 1; pl.vel.x += dx / d * 4; pl.vel.z += dz / d * 4;
  }
  devolve() {
    if (this.roubo <= 0) return;
    const L = this.game.levels, n = this.roubo; this.roubo = 0;
    L.coinCount += n; this.game.emit('moeda', { v: n, total: L.coinCount });
    if (L.coinCount >= 100 && !L.flags.cem) L.flag('cem');
  }
  onDie() { this.devolve(); }
}

// Chefe: M'Boi, o deus-serpente da lenda guarani das cataratas (o que rachou o rio quando a Naipi fugiu de
// canoa com o Tarobá). Mora no fundo da Garganta do Diabo e ergue o pescoço por cima do mirante. Cospe
// bolas d'água (o anel azul no chão mostra onde caem: sai de baixo), depois mira com o anel vermelho
// seguindo o Tico e dá o bote no mirante. Errou o bote, fica tonto com a cabeça no chão: é a hora do
// pisão na cabeça ou da ginga. A raiz fica presa onde o corpo sai da água; 'pos' é a cabeça.
const _v = new THREE.Vector3(), _sc = new THREE.Vector3(), _q = new THREE.Quaternion(), _m4 = new THREE.Matrix4();
class MBoi extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 1.0; this.h = 1.0; this.hp = 3; this.coins = 0; this.stompable = false; this.boss = true; this.nome = "M'Boi";
    const [x0, z0, x1, z1, y] = d.palco; const P = this.palco = { x0, z0, x1, z1, y };
    this.base = this.pos.clone(); this.root.position.copy(this.base);
    // cabeça parada: no ar, por cima do vão, olhando para o mirante
    this.descanso = new THREE.Vector3(x0 - 2.8, y + 3.6, (z0 + z1) / 2);
    this.pos.copy(this.descanso); this.cabAlvo = this.descanso.clone();
    this.olhar = new THREE.Vector3((x0 + x1) / 2, y, (z0 + z1) / 2); this.cabYaw = Math.atan2(this.olhar.x - this.pos.x, this.olhar.z - this.pos.z); this.cabPitch = 0.15;
    // pescoço: uma malha instanciada (uma chamada de desenho só), refeita a cada quadro ao longo de uma curva
    const N = 30; this.N = N;
    const neck = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), N);
    const cs = [new THREE.Color(0x0f766e), new THREE.Color(0x115e59), new THREE.Color(0xc99a16)];
    for (let i = 0; i < N; i++) neck.setColorAt(i, cs[i % 4 === 3 ? 2 : i % 2]);
    neck.castShadow = true; neck.frustumCulled = false; this.root.add(neck); this.neck = neck;
    // cabeça (a frente é +z local): crânio largo, testa escura, olhos amarelos de pupila em fenda
    const cab = new THREE.Group(); this.root.add(cab); this.cab = cab;
    const escama = 0x0f766e, escura = 0x134e4a, ouro = 0xd4a017;
    const pecas = [[new THREE.IcosahedronGeometry(0.95, 1), escama, [0, 0.15, 0.2], [0, 0, 0], [1.1, 0.62, 1.45]], [new THREE.IcosahedronGeometry(0.7, 1), escura, [0, 0.42, 0.05], [0, 0, 0], [0.95, 0.35, 1.2]]];
    for (const sx of [-1, 1]) {
      pecas.push([new THREE.SphereGeometry(0.2, 8, 6), 0xfde047, [sx * 0.58, 0.42, 0.62]], [new THREE.BoxGeometry(0.05, 0.26, 0.06), 0x111111, [sx * 0.62, 0.42, 0.79]]);   // olho amarelo, pupila em fenda
      pecas.push([new THREE.ConeGeometry(0.08, 0.32, 4), 0xffffff, [sx * 0.3, -0.12, 1.32], [Math.PI, 0, 0]]);
      pecas.push([new THREE.ConeGeometry(0.42, 1.1, 3), ouro, [sx * 1.0, 0.3, -0.35], [0.9, 0, sx * 1.1], [1, 1, 0.25]]);   // barbatanas: é bicho d'água
    }
    for (let i = 0; i < 4; i++) pecas.push([new THREE.ConeGeometry(0.12, 0.7 - i * 0.1, 4), ouro, [0, 0.75 - i * 0.05, 0.1 - i * 0.32], [-0.6, 0, 0]]);   // crista de penas
    cab.add(juntar(pecas));
    const jaw = new THREE.Group(); jaw.position.set(0, -0.05, -0.3); cab.add(jaw); this.jaw = jaw;   // mandíbula: abre para cuspir
    const qx = mesh(new THREE.IcosahedronGeometry(0.8, 1), m(0x9cc9a9), 0, -0.12, 0.65); qx.scale.set(1.0, 0.3, 1.3); jaw.add(qx);
    // bolas d'água e os anéis que mostram onde caem; anel vermelho do bote
    const aguaMat = new THREE.MeshLambertMaterial({ color: 0x7dd3fc, emissive: 0x0c4a6e, transparent: true, opacity: 0.85 });
    const anelMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
    this.balas = [];
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), aguaMat); b.visible = false; this.root.add(b);
      const a = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 4, 28), anelMat); a.rotation.x = Math.PI / 2; a.visible = false; this.root.add(a);
      this.balas.push({ mesh: b, anel: a, on: false, t: 0, ft: 1, a: new THREE.Vector3(), b: new THREE.Vector3() });
    }
    const anelBote = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.12, 4, 32), new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 }));
    anelBote.rotation.x = Math.PI / 2; anelBote.visible = false; this.root.add(anelBote); this.anelBote = anelBote;
    const stars = juntar([0, 1, 2, 3].map(i => [new THREE.OctahedronGeometry(0.2, 0), 0xffd23f, [Math.cos(i * Math.PI / 2) * 0.9, 0, Math.sin(i * Math.PI / 2) * 0.9]]));
    stars.visible = false; this.root.add(stars); this.stars = stars;
    this.alvoBote = new THREE.Vector3(); this.inicioBote = new THREE.Vector3();
    this.mode = 'idle'; this.mt = 0; this.active = false; this.volleys = 0; this.disparos = 0;
    this.pose(0);
  }
  loc(o, x, y, z) { o.position.set(x - this.base.x, y - this.base.y, z - this.base.z); }
  noPalco() {
    const pl = this.game.player, p = pl.pos, P = this.palco;
    return pl.state !== 'dead' && p.x > P.x0 - 0.6 && p.x < P.x1 + 0.6 && p.z > P.z0 - 0.6 && p.z < P.z1 + 0.6 && p.y > P.y - 1.5 && p.y < P.y + 5;
  }
  prende(v) { const P = this.palco, m = this.margem || 0.9; v.x = Math.max(P.x0 + m, Math.min(P.x1 - m, v.x)); v.z = Math.max(P.z0 + m, Math.min(P.z1 - m, v.z)); v.y = P.y; return v; }
  update(dt) {
    this.t += dt; if (this.hitCD > 0) this.hitCD -= dt;
    if (!this.alive) {
      // derrotado: a cabeça volta para cima e o corpo todo afunda de volta na Garganta
      this.deadT += dt; this.stars.visible = false; this.anelBote.visible = false;
      for (const b of this.balas) { b.on = false; b.mesh.visible = false; b.anel.visible = false; }
      if (this.deadT < 0.9) { this.pos.lerp(this.descanso, Math.min(1, dt * 4)); this.mode = 'volta'; this.pose(dt); }
      else this.root.position.y = this.base.y - (this.deadT - 0.9) * 8;
      if (this.deadT > 3) this.root.visible = false;
      return;
    }
    this.think(dt);
    this.contact();
  }
  think(dt) {
    const pl = this.game.player, P = this.palco, perto = this.noPalco();
    if (Math.floor(this.t * 2) !== Math.floor((this.t - dt) * 2)) this.game.puff(this.base, this.espuma || 0xcfefff, 3, 2);   // espuma onde o corpo sai da água
    if (!this.active) {
      if (perto) { this.active = true; this.mode = 'cuspe'; this.mt = 0; this.volleys = 0; this.disparos = 0; this.game.emit('boss-start', { nome: this.nome, dica: this.dicaChefe || "É o M'Boi, o deus-serpente da lenda! Anel azul no chão: sai de baixo, é cuspe d'água. Anel vermelho te seguindo: corre e deixa ele errar o bote. Aí ele fica tonto: pula na cabeça dele!" }); }
      else { this.cabAlvo.copy(this.descanso); this.cabAlvo.y += Math.sin(this.t * 1.3) * 0.4; this.cabAlvo.z += Math.sin(this.t * 0.7) * 1.2; this.segue(dt, 2); this.pose(dt); return; }
    }
    this.mt += dt;
    const fury = 3 - this.hp;
    if (!perto && (this.mode === 'cuspe' || this.mode === 'mira')) { this.mode = 'espera'; this.mt = 0; this.anelBote.visible = false; }
    if (this.mode === 'espera') {
      // o Tico saiu do mirante: ela espera balançando, sem atacar
      this.cabAlvo.copy(this.descanso); this.cabAlvo.y += Math.sin(this.t * 1.3) * 0.4; this.olhar.copy(pl.pos);
      if (perto && this.mt > 0.6) { this.mode = 'cuspe'; this.mt = 0; this.disparos = 0; }
    } else if (this.mode === 'cuspe') {
      this.cabAlvo.copy(this.descanso); this.olhar.copy(pl.pos);
      const n = 1 + fury, fim = 0.7 + n * 0.22;
      if (this.disparos < n && this.mt > 0.7 + this.disparos * 0.22) this.cospe(this.disparos++);
      this.jaw.rotation.x = this.mt > 0.45 && this.mt < fim + 0.15 ? 0.55 : 0;
      if (this.mt > fim + 1.4) {
        this.volleys++; this.mt = 0; this.disparos = 0;
        if (this.volleys >= 2) { this.mode = 'mira'; this.volleys = 0; this.game.emit('rugido'); }
      }
    } else if (this.mode === 'mira') {
      // ergue o pescoço e mira: o anel vermelho segue o Tico e depois para e pisca (é o aviso do bote)
      this.cabAlvo.set(this.descanso.x - 1.0, P.y + 5.4, this.descanso.z);
      const trava = 1.0 - fury * 0.12;
      if (this.mt < trava) this.prende(this.alvoBote.copy(pl.pos));
      this.olhar.copy(this.alvoBote);
      this.anelBote.visible = true; this.loc(this.anelBote, this.alvoBote.x, P.y + 0.08, this.alvoBote.z);
      this.anelBote.scale.setScalar(this.mt < trava ? 1 + Math.sin(this.t * 12) * 0.06 : 1);
      this.anelBote.material.color.setHex(this.mt < trava || Math.floor(this.t * 16) % 2 ? 0xef4444 : 0xffffff);
      if (this.mt > trava + 0.4) { this.mode = 'bote'; this.mt = 0; this.inicioBote.copy(this.pos); }
    } else if (this.mode === 'bote') {
      const k = Math.min(1, this.mt / 0.3);
      this.pos.lerpVectors(this.inicioBote, this.alvoBote, k * k); this.pos.y += Math.sin(k * Math.PI) * 1.0;
      this.olhar.set(2 * this.alvoBote.x - this.inicioBote.x, P.y, 2 * this.alvoBote.z - this.inicioBote.z);
      this.jaw.rotation.x = 0.7;
      if (k >= 1) {
        this.anelBote.visible = false; this.pos.copy(this.alvoBote); this.jaw.rotation.x = 0;
        this.game.emit('slam', { pos: this.pos.clone() }); this.game.puff(this.pos, 0xcfefff, 16, 4);
        const pp = pl.pos;
        if (Math.hypot(pp.x - this.alvoBote.x, pp.z - this.alvoBote.z) < 1.6 && Math.abs(pp.y - P.y) < 1.6) pl.hurt(2, this.alvoBote.x, this.alvoBote.z);
        this.mode = 'tonto'; this.mt = 0; this.stompable = true;
        this.game.emit('juba', { txt: 'Ele ficou tonto com a cabeça no chão! Pula na cabeça dele!' });
      }
    } else if (this.mode === 'tonto') {
      if (this.mt > 2.6) this.levanta();
    } else if (this.mode === 'hurt') {
      if (this.mt > 0.8) this.levanta();
    } else if (this.mode === 'volta') {
      this.cabAlvo.copy(this.descanso); this.olhar.copy(pl.pos);
      if (this.mt > 1.0) { this.mode = perto ? 'cuspe' : 'espera'; this.mt = 0; this.disparos = 0; }
    }
    if (this.mode !== 'bote' && this.mode !== 'tonto' && this.mode !== 'hurt') this.segue(dt, this.mode === 'volta' ? 3 : 4);
    this.balasUpdate(dt);
    this.pose(dt);
  }
  levanta() { this.mode = 'volta'; this.mt = 0; this.stompable = false; }
  segue(dt, k) { this.pos.lerp(this.cabAlvo, Math.min(1, dt * k)); }
  cospe(i) {
    const b = this.balas[i]; if (!b) return;
    const pl = this.game.player, fx = Math.sin(this.cabYaw), fz = Math.cos(this.cabYaw);
    b.a.set(this.pos.x + fx * 1.4, this.pos.y + 0.5, this.pos.z + fz * 1.4);
    // a primeira bola vai no Tico; as outras caem dos lados, para ele ter de sair do lugar
    const off = i === 0 ? 0 : i === 1 ? 2.4 : -2.4;
    this.prende(b.b.set(pl.pos.x - fz * off, 0, pl.pos.z + fx * off));
    b.on = true; b.t = 0; b.ft = 1.2 - (3 - this.hp) * 0.12;
    b.mesh.visible = true; b.anel.visible = true; this.loc(b.anel, b.b.x, this.palco.y + 0.07, b.b.z); b.anel.scale.setScalar(0.55);
    this.game.emit('cuspe');
  }
  balasUpdate(dt) {
    const pl = this.game.player, P = this.palco;
    for (const b of this.balas) {
      if (!b.on) continue;
      b.t += dt; const k = Math.min(1, b.t / b.ft);
      this.loc(b.mesh, b.a.x + (b.b.x - b.a.x) * k, b.a.y + (P.y + 0.3 - b.a.y) * k + Math.sin(k * Math.PI) * 2.5, b.a.z + (b.b.z - b.a.z) * k);
      b.anel.scale.setScalar(0.55 + 0.45 * k);
      if (k >= 1) {
        b.on = false; b.mesh.visible = false; b.anel.visible = false;
        this.game.emit('splash', new THREE.Vector3(b.b.x, P.y, b.b.z));
        if (Math.hypot(pl.pos.x - b.b.x, pl.pos.z - b.b.z) < 1.15 && Math.abs(pl.pos.y - P.y) < 1.3) pl.hurt(1, b.b.x, b.b.z);
      }
    }
  }
  pose(dt) {
    const B = this.base, N = this.N;
    // a cabeça vira para onde vai cuspir ou morder; no bote ela abaixa o focinho
    if (this.mode !== 'tonto' && this.mode !== 'hurt') {
      let dy = Math.atan2(this.olhar.x - this.pos.x, this.olhar.z - this.pos.z) - this.cabYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      this.cabYaw += dy * Math.min(1, dt * 6);
    }
    const pAlvo = this.mode === 'mira' ? -0.35 : this.mode === 'bote' ? 0.35 : this.mode === 'tonto' || this.mode === 'hurt' ? 0.05 : 0.15;
    this.cabPitch += (pAlvo - this.cabPitch) * Math.min(1, dt * 8);
    this.cab.position.set(this.pos.x - B.x, this.pos.y + 0.55 - B.y, this.pos.z - B.z);
    this.cab.rotation.set(this.cabPitch, this.cabYaw, this.mode === 'tonto' ? Math.sin(this.t * 3) * 0.25 : this.mode === 'hurt' ? Math.sin(this.mt * 30) * 0.3 : 0, 'YXZ');
    // pescoço: sobe reto da água até acima do mirante e faz a curva por cima até a nuca
    const fx = Math.sin(this.cabYaw), fz = Math.cos(this.cabYaw), palcoY = this.palco.y - B.y;
    const hx = this.pos.x - B.x, hy = this.pos.y + 0.6 - B.y, hz = this.pos.z - B.z;
    const p1y = Math.max(palcoY + 4, hy * 0.6), p2x = hx - fx * 4, p2y = Math.max(palcoY + 3.5, hy + 1.2), p2z = hz - fz * 4, p3x = hx - fx * 0.9, p3z = hz - fz * 0.9;
    for (let i = 0; i < N; i++) {
      const s = i / (N - 1), u = 1 - s, b0 = u * u * u, b1 = 3 * u * u * s, b2 = 3 * u * s * s, b3 = s * s * s;
      const onda = Math.sin(this.t * 2 + s * 7) * 0.35 * Math.sin(Math.PI * s);   // ondula de leve, de lado
      _v.set(b2 * p2x + b3 * p3x - fz * onda, b0 * -2 + b1 * p1y + b2 * p2y + b3 * hy, b2 * p2z + b3 * p3z + fx * onda);
      _sc.setScalar(1.35 - 0.7 * s);
      this.neck.setMatrixAt(i, _m4.compose(_v, _q, _sc));
    }
    this.neck.instanceMatrix.needsUpdate = true;
    this.stars.visible = this.mode === 'tonto';
    if (this.stars.visible) { this.stars.position.set(this.pos.x - B.x, this.pos.y + 1.7 - B.y, this.pos.z - B.z); this.stars.rotation.y = this.t * 4; }
  }
  hit(dmg, kind) {
    if (this.mode !== 'tonto') { if (this.hitCD <= 0 && this.pos.y < this.palco.y + 2) { this.hitCD = 0.4; this.game.emit('bonk'); } return false; }
    if (this.hitCD > 0) return false;
    this.hitCD = 0.5; this.hp -= 1; this.mode = 'hurt'; this.mt = 0; this.stompable = false;
    this.game.emit('boss-hit', { hp: this.hp });
    if (this.hp <= 0) { this.die(); this.game.emit('boss-die', { nome: this.nome, pos: this.pos.clone() }); }
    return true;
  }
  touchPlayer() {
    // tonto ou apanhando ele não empurra (senão o pisão nunca acerta)
    if (this.mode === 'tonto' || this.mode === 'hurt') return;
    this.game.player.hurt(this.mode === 'bote' ? 2 : 1, this.pos.x, this.pos.z);
  }
}

// Jacaré do Pantanal: anda devagar no alagado e dá uma bocada quando o Tico chega perto. Pisão nas costas derruba.
class Jacare extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.7; this.h = 0.45; this.coins = 3; this.stompable = true; this.cd = 0; this.boca = 0;
    const verde = 0x4a6b2c, escuro = 0x2c3f1a, claro = 0xc9c48f;
    const corpo = [[new THREE.BoxGeometry(0.72, 0.32, 1.5), verde, [0, 0.2, 0]], [new THREE.BoxGeometry(0.46, 0.26, 1.1), verde, [0, 0.17, -1.2]],
      [new THREE.ConeGeometry(0.22, 1.0, 4), verde, [0, 0.15, -2.2], [-Math.PI / 2, Math.PI / 4, 0]]];
    for (let i = 0; i < 6; i++) corpo.push([new THREE.ConeGeometry(0.07, 0.16, 3), escuro, [i % 2 ? 0.16 : -0.16, 0.42, 0.6 - i * 0.4]]);   // escamas das costas
    for (const sx of [-1, 1]) for (const sz of [0.45, -0.45]) corpo.push([new THREE.BoxGeometry(0.18, 0.14, 0.32), verde, [sx * 0.44, 0.08, sz]]);   // patas
    this.root.add(juntar(corpo));
    const cab = new THREE.Group(); cab.position.set(0, 0.24, 0.72); this.root.add(cab);
    const sup = [[new THREE.BoxGeometry(0.5, 0.16, 0.95), verde, [0, 0.05, 0.48]]];
    for (const sx of [-1, 1]) {
      sup.push([new THREE.SphereGeometry(0.09, 6, 5), 0xfacc15, [sx * 0.17, 0.17, 0.12]], [new THREE.BoxGeometry(0.03, 0.08, 0.03), 0x111111, [sx * 0.17, 0.18, 0.2]]);
      for (let i = 0; i < 3; i++) sup.push([new THREE.ConeGeometry(0.03, 0.08, 3), 0xffffff, [sx * 0.22, -0.06, 0.35 + i * 0.22], [Math.PI, 0, 0]]);
    }
    cab.add(juntar(sup));
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.04, 0.02); cab.add(this.jaw);
    this.jaw.add(mesh(new THREE.BoxGeometry(0.46, 0.08, 0.9), m(claro), 0, -0.02, 0.45));
  }
  think(dt) {
    const { dx, dz, d } = this.toPlayer(); const pl = this.game.player;
    if (this.cd > 0) this.cd -= dt; if (this.boca > 0) this.boca -= dt;
    const perto = d < 7 && Math.abs(pl.pos.y - this.pos.y) < 2 && pl.state !== 'dead';
    if (perto && this.cd <= 0 && d < 2.2) { this.boca = 0.45; this.cd = 1.8; this.game.emit('bocada'); }
    let vx, vz, sp;
    if (this.boca > 0) { vx = dx / d; vz = dz / d; sp = 4.2; }                // bocada: avança de boca aberta
    else if (perto) { vx = dx / d; vz = dz / d; sp = 1.5; }
    else { const a = this.t * 0.25; vx = Math.cos(a); vz = Math.sin(a); sp = 0.6; }
    this.pos.x += vx * sp * dt; this.pos.z += vz * sp * dt;
    let dy = Math.atan2(vx, vz) - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.yaw += dy * Math.min(1, dt * (this.boca > 0 ? 10 : 3));
    this.physics(dt);
    // boia: na água ele fica com as costas e os olhos de fora (e é aí que o pisão acerta)
    const w = this.game.world.waterAt(this.pos.x, this.pos.y + 0.1, this.pos.z);
    if (w && this.pos.y < w.surface - 0.25) { this.pos.y = w.surface - 0.25; this.vel.y = 0; }
    this.jaw.rotation.x = this.boca > 0 ? 0.55 * Math.min(1, Math.sin(this.boca / 0.45 * Math.PI) * 2) : 0;
  }
}

// Minhocão do Pantanal: a minhoca gigante da lenda, que derruba barrancos. Mora no barreiro da ilha da baía:
// sai de uma toca, cospe lama e dá o bote; depois de tonto, afunda e sai por outra toca (o resto é o M'Boi).
class Minhocao extends MBoi {
  constructor(g, d) {
    super(g, d); this.nome = 'Minhocão'; this.espuma = 0x8b5a2b;
    this.dicaChefe = 'É o Minhocão do Pantanal! Anel no chão é lama que ele cospe: sai de baixo. Anel vermelho é o bote: corre, que ele erra e fica tonto. Aí, pisão na cabeça! Depois ele some e sai por outra toca.';
    this.margem = 1.8; // a cabeça tonta cai longe da beira da ilha, para o pisão não ser sobre a água
    this.tocas = d.tocas.map(([x, z]) => new THREE.Vector3(x, this.palco.y, z)); this.sink = 0; this.prox = 0;
    const cs = [new THREE.Color(0xc98b6b), new THREE.Color(0xa86a50), new THREE.Color(0x6b3f2a)];
    for (let i = 0; i < this.N; i++) this.neck.setColorAt(i, cs[i % 5 === 4 ? 2 : i % 2]);
    this.neck.instanceColor.needsUpdate = true;
    this.cab.remove(this.cab.children[0]);
    const pele = 0xc98b6b, escura = 0x6b3f2a, pecas = [[new THREE.IcosahedronGeometry(0.95, 1), pele, [0, 0.1, 0.15], [0, 0, 0], [1.0, 0.85, 1.35]],
      [new THREE.TorusGeometry(0.62, 0.16, 6, 14), escura, [0, 0.05, 1.2]], [new THREE.IcosahedronGeometry(0.75, 1), escura, [0, 0.05, -0.75], [0, 0, 0], [1.05, 0.95, 0.5]]];
    for (const sx of [-1, 1]) pecas.push([new THREE.SphereGeometry(0.13, 6, 5), 0x111111, [sx * 0.5, 0.45, 0.75]], [new THREE.ConeGeometry(0.1, 0.5, 4), 0xe7d3b0, [sx * 0.35, -0.25, 1.25], [Math.PI * 0.6, 0, sx * 0.3]]);
    this.cab.add(juntar(pecas));
    this.jaw.children[0].material.color.setHex(0xe7a08a);
    this.balas[0].mesh.material.color.setHex(0x7c5230); this.balas[0].mesh.material.emissive.setHex(0x2a1a0a); this.balas[0].anel.material.color.setHex(0xa16207);
    this.vaiPara(0);
  }
  vaiPara(i) {
    const T = this.tocas[i], P = this.palco, cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2, dx = cx - T.x, dz = cz - T.z, d = Math.hypot(dx, dz) || 1;
    this.toca = i; this.base.copy(T); this.root.position.copy(T);
    this.descanso.set(T.x + dx / d * 1.2, P.y + 3.4, T.z + dz / d * 1.2); this.pos.copy(this.descanso); this.cabAlvo.copy(this.descanso);
  }
  escolhe() {
    const pl = this.game.player.pos, ok = [];
    this.tocas.forEach((T, i) => { if (i !== this.toca && Math.hypot(T.x - pl.x, T.z - pl.z) > 3) ok.push(i); });
    this.prox = ok.length ? ok[Math.floor(Math.random() * ok.length)] : (this.toca + 1) % this.tocas.length;
  }
  think(dt) {
    if (this.mode === 'desce' || this.mode === 'escava' || this.mode === 'sobe') {
      this.mt += dt;
      if (this.mode === 'desce') { this.sink = Math.min(7, this.mt * 10); if (this.mt > 0.7) { this.mode = 'escava'; this.mt = 0; this.root.visible = false; this.escolhe(); } }
      else if (this.mode === 'escava') {
        if (Math.floor(this.mt * 4) !== Math.floor((this.mt - dt) * 4)) this.game.puff(this.tocas[this.prox], 0x8b5a2b, 6, 3);   // a terra treme na toca de onde ele vai sair
        if (this.mt > 1.1) { this.vaiPara(this.prox); this.root.visible = true; this.mode = 'sobe'; this.mt = 0; this.sink = 7; this.game.emit('rugido'); }
      } else { this.sink = Math.max(0, 7 - this.mt * 11); if (this.mt > 0.7) { this.sink = 0; this.mode = 'cuspe'; this.mt = 0; this.volleys = 0; this.disparos = 0; } }
      this.root.position.set(this.base.x, this.base.y - this.sink, this.base.z);
      this.olhar.copy(this.game.player.pos); this.pose(dt); return;
    }
    const antes = this.mode; super.think(dt);
    if (antes === 'volta' && (this.mode === 'cuspe' || this.mode === 'espera')) { this.mode = 'desce'; this.mt = 0; }
  }
  contact() { if (this.mode === 'desce' || this.mode === 'escava' || this.mode === 'sobe') return; super.contact(); }
}

// Calango do sertão: lagarto rapidinho. Fica parado fazendo flexão (o calango "balança a cabeça") e dispara
// em linha reta em pequenas corridas; quando o Tico está perto, as corridas vêm na direção dele.
class Calango extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.38; this.h = 0.32; this.coins = 1; this.stompable = true; this.mode = 'parado'; this.mt = Math.random(); this.dir = [0, 1]; this.parado = 0.8;
    const areia = 0xb98d52, escuro = 0x6b4a2a, cor = [[new THREE.BoxGeometry(0.24, 0.12, 0.52), areia, [0, 0.12, 0]], [new THREE.BoxGeometry(0.17, 0.1, 0.22), areia, [0, 0.15, 0.34]],
      [new THREE.ConeGeometry(0.07, 0.62, 4), escuro, [0, 0.1, -0.55], [-Math.PI / 2, Math.PI / 4, 0]]];
    for (const sx of [-1, 1]) {
      cor.push([new THREE.BoxGeometry(0.035, 0.035, 0.035), 0x111111, [sx * 0.07, 0.2, 0.42]]);
      for (const sz of [0.16, -0.16]) cor.push([new THREE.BoxGeometry(0.16, 0.05, 0.06), areia, [sx * 0.17, 0.05, sz], [0, 0, sx * 0.5]]);
    }
    for (let i = 0; i < 4; i++) cor.push([new THREE.BoxGeometry(0.2, 0.02, 0.06), escuro, [0, 0.185, 0.18 - i * 0.12]]);   // listras das costas
    this.corpo = juntar(cor); this.root.add(this.corpo);
  }
  think(dt) {
    const { dx, dz, d } = this.toPlayer(); const pl = this.game.player;
    const perto = d < 6 && Math.abs(pl.pos.y - this.pos.y) < 1.5 && pl.state !== 'dead';
    this.mt += dt;
    if (this.mode === 'parado') {
      this.corpo.position.y = Math.max(0, Math.sin(this.mt * 14)) * 0.07;      // flexão
      if (this.mt > this.parado) {
        this.mode = 'corre'; this.mt = 0;
        if (perto) this.dir = [dx / d, dz / d];
        else { const a = Math.random() * Math.PI * 2; this.dir = [Math.cos(a), Math.sin(a)]; }
        this.yaw = Math.atan2(this.dir[0], this.dir[1]);
      }
    } else {
      this.corpo.position.y = 0;
      const sp = perto ? 6.5 : 3.0;
      this.pos.x += this.dir[0] * sp * dt; this.pos.z += this.dir[1] * sp * dt;
      if (this.mt > (perto ? 0.32 : 0.45)) { this.mode = 'parado'; this.mt = 0; this.parado = perto ? 0.7 + Math.random() * 0.4 : 1.2 + Math.random() * 1.2; }
    }
    this.physics(dt);
  }
}

// Chefe: Mula sem Cabeça (da lenda do sertão). Trota em volta do terreiro soltando fogo pelo pescoço;
// para, relincha e mira no Tico (a seta vermelha no chão) e dispara em linha reta deixando fogo no rastro.
// Se der de cara numa das pedras grandes do terreiro, fica tonta: é a hora de pular nas costas dela.
class MulaSemCabeca extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 1.0; this.h = 1.7; this.hp = 3; this.coins = 0; this.stompable = false; this.boss = true; this.nome = 'Mula sem Cabeça';
    const [x0, z0, x1, z1, y] = d.palco; this.palco = { x0, z0, x1, z1, y, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 };
    this.pedras = (d.pedras || []).map(([x, z, r]) => ({ x, z, r }));
    const marrom = 0x4a2e19, ferro = 0x9ca3af, sela = 0x9a3412;
    const corpo = new THREE.Group(); this.root.add(corpo); this.corpo = corpo;
    corpo.add(juntar([[new THREE.BoxGeometry(0.95, 0.85, 2.0), marrom, [0, 1.3, 0]], [new THREE.BoxGeometry(0.7, 0.75, 0.75), marrom, [0, 1.8, 1.05], [-0.65, 0, 0]],
      [new THREE.BoxGeometry(1.0, 0.14, 0.8), sela, [0, 1.78, -0.1]], [new THREE.BoxGeometry(0.06, 0.5, 0.06), ferro, [0.52, 1.5, -0.1]], [new THREE.BoxGeometry(0.06, 0.5, 0.06), ferro, [-0.52, 1.5, -0.1]],
      [new THREE.BoxGeometry(0.58, 0.12, 0.5), 0x1f1309, [0, 2.12, 1.28], [-0.65, 0, 0]]]));
    const rabo = new THREE.Group(); rabo.position.set(0, 1.55, -1.0); corpo.add(rabo); this.rabo = rabo;
    rabo.add(mesh(new THREE.ConeGeometry(0.16, 1.1, 5), m(0x1f1309), 0, -0.45, -0.15));
    rabo.children[0].rotation.x = -0.4;
    this.pernas = [];
    for (const sx of [-1, 1]) for (const sz of [0.72, -0.72]) {
      const pv = new THREE.Group(); pv.position.set(sx * 0.32, 0.95, sz); corpo.add(pv);
      pv.add(mesh(new THREE.BoxGeometry(0.2, 0.85, 0.22), m(marrom), 0, -0.42, 0));
      pv.add(mesh(new THREE.BoxGeometry(0.24, 0.12, 0.26), m(ferro, 0x222222), 0, -0.88, 0));     // ferradura de ferro
      this.pernas.push({ pv, fase: (sx > 0 ? 0 : Math.PI) + (sz > 0 ? 0 : Math.PI / 2) });
    }
    // fogo no lugar da cabeça
    const fogo = new THREE.Group(); fogo.position.set(0, 2.25, 1.38); corpo.add(fogo); this.fogo = fogo;
    for (const [r, h, c, e] of [[0.36, 1.1, 0xff5a00, 0xff3300], [0.25, 0.9, 0xffb020, 0xff8800], [0.13, 0.6, 0xfff1a0, 0xffdd55]]) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), new THREE.MeshLambertMaterial({ color: c, emissive: e, flatShading: true })); f.position.y = h / 2 - 0.1; fogo.add(f);
    }
    // seta vermelha no chão na hora da mira
    const seta = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 7), new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0.5, depthWrite: false }));
    seta.position.set(0, 0.07, 4.5); seta.visible = false; this.root.add(seta); this.seta = seta;
    const stars = new THREE.Group(); stars.visible = false; this.root.add(stars); this.stars = stars;
    for (let i = 0; i < 4; i++) stars.add(mesh(new THREE.OctahedronGeometry(0.2, 0), m(0xffd23f, 0x886600), Math.cos(i * Math.PI / 2) * 0.8, 0, Math.sin(i * Math.PI / 2) * 0.8));
    // fogo no rastro da carga
    this.chamas = [];
    const cm = new THREE.MeshLambertMaterial({ color: 0xff7a1a, emissive: 0xff4400, transparent: true, opacity: 0.85, flatShading: true });
    this.extra = new THREE.Group(); g.scene.add(this.extra);   // fora do root: o fogo fica parado onde caiu (a fase limpa este grupo)
    for (let i = 0; i < 16; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 6), cm); f.visible = false; this.extra.add(f); this.chamas.push({ mesh: f, on: false, t: 0, x: 0, z: 0 }); }
    this.mode = 'espera'; this.mt = 0; this.active = false; this.ang = 0; this.dir = [0, 1]; this.fogoT = 0; this.sink = 0;
    this.pos.y = this.palco.y;
  }
  noPalco() {
    const p = this.game.player.pos, P = this.palco;
    return this.game.player.state !== 'dead' && p.x > P.x0 - 0.6 && p.x < P.x1 + 0.6 && p.z > P.z0 - 0.6 && p.z < P.z1 + 0.6 && p.y > P.y - 1.5 && p.y < P.y + 6;
  }
  solta(x, z) {
    const c = this.chamas.find(q => !q.on) || this.chamas[0];
    c.on = true; c.t = 0; c.x = x; c.z = z; c.mesh.visible = true; c.mesh.position.set(x, this.palco.y + 0.45, z);
  }
  think(dt) {
    const P = this.palco, pl = this.game.player, { dx, dz, d } = this.toPlayer();
    const fury = 3 - this.hp;
    if (!this.active) {
      this.corpo.rotation.z = Math.sin(this.t * 1.5) * 0.03; this.anima(dt, 0);
      if (this.noPalco()) {
        this.active = true; this.mode = 'trote'; this.mt = 0; this.ang = Math.atan2(this.pos.z - P.cz, this.pos.x - P.cx);
        this.game.emit('boss-start', { nome: this.nome, dica: 'É a Mula sem Cabeça! Quando ela relinchar e aparecer a seta vermelha, fica na frente de uma pedra grande e pula pro lado na hora: ela bate na pedra e fica tonta. Aí pula nas costas dela!' });
        this.game.emit('relincho');
      }
      this.chamasUpdate(dt); return;
    }
    this.mt += dt;
    let passo = 0, sinkTo = 0;
    if (this.mode === 'trote') {
      const R = Math.min(P.x1 - P.x0, P.z1 - P.z0) / 2 - 2.6;
      this.ang += dt * (0.5 + fury * 0.15);
      const tx = P.cx + Math.cos(this.ang) * R, tz = P.cz + Math.sin(this.ang) * R;
      const ex = tx - this.pos.x, ez = tz - this.pos.z, ed = Math.hypot(ex, ez) || 1e-6, sp = Math.min(6, ed * 4);
      this.pos.x += ex / ed * sp * dt; this.pos.z += ez / ed * sp * dt;
      this.vira(Math.atan2(ex, ez), dt, 6); passo = 9;
      if ((this.fogoT -= dt) <= 0) { this.fogoT = 0.4; this.game.puff({ x: this.pos.x + Math.sin(this.yaw) * 1.4, y: P.y + 1.9, z: this.pos.z + Math.cos(this.yaw) * 1.4 }, 0xff7a1a, 3, 1.2); }
      if (this.mt > 2.4 - fury * 0.35 && this.noPalco()) { this.mode = 'mira'; this.mt = 0; this.game.emit('relincho'); }
    } else if (this.mode === 'mira') {
      // trava a mira meio segundo antes de disparar: dá tempo de pular para o lado
      const dur = 1.35 - fury * 0.12;
      if (this.mt < dur - 0.5) this.vira(Math.atan2(dx, dz), dt, 10);
      this.seta.visible = true; this.seta.material.opacity = 0.3 + 0.3 * Math.abs(Math.sin(this.mt * 12));
      this.corpo.rotation.x = -Math.sin(Math.min(1, this.mt / dur) * Math.PI) * 0.35;     // empina
      if (!this.noPalco()) { this.mode = 'trote'; this.mt = 0; this.seta.visible = false; this.corpo.rotation.x = 0; }
      else if (this.mt > dur) { this.mode = 'carga'; this.mt = 0; this.seta.visible = false; this.corpo.rotation.x = 0; this.dir = [Math.sin(this.yaw), Math.cos(this.yaw)]; this.fogoT = 0; this.game.emit('fogo'); }
    } else if (this.mode === 'carga') {
      const sp = (12 + fury * 2) * Math.min(1, 0.3 + this.mt / 0.5);   // arranca devagar e acelera: quem pula para o lado logo no começo escapa
      this.pos.x += this.dir[0] * sp * dt; this.pos.z += this.dir[1] * sp * dt; passo = 22;
      if ((this.fogoT -= dt) <= 0) { this.fogoT = 0.16; this.solta(this.pos.x - this.dir[0] * 1.2, this.pos.z - this.dir[1] * 1.2); }
      for (const p of this.pedras) {
        const ex = this.pos.x - p.x, ez = this.pos.z - p.z, ed = Math.hypot(ex, ez) || 1e-6;
        if (ed < p.r + 0.9) {
          this.pos.x = p.x + ex / ed * (p.r + 0.95); this.pos.z = p.z + ez / ed * (p.r + 0.95);
          this.mode = 'tonto'; this.mt = 0; this.stompable = true; this.h = 1.35;
          this.game.emit('slam'); this.game.puff({ x: p.x, y: P.y + 1, z: p.z }, 0xb08850, 14, 4);
          this.game.emit('juba', { txt: 'Bateu na pedra e ficou tonta! Pula nas costas dela agora!' });
          break;
        }
      }
      const m = 1.2;
      if (this.mode === 'carga' && (this.pos.x < P.x0 + m || this.pos.x > P.x1 - m || this.pos.z < P.z0 + m || this.pos.z > P.z1 - m || this.mt > 2.5)) {
        this.pos.x = Math.max(P.x0 + m, Math.min(P.x1 - m, this.pos.x)); this.pos.z = Math.max(P.z0 + m, Math.min(P.z1 - m, this.pos.z));
        this.mode = 'freia'; this.mt = 0; this.game.puff({ x: this.pos.x, y: P.y, z: this.pos.z }, 0xd9b77a, 10, 3);
      }
    } else if (this.mode === 'freia') {
      this.corpo.rotation.x = Math.sin(Math.min(1, this.mt / 0.6) * Math.PI) * 0.2; passo = 4;
      if (this.mt > 0.6) { this.mode = 'trote'; this.mt = 0; this.corpo.rotation.x = 0; this.ang = Math.atan2(this.pos.z - P.cz, this.pos.x - P.cx); }
    } else if (this.mode === 'tonto') {
      sinkTo = 0.4; this.corpo.rotation.z = Math.sin(this.t * 3) * 0.12;
      if (this.mt > 3.4 - fury * 0.3) this.levanta();
    } else if (this.mode === 'hurt') {
      sinkTo = 0.4; this.corpo.rotation.z = Math.sin(this.mt * 30) * 0.1;
      if (this.mt > 0.9) this.levanta();
    } else if (this.mode === 'levanta') {
      this.corpo.rotation.z *= 0.9;
      if (this.mt > 0.6) { this.mode = 'trote'; this.mt = 0; this.ang = Math.atan2(this.pos.z - P.cz, this.pos.x - P.cx); }
    }
    this.sink += (sinkTo - this.sink) * Math.min(1, dt * 6);
    this.corpo.position.y = -this.sink;
    this.stars.visible = this.mode === 'tonto';
    if (this.stars.visible) { this.stars.position.y = 2.4 - this.sink; this.stars.rotation.y = this.t * 4; }
    this.anima(dt, passo);
    this.pos.y = P.y;
    this.chamasUpdate(dt);
  }
  vira(alvo, dt, k) { let dy = alvo - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.yaw += dy * Math.min(1, dt * k); }
  anima(dt, passo) {
    this.passoT = (this.passoT || 0) + dt * passo;
    for (const p of this.pernas) p.pv.rotation.x = passo ? Math.sin(this.passoT + p.fase) * 0.6 : 0;
    this.rabo.rotation.x = Math.sin(this.t * 4) * 0.25;
    const fl = 1 + Math.sin(this.t * 23) * 0.12 + Math.sin(this.t * 37) * 0.08;
    this.fogo.scale.set(1, fl * (this.mode === 'carga' ? 1.4 : 1), 1); this.fogo.rotation.x = this.mode === 'carga' ? -0.6 : -0.2;
  }
  chamasUpdate(dt) {
    const pl = this.game.player, P = this.palco;
    for (const c of this.chamas) {
      if (!c.on) continue;
      c.t += dt; const k = c.t < 1.8 ? 1 : Math.max(0, 1 - (c.t - 1.8) / 0.5);
      c.mesh.scale.set(k, k * (0.85 + Math.sin(c.t * 20 + c.x) * 0.15), k);
      if (k <= 0) { c.on = false; c.mesh.visible = false; continue; }
      if (k > 0.4 && Math.hypot(pl.pos.x - c.x, pl.pos.z - c.z) < 0.75 && pl.pos.y < P.y + 0.7) pl.hurt(1, c.x, c.z);
    }
  }
  levanta() { this.mode = 'levanta'; this.mt = 0; this.stompable = false; this.h = 1.7; }
  hit(dmg, kind) {
    if (this.mode !== 'tonto') { if (this.hitCD <= 0) { this.hitCD = 0.4; this.game.emit('bonk'); } return false; }
    if (this.hitCD > 0) return false;
    this.hitCD = 0.5; this.hp -= 1; this.mode = 'hurt'; this.mt = 0; this.stompable = false;
    this.game.emit('boss-hit', { hp: this.hp });
    if (this.hp <= 0) { this.stars.visible = false; for (const c of this.chamas) { c.on = false; c.mesh.visible = false; } this.die(); this.game.emit('boss-die', { nome: this.nome, pos: this.pos.clone() }); }
    return true;
  }
  touchPlayer(dx, dz) {
    if (this.mode === 'tonto' || this.mode === 'hurt' || this.mode === 'espera') return;
    if (this.mode === 'levanta' || this.mode === 'freia') { const pl = this.game.player, dd = Math.hypot(dx, dz) || 1; pl.vel.x += dx / dd * 2; pl.vel.z += dz / dd * 2; return; }
    this.game.player.hurt(this.mode === 'carga' ? 2 : 1, this.pos.x, this.pos.z);
  }
}

// A Cuca: a bruxa-jacaré que roubou os Sete Sóis. Chefe final, no pátio do castelo.
// Ciclo: voa em roda → joga poções (anel vermelho no chão onde vai cair) → mira (anel grande que segue o Tico
// e trava meio segundo antes) → mergulha na vassoura → crava no chão e fica tonta (pisão!) → levanta e voa.
// A cada golpe ela fica mais rápida, joga mais poções e chama dois sapos para ajudar.
class Cuca extends Enemy {
  constructor(g, d) {
    super(g, d); this.r = 0.95; this.h = 2.3; this.hp = 3; this.coins = 0; this.stompable = false; this.boss = true; this.nome = 'Cuca';
    const [x0, z0, x1, z1, y] = d.palco; this.palco = { x0, z0, x1, z1, y, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 };
    const verde = 0x3f7d3a, verde2 = 0x2f5f2c, roxo = 0x6b21a8, roxo2 = 0x3b0764, dente = 0xf5f5f4, cabelo = 0xd6d3d1, olho = 0xfde047;
    const corpo = new THREE.Group(); this.root.add(corpo); this.corpo = corpo;
    // vestido comprido e xale
    corpo.add(juntar([[new THREE.ConeGeometry(0.85, 1.6, 8), roxo, [0, 0.8, 0]], [new THREE.CylinderGeometry(0.5, 0.62, 0.5, 8), roxo2, [0, 1.55, 0]],
      [new THREE.BoxGeometry(0.22, 0.75, 0.22), verde, [0.62, 1.35, 0.05], [0, 0, 0.5]], [new THREE.BoxGeometry(0.22, 0.75, 0.22), verde, [-0.62, 1.35, 0.05], [0, 0, -0.5]],
      // cabeça de jacaré: crânio, focinho comprido, dentes, olhos amarelos, cabelo branco espetado
      [new THREE.BoxGeometry(0.7, 0.5, 0.6), verde, [0, 2.0, 0]], [new THREE.BoxGeometry(0.5, 0.26, 0.85), verde2, [0, 1.92, 0.68]],
      [new THREE.BoxGeometry(0.52, 0.06, 0.7), dente, [0, 1.8, 0.7]],
      [new THREE.BoxGeometry(0.14, 0.14, 0.1), olho, [0.2, 2.22, 0.28]], [new THREE.BoxGeometry(0.14, 0.14, 0.1), olho, [-0.2, 2.22, 0.28]],
      [new THREE.ConeGeometry(0.16, 0.55, 4), cabelo, [0.25, 2.4, -0.15], [-0.4, 0, -0.5]], [new THREE.ConeGeometry(0.16, 0.6, 4), cabelo, [-0.25, 2.42, -0.15], [-0.4, 0, 0.5]],
      [new THREE.ConeGeometry(0.18, 0.7, 4), cabelo, [0, 2.48, -0.25], [-0.6, 0, 0]]]));
    // vassoura (fica embaixo dela quando voa e crava no chão no mergulho)
    const vassoura = new THREE.Group(); vassoura.position.set(0, 0.55, 0); corpo.add(vassoura); this.vassoura = vassoura;
    vassoura.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 5), m(0x8b5e34), 0, 0, 0)); vassoura.children[0].rotation.x = Math.PI / 2;
    vassoura.add(mesh(new THREE.ConeGeometry(0.32, 0.8, 7), m(0xd6a84a), 0, 0, -1.55)); vassoura.children[1].rotation.x = -Math.PI / 2;
    // poções: garrafa verde que voa em arco; o anel vermelho marca onde cai
    this.extra = new THREE.Group(); g.scene.add(this.extra);   // fora do root (a fase limpa este grupo)
    const anelM = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.55, depthWrite: false });
    const garrafaM = new THREE.MeshLambertMaterial({ color: 0x84cc16, emissive: 0x3f6212, flatShading: true });
    this.pocoes = [];
    for (let i = 0; i < 7; i++) {
      const anel = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.3, 20), anelM); anel.rotation.x = -Math.PI / 2; anel.visible = false; this.extra.add(anel);
      const gf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), garrafaM); gf.visible = false; this.extra.add(gf);
      this.pocoes.push({ on: false, anel, gf, t: 0, dur: 1, a: new THREE.Vector3(), b: new THREE.Vector3() });
    }
    // anel grande do mergulho
    const alvo = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.95, 28), new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0.6, depthWrite: false }));
    alvo.rotation.x = -Math.PI / 2; alvo.visible = false; this.extra.add(alvo); this.alvo = alvo; this.alvoP = new THREE.Vector3();
    const stars = new THREE.Group(); stars.visible = false; this.root.add(stars); this.stars = stars;
    for (let i = 0; i < 4; i++) stars.add(mesh(new THREE.OctahedronGeometry(0.2, 0), m(0xffd23f, 0x886600), Math.cos(i * Math.PI / 2) * 0.8, 0, Math.sin(i * Math.PI / 2) * 0.8));
    this.mode = 'espera'; this.mt = 0; this.active = false; this.ang = Math.PI / 2; this.alt = 0; this.jogadas = 0; this.jogaT = 0; this.ajudantes = [];
    this.pos.y = this.palco.y;
  }
  noPalco() {
    const p = this.game.player.pos, P = this.palco;
    return this.game.player.state !== 'dead' && p.x > P.x0 - 0.6 && p.x < P.x1 + 0.6 && p.z > P.z0 - 0.6 && p.z < P.z1 + 0.6 && p.y > P.y - 1.5 && p.y < P.y + 8;
  }
  dentro(x, z, m = 1.5) { const P = this.palco; return [Math.max(P.x0 + m, Math.min(P.x1 - m, x)), Math.max(P.z0 + m, Math.min(P.z1 - m, z))]; }
  vira(alvo, dt, k) { let dy = alvo - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.yaw += dy * Math.min(1, dt * k); }
  joga() {
    const P = this.palco, pl = this.game.player, p = this.pocoes.find(q => !q.on); if (!p) return;
    // mira um pouco à frente de quem corre (nem tanto: dá para fugir)
    const [bx, bz] = this.dentro(pl.pos.x + pl.vel.x * 0.35, pl.pos.z + pl.vel.z * 0.35, 1.0);
    p.on = true; p.t = 0; p.dur = 1.05 - (3 - this.hp) * 0.08;
    p.a.set(this.pos.x + Math.sin(this.yaw) * 0.6, this.pos.y + 1.6, this.pos.z + Math.cos(this.yaw) * 0.6); p.b.set(bx, P.y, bz);
    p.anel.visible = true; p.anel.position.set(bx, P.y + 0.05, bz); p.gf.visible = true;
    this.game.emit('cuspe');
  }
  pocoesUpdate(dt) {
    const pl = this.game.player, P = this.palco;
    for (const p of this.pocoes) {
      if (!p.on) continue;
      p.t += dt; const k = Math.min(1, p.t / p.dur);
      p.gf.position.lerpVectors(p.a, p.b, k); p.gf.position.y += Math.sin(k * Math.PI) * 3.2; p.gf.rotation.x += dt * 9;
      p.anel.material.opacity = 0.35 + 0.3 * Math.abs(Math.sin(p.t * 10));
      if (k >= 1) {
        p.on = false; p.anel.visible = false; p.gf.visible = false;
        this.game.puff({ x: p.b.x, y: P.y, z: p.b.z }, 0x84cc16, 12, 3); this.game.emit('splash', new THREE.Vector3(p.b.x, P.y, p.b.z));
        if (pl.state !== 'dead' && Math.hypot(pl.pos.x - p.b.x, pl.pos.z - p.b.z) < 1.35 && pl.pos.y < P.y + 1.2) pl.hurt(1, p.b.x, p.b.z);
      }
    }
  }
  apaga() { for (const p of this.pocoes) { p.on = false; p.anel.visible = false; p.gf.visible = false; } this.alvo.visible = false; }
  chamaAjuda() {
    // dois sapos nos cantos do pátio (no máximo quatro ajudantes vivos de uma vez)
    const L = this.game.levels, P = this.palco;
    this.ajudantes = this.ajudantes.filter(e => e.alive);
    for (const [x, z] of [[P.x0 + 2.5, P.z1 - 2.5], [P.x1 - 2.5, P.z1 - 2.5]]) {
      if (this.ajudantes.length >= 4) break;
      const e = makeEnemy(this.game, { kind: 'sapo', p: [x, P.y, z], range: 6 }); if (!e) continue;
      L.enemies.push(e); this.ajudantes.push(e); this.game.puff({ x, y: P.y, z }, 0xa855f7, 12, 3);
    }
  }
  think(dt) {
    const P = this.palco, pl = this.game.player, { dx, dz, d } = this.toPlayer();
    const fury = 3 - this.hp;
    this.pocoesUpdate(dt);
    if (!this.active) {
      this.corpo.rotation.z = Math.sin(this.t * 1.5) * 0.04; this.vira(Math.atan2(dx, dz), dt, 2);
      if (this.noPalco()) {
        this.active = true; this.mode = 'sobe'; this.mt = 0;
        this.game.emit('boss-start', { nome: this.nome, dica: 'É a Cuca! Anel vermelho pequeno no chão: sai de baixo, é poção. Anel grande te seguindo: corre pra longe antes do mergulho. Ela crava a vassoura e fica tonta: pula na cabeça dela!' });
        this.game.emit('rugido');
      }
      return;
    }
    this.mt += dt;
    let altAlvo = 4.2, sinkTo = 0;
    if (this.mode === 'sobe') {
      if (this.mt > 0.9) { this.mode = 'voa'; this.mt = 0; this.ang = Math.atan2(this.pos.z - P.cz, this.pos.x - P.cx); }
    } else if (this.mode === 'voa') {
      const R = Math.min(P.x1 - P.x0, P.z1 - P.z0) / 2 - 3;
      this.ang += dt * (0.7 + fury * 0.2);
      const tx = P.cx + Math.cos(this.ang) * R, tz = P.cz + Math.sin(this.ang) * R;
      const ex = tx - this.pos.x, ez = tz - this.pos.z, ed = Math.hypot(ex, ez) || 1e-6, sp = Math.min(7, ed * 3);
      this.pos.x += ex / ed * sp * dt; this.pos.z += ez / ed * sp * dt;
      this.vira(Math.atan2(dx, dz), dt, 4);
      if (this.mt > 2.2 - fury * 0.4 && this.noPalco()) { this.mode = 'feitico'; this.mt = 0; this.jogadas = 0; this.jogaT = 0.3; this.game.emit('rugido'); }
    } else if (this.mode === 'feitico') {
      this.vira(Math.atan2(dx, dz), dt, 6);
      const total = 3 + fury;
      if ((this.jogaT -= dt) <= 0 && this.jogadas < total) { this.joga(); this.jogadas++; this.jogaT = 0.6 - fury * 0.06; }
      if (this.jogadas >= total && !this.pocoes.some(p => p.on)) {
        if (this.noPalco()) { this.mode = 'mira'; this.mt = 0; this.alvo.visible = true; this.alvoP.set(pl.pos.x, P.y, pl.pos.z); this.game.emit('relincho'); }
        else { this.mode = 'voa'; this.mt = 0; }
      }
    } else if (this.mode === 'mira') {
      // o anel segue o Tico e trava meio segundo antes do mergulho: dá tempo de correr para fora
      const dur = 1.5 - fury * 0.15;
      if (this.mt < dur - 0.55) { const [ax, az] = this.dentro(pl.pos.x, pl.pos.z, 1.2); this.alvoP.x += (ax - this.alvoP.x) * Math.min(1, dt * 6); this.alvoP.z += (az - this.alvoP.z) * Math.min(1, dt * 6); }
      this.alvo.position.set(this.alvoP.x, P.y + 0.06, this.alvoP.z);
      this.alvo.material.opacity = this.mt < dur - 0.55 ? 0.45 : 0.4 + 0.4 * Math.abs(Math.sin(this.mt * 16));
      this.vira(Math.atan2(this.alvoP.x - this.pos.x, this.alvoP.z - this.pos.z), dt, 8);
      this.corpo.rotation.x = -Math.min(1, this.mt / dur) * 0.4;
      altAlvo = 5;
      if (this.mt > dur) { this.mode = 'mergulho'; this.mt = 0; this.de = this.pos.clone(); this.game.emit('fogo'); }
    } else if (this.mode === 'mergulho') {
      const k = Math.min(1, this.mt / 0.45), kk = k * k;
      this.pos.x = this.de.x + (this.alvoP.x - this.de.x) * kk; this.pos.z = this.de.z + (this.alvoP.z - this.de.z) * kk;
      this.alt = (this.de.y - P.y) * (1 - kk); altAlvo = null;
      this.corpo.rotation.x = 0.6;
      if (k >= 1) {
        this.mode = 'tonta'; this.mt = 0; this.alt = 0; this.stompable = true; this.h = 1.7; this.alvo.visible = false; this.corpo.rotation.x = 0;
        this.game.emit('slam', { pos: this.pos.clone() }); this.game.puff({ x: this.pos.x, y: P.y + 0.3, z: this.pos.z }, 0x6b6478, 16, 4);
        this.game.emit('juba', { txt: 'Ela cravou a vassoura no chão e ficou tonta! Pula na cabeça dela!' });
      }
    } else if (this.mode === 'tonta') {
      altAlvo = 0; sinkTo = 0.35; this.corpo.rotation.z = Math.sin(this.t * 3) * 0.15;
      if (this.mt > 3.3 - fury * 0.35) this.levanta();
    } else if (this.mode === 'hurt') {
      altAlvo = 0; sinkTo = 0.35; this.corpo.rotation.z = Math.sin(this.mt * 30) * 0.12;
      if (this.mt > 0.9) { this.chamaAjuda(); this.levanta(); }
    } else if (this.mode === 'levanta') {
      altAlvo = 0; this.corpo.rotation.z *= 0.9;
      if (this.mt > 0.6) { this.mode = 'sobe'; this.mt = 0; }
    }
    if (altAlvo !== null) this.alt += (altAlvo - this.alt) * Math.min(1, dt * 2.5);
    this.sink = (this.sink || 0) + (sinkTo - (this.sink || 0)) * Math.min(1, dt * 6);
    // nunca sai do pátio (o chefe não é empurrado pelas paredes)
    const [cx, cz] = this.dentro(this.pos.x, this.pos.z, 1.0); this.pos.x = cx; this.pos.z = cz;
    this.pos.y = P.y + this.alt;
    this.corpo.position.y = -this.sink + (this.alt > 0.5 ? Math.sin(this.t * 3) * 0.15 : 0);
    this.vassoura.rotation.x = this.mode === 'tonta' || this.mode === 'hurt' ? -1.1 : 0;
    this.vassoura.position.z = this.mode === 'tonta' || this.mode === 'hurt' ? 0.9 : 0;
    this.stars.visible = this.mode === 'tonta';
    if (this.stars.visible) { this.stars.position.y = 2.7 - this.sink; this.stars.rotation.y = this.t * 4; }
  }
  levanta() { this.mode = 'levanta'; this.mt = 0; this.stompable = false; this.h = 2.3; }
  hit(dmg, kind) {
    if (this.mode !== 'tonta') { if (this.hitCD <= 0 && this.alt < 1) { this.hitCD = 0.4; this.game.emit('bonk'); } return false; }
    if (this.hitCD > 0) return false;
    this.hitCD = 0.5; this.hp -= 1; this.mode = 'hurt'; this.mt = 0; this.stompable = false;
    this.game.emit('boss-hit', { hp: this.hp }); this.game.emit('rugido');
    if (this.hp <= 0) {
      this.stars.visible = false; this.apaga();
      for (const e of this.ajudantes) if (e.alive) e.die();
      this.die(); this.game.emit('boss-die', { nome: this.nome, pos: this.pos.clone() });
    }
    return true;
  }
  touchPlayer(dx, dz) {
    if (this.mode === 'tonta' || this.mode === 'hurt' || this.mode === 'espera') return;
    if (this.mode === 'levanta' || this.mode === 'sobe') { const pl = this.game.player, dd = Math.hypot(dx, dz) || 1; pl.vel.x += dx / dd * 2; pl.vel.z += dz / dd * 2; return; }
    this.game.player.hurt(this.mode === 'mergulho' ? 2 : 1, this.pos.x, this.pos.z);
  }
}

const KINDS = { serpente: SerpenteDasDunas, sapo: Sapo, marimbondo: Marimbondo, assombracao: Assombracao, saci: Saci, mapinguari: Mapinguari, caranguejo: Caranguejo, caranguejoRei: CaranguejoRei, bonecoGigante: BonecoGigante, quati: Quati, mboi: MBoi, jacare: Jacare, minhocao: Minhocao, calango: Calango, mula: MulaSemCabeca, cuca: Cuca };
export function makeEnemy(game, d) { const K = KINDS[d.kind]; return K ? new K(game, d) : null; }
