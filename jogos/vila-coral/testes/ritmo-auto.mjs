// A qualidade automática com tempos inventados: aparelho bom, limitado a 30, lento de verdade, com engasgos e tela de 120. Uso: node testes/ritmo-auto.mjs
import { Ritmo, cedoDemais } from '../src/ritmo.js';
let ruins = 0; const ve = (nome, ok, x) => { console.log(ok ? 'certo ' : 'ERRADO', nome, x); if (!ok) ruins++; };
/** ms(nivel, segundos) devolve o tempo do quadro. Devolve os níveis por onde passou. */
const roda = (ms, seg = 120, nivel = 2) => { const r = new Ritmo({ nivel, min: 1, max: 5 }), h = [nivel]; for (let t = 0; t < seg;) { const d = ms(r.nivel, t) / 1000; t += d; const n = r.passo(d); if (n !== null) h.push(n); } return h; };
const vsync = (x) => Math.ceil(x / 16.67 - 0.01) * 16.67, PX = [4, 2.25, 1.56, 1, 0.64, 0.42];
let h = roda(() => 16.67); ve('com folga sobe um nível e para', h.join() === '2,1', h.join());
h = roda(() => 33.3); ve('preso em 30 por segundo volta à qualidade de antes', h.join() === '2,3,4,5,2', h.join());
h = roda((n) => vsync(4 + 16 * PX[n])); ve('lento por causa dos pontos desce até ficar liso', vsync(4 + 16 * PX[h.at(-1)]) < 20, h.join());
h = roda((n) => vsync(4 + 16 * PX[n]), 900); ve('não fica subindo e descendo', h.length < 12, h.length + ' trocas em 15 minutos');
h = roda((n) => vsync(8 + 16 * PX[n])); ve('aparelho fraco que só fica liso no último nível chega lá', h.includes(5) && h.at(-1) >= 4 && h[4] !== 2, h.join());
h = roda(() => 300, 30); ve('mais de 250 ms por quadro também conta como lento', h.includes(3), h.join());
h = roda((n, t) => (Math.floor(t * 60) % 45 === 0 ? 120 : 16.67)); ve('engasgo solto não derruba a qualidade', Math.max(...h) === 2, h.join());
h = roda((n, t) => (t < 40 ? 33.3 : 16.67)); ve('saiu do modo de pouca energia e sobe', h.at(-1) === 1, h.join());
h = roda((n, t) => (t < 30 ? 33.3 : n < 4 ? 50 : 33.3)); ve('preso em 30 e depois mais lento ainda desce', h.at(-1) === 4, h.join());
h = roda((n, t) => (t > 20 && t < 21 ? 900 : 16.67), 60); ve('página parada não conta', Math.max(...h) === 2, h.join());
const conta = (hz) => { let antes = 0, q = 0; for (let t = 1000 / hz; t <= 1000; t += 1000 / hz) { if (cedoDemais(t - antes)) continue; antes = t; q++; } return q; };
ve('tela de 60, 90, 120 e 144', conta(60) >= 59 && conta(90) >= 89 && Math.abs(conta(120) - 60) < 2 && Math.abs(conta(144) - 72) < 2, [60, 90, 120, 144].map(conta).join());
process.exit(ruins ? 1 : 0);
