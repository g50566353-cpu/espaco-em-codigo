// O Tico: modelo low-poly feito de primitivas, máquina de estados de movimento e animação procedural.
import * as THREE from 'three';
import { R, H } from './physics.js';

// Ajuste de pulo calculado com o jump_tuner da skill platformer (altura 2 m, ápice 0,36 s, 60 Hz).
const G_UP = 31, G_DOWN = 50, MAX_FALL = 24;
const V_JUMP = [11.2, 13.4, 16.2];
const RUN = 7.6, ACC = 34, DEC = 30, AIR_ACC = 14;
const COYOTE = 6, BUFFER = 7, CHAIN = 12; // ticks
const NEVER = -1e9;

const OUTFITS = {
  padrao: { shirt: 0xffd21f, shorts: 0x2a5fd6, cap: 0xe53935, nome: 'Camiseta amarela' },
  futebol: { shirt: 0xf7e017, shorts: 0x1e40af, cap: 0x15803d, nome: 'Camisa de futebol', trim: 0x15803d },
  quadrilha: { shirt: 0xef4444, shorts: 0x8b5e34, cap: 0xd4a017, nome: 'Roupa de quadrilha', xadrez: true },
  carnaval: { shirt: 0xa855f7, shorts: 0x10b981, cap: 0xf59e0b, nome: 'Fantasia de carnaval', brilho: true },
};
export { OUTFITS };

function mat(color, opts = {}) { return new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts }); }
function box(w, h, d, m) { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.castShadow = true; return g; }

export class Player {
  constructor(scene, game) {
    this.game = game;
    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.facing = 0;
    this.state = 'air';
    this.t = 0; this.tick = 0;
    this.lastGround = NEVER; this.lastPress = NEVER; this.lastLand = NEVER;
    this.chain = 0; this.cutDone = false;
    this.ground = null; this.wall = null; this.wallTick = NEVER;
    this.health = 8; this.breath = 1; this.invuln = 0; this.drown = 0;
    this.combo = 0; this.attackT = 0; this.comboQueued = false; this.hitDone = false;
    this.power = { berimbau: 0, pipa: 0, chinelo: 0, abada: 0 };
    this.capStolen = false;
    this.flying = false;
    this.build(scene);
  }

