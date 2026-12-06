// O caminho da fila da fábrica: só matemática (sem Three), para poder ser testado no node.
// A fila é UMA linha só: ela serpenteia pelo pátio (faixas ao longo de z, ao lado da linha das estações),
// entra na linha das estações por uma curva em S e segue reta até a saída.
// Direção: ang = 0 aponta para +z; ang = 90° aponta para +x. A posição é (x, z) no chão.
export function criarCaminho({ X0 = 6, DX = 3, N = 15, ZA = -100, ZB = -27, ZSAIDA = 18.1, R = 1.5, RS = 3, FOLGA = 16, PASSO = 0.25 } = {}) {
  const pts = [];
  let x = X0 + DX * (N - 1), z = ZA, th = 0, s = 0;
  const marca = () => pts.push({ x, z, ang: th, s });
  marca();
  const reta = (L) => {
    const n = Math.ceil(L / PASSO), dx = Math.sin(th), dz = Math.cos(th), x0 = x, z0 = z, s0 = s;
    for (let i = 1; i <= n; i++) { const d = (L * i) / n; x = x0 + dx * d; z = z0 + dz * d; s = s0 + d; marca(); }
  };
  const arco = (raio, delta) => {
    const sg = Math.sign(delta), cx = x + raio * sg * Math.cos(th), cz = z - raio * sg * Math.sin(th), th0 = th, s0 = s;
    const n = Math.ceil((raio * Math.abs(delta)) / PASSO);
    for (let i = 1; i <= n; i++) { th = th0 + (delta * i) / n; x = cx - raio * sg * Math.cos(th); z = cz + raio * sg * Math.sin(th); s = s0 + raio * Math.abs(th - th0); marca(); }
  };
  const faixas = [];
  for (let j = N - 1; j >= 0; j--) {
    const s0 = s; reta(ZB - ZA); faixas.push({ j, s0, s1: s });
    if (j > 0) arco(R, (N - 1 - j) % 2 === 0 ? -Math.PI : Math.PI);
  }
  arco(RS, -Math.PI / 2); arco(RS, Math.PI / 2);          // a curva em S que leva do pátio para a linha das estações (x = 0)
  const sLinha = s, zLinha = z;
  reta(ZSAIDA - z);
  const sSaida = s;
  reta(FOLGA);                                             // depois da saída o carro vai embora
  const comp = s;
  function em(sq, o = {}) {
    const q = Math.min(comp, Math.max(0, sq));
    let a = 0, b = pts.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (pts[m].s <= q) a = m; else b = m; }
    const p = pts[a], r = pts[b], e = r.s > p.s ? (q - p.s) / (r.s - p.s) : 0;
    o.x = p.x + (r.x - p.x) * e; o.z = p.z + (r.z - p.z) * e; o.ang = p.ang + (r.ang - p.ang) * e;
    if (sq > comp) o.z += sq - comp;
    return o;
  }
  // em que faixa do pátio está o ponto s (N − 1 = a mais longe, 0 = a mais perto; −1 = já saiu do pátio)
  const faixaDe = (sq) => { for (const f of faixas) if (sq <= f.s1 + R * Math.PI * 0.5) return f.j; return -1; };
  return { em, faixaDe, faixas, comp, sSaida, sLinha, zLinha, N, X0, DX, ZA, ZB };
}
