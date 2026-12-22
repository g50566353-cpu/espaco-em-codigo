// Voz do próprio navegador: ouvir (SpeechRecognition) e falar (speechSynthesis). No Chrome e no Edge, o áudio do
// microfone vai para o serviço de fala do navegador, não para a IA: ela recebe só o texto.
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
export const temMicrofone = !!Rec;

export class Voz {
  constructor({ aoTexto, aoParcial, aoEstado }) {
    Object.assign(this, { aoTexto, aoParcial, aoEstado, ligada: false, direto: false, falando: false });
  }
  // direto = mãos livres: continua ouvindo depois de cada frase
  ligar(direto) {
    if (!Rec || this.ligada) return;
    this.ligada = true; this.direto = direto; this.aoEstado(true); this.ouvir();
  }
  desligar() {
    this.ligada = false; this.rec?.abort(); this.rec = null; this.aoEstado(false); this.aoParcial('');
  }
  ouvir() {
    if (!this.ligada || this.falando || this.rec) return;
    const r = this.rec = new Rec();
    r.lang = 'pt-BR'; r.interimResults = true; r.continuous = false;
    r.onresult = (e) => {
      const ultimo = e.results[e.results.length - 1], t = ultimo[0].transcript.trim();
      if (ultimo.isFinal) { this.aoParcial(''); if (t) this.aoTexto(t); } else this.aoParcial(t);
    };
    r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.desligar(); this.aoEstado(false, 'O navegador não deixou usar o microfone.'); } };
    r.onend = () => { if (this.rec === r) this.rec = null; if (this.ligada && this.direto) setTimeout(() => this.ouvir(), 250); else if (this.ligada && !this.falando) this.desligar(); };
    try { r.start(); } catch { this.rec = null; }
  }
  falar(texto) {
    if (!texto || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const f = new SpeechSynthesisUtterance(texto.slice(0, 600));
    f.lang = 'pt-BR';
    const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-') === 'pt-BR');
    if (v) f.voice = v;
    // enquanto a IA fala, o microfone fecha: senão ela ouviria a própria voz e se responderia
    this.falando = true; this.rec?.abort();
    f.onend = f.onerror = () => { this.falando = false; this.ouvir(); };
    speechSynthesis.speak(f);
  }
  calar() { window.speechSynthesis?.cancel(); this.falando = false; }
}
