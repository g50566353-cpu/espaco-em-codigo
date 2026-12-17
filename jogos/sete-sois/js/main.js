// Sete Sóis do Brasil — orquestra tudo: renderização, laço de 60 Hz, estados do jogo, menus e HUD.
import * as THREE from 'three';
import { World } from './physics.js';
import { Input } from './input.js';
import { Player, OUTFITS } from './player.js';
import { CameraRig } from './camera.js';
import { Levels } from './levels.js';
import { Audio } from './audio.js';
import { Save } from './save.js';
import { UI } from './ui.js';

const DT = 1 / 60;

// céu em degradê (topo → horizonte, que é a cor da neblina) com um sol suave
function makeSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color('#3f8fe0') }, horizon: { value: new THREE.Color('#bfe4ff') }, sunDir: { value: new THREE.Vector3(25, 45, 18).normalize() }, sunCol: { value: new THREE.Color('#fff3c4') } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vDir;
      void main(){ float h = clamp(vDir.y, -0.2, 1.0);
        vec3 c = mix(horizon, top, pow(max(h, 0.0), 0.55));
        float s = max(dot(normalize(vDir), sunDir), 0.0);
        c += sunCol * (pow(s, 900.0) * 1.4 + pow(s, 12.0) * 0.18);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 16), mat);
  m.renderOrder = -10; m.frustumCulled = false;
  m.setColors = (ceu, neblina) => {
    const hz = new THREE.Color(neblina || ceu);
    mat.uniforms.horizon.value.copy(hz);
    mat.uniforms.top.value.copy(new THREE.Color(ceu)).lerp(new THREE.Color('#1f5fbf'), 0.45);
  };
  return m;
}

class Game {
  constructor() {
    this.canvas = document.getElementById('game');
    this.opts = Save.loadOpts();
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: this.opts.qualidade !== 'baixa', powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
    this.hemi = new THREE.HemisphereLight(0x8fd3ff, 0x6b5a3a, 1.3); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff4d6, 2.0); this.sun.position.set(30, 50, 20); this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.sun.shadow.camera.left = -30; this.sun.shadow.camera.right = 30; this.sun.shadow.camera.top = 30; this.sun.shadow.camera.bottom = -30; this.sun.shadow.camera.far = 140;
    this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.03;
    // sem tone mapping: as cores chapadas do low-poly ficam vivas (ACES deixava tudo pastel)
    this.sky = makeSky(); this.scene.add(this.sky);
    this.world = new World();
    this.input = new Input(this.canvas);
    this.cam = new CameraRig(this.camera);
    this.player = new Player(this.scene, this);
    this.levels = new Levels(this);
    this.audio = new Audio();
    this.save = new Save();
    this.ui = new UI(this);
    this.state = 'boot'; this.time = 0; this.acc = 0;
    this.particles = [];
    this.applyOpts();
    addEventListener('resize', () => this.resize()); this.resize();
    addEventListener('keydown', e => { if (e.code === 'F1') { e.preventDefault(); this.ui.toggleDebug(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden && (this.state === 'play')) this.ui.openPause(); });
    this.last = performance.now();
    requestAnimationFrame(t => this.frame(t));
  }

