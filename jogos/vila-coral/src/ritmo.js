// Qualidade automática: decide pelo tempo entre quadros, sem tocar na tela. Fica separada para poder ser testada com tempos inventados.
/**
 * Mede em janelas de 1,5 s e ignora engasgos soltos. Desce quando a imagem atrasa e sobe quando sobra folga por bastante tempo.
 * Se descer até o fim não melhora nada, quem segura os quadros é o aparelho (modo de pouca energia, 30 por segundo) e não o desenho:
 * a qualidade volta ao que era e só cai de novo se ficar mais lento que isso.
 */
export class Ritmo {
  constructor({ nivel, min, max }) { this.nivel = nivel; this.min = min; this.max = max; this.l = []; this.soma = 0; this.aquece = 2; this.folga = 0; this.espera = 8; this.prova = null; this.teto = 0; this.subiu = false; this.firme = 0; }
  muda(n) { this.nivel = n; this.aquece = 1; this.folga = 0; this.firme = 0; return n; }
  /** Recebe o tempo do quadro em segundos. Devolve o nível novo quando ele muda; senão, null. */
  passo(dt) {
    // Um quadro muito longo sozinho é a página que estava parada. Dois seguidos já são lentidão.
    if (dt > 0.25) { if (!this.longo) { this.longo = true; return null; } dt = Math.min(dt, 0.5); } else this.longo = false;
    if (this.aquece > 0) { this.aquece -= dt; return null; }
    this.l.push(dt); this.soma += dt; if (this.soma < 1.5) return null;
    const l = this.l.sort((a, b) => a - b), n = Math.max(1, Math.floor(l.length * 0.9)); let med = 0; for (let i = 0; i < n; i++) med += l[i] / n; this.l = []; this.soma = 0;
    if (this.teto && med < this.teto * 0.8) this.teto = 0;
    const lento = med > 0.0235 && med > this.teto * 1.2;
    if (this.prova) {
      const p = this.prova; if (med < p.med * 0.9) this.prova = null;
      else if (this.nivel >= this.max) { this.prova = null; this.teto = med; return this.muda(p.de); }
    }
    if (lento && this.nivel < this.max) {
      // Subiu há pouco e não aguentou: demora cada vez mais para tentar de novo.
      if (this.subiu) { this.espera = Math.min(900, this.espera * 6); this.subiu = false; }
      this.prova ||= { med, de: this.nivel }; return this.muda(this.nivel + 1);
    }
    if (med < 0.0172 && this.nivel > this.min) { if (++this.folga > this.espera) { this.subiu = true; return this.muda(this.nivel - 1); } } else this.folga = 0;
    this.firme++; return null;
  }
}
/** Tela de 120 ou 144 por segundo desenha um quadro sim, outro não: o jogo continua liso e o aparelho esquenta menos. A de 90 fica como está. */
export const cedoDemais = (desde) => desde < 10.2;
