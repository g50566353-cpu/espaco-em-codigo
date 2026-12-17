// Câmera orbital em terceira pessoa com colisão, recentrar, 3 distâncias e zonas de câmera fixa.
import * as THREE from 'three';

const DISTS = [5.2, 8, 12];

export class CameraRig {
  constructor(camera) {
    this.cam = camera;
    this.yaw = 0; this.pitch = 0.32; this.zoom = 1;
    this.target = new THREE.Vector3();
    this.dist = DISTS[1];
    this.idle = 0; this.recentering = 0;
    this.zones = [];
    this.fixedBlend = 0;
    this.fixedPos = new THREE.Vector3();
  }
  snap(player) {
    this.target.set(player.pos.x, player.pos.y + 1.1, player.pos.z);
    this.yaw = player.facing + Math.PI; this.pitch = 0.32; this.dist = DISTS[this.zoom];
    this.update(0, { cam: { x: 0, y: 0 }, pressed: {}, held: {} }, player, null, true);
  }
  update(dt, input, player, world, instant = false) {
    const p = player.pos;
    // alvo segue com suavidade (mais rápido na vertical quando cai)
    const ty = p.y + 1.1;
    const kx = instant ? 1 : 1 - Math.exp(-dt * 12);
    const ky = instant ? 1 : 1 - Math.exp(-dt * (player.ground ? 8 : 4));
    this.target.x += (p.x - this.target.x) * kx;
    this.target.z += (p.z - this.target.z) * kx;
    this.target.y += (ty - this.target.y) * ky;

    if (input.pressed.zoom) this.zoom = (this.zoom + 1) % 3;
    if (input.pressed.recenter) this.recentering = 0.35;
    const manual = Math.abs(input.cam.x) + Math.abs(input.cam.y) > 0.0001;
    this.yaw -= input.cam.x;
    this.pitch = Math.min(1.25, Math.max(-0.35, this.pitch + input.cam.y));
    if (manual) this.idle = 0; else this.idle += dt;
    const behind = player.facing + Math.PI;
    let dyaw = behind - this.yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2; while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    if (this.recentering > 0) {
      this.recentering -= dt; this.yaw += dyaw * Math.min(1, dt * 12); this.pitch += (0.32 - this.pitch) * Math.min(1, dt * 8);
    } else if (this.idle > 1.2 && player.state !== 'swim') {
      // segue de leve as costas do jogador quando ele corre e ninguém mexe na câmera
      const hs = Math.hypot(player.vel.x, player.vel.z);
      if (hs > 2 && Math.abs(dyaw) < 2.6) this.yaw += dyaw * Math.min(1, dt * 0.7 * (hs / 7));
    }
    const want = DISTS[this.zoom];
    // direção da câmera
    const cp = Math.cos(this.pitch);
    const dir = new THREE.Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    let d = want;
    if (world) {
      const hit = world.raycast(this.target, dir, want + 0.4);
      d = Math.max(1.2, Math.min(want, hit - 0.35));
    }
    // aproxima rápido, afasta devagar (não pula de um lado para o outro)
    this.dist += (d - this.dist) * (d < this.dist ? 1 : Math.min(1, dt * 3));
    if (instant) this.dist = d;
    const pos = this.target.clone().addScaledVector(dir, this.dist);
    if (pos.y < this.target.y - 2.5) pos.y = this.target.y - 2.5;

    // câmera fixa (salas fechadas e chefes)
    let zone = null;
    for (const z of this.zones) if (p.x > z.min[0] && p.x < z.max[0] && p.z > z.min[2] && p.z < z.max[2] && p.y > z.min[1] && p.y < z.max[1]) zone = z;
    const fb = zone ? 1 : 0;
    this.fixedBlend += (fb - this.fixedBlend) * (instant ? 1 : Math.min(1, dt * 3));
    if (zone) this.fixedPos.set(...zone.pos);
    if (this.fixedBlend > 0.001) pos.lerp(this.fixedPos, this.fixedBlend);
    this.cam.position.copy(pos);
    this.cam.lookAt(this.target);
  }
  // yaw usado para converter a entrada em direção no mundo
  get moveYaw() {
    if (this.fixedBlend > 0.5) {
      const v = new THREE.Vector3(); this.cam.getWorldDirection(v);
      return Math.atan2(-v.x, -v.z);
    }
    return this.yaw;
  }
}