  build(scene) {
    const root = new THREE.Group(); this.root = root;
    const body = new THREE.Group(); body.position.y = 0; root.add(body); this.body = body;
    this.mats = { skin: mat(0xb9784a), shirt: mat(0xffd21f), shorts: mat(0x2a5fd6), cap: mat(0xe53935),
      chinelo: mat(0x2563eb), fita: new THREE.MeshLambertMaterial({ color: 0xff2b2b, emissive: 0x000000 }), hair: mat(0x2b1b10), eye: mat(0x111111) };
    const M = this.mats;
    // quadril (pivô do tronco)
    const hip = new THREE.Group(); hip.position.y = 0.52; body.add(hip); this.hip = hip;
    const torso = box(0.42, 0.42, 0.26, M.shirt); torso.position.y = 0.22; hip.add(torso); this.torso = torso;
    const shorts = box(0.44, 0.16, 0.28, M.shorts); shorts.position.y = 0.0; hip.add(shorts);
    // cabeça
    const head = new THREE.Group(); head.position.y = 0.5; hip.add(head); this.head = head;
    const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), M.skin); skull.castShadow = true; skull.position.y = 0.14; skull.scale.set(1, 1.05, 1); head.add(skull);
    const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(0.205, 1), M.hair); hair.position.set(0, 0.17, -0.02); hair.scale.set(1, 0.9, 1); head.add(hair);
    for (const sx of [-0.07, 0.07]) { const e = box(0.04, 0.06, 0.02, M.eye); e.position.set(sx, 0.16, 0.19); head.add(e); }
    const smile = box(0.1, 0.02, 0.02, M.eye); smile.position.set(0, 0.07, 0.19); head.add(smile);
    // boné virado para trás
    const cap = new THREE.Group(); cap.position.y = 0.25; head.add(cap); this.cap = cap;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.215, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.cap); dome.castShadow = true; cap.add(dome);
    const brim = box(0.26, 0.03, 0.2, M.cap); brim.position.set(0, 0.0, -0.24); cap.add(brim);
    // braços e pernas (pivôs no ombro/quadril)
    const limb = (x, y, parent, len, w, m, handM) => {
      const pv = new THREE.Group(); pv.position.set(x, y, 0); parent.add(pv);
      const seg = box(w, len, w, m); seg.position.y = -len / 2; pv.add(seg);
      if (handM) { const h = box(w * 1.05, w * 1.05, w * 1.05, handM); h.position.y = -len - w * 0.4; pv.add(h); }
      return pv;
    };
    this.armL = limb(-0.27, 0.38, hip, 0.34, 0.11, M.skin, M.skin);
    this.armR = limb(0.27, 0.38, hip, 0.34, 0.11, M.skin, M.skin);
    const sleeveL = box(0.15, 0.12, 0.15, M.shirt); sleeveL.position.y = -0.04; this.armL.add(sleeveL);
    const sleeveR = box(0.15, 0.12, 0.15, M.shirt); sleeveR.position.y = -0.04; this.armR.add(sleeveR);
    const fita = box(0.13, 0.04, 0.13, M.fita); fita.position.y = -0.3; this.armR.add(fita); this.fita = fita;
    this.legL = limb(-0.11, -0.05, hip, 0.42, 0.13, M.skin);
    this.legR = limb(0.11, -0.05, hip, 0.42, 0.13, M.skin);
    for (const lg of [this.legL, this.legR]) { const c = box(0.16, 0.04, 0.26, M.chinelo); c.position.set(0, -0.46, 0.04); lg.add(c); }
    // Juba, o mico-leão-dourado, no ombro esquerdo
    const juba = new THREE.Group(); juba.position.set(-0.24, 0.5, -0.02); hip.add(juba); this.juba = juba;
    const gold = mat(0xf08c1a), face = mat(0x5a3a22);
    const jb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), gold); jb.position.y = 0.06; juba.add(jb);
    const jh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 1), gold); jh.position.y = 0.18; jh.scale.set(1.15, 1, 1); juba.add(jh);
    const jf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), face); jf.position.set(0, 0.17, 0.07); juba.add(jf);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.012, 0.42, 5), gold); tail.position.set(0, -0.12, -0.08); tail.rotation.x = 0.5; juba.add(tail); this.jubaTail = tail;
    // sombra redonda simples (ajuda a ler a altura do pulo)
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.34, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; scene.add(sh); this.blob = sh;
    // brilho do berimbau
    const aura = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0.0, depthWrite: false }));
    aura.position.y = 0.6; root.add(aura); this.aura = aura;
    // pipa (planador)
    const kite = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.05, 4), mat(0xff4fa3));
    kite.rotation.set(0, Math.PI / 4, 0); kite.position.set(0, 1.9, -0.1); kite.visible = false; root.add(kite); this.kite = kite;
    scene.add(root);
  }

  setOutfit(name) {
    const o = OUTFITS[name] || OUTFITS.padrao;
    this.mats.shirt.color.setHex(o.shirt); this.mats.shorts.color.setHex(o.shorts); this.mats.cap.color.setHex(o.cap);
    this.mats.shirt.emissive = new THREE.Color(o.brilho ? 0x331144 : 0x000000);
  }

  spawn(p, yaw = 0) {
    this.pos.set(p[0], p[1], p[2]); this.vel.set(0, 0, 0); this.facing = yaw;
    this.state = 'air'; this.ground = null; this.chain = 0; this.breath = 1; this.invuln = 1; this.drown = 0;
    this.lastGround = NEVER; this.lastPress = NEVER;
  }

  hurt(dmg, fromX, fromZ) {
    if (this.invuln > 0 || this.power.berimbau > 0 || this.state === 'dead') return false;
    this.health = Math.max(0, this.health - dmg);
    this.invuln = 1.6;
    const dx = this.pos.x - fromX, dz = this.pos.z - fromZ, d = Math.hypot(dx, dz) || 1;
    this.vel.set(dx / d * 7, 8, dz / d * 7);
    this.state = this.state === 'swim' ? 'swim' : 'hurt'; this.t = 0;
    this.game.emit('hurt');
    if (this.health <= 0) { this.state = 'dead'; this.t = 0; this.game.emit('die'); }
    return true;
  }

  // redemoinho do sertão: empurra o Tico para cima enquanto ele estiver dentro da coluna de poeira
  sopro(vy) {
    if (this.state === 'hang' || this.state === 'climb' || this.state === 'swim' || this.state === 'dead' || this.state === 'pole' || this.state === 'hurt') return false;
    const novo = this.state !== 'air';
    if (novo) { this.state = 'air'; this.ground = null; this.lastGround = NEVER; this.t = 0; }
    this.airKind = 'mola'; this.cutDone = true;
    this.vel.y = Math.max(this.vel.y, vy);
    return novo;
  }

  // vetor de entrada relativo à câmera
  wish(input, camYaw) {
    const mx = input.move.x, my = input.move.y;
    const s = Math.sin(camYaw), c = Math.cos(camYaw);
    // frente da câmera = -z da câmera girada
    const fx = -s, fz = -c, rx = c, rz = -s;
    const x = rx * mx - fx * my, z = rz * mx - fz * my;
    return { x, z, mag: Math.min(1, Math.hypot(mx, my)) };
  }

  update(dt, input, world, camYaw) {
    this.tick++; this.t += dt;
    for (const k in this.power) if (this.power[k] > 0) this.power[k] = Math.max(0, this.power[k] - dt);
    if (this.invuln > 0) this.invuln -= dt;
    if (input.pressed.jump) this.lastPress = this.tick;
    const w = this.wish(input, camYaw);
    const prev = this.pos.clone();

    if (this.flying) return this.updateFly(dt, input, w, world);

    // plataforma em movimento carrega o Tico
    if (this.ground && (this.state === 'ground' || this.state === 'attack' || this.state === 'crouch' || this.state === 'slide') && this.ground.delta) {
      this.pos.x += this.ground.delta[0]; this.pos.y += this.ground.delta[1]; this.pos.z += this.ground.delta[2];
      prev.copy(this.pos);
    }

    const water = world.waterAt(this.pos.x, this.pos.y + 0.3, this.pos.z);
    const deep = water && this.pos.y < water.surface - 0.8 && !this.power.chinelo;
    // 'climb' fica de fora: quem sobe pela beirada saindo da água começa abaixo da linha de nado e não pode voltar a nadar no meio da subida
    if (deep && !['swim', 'dead', 'hang', 'pole', 'climb'].includes(this.state)) {
      this.state = 'swim'; this.t = 0; this.vel.y *= 0.3; this.game.emit('splash', this.pos);
    }

    switch (this.state) {
      case 'ground': case 'crouch': this.stGround(dt, input, w, world); break;
      case 'attack': this.stAttack(dt, input, w); break;
      case 'air': this.stAir(dt, input, w); break;
      case 'gp': this.stGroundPound(dt); break;
      case 'dive': this.stDive(dt, input, w); break;
      case 'slide': this.stSlide(dt, input, w); break;
      case 'swim': this.stSwim(dt, input, w, water); break;
      case 'hang': this.stHang(dt, input, w); return this.finish(dt, world, prev, true);
      case 'climb': this.stClimb(dt); return this.finish(dt, world, prev, true);
      case 'pole': this.stPole(dt, input, w); return this.finish(dt, world, prev, true);
      case 'hurt': this.stHurt(dt); break;
      case 'dead': this.vel.x *= 0.9; this.vel.z *= 0.9; this.vel.y -= G_DOWN * dt; break;
    }
    this.integrate(dt, world, prev, water);
    this.finish(dt, world, prev, false);
  }

  // ---------- estados ----------
  stGround(dt, input, w, world) {
    const crouch = input.held.crouch;
    const hs = Math.hypot(this.vel.x, this.vel.z);
    // deslize de barriga em descidas
    if (this.ground && this.ground.kind === 'ramp' && (crouch || this.ground.slope > 0.62) && this.ground.slope > 0.25) {
      this.state = 'slide'; this.t = 0; return;
    }
    const max = crouch ? 1.8 : RUN * w.mag;
    this.state = crouch ? 'crouch' : 'ground';
    this.accelerate(dt, w, max, ACC, DEC);
    // pulo (com buffer e coyote)
    if (this.tick - this.lastPress <= BUFFER) {
      this.lastPress = NEVER;
      if (crouch && hs > 4.2) return this.doJump('long');
      if (crouch) return this.doJump('back');
      return this.doJump('normal');
    }
    if (input.pressed.attack) {
      if (hs > 6.2 && !crouch) { this.startDive(); return; }
      this.startAttack(0); return;
    }
  }

  accelerate(dt, w, max, acc, dec) {
    const tx = w.x * max, tz = w.z * max;
    const dx = tx - this.vel.x, dz = tz - this.vel.z;
    const d = Math.hypot(dx, dz);
    const a = (w.mag > 0.05 ? acc : dec) * dt;
    if (d <= a) { this.vel.x = tx; this.vel.z = tz; } else { this.vel.x += dx / d * a; this.vel.z += dz / d * a; }
    if (w.mag > 0.05) this.turnTo(Math.atan2(w.x, w.z), dt, 14);
  }
  turnTo(target, dt, rate) {
    let d = target - this.facing;
    while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    this.facing += d * Math.min(1, rate * dt);
  }

  doJump(kind) {
    const hs = Math.hypot(this.vel.x, this.vel.z);
    const fx = Math.sin(this.facing), fz = Math.cos(this.facing);
    this.state = 'air'; this.t = 0; this.cutDone = false; this.airKind = kind; this.lastGround = NEVER;
    if (kind === 'long') {
      const s = Math.max(hs, 7) * 1.45;
      this.vel.set(fx * s, 8.2, fz * s); this.airKind = 'long';
      this.game.emit('jump', { kind: 'long' }); return;
    }
    if (kind === 'back') {
      this.vel.set(-fx * 3.2, 16.4, -fz * 3.2); this.cutDone = false;
      this.game.emit('jump', { kind: 'back' }); return;
    }
    // pulo duplo e triplo: pular de novo logo após aterrissar
    if (this.tick - this.lastLand <= CHAIN && this.chain < 2 && hs > 1.5) this.chain++;
    else this.chain = 0;
    if (this.chain === 2 && hs < 4.0) this.chain = 1; // o triplo pede velocidade
    this.vel.y = V_JUMP[this.chain];
    this.airKind = ['normal', 'double', 'triple'][this.chain];
    if (this.chain === 2) this.chain = -1; // depois do triplo, recomeça
    this.game.emit('jump', { kind: this.airKind });
  }

  stAir(dt, input, w) {
    // altura variável: soltou o pulo subindo = corta
    if (!input.held.jump && this.vel.y > 0 && !this.cutDone && this.airKind !== 'long' && this.airKind !== 'wall' && this.airKind !== 'back') {
      this.vel.y *= this.airKind === 'mola' ? 0.72 : 0.45; this.cutDone = true;
    }
    const hsMax = this.airKind === 'long' ? Math.max(9.5, Math.hypot(this.vel.x, this.vel.z)) : RUN;
    const tx = w.x * hsMax, tz = w.z * hsMax;
    const ax = (tx - this.vel.x), az = (tz - this.vel.z);
    const al = Math.hypot(ax, az), a = AIR_ACC * dt * (this.airKind === 'long' ? 0.35 : 1);
    if (w.mag > 0.05 && al > 0) { const k = Math.min(1, a / al); this.vel.x += ax * k; this.vel.z += az * k; }
    if (w.mag > 0.05) this.turnTo(Math.atan2(w.x, w.z), dt, 4);
    // coyote: ainda dá para pular logo depois de sair da borda
    if (this.tick - this.lastPress <= BUFFER && this.tick - this.lastGround <= COYOTE) {
      this.lastPress = NEVER; return this.doJump('normal');
    }
    // chute na parede
    if (this.wall && this.tick - this.wallTick <= 8 && this.tick - this.lastPress <= 5 && this.lastPress >= this.wallTick - 5) {
      this.lastPress = NEVER;
      const n = this.wall;
      this.vel.set(n.nx * 7.5, 13.2, n.nz * 7.5); this.facing = Math.atan2(n.nx, n.nz);
      this.airKind = 'wall'; this.cutDone = false; this.t = 0; this.wall = null; this.wallTick = NEVER;
      this.game.emit('jump', { kind: 'wall' }); return;
    }
    if (input.pressed.crouch && this.airKind !== 'long') { this.state = 'gp'; this.t = 0; this.vel.set(0, 0, 0); this.game.emit('spin'); return; }
    if (input.pressed.attack) {
      if (Math.hypot(this.vel.x, this.vel.z) > 3.5) return this.startDive();
      this.startAttack(1, true); return;
    }
    // pipa: segurar pulo caindo plana
    if (this.power.pipa > 0 && input.held.jump && this.vel.y < 0) this.vel.y = Math.max(this.vel.y, -2.4);
  }

  startDive() {
    const s = Math.max(Math.hypot(this.vel.x, this.vel.z), 8.5) + 1.5;
    this.vel.x = Math.sin(this.facing) * s; this.vel.z = Math.cos(this.facing) * s;
    this.vel.y = Math.max(this.vel.y, 3.5);
    this.state = 'dive'; this.t = 0; this.game.emit('dive');
  }
  stDive(dt, input, w) {
    if (w.mag > 0.05) this.turnTo(Math.atan2(w.x, w.z), dt, 1.5);
    const s = Math.hypot(this.vel.x, this.vel.z);
    this.vel.x = Math.sin(this.facing) * s; this.vel.z = Math.cos(this.facing) * s;
    this.hitbox(0.8, 1, 'dive');
  }
  stSlide(dt, input, w) {
    const g = this.ground;
    let s = Math.hypot(this.vel.x, this.vel.z);
    if (g && g.kind === 'ramp') {
      // acelera ladeira abaixo
      this.vel.x += g.down[0] * 16 * g.slope * dt; this.vel.z += g.down[1] * 16 * g.slope * dt;
    } else {
      const k = Math.max(0, s - 7 * dt) / (s || 1); this.vel.x *= k; this.vel.z *= k;
    }
    // leve direção
    if (w.mag > 0.05) { this.vel.x += w.x * 5 * dt; this.vel.z += w.z * 5 * dt; }
    s = Math.hypot(this.vel.x, this.vel.z);
    if (s > 16) { this.vel.x *= 16 / s; this.vel.z *= 16 / s; }
    if (s > 0.5) this.facing = Math.atan2(this.vel.x, this.vel.z);
    this.hitbox(0.7, 1, 'slide');
    if (this.tick - this.lastPress <= BUFFER) { this.lastPress = NEVER; this.vel.y = 9; this.state = 'air'; this.airKind = 'normal'; this.cutDone = true; this.game.emit('jump', { kind: 'roll' }); return; }
    if (s < 0.8 && !(g && g.kind === 'ramp' && g.slope > 0.25)) { this.state = 'ground'; }
  }
  stGroundPound(dt) {
    if (this.t < 0.26) { this.vel.set(0, 0, 0); return; }
    this.vel.y = -28; this.vel.x = 0; this.vel.z = 0;
  }
  startAttack(step, air = false) {
    this.state = 'attack'; this.combo = step; this.attackT = 0; this.comboQueued = false; this.hitDone = false; this.attackAir = air;
    const names = ['meia-lua', 'armada', 'rasteira'];
    this.game.emit('ginga', { golpe: names[step] });
    const fx = Math.sin(this.facing), fz = Math.cos(this.facing);
    if (!air) { this.vel.x = fx * 3; this.vel.z = fz * 3; }
  }
  stAttack(dt, input, w) {
    const dur = [0.3, 0.34, 0.42][this.combo];
    this.attackT += dt;
    if (input.pressed.attack) this.comboQueued = true;
    if (!this.attackAir) { this.vel.x *= 0.86; this.vel.z *= 0.86; if (w.mag > 0.1) this.turnTo(Math.atan2(w.x, w.z), dt, 6); }
    else { this.vel.y -= (this.vel.y > 0 ? G_UP : G_DOWN) * dt * 0.0; }
    const p = this.attackT / dur;
    if (p > 0.25 && p < 0.75) this.hitbox(this.combo === 2 ? 1.25 : 1.05, this.combo === 2 ? 2 : 1, ['meia-lua', 'armada', 'rasteira'][this.combo]);
    if (this.tick - this.lastPress <= 1 && !this.attackAir && this.ground) { this.lastPress = NEVER; return this.doJump('normal'); }
    if (this.attackT >= dur) {
      if (this.comboQueued && this.combo < 2 && !this.attackAir) return this.startAttack(this.combo + 1);
      this.state = this.ground ? 'ground' : 'air'; if (!this.ground) this.airKind = 'normal';
    }
  }
  hitbox(radius, dmg, kind) {
    const fx = Math.sin(this.facing), fz = Math.cos(this.facing);
    const center = new THREE.Vector3(this.pos.x + fx * 0.6, this.pos.y + (kind === 'rasteira' || kind === 'slide' ? 0.25 : 0.6), this.pos.z + fz * 0.6);
    this.game.playerHit(center, radius, dmg * (this.power.berimbau > 0 ? 2 : 1), kind);
  }
  stSwim(dt, input, w, water) {
    if (!water) { this.state = 'air'; this.airKind = 'normal'; return; }
    const surfY = water.surface - 0.95;
    const atSurface = this.pos.y >= surfY - 0.15;
    const sp = 4.2;
    // correnteza (água com 'corrente' [x, z] em m/s): soma ao alvo do nado, então contra ela sobra 4,2 - |c|
    const cr = water.corrente, tx = w.x * sp + (cr ? cr[0] : 0), tz = w.z * sp + (cr ? cr[1] : 0);
    this.vel.x += (tx - this.vel.x) * Math.min(1, 4 * dt); this.vel.z += (tz - this.vel.z) * Math.min(1, 4 * dt);
    if (w.mag > 0.05) this.turnTo(Math.atan2(w.x, w.z), dt, 6);
    let vy;
    if (input.held.crouch || input.held.attack) vy = -3.2; // mergulhar
    else if (input.held.jump) vy = atSurface ? 0 : 3.4;
    else vy = atSurface ? 0 : 0.9;
    this.vel.y += (vy - this.vel.y) * Math.min(1, 5 * dt);
    if (atSurface && this.vel.y >= -0.1 && !input.held.crouch) { this.pos.y += (surfY - this.pos.y) * Math.min(1, 6 * dt); this.vel.y = Math.max(0, this.vel.y); }
    if (atSurface && input.pressed.jump) { this.vel.y = 10.5; this.state = 'air'; this.airKind = 'normal'; this.cutDone = false; this.game.emit('splash', this.pos); this.game.emit('jump', { kind: 'water' }); }
    const head = this.pos.y + H;
    if (head < water.surface - 0.05) {
      this.breath = Math.max(0, this.breath - dt / 14);
      if (this.breath <= 0) { this.drown += dt; if (this.drown > 1.4) { this.drown = 0; this.hurt(1, this.pos.x, this.pos.z); this.state = 'swim'; } }
    } else { this.breath = Math.min(1, this.breath + dt / 1.6); this.drown = 0; }
  }
  stHurt(dt) {
    this.vel.y -= G_DOWN * dt * 0; // gravidade aplicada na integração
    if (this.t > 0.45 && this.ground) this.state = 'ground';
    if (this.t > 1.2) this.state = 'air';
  }
  tryLedge(world, maxUp = 1.45) {
    const n = this.wall; if (!n || !n.c || n.c.kind !== 'box' || n.c.disabled) return false;
    if (this.vel.y > 1.5) return false;
    const top = n.c.top, feet = this.pos.y;
    if (top - feet < 0.7 || top - feet > maxUp) return false;
    // espaço livre em cima
    const tx = this.pos.x - n.nx * (R + 0.25), tz = this.pos.z - n.nz * (R + 0.25);
    const g = world.groundBelow(tx, tz, top + 1.4);
    if (g.c !== n.c && g.y > top + 0.05) return false;
    this.state = 'hang'; this.t = 0; this.hangC = n.c; this.hangN = { nx: n.nx, nz: n.nz }; this.hangAt = [n.c.cx, n.c.top, n.c.cz];
    this.pos.y = top - 1.12; this.vel.set(0, 0, 0); this.facing = Math.atan2(-n.nx, -n.nz);
    this.game.emit('grab');
    return true;
  }
  stHang(dt, input, w) {
    this.vel.set(0, 0, 0);
    const n = this.hangN, c = this.hangC, a = this.hangAt;
    // borda que sobe ou desce (cabine do elevador) solta o Tico; a que anda de lado (barco) leva ele junto
    if (c && a) {
      if (c.disabled || Math.abs(c.top - a[1]) > 0.02) { this.state = 'air'; this.airKind = 'normal'; this.cutDone = true; this.lastGround = NEVER; this.t = 0; return; }
      if (c.cx !== a[0] || c.cz !== a[2]) {
        this.pos.x += c.cx - a[0]; this.pos.z += c.cz - a[2]; a[0] = c.cx; a[2] = c.cz;
        // levado contra outra parede (o barco chegando na laje): solta na água em vez de atravessar a pedra
        const q = { x: this.pos.x, z: this.pos.z }, g0 = c.ghost; c.ghost = true;   // o próprio barco não conta
        const bateu = this.game.world.pushOutXZ(q, this.pos.y, this.pos.y + H, this.pos.y); c.ghost = g0;
        if (bateu) { this.pos.x = q.x; this.pos.z = q.z; this.state = 'air'; this.airKind = 'normal'; this.cutDone = true; this.lastGround = NEVER; this.t = 0; return; }
      }
    }
    const into = -(w.x * n.nx + w.z * n.nz);
    if (this.t > 0.15 && (input.pressed.jump || into > 0.6)) { this.state = 'climb'; this.t = 0; this.climbFrom = this.pos.clone(); return; }
    if (this.t > 0.15 && (input.pressed.crouch || into < -0.6)) { this.state = 'air'; this.airKind = 'normal'; this.cutDone = true; this.pos.x += n.nx * 0.15; this.pos.z += n.nz * 0.15; this.lastGround = NEVER; this.t = 0; this.dropLock = 0.35; return; }
    // deslizar de lado ao longo da borda
    const sx = -n.nz, sz = n.nx;
    const side = w.x * sx + w.z * sz;
    if (Math.abs(side) > 0.3) {
      const nxp = this.pos.x + sx * side * 2 * dt, nzp = this.pos.z + sz * side * 2 * dt;
      if (this.hangC && this.game.world.surfaceAt(this.hangC, nxp - n.nx * (R + 0.1), nzp - n.nz * (R + 0.1), 0) !== null) { this.pos.x = nxp; this.pos.z = nzp; }
    }
  }
  stClimb(dt) {
    const n = this.hangN, c = this.hangC;
    const k = Math.min(1, this.t / 0.32);
    const from = this.climbFrom;
    this.pos.y = from.y + (c.top - from.y) * Math.min(1, k * 1.6);
    if (k > 0.5) { const kk = (k - 0.5) * 2; this.pos.x = from.x - n.nx * (R * 2 + 0.15) * kk; this.pos.z = from.z - n.nz * (R * 2 + 0.15) * kk; }
    if (k >= 1) { this.pos.y = c.top; this.state = 'ground'; this.ground = c; this.vel.set(0, 0, 0); }
  }
  tryPole(world) {
    if (this.poleLock > 0) return false;
    for (const p of world.poles) {
      const dx = this.pos.x - p.x, dz = this.pos.z - p.z;
      if (Math.hypot(dx, dz) < R + p.r + 0.15 && this.pos.y + 0.6 > p.y0 && this.pos.y < p.y1 - 0.5) {
        this.state = 'pole'; this.pole = p; this.poleAng = Math.atan2(dx, dz); this.vel.set(0, 0, 0); this.t = 0;
        this.game.emit('grab'); return true;
      }
    }
    return false;
  }
  stPole(dt, input, w) {
    const p = this.pole;
    const up = -input.move.y, side = input.move.x;
    this.pos.y = Math.min(p.y1 - 0.9, Math.max(p.y0, this.pos.y + up * 3 * dt));
    this.poleAng += side * 2.6 * dt;
    const d = R + p.r + 0.02;
    this.pos.x = p.x + Math.sin(this.poleAng) * d; this.pos.z = p.z + Math.cos(this.poleAng) * d;
    this.facing = this.poleAng + Math.PI;
    if (input.pressed.jump) {
      const ox = Math.sin(this.poleAng), oz = Math.cos(this.poleAng);
      this.vel.set(ox * 6.5, 12, oz * 6.5); this.facing = this.poleAng; this.state = 'air'; this.airKind = 'wall'; this.cutDone = true; this.poleLock = 0.4;
      this.game.emit('jump', { kind: 'pole' });
    } else if (input.pressed.crouch) { this.state = 'air'; this.airKind = 'normal'; this.poleLock = 0.5; }
    else if (this.pos.y <= p.y0 + 0.01 && up < 0 && this.game.world.groundBelow(this.pos.x, this.pos.z, this.pos.y + 0.1).y > this.pos.y - 0.2) { this.state = 'ground'; this.poleLock = 0.5; }
  }

  updateFly(dt, input, w, world) {
    const sp = input.held.crouch ? 4 : 14;
    this.vel.set(w.x * sp, (input.held.jump ? 1 : 0) * sp - (input.held.attack ? 1 : 0) * sp, w.z * sp);
    this.pos.addScaledVector(this.vel, dt);
    if (w.mag > 0.05) this.turnTo(Math.atan2(w.x, w.z), dt, 10);
    this.state = 'air'; this.updateVisual(dt);
  }

  // ---------- integração e colisão ----------
  integrate(dt, world, prev, water) {
    if (this.state === 'gp' && this.t < 0.26) { /* parado no ar girando */ }
    else if (this.state !== 'swim' && this.state !== 'climb') {
      const g = this.vel.y > 0 && (this.state === 'air' && !this.cutDone) ? G_UP : G_DOWN;
      if (!(this.state === 'ground' || this.state === 'crouch' || this.state === 'slide' || (this.state === 'attack' && this.ground))) this.vel.y -= g * dt;
      else this.vel.y = Math.min(this.vel.y, 0) - 1; // cola no chão
      if (water && this.pos.y < water.surface) { this.vel.x *= 0.96; this.vel.z *= 0.96; } // água rasa freia
      this.vel.y = Math.max(this.vel.y, this.state === 'gp' ? -30 : -MAX_FALL);
    }
    if (this.state === 'swim') {
      // fundo e superfície
    }
    const prevFeet = prev.y;
    // horizontal
    this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
    const wall = world.pushOutXZ(this.pos, this.pos.y, this.pos.y + H, prevFeet);
    if (wall) {
      const into = this.vel.x * wall.nx + this.vel.z * wall.nz;
      if (into < 0) {
        if ((this.state === 'air' || this.state === 'dive') && into < -2.0) { this.wall = wall; this.wallTick = this.tick; }
        this.vel.x -= wall.nx * into; this.vel.z -= wall.nz * into;
        if (this.state === 'dive' && into < -6) { this.state = 'hurt'; this.t = 0; this.vel.set(wall.nx * 3, 4, wall.nz * 3); this.game.emit('bonk'); }
      }
      if ((this.state === 'air' || this.state === 'swim') && !this.dropLock) this.wallForLedge = wall;
      // mandacaru e xique-xique espetam: machuca e joga o Tico para longe do espinho
      if (wall.c && wall.c.espinho && this.hurt(1, this.pos.x - wall.nx, this.pos.z - wall.nz)) this.game.emit('espinho');
    } else this.wallForLedge = null;
    // vertical
    const wasGround = this.state === 'ground' || this.state === 'crouch' || this.state === 'slide' || (this.state === 'attack' && this.ground);
    this.pos.y += this.vel.y * dt;
    if (this.vel.y > 0) {
      const ceil = world.ceilingAbove(this.pos.x, this.pos.z, prevFeet + H, this.pos.y + H);
      if (ceil !== null) { this.pos.y = ceil - H; this.vel.y = 0; this.cutDone = true; this.game.emit('bonk-head'); }
    }
    const snap = wasGround ? 0.42 : 0.02;
    const g = world.groundBelow(this.pos.x, this.pos.z, Math.max(prevFeet, this.pos.y) + (wasGround ? 0.34 : 0.06)); // degrau sobe andando
    if (this.vel.y <= 0.01 && g.c && g.y >= this.pos.y - snap) {
      const landing = !wasGround;
      if (landing && g.c.espinho && this.hurt(1, g.c.cx ?? this.pos.x, (g.c.cz ?? this.pos.z) - 0.01)) { this.game.emit('espinho'); return; }
      this.pos.y = g.y; this.ground = g.c; this.lastGround = this.tick;
      if (landing) this.land(g.c);
      else if (this.state === 'swim') { /* fundo da água */ }
    } else {
      if (this.state === 'swim') {
        if (g.c && this.pos.y < g.y) { this.pos.y = g.y; this.vel.y = Math.max(0, this.vel.y); }
      } else if (wasGround) { this.state = 'air'; this.airKind = 'fall'; this.cutDone = true; this.ground = null; }
      else this.ground = null;
    }
    if (this.state === 'swim' && g.c && g.y >= this.pos.y - 0.02) { this.pos.y = Math.max(this.pos.y, g.y); }
  }

  land(c) {
    const st = this.state;
    const impact = -this.vel.y;
    if (st === 'gp') { this.game.emit('gp-land', { pos: this.pos.clone(), c }); this.state = 'ground'; this.t = 0; this.stun = 0.18; this.vel.set(0, 0, 0); }
    else if (st === 'dive') { this.state = 'slide'; this.t = 0; this.game.emit('belly'); }
    else if (st === 'hurt') { this.state = 'ground'; this.vel.x *= 0.3; this.vel.z *= 0.3; }
    else if (st === 'dead') { this.vel.set(0, 0, 0); }
    else if (st === 'swim') { }
    else if (st === 'attack') { this.state = 'ground'; }
    else if (c && c.mola && st !== 'dead') {
      // cama elástica (guarda-sol, tambor): devolve o pulo, mais alto se segurar
      this.state = 'air'; this.airKind = 'mola'; this.cutDone = false; this.vel.y = c.mola; this.ground = null; this.lastGround = -1e9;
      this.game.emit('mola'); return;
    }
    else {
      this.state = 'ground';
      if (this.airKind === 'long' || this.airKind === 'back' || this.airKind === 'triple') { this.vel.x *= 0.35; this.vel.z *= 0.35; this.chain = 0; }
      this.lastLand = this.tick;
      if (this.chain < 0) this.chain = 0;
      this.game.emit('land', { impact });
    }
    this.vel.y = 0;
  }

  finish(dt, world, prev, special) {
    if (this.dropLock) { this.dropLock -= dt; if (this.dropLock <= 0) this.dropLock = 0; }
    if (this.poleLock > 0) this.poleLock -= dt;
    if (this.stun > 0) { this.stun -= dt; this.vel.x = 0; this.vel.z = 0; }
    if (!special && this.state === 'air') {
      if (this.wallForLedge && !this.dropLock) { this.wall = this.wallForLedge; if (this.tryLedge(world)) { this.updateVisual(dt); return; } }
      if (world.poles.length) this.tryPole(world);
    }
    // sair da água: nadando na superfície contra uma margem baixa, o Tico agarra a borda
    if (!special && this.state === 'swim' && this.wallForLedge && !this.dropLock) { this.wall = this.wallForLedge; this.tryLedge(world, 1.8); }
    if (this.pos.y < world.killY && this.state !== 'dead') { this.health = 0; this.state = 'dead'; this.t = 0; this.game.emit('die', { fell: true }); }
    this.updateVisual(dt);
  }

  // ---------- animação procedural ----------
  updateVisual(dt) {
    const r = this.root, st = this.state;
    r.position.copy(this.pos);
    r.rotation.y = this.facing;
    const hs = Math.hypot(this.vel.x, this.vel.z);
    this.animPhase = (this.animPhase || 0) + hs * dt * 2.3;
    const ph = this.animPhase;
    let legA = 0, armA = 0, bodyX = 0, bodyZ = 0, hipY = 0.52, spinX = 0, spinY = 0, armOut = 0, crouchK = 0;
    this.body.rotation.set(0, 0, 0); this.body.position.set(0, 0, 0);
    if (st === 'ground' || st === 'attack' && this.ground) {
      const k = Math.min(1, hs / RUN);
      legA = Math.sin(ph) * 0.9 * k; armA = -legA * 0.8;
      bodyX = 0.18 * k; hipY = 0.52 + Math.abs(Math.cos(ph)) * 0.05 * k;
      if (hs < 0.2) { hipY = 0.52 + Math.sin(this.t * 2.4) * 0.012; armOut = 0.08; }
    } else if (st === 'crouch') { crouchK = 1; legA = Math.sin(ph) * 0.3; }
    else if (st === 'air') {
      if (this.airKind === 'triple') spinX = Math.min(1, this.t / 0.7) * Math.PI * 2;
      else if (this.airKind === 'back') spinX = -Math.min(1, this.t / 0.75) * Math.PI * 2;
      else if (this.airKind === 'double') { spinY = Math.min(1, this.t / 0.45) * Math.PI * 2; }
      else if (this.airKind === 'long') { bodyX = 0.9; legA = -0.6; armA = -1.4; }
      if (this.airKind !== 'long') { legA = this.vel.y > 0 ? 0.7 : -0.25; armA = this.vel.y > 0 ? -2.4 : -1.6; armOut = 0.4; }
      if (this.power.pipa > 0 && this.vel.y < 0) { armA = -3.0; }
    } else if (st === 'gp') { spinX = Math.min(1, this.t / 0.26) * Math.PI * 2; crouchK = 0.7; }
    else if (st === 'dive' || st === 'slide') { bodyX = Math.PI / 2 - 0.1; hipY = st === 'slide' ? 0.22 : 0.4; armA = -2.9; legA = 0.1; }
    else if (st === 'swim') { bodyX = 1.2; legA = Math.sin(this.t * 9) * 0.5; armA = Math.sin(this.t * 4.5) * 1.6 - 1.6; hipY = 0.65; }
    else if (st === 'hang') { armA = -3.0; hipY = 0.52; legA = Math.sin(this.t * 3) * 0.15; }
    else if (st === 'climb') { armA = -2.2; legA = 1.0; bodyX = 0.5; }
    else if (st === 'pole') { armA = -2.6; legA = 0.8; bodyX = 0.1; }
    else if (st === 'hurt') { bodyX = -0.5; armA = -1; armOut = 1; }
    else if (st === 'dead') { bodyZ = Math.min(1, this.t) * 1.4; }

    let armRx = armA, armLx = armA * (st === 'ground' ? -1 : 1);
    let legRx = legA, legLx = -legA;
    if (st === 'attack') {
      const p = this.attackT / [0.3, 0.34, 0.42][this.combo];
      if (this.combo === 0) { spinY = p * Math.PI * 2; legRx = -1.4 * Math.sin(p * Math.PI); armOut = 1.2; }
      else if (this.combo === 1) { spinY = -p * Math.PI * 2; legLx = -1.6 * Math.sin(p * Math.PI); armOut = 1.0; bodyZ = 0.4 * Math.sin(p * Math.PI); }
      else { crouchK = 0.9; spinY = p * Math.PI * 2; legRx = -1.5; armOut = 0.6; armRx = -0.5; armLx = -0.5; }
    }
    if (crouchK) { hipY -= 0.2 * crouchK; legRx += 1.2 * crouchK; legLx += 1.2 * crouchK; this.legL.rotation.x = legLx; bodyX += 0.25 * crouchK; }
    this.hip.position.y = hipY;
    this.body.rotation.x = 0;
    this.hip.rotation.set(bodyX + spinX, spinY, bodyZ);
    if (spinX) this.hip.position.y = hipY + 0.25 * Math.sin(spinX / 2) ** 2;
    this.legL.rotation.x = legLx; this.legR.rotation.x = legRx;
    this.legL.rotation.z = 0; this.legR.rotation.z = 0;
    this.armL.rotation.x = armLx; this.armR.rotation.x = armRx;
    this.armL.rotation.z = -armOut; this.armR.rotation.z = armOut;
    if (crouchK) { this.legL.rotation.x = -1.1 * crouchK; this.legR.rotation.x = -1.1 * crouchK; }
    // Juba balança
    this.juba.rotation.z = Math.sin(this.t * 3) * 0.1 - bodyZ * 0.5;
    this.jubaTail.rotation.z = Math.sin(this.t * 5) * 0.4;
    this.juba.visible = st !== 'swim';
    this.cap.visible = !this.capStolen;
    // piscar quando invulnerável
    r.visible = !(this.invuln > 0 && this.state !== 'dead' && Math.floor(this.invuln * 14) % 2 === 0) || this.power.berimbau > 0;
    this.aura.material.opacity = this.power.berimbau > 0 ? 0.22 + 0.1 * Math.sin(this.t * 20) : 0;
    this.kite.visible = this.power.pipa > 0 && this.state === 'air' && this.vel.y < 0;
    // sombra no chão
    const gb = this.game.world.groundBelow(this.pos.x, this.pos.z, this.pos.y + 0.05, 0.05);
    if (gb.c) { this.blob.visible = true; this.blob.position.set(this.pos.x, gb.y + 0.03, this.pos.z); const hgt = this.pos.y - gb.y; const s = Math.max(0.35, 1 - hgt * 0.08); this.blob.scale.set(s, s, s); }
    else this.blob.visible = false;
  }

  setFitaGlow(k) { this.mats.fita.emissive.setRGB(k * 1.0, k * 0.8, k * 0.2); this.fita.scale.setScalar(1 + k * 0.6); }
}