  applyOpts() {
    const o = this.opts;
    this.audio.setVolumes(o.musica, o.efeitos);
    this.input.sens = o.sens; this.input.invertY = o.inverter;
    const dpr = window.devicePixelRatio || 1;
    const pr = o.qualidade === 'baixa' ? Math.min(dpr, 1) * 0.75 : o.qualidade === 'alta' ? Math.min(dpr, 2) : Math.min(dpr, 1.5);
    this.renderer.setPixelRatio(pr);
    const sh = o.qualidade !== 'baixa';
    this.renderer.shadowMap.enabled = sh; this.sun.castShadow = sh;
    this.renderer.shadowMap.type = o.qualidade === 'alta' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;   // sombra macia só na alta (custa no celular)
    this.renderer.shadowMap.needsUpdate = true;
    const s = o.qualidade === 'alta' ? 2048 : 1024; this.sun.shadow.mapSize.set(s, s);
    if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
    this.scene.traverse(m => { if (m.material) m.material.needsUpdate = true; });
    Save.saveOpts(o);
  }
  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    this.camera.fov = w < h ? 75 : 60; this.camera.updateProjectionMatrix();
    document.getElementById('girar').classList.toggle('show', w < h && this.input.isTouch && this.state === 'play');
  }

  // ---------- eventos do jogo ----------
  emit(type, d = {}) {
    const A = this.audio, ui = this.ui, p = this.player;
    switch (type) {
      case 'jump': A.sfxPlay('jump', d); if (d.kind === 'triple') ui.juba('Iiiihuuu! Pulo triplo!', 1.6, 'triplo'); if (d.kind === 'wall') this.puff(p.pos, 0xffffff, 6); break;
      case 'land': if (d.impact > 6) { A.sfxPlay('land'); this.puff(p.pos, 0xd9c9a3, 5); } break;
      case 'ginga': A.sfxPlay('ginga', { step: ['meia-lua', 'armada', 'rasteira'].indexOf(d.golpe) }); break;
      case 'spin': A.sfxPlay('spin'); break;
      case 'gp-land': A.sfxPlay('gp'); this.puff(d.pos, 0xd9c9a3, 14, 4); this.shake = 0.25; this.levels.groundPound(d.pos, d.c); this.playerHit(d.pos, 1.6, 2, 'pancada'); break;
      case 'dive': A.sfxPlay('jump', { kind: 'long' }); break;
      case 'belly': this.puff(p.pos, 0xd9c9a3, 6); break;
      case 'hurt': A.sfxPlay('hurt'); this.shake = 0.2; ui.flashVida(); break;
      case 'bonk': case 'bonk-head': A.sfxPlay('bonk'); break;
      case 'die': A.sfxPlay('morte'); this.dieT = d.fell ? 0.8 : 2.0; break;
      case 'splash': A.sfxPlay('splash'); this.puff(d, 0xbfe6ff, 10, 3); break;
      case 'grab': A.sfxPlay('grab'); break;
      case 'mola': A.sfxPlay('mola'); this.puff(p.pos, 0xffffff, 5); break;
      case 'cronometro': ui.toast('Valendo!', `${d.seg} segundos`, 1.4); A.sfxPlay('ok'); break;
      case 'stomp': A.sfxPlay('stomp'); break;
      case 'enemy-hit': A.sfxPlay('hit'); this.puff(d.pos, 0xffffff, 6); break;
      case 'enemy-die': this.puff(d.pos, 0xffe082, 12, 3); break;
      case 'moeda': A.sfxPlay(d.v > 1 ? 'coin5' : 'coin'); ui.hud(); if (d.total >= 100 && d.total - d.v < 100) ui.juba('Cem moedas! Olha o Raio de Sol!'); break;
      case 'fita': A.sfxPlay('fita', { n: d.n }); ui.hud(); ui.toast(`Fitinha ${d.n}/8`, '', 1.0); break;
      case 'vida': A.sfxPlay('vida'); this.save.data.vidas++; this.save.write(); ui.hud(); ui.toast('+1 Vida', 'Cocar dourado', 1.5); break;
      case 'poder': A.sfxPlay('poder'); ui.juba(d.kind === 'pipa' ? 'Pipa! Segura o pulo caindo pra planar!' : 'Berimbau dourado! Ginga turbinada e ninguém te pega!', 3.5); break;
      case 'raio-aparece': A.sfxPlay('aparece'); ui.juba('Apareceu um Raio de Sol!', 3); this.puff(d.pos, 0xffd23f, 20, 4); break;
      case 'quebra': A.sfxPlay('quebra'); this.puff(d.pos, 0xb08850, 12, 4); break;
      case 'boss-start': A.play('chefe'); ui.boss(d.nome, 1); ui.juba(d.dica || 'É o Mapinguari! Espera ele bater no chão e ficar preso. Pula a onda de choque!', 5); break;
      case 'boss-hit': ui.boss(null, d.hp / 3); this.shake = 0.3; break;
      case 'boss-die': ui.boss(null, 0); setTimeout(() => ui.boss(null, -1), 1500); A.play(this.levelName === 'castelo' ? 'festa' : this.levelData.musica); this.puff(d.pos, 0xffd23f, 30, 6); break;
      case 'slam': A.sfxPlay('slam'); this.shake = 0.5; break;
      case 'rugido': A.sfxPlay('rugido'); break;
      case 'juba': ui.juba(d.txt, 4); break;
      case 'boné': if (d.roubado) ui.juba('O Saci levou teu boné! Pega ele de volta!', 3.5); else ui.juba('Boné de volta, que alívio!', 2.5); break;
      case 'corrida-inicio': ui.toast('Valendo!', 'Chegue antes ' + (d && d.rival ? d.rival.replace(/^(o|a) /, (m0, a) => a === 'o' ? 'do ' : 'da ') : 'dele'), 1.6); break;
      case 'corrida': break;
      case 'sapo': break;
      case 'roubo': A.sfxPlay('roubo'); ui.hud(); ui.juba(`Um quati roubou ${d.n} moeda${d.n > 1 ? 's' : ''}! Pega ele que elas voltam!`, 3.5); break;
      case 'cuspe': A.sfxPlay('cuspe'); break;
      case 'bocada': A.sfxPlay('bocada'); break;
      case 'relincho': A.sfxPlay('relincho'); this.shake = 0.15; break;
      case 'sopro': A.sfxPlay('sopro'); break;
      case 'fogo': A.sfxPlay('fogo'); break;
      case 'espinho': ui.juba(this.levelName === 'castelo' ? 'Ai! A cerca da Cuca é toda de espinho! Passa longe dela.' : 'Ai! Mandacaru tem espinho! Passa longe dele.', 2.5, 'espinho'); break;
    }
  }

  playerHit(center, radius, dmg, kind) {
    for (const e of this.levels.enemies) {
      if (!e.alive) continue;
      const dx = e.pos.x - center.x, dz = e.pos.z - center.z, dy = (e.pos.y + e.h * 0.5) - center.y;
      if (Math.hypot(dx, dz) < radius + e.r && Math.abs(dy) < e.h * 0.5 + radius) e.hit(dmg, kind);
    }
    // a ginga também quebra caixotes comuns
    if (kind !== 'pancada') for (const cr of this.levels.crates) {
      if (cr.broken || cr.o.marca) continue;
      if (Math.hypot(cr.c.cx - center.x, cr.c.cz - center.z) < radius + 0.6 && Math.abs(cr.c.cy - center.y) < 1) this.levels.groundPound(new THREE.Vector3(cr.c.cx, cr.c.top, cr.c.cz), cr.c);
    }
  }

  puff(pos, color, n = 8, sp = 2.5) {
    for (let i = 0; i < n; i++) {
      let m = this.particles.find(q => !q.alive);
      if (!m) { if (this.particles.length > 160) return; m = { mesh: new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), new THREE.MeshBasicMaterial({ color })), vel: new THREE.Vector3() }; this.scene.add(m.mesh); this.particles.push(m); }
      m.alive = true; m.life = 0.5 + Math.random() * 0.4; m.mesh.visible = true; m.mesh.material.color.setHex(color);
      m.mesh.position.set(pos.x, pos.y + 0.3, pos.z);
      const a = Math.random() * Math.PI * 2; m.vel.set(Math.cos(a) * sp * Math.random(), 2 + Math.random() * sp, Math.sin(a) * sp * Math.random());
    }
  }

  // ---------- fases ----------
  async loadLevel(name, mission = 1, from = null) {
    this.state = 'loading'; this.ui.closeAll(); this.ui.show('loading'); this.ui.hudOn(false);
    this.ui.loading(name === 'hub' ? 'Voltando ao casarão…' : 'Carregando fase…');
    await new Promise(r => setTimeout(r, 30));
    let data;
    try { data = await this.levels.load(name); }
    catch (e) { this.ui.loading('Erro ao carregar: ' + e.message); return; }
    this.levelName = name; this.levelData = data; this.mission = mission;
    this.levels.build(data, this.save.level(name), mission);
    // portas do hub
    const total = this.save.totalRaios();
    for (const c of this.world.solids) if (c.porta !== undefined && total >= c.porta) { c.disabled = true; if (c.mesh) c.mesh.visible = false; }
    if (name === 'hub') this.levels.colorize(Math.min(1, 0.12 + total / 8));
    let sp = this.levels.spawn, yaw = this.levels.spawnYaw;
    if (from && data.saidas && data.saidas[from]) { sp = data.saidas[from].p; yaw = data.saidas[from].yaw || 0; }
    this.player.spawn(sp, yaw); this.player.health = 8; this.player.capStolen = false;
    for (const k in this.player.power) this.player.power[k] = 0;
    this.player.setOutfit(this.save.data.roupa);
    this.cam.snap(this.player);
    this.audio.play(name === 'hub' && this.save.data && this.save.data.zerou ? 'festa' : data.musica || 'hub');   // depois do final o casarão fica em festa
    this.ui.hudOn(true); this.ui.hud(); this.ui.boss(null, -1);
    this.restoreObjetivo();
    this.ui.hide('loading');
    this.state = 'play'; this.raioT = 0; this.dieT = 0;
    this.resize();
    const dica = name !== 'hub' && data.missoes ? data.missoes[mission - 1].dica : data.dicaInicial;
    if (dica) setTimeout(() => this.ui.juba(dica, 5), 700);
  }

  restoreObjetivo() { const d = this.levelData; this.ui.objetivo(this.levelName !== 'hub' && d.missoes ? `${d.nome} — ${d.missoes[this.mission - 1].nome}` : ''); }

  collectRaio(m) {
    // o Raio da Cuca leva ao final (só na primeira vez: depois de zerado o jogo volta ao casarão como as outras fases)
    const tipo = this.levelData.missoes && this.levelData.missoes[m - 1] ? this.levelData.missoes[m - 1].tipo : '';
    this.finalPendente = this.levelName === 'castelo' && tipo === 'chefe' && !this.save.data.zerou;
    const novo = this.save.setRaio(this.levelName, m);
    this.audio.sfxPlay('raio');
    const nome = this.levelData.missoes ? this.levelData.missoes[m - 1].nome : '';
    if (this.finalPendente) this.ui.toast('Os Sete Sóis estão livres!', 'A Cuca foi vencida!', 3);
    else this.ui.toast('Raio de Sol!', novo ? nome : `${nome} (de novo)`, 3);
    this.raioT = 3.2; this.state = 'cutscene';
    this.puff(this.player.pos, 0xffd23f, 30, 5);
    const t = this.save.totalRaios();
    const roupas = { 2: 'futebol', 4: 'quadrilha', 6: 'carnaval' };
    if (novo && roupas[t]) setTimeout(() => this.ui.juba(`Nova roupa liberada: ${OUTFITS[roupas[t]].nome}! Veja na pausa.`, 4), 3400);
    this.ui.hud();
  }

  // ---------- final do jogo ----------
  // grava 'zerou' primeiro (se a página fechar no meio, o casarão já volta em festa), carrega o casarão colorido
  // e passa o cordel do final por cima dele, depois os créditos, e devolve o jogador ao casarão
  async startFinal() {
    this.finalPendente = false;
    this.save.data.zerou = true; this.save.write();
    this.state = 'loading';
    await this.loadLevel('hub', 1, 'castelo');
    this.state = 'intro'; this.ui.hudOn(false); this.ui.objetivo('');
    this.audio.play('festa');
    this.ui.finalStart(() => this.ui.openCreditosFinal());
  }
  voltaDaFesta() {
    this.ui.closeAll(); this.ui.hudOn(true); this.ui.hud();
    this.player.root.visible = true; this.player.blob.visible = true;
    this.cam.snap(this.player); this.state = 'play'; this.panelCD = 1.5;
    setTimeout(() => this.ui.juba('O casarão está em festa! Conversa com todo mundo. E ainda tem Raio de Sol escondido pelas fases...', 5), 600);
  }

  enterPanel(p) {
    const o = p.o;
    if (!p.open) { this.ui.juba(o.emBreve ? `${o.titulo} ainda está em construção.` : `Precisa de ${o.precisa} Raios de Sol para entrar aqui.`, 2.5); this.panelCD = 1.5; return; }
    this.audio.sfxPlay('ok');
    this.ui.openMissions(o.fase, o.titulo);
  }

  // ---------- laço ----------
  frame(now) {
    requestAnimationFrame(t => this.frame(t));
    let dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
    this.acc += dt;
    let steps = 0;
    while (this.acc >= DT && steps < 5) { this.tick(DT); this.acc -= DT; steps++; }
    if (steps === 5) this.acc = 0;
    this.render(dt);
  }

  tick(dt) {
    this.input.poll(dt);
    const inp = this.input;
    this.ui.tickMenus(inp);
    if (this.state === 'play') {
      if (inp.pressed.pause) { this.ui.openPause(); return; }
      if (this.ui.dialogOpen) { this.ui.dialogTick(inp); this.levels.update(dt); this.cam.update(dt, { cam: inp.cam, pressed: {}, held: {} }, this.player, this.world); return; }
      this.time += dt;
      this.player.update(dt, inp, this.world, this.cam.moveYaw);
      this.levels.update(dt);
      this.cam.update(dt, inp, this.player, this.world);
      this.interactions(inp, dt);
      if (this.player.state === 'dead') { this.dieT -= dt; if (this.dieT <= 0) this.respawn(); }
      if (this.ui.dbg.god) { this.player.health = 8; }
      this.ui.hudTick(dt);
    } else if (this.state === 'cutscene') {
      this.time += dt; this.raioT -= dt;
      const p = this.player; p.vel.set(0, 0, 0); p.state = 'ground'; p.facing += dt * 4; p.updateVisual(dt);
      this.levels.update(dt); this.cam.update(dt, { cam: { x: dt * 0.6, y: 0 }, pressed: {}, held: {} }, p, this.world);
      if (this.raioT <= 0) { if (this.finalPendente) this.startFinal(); else this.loadLevel('hub', 1, this.levelName); }
      this.ui.hudTick(dt);
    }
    for (const q of this.particles) if (q.alive) { q.life -= dt; q.vel.y -= 12 * dt; q.mesh.position.addScaledVector(q.vel, dt); q.mesh.rotation.x += dt * 8; if (q.life <= 0) { q.alive = false; q.mesh.visible = false; } }
  }

  interactions(inp, dt) {
    const p = this.player;
    if (this.panelCD > 0) this.panelCD -= dt;
    // painéis de azulejo (pular dentro)
    for (const pn of this.levels.panels) {
      const o = pn.o, yaw = o.yaw || 0;
      const nx = Math.sin(yaw), nz = Math.cos(yaw);
      const dx = p.pos.x - o.p[0], dz = p.pos.z - o.p[2];
      const along = dx * nx + dz * nz, side = dx * nz - dz * nx;
      if (along < 0.75 && along > -0.2 && Math.abs(side) < pn.w / 2 && p.pos.y + 0.6 > o.p[1] && p.pos.y < o.p[1] + pn.h && !(this.panelCD > 0)) {
        if (p.vel.x * nx + p.vel.z * nz < 0 || p.state === 'air' || p.state === 'dive') { this.enterPanel(pn); if (!pn.open) { p.vel.x = nx * 5; p.vel.z = nz * 5; } return; }
      }
    }
    // NPCs
    let near = null, best = 2.4;
    for (const n of this.levels.npcs) { const d = Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z); if (d < best && Math.abs(n.pos.y - p.pos.y) < 2) { best = d; near = n; } }
    this.ui.prompt(near && near.raceState !== 'run' ? `${this.input.lastDevice === 'toque' ? 'Falar' : this.input.lastDevice === 'controle' ? 'Y' : 'E'}: falar com ${near.nome}` : '');
    if (near && inp.pressed.interact && (p.state === 'ground' || p.state === 'crouch')) {
      p.vel.x = 0; p.vel.z = 0;
      let fala = near.fala;
      if (near.corrida) {
        if (near.raceState === 'won') fala = ['Corre muito esse menino! A mata agradece.'];
        else fala = near.fala;
      }
      this.ui.dialog(near.nome, fala, () => { if (near.corrida && near.raceState === 'idle') this.levels.startRace(near); });
    }
    // dica contextual do Juba
    if (this.levelData && this.levelData.dicasLugar) for (const h of this.levelData.dicasLugar) {
      if (!h.vista && Math.hypot(p.pos.x - h.p[0], p.pos.z - h.p[2]) < (h.r || 4) && Math.abs(p.pos.y - h.p[1]) < 4) { h.vista = true; this.ui.juba(h.txt, 4.5); }
    }
  }

  respawn() {
    const s = this.save.data;
    s.vidas--;
    if (s.vidas < 0) { s.vidas = 4; this.save.write(); this.ui.toast('Fim de jogo', 'Voltando ao casarão…', 2.2); this.state = 'loading'; setTimeout(() => this.loadLevel('hub'), 2200); return; }
    this.save.write();
    if (this.levels.timer) { this.levels.timer = null; this.restoreObjetivo(); }
    // corrida em andamento: o rival volta ao começo, senão ele ganhava sozinho enquanto o Tico renascia
    for (const n of this.levels.npcs) if (n.raceState === 'run') { n.raceState = 'reset'; this.ui.juba('A corrida recomeçou do zero. Fala de novo para correr.', 3.5); }
    const p = this.player; p.spawn(this.levels.spawn, this.levels.spawnYaw); p.health = 8; p.capStolen = false; this.cam.snap(p); this.ui.hud();
    this.ui.toast(`Vidas: ${s.vidas}`, '', 1.2);
  }

  render(dt) {
    const p = this.player;
    // sol acompanha o jogador para a sombra caber
    this.sun.position.set(p.pos.x + 25, p.pos.y + 45, p.pos.z + 18); this.sun.target.position.copy(p.pos);
    this.sky.position.copy(this.camera.position);
    if (this.shake > 0) { this.shake -= dt; const s = this.shake * 0.4; this.camera.position.x += (Math.random() - 0.5) * s; this.camera.position.y += (Math.random() - 0.5) * s; }
    if (this.state === 'menu' || this.state === 'boot' || this.state === 'slots' || this.state === 'intro') {
      // fundo animado do menu: câmera girando no hub
      this.time += dt;
      const a = this.time * 0.08;
      this.camera.position.set(Math.sin(a) * 22, 9, Math.cos(a) * 22); this.camera.lookAt(0, 3, 0);
      if (this.levels.group) this.levels.update(dt);
    }
    this.renderer.render(this.scene, this.camera);
    if (this.ui.dbg.on) this.ui.debugInfo(dt);
  }

  async start() {
    this.ui.loading('Montando o casarão…');
    try { const d = await this.levels.load('hub'); this.levelData = d; this.levels.build(d, [], 1); this.levels.colorize(0.12); this.audio.play('titulo'); }
    catch (e) { this.ui.loading('Não foi possível carregar o jogo: ' + e.message + '. Abra por um servidor (veja LEIAME.md).'); return; }
    this.player.root.visible = false; this.player.blob.visible = false;
    this.ui.hide('loading'); this.state = 'menu'; this.ui.show('menu');
  }
}

const game = new Game();
window.__game = game;
game.start();
