// Relógio da baía: uma volta completa leva 24 minutos, com o pôr do sol demorado. Decide céu, sol, lua e luzes.
import * as THREE from 'three';
import { FASE, CLIMA, LUA, SOL_LUZ, dirSol } from 'jogo/materiais.js';
import { limitar, mistura } from 'jogo/base.js';

/** Pares [minuto real, hora do jogo]. A hora passa de 24 para facilitar a conta e volta com o resto. */
const PASSOS = [[0, 17.15], [6, 18.25], [7.5, 19.4], [13, 29.2], [16, 31.4], [24, 41.15]];
const suave = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const QUENTE = new THREE.Color(0xffc38c), DIA = new THREE.Color(0xfff0da), LUAR = new THREE.Color(0x9fb6ff);
const CEU = [new THREE.Color(0xb2ccff), new THREE.Color(0xc4defc), new THREE.Color(0x5568a8)], CHAO = [new THREE.Color(0xe1b199), new THREE.Color(0xcdbb9f), new THREE.Color(0x6a4f74)];

export class Relogio {
  constructor(sol, hemi) { this.sol = sol; this.hemi = hemi; this.t = 0; this.dir = new THREE.Vector3().copy(SOL_LUZ); this.solCeu = new THREE.Vector3(); this.versao = 0; this.aplica(true); }
  get hora() { const m = (this.t / 60) % 24; let i = 0; while (i < PASSOS.length - 2 && m > PASSOS[i + 1][0]) i++; const [a, b] = [PASSOS[i], PASSOS[i + 1]]; return (a[1] + ((m - a[0]) / (b[0] - a[0])) * (b[1] - a[1])) % 24; }
  /** Pula para uma hora do dia. */
  vai(h) { let m = 0, md = 99; for (let k = 0; k < 24 * 60; k++) { this.t = k; const d = Math.abs(((this.hora - h + 36) % 24) - 12); if (d < md) { md = d; m = k; } } this.t = m; this.aplica(true); }
  texto() { const h = this.hora, m = Math.floor((h % 1) * 6) * 10; return String(Math.floor(h)).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
  passo(dt) { this.t += dt; }
  aplica(ja = false) {
    const h = this.hora, e = Math.sin(((h - 6) / 12) * Math.PI), dia = suave(0.26, 0.6, e), noite = suave(-0.02, -0.24, e); this.dia = dia; this.noite = noite;
    FASE.r = dia; FASE.g = noite; FASE.b = limitar((limitar(e * 1.02, -0.4, 1) + 0.4) / 1.4, 0, 0.999) + Math.floor(CLIMA.nub * 63.9); this.claro = dia * (1 - 0.75 * CLIMA.nub); dirSol(this.solCeu);
    // Força da luz principal: cai a zero no instante em que o sol passa o bastão para a lua.
    const troca = suave(-0.015, -0.12, e), sol = troca < 0.5 ? 1 - troca * 2 : 0, lua = troca >= 0.5 ? troca * 2 - 1 : 0;
    this.sol.color.copy(QUENTE).lerp(DIA, dia); this.sol.intensity = sol * mistura(3.28, 3.5, dia); if (lua > 0) { this.sol.color.copy(LUAR); this.sol.intensity = lua * 1.25; } this.sol.intensity *= 1 - 0.86 * CLIMA.nub;
    this.hemi.color.copy(CEU[0]).lerp(CEU[1], dia).lerp(CEU[2], noite); this.hemi.groundColor.copy(CHAO[0]).lerp(CHAO[1], dia).lerp(CHAO[2], noite); this.hemi.color.lerp(NUVEM, CLIMA.nub * 0.6 * (1 - noite)); this.hemi.groundColor.lerp(NUVEM, CLIMA.nub * 0.5 * (1 - noite)); this.hemiBase = this.hemi.intensity = mistura(mistura(1.06, 1.3, dia), 2.0, noite);
    // A direção da sombra anda em saltos pequenos: contínua, as bordas ferveriam.
    const alt = Math.max(0.5, Math.asin(limitar(e, -1, 1)) * 0.82), novo = lua > 0 ? LUA : TMP.set(Math.cos(alt) * SOL_LUZ.x, Math.sin(alt) * Math.hypot(SOL_LUZ.x, SOL_LUZ.z), Math.cos(alt) * SOL_LUZ.z).normalize();
    if (ja || this.dir.dot(novo) < 0.99985) { this.dir.copy(novo); this.versao++; }
  }
}
const TMP = new THREE.Vector3(), NUVEM = new THREE.Color(0xaab6c6);
