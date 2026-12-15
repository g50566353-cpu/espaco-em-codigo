// Inimigos do folclore (design original) e o chefe Mapinguari.
import * as THREE from 'three';
import { lambert } from './art.js';

function m(c, e = 0) { return new THREE.MeshLambertMaterial({ color: c, emissive: e, flatShading: true }); }
function mesh(geo, mat, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; return o; }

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
  toPlayer() { const p = this.game.player.pos; return { dx: p.x - this.pos.x, dz: p.z - this.pos.z, dy: p.y - this.pos.y, d: Math.hypot(p.x - this.pos.x, p.z - this.pos.z) }; }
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

const KINDS = { serpente: SerpenteDasDunas, sapo: Sapo, marimbondo: Marimbondo, assombracao: Assombracao, saci: Saci, mapinguari: Mapinguari, caranguejo: Caranguejo, caranguejoRei: CaranguejoRei, bonecoGigante: BonecoGigante };
export function makeEnemy(game, d) { const K = KINDS[d.kind]; return K ? new K(game, d) : null; }
