// Salvamento automático em localStorage, 3 slots, mais as opções do jogador.
const KEY = 'sete-sois-slot-';
const OPT = 'sete-sois-opcoes';

function safeGet(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (_) { return false; } }

export const PORTAS = [1, 3, 6, 10, 18, 20, 30, 35];   // 20: Pantanal, 30: Sertão, 35: Castelo da Cuca

export class Save {
  constructor() { this.slot = 0; this.data = null; }
  static blank() { return { raios: {}, vidas: 4, moedasRecorde: {}, roupa: 'padrao', introVista: false, criado: Date.now(), atualizado: Date.now() }; }
  static peek(i) { const s = safeGet(KEY + i); if (!s) return null; try { return JSON.parse(s); } catch (_) { return null; } }
  static total(d) { if (!d) return 0; let n = 0; for (const k in d.raios) n += d.raios[k].filter(Boolean).length; return n; }
  use(i, fresh) { this.slot = i; this.data = (!fresh && Save.peek(i)) || Save.blank(); this.write(); }
  write() { if (!this.data) return; this.data.atualizado = Date.now(); this.ok = safeSet(KEY + this.slot, JSON.stringify(this.data)); }
  erase(i) { try { localStorage.removeItem(KEY + i); } catch (_) {} }
  level(name) { if (!this.data) return []; if (!this.data.raios[name]) this.data.raios[name] = [false, false, false, false, false, false, false]; return this.data.raios[name]; }
  setRaio(name, m) { const l = this.level(name); const novo = !l[m - 1]; l[m - 1] = true; this.write(); return novo; }
  totalRaios() { return Save.total(this.data); }
  roupasLiberadas() { const t = this.totalRaios(); const r = ['padrao']; if (t >= 2) r.push('futebol'); if (t >= 4) r.push('quadrilha'); if (t >= 6) r.push('carnaval'); return r; }
  static loadOpts() { const d = { musica: 0.6, efeitos: 0.8, sens: 1, inverter: false, qualidade: 'media', legendas: true }; const s = safeGet(OPT); if (!s) return d; try { return { ...d, ...JSON.parse(s) }; } catch (_) { return d; } }
  static saveOpts(o) { safeSet(OPT, JSON.stringify(o)); }
}
