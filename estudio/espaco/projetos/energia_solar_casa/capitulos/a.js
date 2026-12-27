// A: o apagão, a casa acesa, o céu que volta no tempo e o convite.
export default (c) => {
  const { V, T, REG, CASA, ease, entre, pop, trilha, mascote, brilha, casa, P, lerp } = c;
  return { de: 'A1', desenhar(t, S) {
    const volta = ease(t, T('A4.2') + 0.1, T('A4:sol') + 0.25), dia5 = t >= T('A5') - 0.001 && t < T('A5.3') - 0.001, a6 = t >= T('A6') - 0.001, noite5 = t >= T('A5.3') - 0.001 && !a6;
    S.noite = a6 || dia5 ? 0 : noite5 ? 1 : 1 - volta; S.rua = 1 - ease(t, T('A1.2') - 0.1, T('A1:apagou') + 0.35); S.lampada = dia5 || a6 ? 0 : 1; S.clique = S.lampada; S.casa = 1; S.carga = dia5 ? 0.35 + 0.65 * entre(t, T('A5.2'), T('A5.3')) : 0.9;
    S.desce = S.entra = S.noite < 0.5 ? 1 : 0; S.quadro = S.sobe = S.lamp = S.lampada; S.bat = 1; S.batSent = S.noite > 0.5 ? -1 : 1; S.fioTv = 1;
    if (S.noite > 0.4 && !noite5 && t < T('A4.2')) S.lua = [30, 7, -90];
    if (S.noite < 0.98) S.sol = [t < T('A5') ? lerp(-36, -26, volta) : -26, t < T('A5') ? lerp(-9, 7, volta) : 7, -90];
    if (t < T('A3')) { REG('bairro', V(0, 3, -4), 9); if (t > T('A1.2') + 0.1) REG('apagao', V(-20, 3, -3), 4); }
    if (t > T('A3') - 0.01) REG('casa', V(0, 2.6, -1), 4.4); if (S.lampada) REG('lampada', V(CASA.LAMP[0], 2.4, -1.7), 0.5); if (S.sol) REG('sol', V(S.sol[0], S.sol[1] + 7, -90), 7); if (dia5 && t < T('A5.2') + 0.1) c.choverLuz(t, 0.7); if (dia5) REG('bateria', V(...CASA.BAT), 0.8);
    if (a6) { // o caminho inteiro se acende, do telhado ao interruptor, enquanto ele chama
      const u = (a, b) => ease(t, a, b), p = T('A6:passo'), q = T('A6.3'), f = T('A6:interruptor'); S.desce = u(p, p + 0.5); S.entra = u(p + 0.4, p + 0.9); S.bat = 0; S.quadro = u(q, q + 0.3); S.sobe = u(q + 0.2, f + 0.2); S.lamp = 0; S.fioTv = 0; S.carga = 0.9;
      mascote(t, -1.2, 0.15, 0.1, { cara: 'feliz', d: 0.3 + 2.3 * ease(t, T('A6:passo') - 0.2, T('A6:passo') + 0.2), e: 0.3 + 1.9 * (1 - ease(t, T('A6.2') - 0.1, T('A6.2') + 0.3)), ry: 0.1 });
      REG('paineis', V(0, 4.3, -0.4), 2.5); REG('interruptor', V(...CASA.INT), 0.4); c.estoura(t, f + 0.1, V(CASA.INT[0], CASA.INT[1], -3.2), 0.7, '#FFE27A', 9, 0.35); brilha(V(CASA.INT[0], CASA.INT[1], -3.3), 1.6, c.COR.ca, 0.7 * ease(t, f - 0.1, f + 0.2), t, 0); }
  } };
};
