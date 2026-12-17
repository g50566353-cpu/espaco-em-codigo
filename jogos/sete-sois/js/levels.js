// Monta uma fase a partir do JSON: geometria, colisores, coletáveis, inimigos, NPCs e missões.
import * as THREE from 'three';
import { lambert, worldUVBox, makeRaio, makeCoin, makeFita, makeCocar, makePower, tree, TEX } from './art.js';
import { makeEnemy } from './enemies.js';
import { addWind, addWaterShader, addRim } from './gfx.js';
import { R } from './physics.js';

// nome curto do rival de corrida, com artigo ("o Curupira", "o Kaique")
const rivalNome = n => (n.o && n.o.curto) || ('o ' + (n.nome || 'rival').split(',')[0]);
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);

// junta várias peças (geometria + matriz + cor) numa geometria só, com a cor nos vértices
function mergeColored(parts) {
  const pos = [], nor = [], col = [], idx = []; let off = 0; const c = new THREE.Color();
  for (const { geo, m4, c: cor } of parts) {
    geo.applyMatrix4(m4);
    const P = geo.attributes.position.array, N = geo.attributes.normal.array, n = P.length / 3; c.set(cor);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < n; i++) col.push(c.r, c.g, c.b);
    if (geo.index) for (const k of geo.index.array) idx.push(k + off); else for (let i = 0; i < n; i++) idx.push(i + off);
    off += n; geo.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

export class Levels {
  constructor(game) {
    this.game = game;
    this.group = null;
    this.items = []; this.enemies = []; this.npcs = []; this.movers = []; this.panels = []; this.lilies = []; this.crates = []; this.decor = []; this.triggers = []; this.redemoinhos = [];
    this.colorMats = [];
  }

  async load(name) {
    const r = await fetch(`fases/${name}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error('Fase não encontrada: ' + name);
    return r.json();
  }

  clear() {
    this.timer = null; this.finishMark = null; this.boss = null;
    const g = this.game;
    // libera geometrias, materiais e texturas da fase e dos inimigos (antes só as geometrias do grupo:
    // a memória da placa de vídeo crescia a cada troca de fase). Material ou textura compartilhado
    // que voltar a ser usado é reenviado à placa sozinho pelo three.js.
    const free = root => root.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.isInstancedMesh) o.dispose();
      for (const m of [].concat(o.material || [])) { for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } m.dispose(); }
    });
    if (this.group) { g.scene.remove(this.group); free(this.group); }
    for (const e of this.enemies) { g.scene.remove(e.root); free(e.root); if (e.ringM) { g.scene.remove(e.ringM); free(e.ringM); } if (e.extra) { g.scene.remove(e.extra); free(e.extra); } }
    this.items = []; this.enemies = []; this.npcs = []; this.movers = []; this.panels = []; this.lilies = []; this.crates = []; this.triggers = []; this.redemoinhos = []; this.colorMats = []; this.anim = []; this.tufos = []; this.decorCols = [];
    g.world.clear(); g.cam.zones = [];
  }

  build(data, saveLevel, mission) {
    const g = this.game, W = g.world;
    this.clear();
    this.data = data; this.mission = mission;
    const grp = new THREE.Group(); this.group = grp; g.scene.add(grp);
    g.scene.background = new THREE.Color(data.neblina || data.ceu || '#8fd3ff'); if (g.sky) g.sky.setColors(data.ceu || '#8fd3ff', data.neblina || data.ceu || '#bfe4ff');
    g.scene.fog = new THREE.Fog(data.neblina || data.ceu || '#8fd3ff', data.fogNear || 40, data.fogFar || 140);
    g.sun.color.set(data.sol || '#fff4d6'); if (g.sky.setSun) g.sky.setSun(data.sol || '#fff4d6'); g.hemi.color.set(data.ceu || '#8fd3ff'); g.hemi.groundColor.set(data.chaoLuz || '#6b5a3a');
    W.killY = data.killY ?? -25;
    const coll = saveLevel || [];
    this.got = coll;
    this.coinCount = 0; this.fitas = 0; this.raioTaken = false;
    this.flags = {};
    const add = (o) => { grp.add(o); return o; };
    const track = (mat) => { this.colorMats.push({ m: mat, base: mat.color.clone() }); return mat; };
    const decor = [];
    // depois de vencer a Cuca o casarão ganha festa (objetos 'soZerou') e os moradores falam outra coisa ('falaZerou')
    this.zerou = !!(g.save && g.save.data && g.save.data.zerou);

    for (const o of data.objetos) {
      const t = o.t;
      if (o.soZerou && !this.zerou) continue;
      if (t === 'box' && o.semColisao && !o.tex && !o.transp && !o.invis) {
        // enfeite sem colisão: vai para uma malha só no fim (cada um sozinho era uma chamada de desenho)
        const [w, h, d] = o.s || [1, 1, 1];
        decor.push({ geo: new THREE.BoxGeometry(w, h, d), p: o.p, yaw: o.yaw || 0, c: o.c || '#cccccc', sombra: !o.noShadow });
        continue;
      }
      if (t === 'box' && !o.semColisao && !o.tex && !o.transp && !o.invis && o.porta === undefined && !o.grade && !o.mola && !o.espinho) {
        // caixa sólida lisa (casas, muros): o colisor fica, o desenho vai para a malha juntada
        const [x, y, z] = o.p, [w, h, d] = o.s || [1, 1, 1];
        W.addBox(x, y, z, w, h, d, o.yaw || 0, { noCam: !!o.noCam });
        decor.push({ geo: new THREE.BoxGeometry(w, h, d), p: o.p, yaw: o.yaw || 0, c: o.c || '#cccccc', sombra: !o.noShadow });
        continue;
      }
      if (t === 'cyl' && o.semColisao && !o.tex && !o.invis) {
        const [x, y0, z] = o.p;
        decor.push({ geo: new THREE.CylinderGeometry(o.rTop ?? o.r, o.r, o.h, o.lados || 12), p: [x, y0 + o.h / 2, z], yaw: 0, c: o.c || '#bbbbbb', sombra: true });
        continue;
      }
      if (t === 'box' || t === 'mover' || t === 'crate') {
        const [x, y, z] = o.p, [w, h, d] = o.s || [1, 1, 1];
        const geo = new THREE.BoxGeometry(w, h, d); worldUVBox(geo, w, h, d, o.tile || 2);
        const mat = track(lambert(o.c || '#cccccc', o.tex));
        if (o.transp) { mat.transparent = true; mat.opacity = o.transp; }
        const mesh = add(new THREE.Mesh(geo, mat)); mesh.position.set(x, y, z); mesh.rotation.y = o.yaw || 0;
        mesh.castShadow = !o.noShadow; mesh.receiveShadow = true;
        if (o.invis) mesh.visible = false;
        if (o.semColisao) continue;
        const c = W.addBox(x, y, z, w, h, d, o.yaw || 0, { ghost: !!o.grade, grade: !!o.grade, noCam: !!o.noCam, porta: o.porta, mola: o.mola, espinho: !!o.espinho });
        c.mesh = mesh;
        if (o.grade) { c.ghost = false; c.grade = true; }
        if (t === 'mover' && o.cabine) this.addCabine(mesh, w, h, d, o.cabine);
        if (t === 'mover' && o.trio) this.addTrio(mesh, w, h, d, o.trio);
        if (t === 'mover') this.movers.push({ c, mesh, path: o.path, speed: o.vel || 2, wait: o.espera || 0.6, i: 0, t: 0, waitT: 0, pos: new THREE.Vector3(x, y, z), rot: o.gira || 0 });
        if (t === 'crate') { c.crate = true; c.mark = o.marca; this.crates.push({ c, mesh, o }); if (o.marca) { const s = add(new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.07, 4, 12), new THREE.MeshBasicMaterial({ color: 0xffd23f }))); s.rotation.x = Math.PI / 2; s.position.set(x, y + h / 2 + 0.02, z); c.markMesh = s; } }
      } else if (t === 'ramp') {
        const [x, y, z] = o.p, [w, h, d] = o.s;
        const shape = new THREE.Shape(); shape.moveTo(-d / 2, 0); shape.lineTo(d / 2, 0); shape.lineTo(d / 2, h); shape.lineTo(-d / 2, 0);
        const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
        geo.translate(0, 0, -w / 2); geo.rotateY(-Math.PI / 2);
        const mat = track(lambert(o.c || '#bbbbbb', o.tex));
        const mesh = add(new THREE.Mesh(geo, mat)); mesh.position.set(x, y, z); mesh.rotation.y = o.yaw || 0; mesh.castShadow = true; mesh.receiveShadow = true;
        W.addRamp(x, y, z, w, h, d, o.yaw || 0);
      } else if (t === 'cyl') {
        const [x, y0, z] = o.p; const r = o.r, h = o.h;
        const mat = track(lambert(o.c || '#bbbbbb', o.tex));
        if (mat.map) { mat.map = mat.map.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(Math.max(1, Math.round(Math.PI * r / (o.tile || 1.5))), Math.max(1, h / (o.tile || 1.5))); }
        const mesh = add(new THREE.Mesh(new THREE.CylinderGeometry(o.rTop ?? r, r, h, o.lados || 12), mat)); mesh.position.set(x, y0 + h / 2, z); mesh.castShadow = true; mesh.receiveShadow = true; if (o.invis) mesh.visible = false;
        if (!o.semColisao) { const c = W.addCyl(x, y0, z, (o.rTop ?? r) < r ? o.rTop + (r - o.rTop) * 0.3 : r, y0 + h, { mola: o.mola }); c.mesh = mesh; if (o.lily) { c.lily = true; this.lilies.push({ c, mesh, base: y0, h }); } }
      } else if (t === 'arvore') {
        const [x, y, z] = o.p; const h = o.h || 6, kind = o.tipo || 'arvore';
        const tg = add(tree(kind, h, new THREE.Color(o.folha || '#2f9e44').getHex())); tg.position.set(x, y, z); tg.rotation.y = o.yaw || (x * 7 + z) % 6;
        tg.traverse(m => { if (m.material) track(m.material); });
        const r = kind === 'sumauma' ? 1.25 : kind === 'palmeira' ? 0.25 : 0.4;
        W.addCyl(x, y, z, r, y + h);
        if (o.copa) W.addCyl(x, y + h - 0.2, z, o.copa, y + h + 0.6, { noCam: true });
      } else if (t === 'agua') {
        // 'invis': só a física (zona de correnteza); 'semFisica': só o desenho (um plano grande cobrindo várias zonas)
        const [x0, z0] = o.a, [x1, z1] = o.b;
        if (!o.semFisica) W.addWater(x0, z0, x1, z1, o.fundo ?? (o.y - 8), o.y, { corrente: o.corrente });
        if (o.invis) continue;
        const mat = new THREE.MeshPhongMaterial({ color: new THREE.Color(o.c || '#2b8fd6'), specular: 0xcfe8ff, shininess: 70, transparent: true, opacity: 0.78, map: TEX.agua(), depthWrite: false });
        mat.map = mat.map.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(Math.abs(x1 - x0) / 6, Math.abs(z1 - z0) / 6);
        track(mat); addWaterShader(mat);
        const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0)), mat));
        mesh.rotation.x = -Math.PI / 2; mesh.position.set((x0 + x1) / 2, o.y, (z0 + z1) / 2); mesh.renderOrder = 2;
        this.anim.push({ water: mat });
      } else if (t === 'poste' || t === 'cipo') {
        const [x, y0, z] = o.p, h = o.h;
        const mat = track(lambert(t === 'cipo' ? '#3f7d20' : '#8b5e34'));
        const mesh = add(new THREE.Mesh(new THREE.CylinderGeometry(t === 'cipo' ? 0.07 : 0.12, t === 'cipo' ? 0.07 : 0.12, h, 6), mat)); mesh.position.set(x, y0 + h / 2, z);
        if (t === 'cipo') for (let i = 0; i < h; i += 0.8) { const l = add(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 3), track(lambert('#4caf50')))); l.position.set(x + 0.08, y0 + i, z); l.rotation.z = 1; }
        W.addPole(x, z, y0, y0 + h, 0.12);
      } else if (t === 'moeda') this.addCoin(o.p, o.v || 1, o.id);
      else if (t === 'anelMoedas') { for (let i = 0; i < o.n; i++) { const a = i / o.n * Math.PI * 2; this.addCoin([o.p[0] + Math.cos(a) * o.r, o.p[1], o.p[2] + Math.sin(a) * o.r], o.v || 1); } }
      else if (t === 'linhaMoedas') { for (let i = 0; i < o.n; i++) { const k = o.n === 1 ? 0 : i / (o.n - 1); this.addCoin([o.a[0] + (o.b[0] - o.a[0]) * k, o.a[1] + (o.b[1] - o.a[1]) * k, o.a[2] + (o.b[2] - o.a[2]) * k], o.v || 1); } }
      else if (t === 'fita') { const m = makeFita(); m.position.set(...o.p); add(m); this.items.push({ type: 'fita', mesh: m, pos: new THREE.Vector3(...o.p), r: 0.8 }); }
      else if (t === 'raio') this.addRaio(o);
      else if (t === 'cocar') { const m = makeCocar(); m.position.set(...o.p); add(m); this.items.push({ type: 'vida', mesh: m, pos: new THREE.Vector3(...o.p), r: 0.8 }); }
      else if (t === 'poder') { const m = makePower(o.tipo); m.position.set(...o.p); add(m); this.items.push({ type: 'poder', kind: o.tipo, mesh: m, pos: new THREE.Vector3(...o.p), r: 0.9, respawn: 12, base: o }); }
      else if (t === 'inimigo') { const e = makeEnemy(g, o); if (e) { addRim(e.root, 0.4, 0xffe0c0); this.enemies.push(e); if (e.boss) { this.boss = e; e.onDie = () => this.flag('chefe'); } } }
      else if (t === 'npc') this.addNPC(o);
      else if (t === 'painel') this.addPanel(o);
      else if (t === 'gatilho') this.triggers.push({ ...o, min: o.p.map((v, i) => v - o.s[i] / 2), max: o.p.map((v, i) => v + o.s[i] / 2) });
      else if (t === 'camzona') g.cam.zones.push(o);
      else if (t === 'placa') this.addSign(o);
      else if (t === 'casa') this.addHouse(o, track);
      else if (t === 'flor') decor.push({ geo: new THREE.IcosahedronGeometry(o.r || 0.3, 0), p: o.p, yaw: 0, c: o.c || '#ff4fa3', sombra: false });
      else if (t === 'pedra') { const m = add(new THREE.Mesh(new THREE.DodecahedronGeometry(o.r || 1, 0), track(lambert(o.c || '#8d8d8d')))); m.position.set(...o.p); m.castShadow = true; if (!o.semColisao) W.addCyl(o.p[0], o.p[1] - (o.r || 1), o.p[2], (o.r || 1) * 0.85, o.p[1] + (o.r || 1) * 0.75); }
      else if (t === 'cachoeira') this.addFall(o, track);
      else if (t === 'guardasol') this.addGuardasol(o, track);
      else if (t === 'cabo') { const a = new THREE.Vector3(...o.a), b = new THREE.Vector3(...o.b); const len = a.distanceTo(b); decor.push({ geo: new THREE.CylinderGeometry(0.04, 0.04, len, 4), m4: new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()), new THREE.Vector3(1, 1, 1)), c: '#222222', sombra: false }); }
      else if (t === 'nuvem') {
        // nuvem fofa: bolotas brancas que se sobrepõem, base achatada
        const r = o.r || 3, cg = new THREE.Group(); cg.position.set(...o.p); add(cg);
        const cm = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xdde8f5, emissiveIntensity: 0.35, flatShading: true });
        const seed = Math.abs(o.p[0] * 7 + o.p[2] * 13);
        for (let i = 0; i < 6; i++) {
          const a = (seed + i * 2.1) % 6.28, d = i ? r * (0.55 + (i % 3) * 0.2) : 0, rr = r * (i ? 0.55 + ((seed + i) % 4) * 0.08 : 0.85);
          const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), cm);
          b.position.set(Math.cos(a) * d * 1.4, i ? rr * 0.15 : rr * 0.25, Math.sin(a) * d * 0.7); b.scale.y = 0.7; cg.add(b);
        }
        this.anim.push({ cloud: cg, x0: o.p[0], sp: 0.3 + (seed % 5) * 0.08 });
      }
      else if (t === 'morro') this.addMorro(o, track);
      else if (t === 'mandacaru' || t === 'xiquexique') this.addCacto(o, decor);
      else if (t === 'redemoinho') this.addRedemoinho(o);
      else if (t === 'bandeirinhas') this.addBandeirinhas(o, decor);
      else if (t === 'fogueira') this.addFogueira(o);
    }
    this.addTufos(data, W);
    this.addDecor(decor);
    this.spawn = data.inicio; this.spawnYaw = data.inicioYaw || 0;
    if (mission && data.missoes) { const ms = data.missoes[mission - 1]; if (ms && ms.inicio) { this.spawn = ms.inicio; this.spawnYaw = ms.inicioYaw || 0; } }
    // raio da missão ativa ganha destaque; raios coletados ficam translúcidos (SM64 permite pegar de novo)
    return this;
  }

  addHouse(o, track) {
    // casa de palafita / taipa: piso, paredes e telhado de palha
    const W = this.game.world, g = this.group;
    const [x, y, z] = o.p, w = o.w || 4, d = o.d || 4, h = o.h || 2.6, yaw = o.yaw || 0;
    const wall = track(lambert(o.parede || '#c79a63', 'madeira')), roof = track(lambert(o.telhado || '#d9b45a', 'folha'));
    const piv = new THREE.Group(); piv.position.set(x, y, z); piv.rotation.y = yaw; g.add(piv);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wall); body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; piv.add(body);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.05), new THREE.MeshLambertMaterial({ color: 0x3b2414 })); door.position.set(0, 0.8, d / 2 + 0.03); piv.add(door);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.82, 1.6, 4), roof); rf.position.y = h + 0.8; rf.rotation.y = Math.PI / 4; rf.castShadow = true; piv.add(rf);
    W.addBox(x, y + h / 2, z, w, h, d, yaw);
    W.addBox(x, y + h + 0.35, z, w * 0.9, 0.7, d * 0.9, yaw, { noCam: true }); // dá para subir no telhado
    if (o.palafita) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 2, 0.3, d + 2), wall); deck.position.y = -0.15; deck.receiveShadow = true; piv.add(deck);
      W.addBox(x, y - 0.15, z, w + 2, 0.3, d + 2, yaw);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, o.palafita, 5), wall); st.position.set(sx * (w / 2 + 0.8), -o.palafita / 2, sz * (d / 2 + 0.8)); piv.add(st); }
    }
  }
  addDecor(list) {
    // junta os enfeites numa malha por tipo de sombra, com a cor de cada peça nos vértices
    this.decorCols = [];
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    for (const sombra of [true, false]) {
      const parts = list.filter(e => e.sombra === sombra); if (!parts.length) continue;
      const geo = mergeColored(parts.map(e => ({ geo: e.geo, c: e.c, m4: e.m4 || new THREE.Matrix4().compose(new THREE.Vector3(...e.p), q.setFromAxisAngle(up, e.yaw), one) })));
      const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
      mesh.castShadow = sombra; mesh.receiveShadow = true; this.group.add(mesh);
      this.decorCols.push({ attr: geo.attributes.color, base: Float32Array.from(geo.attributes.color.array) });
    }
  }
  addCabine(mesh, w, h, d, cor) {
    // bondinho: piso com colisão, estrutura e teto só de enfeite (o Tico anda dentro)
    const red = new THREE.MeshLambertMaterial({ color: new THREE.Color(cor), flatShading: true });
    const glass = new THREE.MeshLambertMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.25, depthWrite: false });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.2, 0.15), red); p.position.set(sx * (w / 2 - 0.1), h / 2 + 1.1, sz * (d / 2 - 0.1)); mesh.add(p); }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.25, d + 0.2), red); roof.position.y = h / 2 + 2.3; mesh.add(roof);
    for (const sz of [-1, 1]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.2), glass); g.position.set(0, h / 2 + 1.5, sz * d / 2); mesh.add(g); }
    const hang = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), new THREE.MeshLambertMaterial({ color: 0x333333 })); hang.position.y = h / 2 + 3.05; mesh.add(hang);
  }
  addTrio(mesh, w, h, d, cores) {
    // trio elétrico: o colisor é só a caixa do caminhão (o topo é o palco); o resto é enfeite preso nela,
    // juntado em duas malhas (as peças sozinhas davam umas 90 chamadas de desenho)
    const lam = [], luz = [], one = new THREE.Vector3(1, 1, 1), q = new THREE.Quaternion();
    const put = (list, geo, c, x, y, z, rx = 0, ry = 0) => list.push({ geo, c, m4: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.setFromEuler(new THREE.Euler(rx, ry, 0)), one) });
    // caixas de som nas laterais, embaixo do palco
    const nx = Math.max(1, Math.floor((w - 0.6) / 1.1));
    for (const sz of [-1, 1]) for (let i = 0; i < nx; i++) {
      const x = -w / 2 + 0.85 + i * ((w - 1.7) / Math.max(1, nx - 1));
      for (const y of [-0.35, 0.55]) {
        put(lam, new THREE.BoxGeometry(0.95, 0.85, 0.08), '#111111', x, y, sz * (d / 2 + 0.04));
        put(lam, new THREE.CircleGeometry(0.3, 12), '#9ca3af', x, y, sz * (d / 2 + 0.09), 0, sz < 0 ? Math.PI : 0);
      }
    }
    // faixa de luzes coloridas na borda do palco
    for (const sz of [-1, 1]) for (let i = 0; i < Math.floor(w / 0.5); i++) put(luz, new THREE.BoxGeometry(0.3, 0.14, 0.06), cores[i % cores.length], -w / 2 + 0.25 + i * 0.5, h / 2 - 0.12, sz * (d / 2 + 0.05));
    // rodas e a cabine do motorista na frente
    for (const sz of [-1, 1]) for (const fx of [-0.36, 0, 0.36]) put(lam, new THREE.CylinderGeometry(0.45, 0.45, 0.3, 10), '#111111', fx * w, -h / 2 + 0.43, sz * (d / 2 + 0.12), Math.PI / 2);
    put(lam, new THREE.BoxGeometry(1.6, 1.7, d * 0.9), cores[0], w / 2 + 0.8, -h / 2 + 0.95, 0);
    put(lam, new THREE.BoxGeometry(0.06, 0.7, d * 0.7), '#bfe6ff', w / 2 + 1.61, -h / 2 + 1.35, 0);
    put(lam, new THREE.BoxGeometry(w, 0.1, d), '#4b5563', 0, h / 2 + 0.01, 0);
    mesh.add(new THREE.Mesh(mergeColored(lam), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
    mesh.add(new THREE.Mesh(mergeColored(luz), new THREE.MeshBasicMaterial({ vertexColors: true })));
  }
  addGuardasol(o, track) {
    // guarda-sol de praia: a lona é uma cama elástica
    const [x, y, z] = o.p, h = o.h || 2.4, r = o.r || 1.4;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 5), track(lambert('#eeeeee'))); pole.position.set(x, y + h / 2, z); this.group.add(pole);
    const cols = o.cores || ['#ef4444', '#ffffff'];
    for (let i = 0; i < 8; i++) {
      const seg = new THREE.Mesh(new THREE.ConeGeometry(r, 0.6, 8, 1, false, i / 8 * Math.PI * 2, Math.PI / 4), track(lambert(cols[i % cols.length])));
      seg.position.set(x, y + h, z); seg.castShadow = true; this.group.add(seg);
    }
    this.game.world.addCyl(x, y + h - 0.3, z, r * 0.9, y + h + 0.15, { mola: o.mola ?? 15, noCam: true });
  }
  addCacto(o, decor) {
    // mandacaru (tronco alto com braços que sobem) e xique-xique (moita baixa de gomos): tudo na malha juntada; o colisor espeta
    const [x, y, z] = o.p, W = this.game.world, verde = o.c || '#4d7c3a', claro = '#6b9a4a';
    const ped = (geo, px, py, pz, yaw = 0, c = verde) => decor.push({ geo, p: [px, py, pz], yaw, c, sombra: true });
    if (o.t === 'mandacaru') {
      const h = o.h || 4, yaw0 = o.yaw ?? ((x * 3.7 + z * 1.3) % 6.28);
      ped(new THREE.CylinderGeometry(0.28, 0.36, h, 8), x, y + h / 2, z);
      ped(new THREE.SphereGeometry(0.28, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), x, y + h, z);
      const bracos = o.bracos ?? 2;
      for (let i = 0; i < bracos; i++) {
        const a = yaw0 + i * (Math.PI * 2 / bracos) + (i % 2 ? 0.4 : 0), ca = Math.sin(a), sa = Math.cos(a);
        const by = y + h * (0.38 + (i % 2) * 0.14), bh = h * (0.42 - (i % 2) * 0.08);
        ped(new THREE.BoxGeometry(0.62, 0.38, 0.38), x + ca * 0.5, by, z + sa * 0.5, a + Math.PI / 2);
        ped(new THREE.CylinderGeometry(0.2, 0.24, bh, 7), x + ca * 0.82, by + bh / 2 - 0.1, z + sa * 0.82);
        ped(new THREE.SphereGeometry(0.2, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), x + ca * 0.82, by + bh - 0.1, z + sa * 0.82);
      }
      if (o.flor) ped(new THREE.IcosahedronGeometry(0.16, 0), x, y + h + 0.22, z, 0, '#f5f5f4');
      W.addCyl(x, y, z, 0.42, y + h + 0.2, { espinho: true });
    } else {
      const n = o.n || 5, r = o.r || 0.7;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + x, rr = i ? r * 0.55 : 0, hh = (o.h || 1.1) * (i ? 0.6 + (i % 3) * 0.15 : 1);
        ped(new THREE.CylinderGeometry(0.15, 0.18, hh, 6), x + Math.cos(a) * rr, y + hh / 2, z + Math.sin(a) * rr, 0, i % 2 ? claro : verde);
      }
      W.addCyl(x, y, z, r, y + (o.h || 1.1), { espinho: true });
    }
  }
  addRedemoinho(o) {
    // redemoinho de poeira: coluna que gira e leva o Tico para cima ('sobe' m/s enquanto ele estiver dentro)
    const [x, y, z] = o.p, h = o.h || 8, r = o.r || 1.3, grp = new THREE.Group(); grp.position.set(x, y, z); this.group.add(grp);
    const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(o.c || '#d9b77a'), transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, flatShading: true });
    const n = Math.max(4, Math.round(h / 1.6)), aneis = [];
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), rb = r * (0.45 + k * 0.75), rt = r * (0.5 + (k + 1 / n) * 0.75), hh = h / n;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, hh * 1.05, 9, 1, true), mat); m.position.y = hh * (i + 0.5); grp.add(m); aneis.push(m);
    }
    this.redemoinhos.push({ x, y, z, r, h, sobe: o.sobe || 9, saida: o.saida, grp, aneis, dentro: false, t: Math.random() * 6 });
  }
  addBandeirinhas(o, decor) {
    // varal de bandeirinhas de festa: um cordão e triângulos coloridos pendurados (só desenho)
    const a = new THREE.Vector3(...o.a), b = new THREE.Vector3(...o.b), len = a.distanceTo(b), n = Math.floor(len / 0.9);
    const cores = o.cores || ['#ef4444', '#facc15', '#22c55e', '#3b82f6'];
    const yaw = Math.atan2(b.x - a.x, b.z - a.z);
    for (let i = 1; i < n; i++) {
      const k = i / n, sag = Math.sin(k * Math.PI) * 1.2;
      const geo = new THREE.ConeGeometry(0.28, 0.55, 3); geo.rotateX(Math.PI); geo.scale(1, 1, 0.12);
      decor.push({ geo, p: [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - sag - 0.3, a.z + (b.z - a.z) * k], yaw: yaw + Math.PI / 2, c: cores[i % cores.length], sombra: false });
    }
    for (let i = 0; i < n; i++) {
      const k0 = i / n, k1 = (i + 1) / n;
      const p0 = a.clone().lerp(b, k0); p0.y -= Math.sin(k0 * Math.PI) * 1.2;
      const p1 = a.clone().lerp(b, k1); p1.y -= Math.sin(k1 * Math.PI) * 1.2;
      const l = p0.distanceTo(p1);
      decor.push({ geo: new THREE.CylinderGeometry(0.02, 0.02, l, 3), m4: new THREE.Matrix4().compose(p0.clone().lerp(p1, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()), new THREE.Vector3(1, 1, 1)), c: '#f5f5f4', sombra: false });
    }
  }
  addFogueira(o) {
    // fogueira de festa junina: lenha cruzada e chamas que tremem (sem colisão de dano: é só festa)
    const [x, y, z] = o.p, grp = new THREE.Group(); grp.position.set(x, y, z); this.group.add(grp);
    for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 6), lambert('#5b3a1a')); l.rotation.z = Math.PI / 2 - 0.5; l.rotation.y = i * Math.PI / 4; l.position.y = 0.45; grp.add(l); }
    const chamas = new THREE.Group(); chamas.position.y = 0.4; grp.add(chamas);
    for (const [r, h, c, e] of [[0.55, 1.6, 0xff5a00, 0xff3300], [0.38, 1.3, 0xffb020, 0xff8800], [0.2, 0.9, 0xfff1a0, 0xffdd55]]) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), new THREE.MeshLambertMaterial({ color: c, emissive: e, flatShading: true })); f.position.y = h / 2; chamas.add(f);
    }
    this.game.world.addCyl(x, y, z, 0.8, y + 0.8);
    this.anim.push({ fogo: chamas });
  }
  addFall(o, track) {
    const [x, y, z] = o.p, w = o.w || 6, h = o.h || 10;
    // 'c' e 'op' mudam a cor e a opacidade (nas Cataratas a água cai branca e quase opaca)
    const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(o.c || '#cfefff'), transparent: true, opacity: o.op ?? 0.78, map: TEX.agua().clone(), depthWrite: false, side: THREE.DoubleSide });
    mat.map.needsUpdate = true; mat.map.repeat.set(w / 3, h / 3);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y + h / 2, z); m.rotation.y = o.yaw || 0; this.group.add(m);
    this.anim.push({ fall: mat });
  }
  addSign(o) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#f4e3b5'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#5b3a1a'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120);
    g.fillStyle = '#3b2414'; g.font = 'bold 26px Georgia, serif'; g.textAlign = 'center';
    const lines = o.texto.split('\n'); lines.forEach((l, i) => g.fillText(l, 128, 64 + (i - (lines.length - 1) / 2) * 30 + 9));
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.08), [lambert('#8b5e34'), lambert('#8b5e34'), lambert('#8b5e34'), lambert('#8b5e34'), new THREE.MeshLambertMaterial({ map: tex }), new THREE.MeshLambertMaterial({ map: tex })]);
    board.position.set(o.p[0], o.p[1] + 1.4, o.p[2]); board.rotation.y = o.yaw || 0; this.group.add(board);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), lambert('#6b4226')); post.position.set(o.p[0], o.p[1] + 0.6, o.p[2]); this.group.add(post);
    if (o.leitura) this.npcs.push({ kind: 'placa', pos: new THREE.Vector3(...o.p), fala: o.leitura, nome: 'Placa' });
  }

  addCoin(p, v, id) {
    const m = makeCoin(v); m.position.set(...p); this.group.add(m);
    this.items.push({ type: 'moeda', v, mesh: m, pos: new THREE.Vector3(...p), r: 0.75 });
  }
  spawnCoin(p, v, pop) {
    const m = makeCoin(v); m.position.set(...p); this.group.add(m);
    const it = { type: 'moeda', v, mesh: m, pos: new THREE.Vector3(...p), r: 0.8, vel: pop ? new THREE.Vector3((Math.random() - 0.5) * 3, 6, (Math.random() - 0.5) * 3) : null, life: 12 };
    this.items.push(it);
  }
  addRaio(o) {
    const m = makeRaio(); m.position.set(...o.p);
    const taken = this.got[o.missao - 1];
    if (taken) m.traverse(c => { if (c.material) { c.material = c.material.clone(); c.material.transparent = true; c.material.opacity = 0.45; } });
    const hidden = !!o.aparece;
    m.visible = !hidden; this.group.add(m);
    this.items.push({ type: 'raio', mesh: m, pos: new THREE.Vector3(...o.p), r: 1.0, missao: o.missao, aparece: o.aparece, hidden, secreto: o.secreto });
  }
  revealRaio(cond) {
    for (const it of this.items) if (it.type === 'raio' && it.hidden && it.aparece === cond) {
      it.hidden = false; it.mesh.visible = true; this.game.emit('raio-aparece', { pos: it.pos });
    }
  }
  flag(name) { if (this.flags[name]) return; this.flags[name] = true; this.revealRaio(name); }

  addNPC(o) {
    const g = new THREE.Group(); g.position.set(...o.p); g.rotation.y = o.yaw || 0; this.group.add(g);
    const skin = lambert(o.pele || '#8d5a3b'), cloth = lambert(o.roupa || '#e76f51');
    if (o.kind === 'curupira') {
      // Curupira: guardião da mata, cabelo de fogo e pés virados para trás
      const hair = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 6), new THREE.MeshLambertMaterial({ color: 0xff6a00, emissive: 0xaa3300, flatShading: true })); hair.position.y = 1.45; g.add(hair);
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), lambert('#a5673f')); head.position.y = 1.15; g.add(head);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.5, 0.24), lambert('#2f9e44', 'folha')); body.position.y = 0.75; g.add(body);
      for (const s of [-0.1, 0.1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.5, 0.11), lambert('#a5673f')); l.position.set(s, 0.25, 0); g.add(l); const f = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.06, 0.24), lambert('#a5673f')); f.position.set(s, 0.03, -0.08); g.add(f); }
    } else {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 0.9, 7), cloth); body.position.y = 0.6; body.castShadow = true; g.add(body);
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), skin); head.position.y = 1.3; g.add(head);
      if (o.chapeu) { const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 10), lambert(o.chapeu)); hat.position.y = 1.5; g.add(hat); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.2, 8), lambert(o.chapeu)); top.position.y = 1.6; g.add(top); }
      if (o.lenco) { const sc = new THREE.Mesh(new THREE.IcosahedronGeometry(0.27, 0), lambert(o.lenco)); sc.position.set(0, 1.4, -0.05); sc.scale.set(1, 0.7, 1); g.add(sc); }
    }
    this.game.world.addCyl(o.p[0], o.p[1], o.p[2], 0.35, o.p[1] + 1.5, { noCam: true });
    const npc = { kind: o.kind, nome: o.nome, fala: (this.zerou && o.falaZerou) || o.fala, pos: new THREE.Vector3(...o.p), mesh: g, o };
    if (o.corrida) { npc.corrida = o.corrida; npc.raceState = 'idle'; npc.home = npc.pos.clone(); }
    addRim(g, 0.35);
    this.npcs.push(npc);
  }

  addPanel(o) {
    // painel de azulejo animado: porta para uma fase
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const w = o.w || 3.2, h = o.h || 4;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, h + 0.4, 0.3), lambert('#f4f1e8', 'azulejo')); frame.position.set(o.p[0], o.p[1] + h / 2, o.p[2]); frame.rotation.y = o.yaw || 0; this.group.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    face.position.set(o.p[0] + Math.sin(o.yaw || 0) * 0.17, o.p[1] + h / 2, o.p[2] + Math.cos(o.yaw || 0) * 0.17); face.rotation.y = o.yaw || 0; this.group.add(face);
    const panel = { o, canvas: c, ctx: g, tex, pos: new THREE.Vector3(o.p[0] + Math.sin(o.yaw || 0) * 0.5, o.p[1] + 1, o.p[2] + Math.cos(o.yaw || 0) * 0.5), t: Math.random() * 10, w, h };
    this.panels.push(panel);
    this.drawPanel(panel);
  }
  drawPanel(p) {
    const g = p.ctx, o = p.o, t = p.t;
    const total = this.game.save ? this.game.save.totalRaios() : 0;
    const open = total >= (o.precisa || 0) && !o.emBreve;
    g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, 256, 320);
    // moldura azul barroca
    g.strokeStyle = '#1d4ed8'; g.lineWidth = 14; g.strokeRect(10, 10, 236, 300);
    g.lineWidth = 3; g.strokeRect(24, 24, 208, 272);
    const cols = o.cores || ['#1d4ed8', '#60a5fa'];
    // cena animada (ondas/folhas em azul)
    for (let i = 0; i < 9; i++) {
      g.fillStyle = cols[i % cols.length];
      const y = 70 + i * 22 + Math.sin(t * 2 + i) * 4;
      g.beginPath();
      for (let x = 30; x <= 226; x += 8) g.lineTo(x, y + Math.sin(x * 0.06 + t * 3 + i) * 6);
      g.lineTo(226, y + 12); g.lineTo(30, y + 12); g.fill();
    }
    if (o.icone) { g.font = '64px serif'; g.textAlign = 'center'; g.fillText(o.icone, 128, 180 + Math.sin(t * 2) * 6); }
    g.fillStyle = 'rgba(244,241,232,0.92)'; g.fillRect(24, 232, 208, 64);
    g.fillStyle = '#1e3a8a'; g.textAlign = 'center'; g.font = 'bold 21px Georgia, serif'; g.fillText(o.titulo, 128, 258);
    g.font = '17px Georgia, serif';
    g.fillText(o.emBreve ? 'Em construção' : open ? 'Pule dentro!' : `Precisa de ${o.precisa} ☀`, 128, 284);
    if (!open) { g.fillStyle = 'rgba(80,80,80,0.45)'; g.fillRect(24, 24, 208, 208); g.font = '60px serif'; g.fillStyle = '#fff'; g.fillText('🔒', 128, 150); }
    p.open = open; p.tex.needsUpdate = true;
  }

  // ---------- atualização por tick ----------
  update(dt) {
    const g = this.game, pl = g.player, t = g.time;
    for (const mv of this.movers) {
      const target = mv.path[(mv.i + 1) % mv.path.length];
      const cur = mv.pos;
      const tv = new THREE.Vector3(...target);
      const old = cur.clone();
      if (mv.waitT > 0) mv.waitT -= dt;
      else {
        const dir = tv.clone().sub(cur), d = dir.length(), step = mv.speed * dt;
        if (d <= step) { cur.copy(tv); mv.i = (mv.i + 1) % mv.path.length; mv.waitT = mv.wait; } else cur.addScaledVector(dir, step / d);
      }
      g.world.moveSolid(mv.c, cur.x, cur.y, cur.z);
      mv.c.delta = [cur.x - old.x, cur.y - old.y, cur.z - old.z];
      // quem nada ou está pendurado e fica espremido entre o barco e a margem sobe para o convés (antes ficava dentro da pedra)
      const c = mv.c, pp = pl.pos;
      if (c.kind === 'box' && (pl.state === 'swim' || pl.state === 'hang' || pl.state === 'air') && Math.abs(pp.x - c.cx) < c.hx + 0.16 && Math.abs(pp.z - c.cz) < c.hz + 0.16 && pp.y + 1.15 > c.bottom && pp.y < c.top) {
        pp.y = c.top + 0.02; pl.vel.set(0, 0, 0); pl.state = 'air'; pl.t = 0;
      }
      mv.mesh.position.copy(cur);
    }
    // redemoinhos: giram, balançam e levam quem entrar para o alto
    for (const rd of this.redemoinhos) {
      rd.t += dt;
      rd.aneis.forEach((m, i) => { m.rotation.y = rd.t * (5 + i * 0.6); m.position.x = Math.sin(rd.t * 1.7 + i * 0.7) * 0.12 * i; m.position.z = Math.cos(rd.t * 1.3 + i * 0.9) * 0.12 * i; });
      const p = pl.pos, d = Math.hypot(p.x - rd.x, p.z - rd.z);
      // só pega quem está no chão ou subindo: quem cai de cima atravessa a coluna e entra pelo pé, como no chão
      const dentro = d < rd.r && p.y > rd.y - 0.4 && p.y < rd.y + rd.h && (pl.state === 'ground' || pl.vel.y > -3 || rd.dentro);
      if (dentro) {
        if (pl.sopro(rd.sobe) && !rd.dentro) g.emit('sopro');
        // gira o Tico de leve em volta do eixo, freia quem entra correndo e puxa para o meio (sem isso ele atravessava a coluna e caía do outro lado)
        const ang = Math.atan2(p.z - rd.z, p.x - rd.x) + dt * 1.2;
        p.x = rd.x + Math.cos(ang) * d; p.z = rd.z + Math.sin(ang) * d;
        if (p.y < rd.y + rd.h - 1.2) { const fr = Math.max(0, 1 - dt * 5); pl.vel.x = pl.vel.x * fr + (rd.x - p.x) * dt * 8; pl.vel.z = pl.vel.z * fr + (rd.z - p.z) * dt * 8; }
      }
      // saindo pelo alto sem mexer o direcional: o vento solta o Tico para o lado da 'saida' (senão ele sobe e cai de volta para sempre)
      if (rd.dentro && !dentro && rd.saida && p.y >= rd.y + rd.h - 0.3 && Math.hypot(pl.vel.x, pl.vel.z) < 1.5) { pl.vel.x = rd.saida[0] * 3; pl.vel.z = rd.saida[1] * 3; }
      rd.dentro = dentro;
      if (Math.floor(rd.t * 3) !== Math.floor((rd.t - dt) * 3)) g.puff({ x: rd.x + (Math.random() - 0.5) * rd.r, y: rd.y + 0.2, z: rd.z + (Math.random() - 0.5) * rd.r }, 0xd9b77a, 2, 1.5);
    }
    // vitórias-régias afundam um pouco com o peso
    for (const l of this.lilies) {
      const on = pl.ground === l.c;
      const target = l.base - (on ? 0.25 : 0);
      const cur = l.c.bottom; const ny = cur + (target - cur) * Math.min(1, dt * 4);
      const dy = ny - cur;
      l.c.bottom = ny; l.c.top = ny + l.h; l.c.delta = [0, dy, 0];
      l.mesh.position.y = ny + l.h / 2;
    }
    for (const a of this.anim) { if (a.cloud) { a.cloud.position.x = a.x0 + Math.sin(t * 0.02 * a.sp) * 12; continue; } if (a.water) { a.water.map.offset.x = t * 0.02; a.water.map.offset.y = t * 0.03; } if (a.fall) a.fall.map.offset.y = t * 1.5; if (a.fogo) { a.fogo.scale.set(1, 1 + Math.sin(t * 19) * 0.12 + Math.sin(t * 31) * 0.08, 1); a.fogo.rotation.y = t * 0.7; } }
    // itens
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (it.gone) { if (it.respawn && (it.respawnT -= dt) <= 0) { it.gone = false; it.mesh.visible = true; } continue; }
      if (it.hidden) continue;
      if (it.vel) {
        it.vel.y -= 20 * dt; it.pos.addScaledVector(it.vel, dt);
        const gy = g.world.groundBelow(it.pos.x, it.pos.z, it.pos.y + 0.5).y + 0.4;
        if (it.pos.y < gy) { it.pos.y = gy; it.vel.y = Math.abs(it.vel.y) * 0.4; it.vel.x *= 0.7; it.vel.z *= 0.7; }
        if ((it.life -= dt) <= 0) { this.group.remove(it.mesh); this.items.splice(i, 1); continue; }
      }
      it.mesh.position.copy(it.pos);
      it.mesh.rotation.y = t * (it.type === 'raio' ? 1.6 : 3) + i;
      if (it.type === 'raio') it.mesh.position.y = it.pos.y + Math.sin(t * 2) * 0.15;
      const dx = pl.pos.x - it.pos.x, dy = pl.pos.y + 0.6 - it.pos.y, dz = pl.pos.z - it.pos.z;
      if (dx * dx + dy * dy + dz * dz < (it.r + 0.3) ** 2 && pl.state !== 'dead') this.collect(it, i);
    }
    // inimigos
    for (const e of this.enemies) e.update(dt);
    // NPCs olham para o Tico; corrida
    for (const n of this.npcs) {
      if (!n.mesh) continue;
      if (n.corrida) this.updateRace(n, dt);
      else { const dx = pl.pos.x - n.pos.x, dz = pl.pos.z - n.pos.z; if (Math.hypot(dx, dz) < 6) n.mesh.rotation.y += (Math.atan2(dx, dz) - n.mesh.rotation.y) * Math.min(1, dt * 4); }
    }
    for (const p of this.panels) { p.t += dt; if (Math.floor(p.t * 10) !== Math.floor((p.t - dt) * 10)) this.drawPanel(p); }
    // gatilhos
    for (const tr of this.triggers) {
      const p = pl.pos;
      const inside = p.x > tr.min[0] && p.x < tr.max[0] && p.y > tr.min[1] && p.y < tr.max[1] && p.z > tr.min[2] && p.z < tr.max[2];
      if (inside && !tr.done) {
        tr.done = true; if (tr.flag) this.flag(tr.flag); if (tr.juba) g.emit('juba', { txt: tr.juba });
        const cr = tr.cronometro;
        if (cr && !this.timer && !this.flags[cr.flag]) { this.timer = { t: cr.seg, cr, min: cr.alvo.p.map((v, i) => v - cr.alvo.s[i] / 2), max: cr.alvo.p.map((v, i) => v + cr.alvo.s[i] / 2) }; g.emit('cronometro', { seg: cr.seg }); }
      }
      if (tr.repete && !inside) tr.done = false;
    }
    // contra o relógio
    if (this.timer) {
      const tm = this.timer, p = pl.pos;
      tm.t -= dt;
      g.ui.objetivo(`⏱ ${Math.max(0, tm.t).toFixed(1)} s`);
      if (p.x > tm.min[0] && p.x < tm.max[0] && p.y > tm.min[1] && p.y < tm.max[1] && p.z > tm.min[2] && p.z < tm.max[2]) { this.timer = null; this.flag(tm.cr.flag); g.restoreObjetivo(); }
      else if (tm.t <= 0) { this.timer = null; g.restoreObjetivo(); g.emit('juba', { txt: 'O tempo acabou! Volta lá embaixo e tenta de novo.' }); }
    }
    // caixotes marcados (puzzle da pancada no chão)
    // fitinha do Bonfim brilha perto de segredo
    let glow = 0;
    for (const it of this.items) if (it.type === 'raio' && it.secreto && !it.gone) { const d = pl.pos.distanceTo(it.pos); glow = Math.max(glow, 1 - d / 14); }
    pl.setFitaGlow(Math.max(0, glow) * (0.6 + 0.4 * Math.sin(t * 8)));
  }

  updateRace(n, dt) {
    const g = this.game, pl = g.player, r = n.corrida;
    if (n.raceState === 'run') {
      const wp = r.caminho[n.wi];
      const dx = wp[0] - n.pos.x, dy = wp[1] - n.pos.y, dz = wp[2] - n.pos.z, d = Math.hypot(dx, dy, dz);
      const sp = r.vel * dt;
      if (d < sp) { n.pos.set(...wp); n.wi++; if (n.wi >= r.caminho.length) { n.raceState = 'done'; g.emit('juba', { txt: `${cap(rivalNome(n))} chegou primeiro! Fala com ${n.o && n.o.fem ? 'ela' : 'ele'} de novo para revanche.` }); g.emit('corrida', { venceu: false }); n.raceState = 'reset'; } }
      else { n.pos.x += dx / d * sp; n.pos.y += dy / d * sp; n.pos.z += dz / d * sp; n.mesh.rotation.y = Math.atan2(dx, dz); }
      n.mesh.position.copy(n.pos); n.mesh.position.y += Math.abs(Math.sin(g.time * 14)) * 0.15;
      // jogador chegou?
      const f = r.chegada;
      if (Math.hypot(pl.pos.x - f[0], pl.pos.z - f[2]) < 2.5 && Math.abs(pl.pos.y - f[1]) < 2.5) {
        n.raceState = 'won'; this.flag('corrida'); g.emit('corrida', { venceu: true });
        g.emit('juba', { txt: `Ganhamos ${rivalNome(n).replace(/^(o|a) /, (m0, a) => a === 'o' ? 'do ' : 'da ')}! Olha o Raio de Sol!` });
      }
    } else if (n.raceState === 'reset') {
      n.pos.copy(n.home); n.mesh.position.copy(n.pos); n.raceState = 'idle';
    }
  }
  startRace(n) {
    if (n.raceState !== 'idle') return false;
    n.raceState = 'run'; n.wi = 0; this.game.emit('corrida-inicio', { rival: rivalNome(n) });
    // marca de chegada
    if (!this.finishMark) { const f = n.corrida.chegada; const m = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.1, 20), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.5 })); m.position.set(f[0], f[1] + 0.05, f[2]); this.group.add(m); this.finishMark = m; }
    return true;
  }

  collect(it, i) {
    const g = this.game, pl = g.player;
    if (it.type === 'moeda') {
      this.group.remove(it.mesh); this.items.splice(i, 1);
      this.coinCount += it.v; pl.health = Math.min(8, pl.health + it.v);
      g.emit('moeda', { v: it.v, total: this.coinCount });
      if (this.coinCount >= 100 && !this.flags.cem) this.flag('cem');
    } else if (it.type === 'fita') {
      this.group.remove(it.mesh); this.items.splice(i, 1); this.fitas++;
      g.emit('fita', { n: this.fitas });
      if (this.fitas >= 8) this.flag('fitas');
    } else if (it.type === 'vida') {
      this.group.remove(it.mesh); this.items.splice(i, 1); g.emit('vida');
    } else if (it.type === 'poder') {
      it.gone = true; it.mesh.visible = false; it.respawnT = it.respawn;
      pl.power[it.kind] = it.kind === 'berimbau' ? 10 : 20; g.emit('poder', { kind: it.kind });
    } else if (it.type === 'raio') {
      if (this.raioTaken) return;
      this.raioTaken = true; it.gone = true; it.mesh.visible = false;
      g.collectRaio(it.missao);
    }
  }

  // pancada no chão quebra caixotes
  groundPound(pos, c) {
    for (const cr of this.crates) {
      if (cr.broken) continue;
      if (cr.c === c || Math.hypot(cr.c.cx - pos.x, cr.c.cz - pos.z) < 1.1 && Math.abs(cr.c.top - pos.y) < 0.4) {
        cr.broken = true; cr.c.disabled = true; cr.mesh.visible = false; if (cr.c.markMesh) cr.c.markMesh.visible = false;
        this.game.emit('quebra', { pos: new THREE.Vector3(cr.c.cx, cr.c.cy, cr.c.cz) });
        this.spawnCoin([cr.c.cx, cr.c.cy + 0.5, cr.c.cz], cr.o.marca ? 5 : 1, true);
        if (cr.o.marca) {
          const left = this.crates.filter(x => x.o.marca && !x.broken).length;
          if (left === 0) this.flag('caixotes'); else this.game.emit('juba', { txt: `Mais ${left} caixote${left > 1 ? 's' : ''} marcado${left > 1 ? 's' : ''}!` });
        }
      }
    }
  }

  // morro de pedra arredondado (só visual): perfil girado, com a superfície levemente irregular
  addMorro(o, track) {
    const [x, y0, z] = o.p, pts = o.perfil.map(([r, h]) => new THREE.Vector2(r, h));
    const geo = new THREE.LatheGeometry(pts, o.lados || 18);
    const pos = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); const rr = Math.hypot(v.x, v.z);
      if (rr > 0.5 && v.y > 0.2 && v.y < o.perfil[o.perfil.length - 1][1] - 0.3) {
        const n = 1 + 0.06 * Math.sin(v.y * 1.7 + Math.atan2(v.z, v.x) * 5) + 0.04 * Math.sin(v.y * 4.3 + Math.atan2(v.z, v.x) * 11);
        pos.setXYZ(i, v.x * n, v.y, v.z * n);
      }
    }
    geo.computeVertexNormals();
    const mat = track(lambert(o.c || '#8c8478', o.tex));
    const mesh = new THREE.Mesh(geo, mat); mesh.position.set(x, y0, z); mesh.castShadow = true; mesh.receiveShadow = true; this.group.add(mesh);
    if (o.mata) {   // mata atlântica pelas encostas
      const lm = track(lambert(o.mata, 'folha'));
      for (let i = 0; i < (o.nMata || 26); i++) {
        const k = (i * 0.7548777 + 0.13) % 1, a = i * 2.39996 + k * 1.3, seg = o.perfil.length - 2;
        const j = Math.min(seg, Math.floor(k * seg)), f = k * seg - j, [r0, h0] = o.perfil[j], [r1, h1] = o.perfil[j + 1];
        const rr = r0 + (r1 - r0) * f, hh = h0 + (h1 - h0) * f;
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + (i % 3) * 0.35, 0), lm);
        b.position.set(x + Math.cos(a) * rr * 0.98, y0 + hh, z + Math.sin(a) * rr * 0.98); b.scale.y = 0.75; this.group.add(b);
      }
    }
  }

  // tufos de capim e florzinhas sobre os chãos de grama: um InstancedMesh só (uma chamada de desenho)
  addTufos(data, W) {
    const areas = data.objetos.filter(o => o.t === 'box' && o.tex === 'grama' && !o.yaw && o.s && o.s[0] * o.s[2] > 20);
    if (!areas.length) return;
    const cobre = data.objetos.filter(o => o.t === 'box' && (o.semColisao || o.invis === undefined && o.tex !== 'grama') && !o.yaw && o.s && o.s[1] < 1.5 && o.p[1] - o.s[1] / 2 > -0.5);
    let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const tot = areas.reduce((a, o) => a + o.s[0] * o.s[2], 0), baixa = this.game.opts.qualidade === 'baixa', N = Math.min(baixa ? 1200 : 2800, Math.round(tot * (baixa ? 0.1 : 0.2)));
    const geo = new THREE.ConeGeometry(0.09, 0.42, 3); geo.translate(0, 0.21, 0);
    const mat = addWind(new THREE.MeshLambertMaterial({ flatShading: true }), 0.09, 0.42);
    const im = new THREE.InstancedMesh(geo, mat, N * 3); im.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color();
    const verdes = ['#4f9e32', '#5cb83a', '#3f8a2a', '#6cc444'], flores = ['#ffd23f', '#ff6fa8', '#ffffff', '#b583ff'];
    const fgeo = new THREE.IcosahedronGeometry(0.11, 0); fgeo.translate(0, 0.38, 0);
    const fl = new THREE.InstancedMesh(fgeo, addWind(new THREE.MeshLambertMaterial({ flatShading: true, emissive: 0x222222 }), 0.07, 0.45), Math.ceil(N * 0.2)); let kf = 0;
    let k = 0;
    for (let i = 0; i < N * 4 && k < N * 3 - 3; i++) {
      let r = rnd() * tot, o = areas[0]; for (const a of areas) { r -= a.s[0] * a.s[2]; if (r <= 0) { o = a; break; } }
      const x = o.p[0] + (rnd() - 0.5) * o.s[0] * 0.96, z = o.p[2] + (rnd() - 0.5) * o.s[2] * 0.96, top = o.p[1] + o.s[1] / 2;
      const gb = W.groundBelow(x, z, top + 0.6, 0.05); if (!gb.c || Math.abs(gb.y - top) > 0.02) continue;
      if (cobre.some(b => Math.abs(x - b.p[0]) < b.s[0] / 2 + 0.3 && Math.abs(z - b.p[2]) < b.s[2] / 2 + 0.3 && b.p[1] + b.s[1] / 2 >= top - 0.05)) continue;   // rua, tapete, trilha
      const flor = rnd() < 0.12, base = verdes[Math.floor(rnd() * 4)];
      if (flor && kf < fl.count) { ps.set(x, top, z); q.identity(); sc.set(1, 0.9 + rnd() * 0.4, 1); fl.setMatrixAt(kf, m4.compose(ps, q, sc)); fl.setColorAt(kf, col.set(flores[Math.floor(rnd() * 4)])); kf++; }
      for (let j = 0; j < 3; j++) {
        ps.set(x + (rnd() - 0.5) * 0.25, top, z + (rnd() - 0.5) * 0.25);
        e.set((rnd() - 0.5) * 0.5, rnd() * 6.3, (rnd() - 0.5) * 0.5); q.setFromEuler(e);
        const h = 0.6 + rnd() * 0.8; sc.set(1, h, 1);
        im.setMatrixAt(k, m4.compose(ps, q, sc)); im.setColorAt(k, col.set(base).offsetHSL(0, 0, (rnd() - 0.5) * 0.08)); k++;
      }
    }
    im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    fl.count = kf; fl.instanceMatrix.needsUpdate = true; if (fl.instanceColor) fl.instanceColor.needsUpdate = true;
    this.group.add(im); if (kf) this.group.add(fl);
    // guarda as cores para o casarão cinza ir ganhando cor junto com o resto
    for (const m of [im, fl]) if (m.instanceColor) this.tufos.push({ m, base: Float32Array.from(m.instanceColor.array) });
  }

  colorize(f) {
    // o mundo ganha cor conforme os Sóis voltam (0 = cinza, 1 = cor total)
    const gray = new THREE.Color();
    for (const { m, base } of this.colorMats) {
      const l = base.r * 0.3 + base.g * 0.59 + base.b * 0.11;
      gray.setRGB(l, l, l);
      m.color.copy(gray).lerp(base, f);
    }
    for (const { attr, base } of this.decorCols || []) {
      const a = attr.array;
      for (let i = 0; i < a.length; i += 3) { const l = base[i] * 0.3 + base[i + 1] * 0.59 + base[i + 2] * 0.11; for (let c = 0; c < 3; c++) a[i + c] = l + (base[i + c] - l) * f; }
      attr.needsUpdate = true;
    }
    for (const { m, base } of this.tufos || []) {
      const a = m.instanceColor.array;
      for (let i = 0; i < a.length; i += 3) { const l = base[i] * 0.3 + base[i + 1] * 0.59 + base[i + 2] * 0.11; for (let c = 0; c < 3; c++) a[i + c] = l + (base[i + c] - l) * f; }
      m.instanceColor.needsUpdate = true;
    }
  }
}
