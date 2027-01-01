// A: a abertura. O ônibus em cima das mãos, o chão que cede, o ônibus que parte ao meio, e os cinco poderes.
export default (c) => {
  const { THREE, V, T, REG, PI, ease, entre, pop, clamp, lerp, trilha, hash, mascote, mundo, VILA, F, PC, partir, kt, poeira, estoura, carimbo, gente, desenhaPalco, X } = c;
  const g = kt.grupo(mundo), p = partir(F.onibus, 0), tampa = PC.tampaCorte(p.caixa), LAR = p.caixa.getSize(V()), metade = p.lados.map((l, s) => { const q = kt.grupo(g); q.add(l); const m = tampa(); m.position.x = s ? 0.012 : -0.012; q.add(m); q.userData.corpo = 'metade' + s; return q; });
  const cr = c.cratera(g, 0, 1);
  const MAO = 1.84;   // altura das mãos dele, com os braços para cima
  return { de: 'A1', esconder() { g.visible = false; }, desenhar(t) {
    if (t < T('A3') - 0.35) {
      g.visible = true; const f = T('A2:fisica'), q = T('A2:quase'), q2 = T('A2:desastre'), af = trilha(t, [[f - 0.1, 0], [f + 0.16, 0.24], [f + 0.55, 0.26], [f + 0.75, 0.52], [T('A2:meio') - 0.1, 0.54], [T('A2:meio') + 0.15, 0.82], [q2, 0.86]]), ergue = 0.16 * ease(t, 0, 1.6), esforco = 0.012 * Math.sin(t * 47) * (1 - entre(t, q2, q2 + 0.3));
      const caiu = entre(t, q2, q2 + 0.42), y0 = MAO - 0.16 + ergue - af, verga = 0.012 * ease(t, 1.2, f) + 0.13 * ease(t, f, q2);
      metade.forEach((m, s) => { const lado = s ? 1 : -1, h = caiu * caiu, bate = Math.sin(PI * entre(t, q2 + 0.42, q2 + 0.75)) * 0.12; m.position.set(lado * 0.62 * ease(t, q2 - 0.02, q2 + 0.4), lerp(y0, 0, h) + bate, 1 + esforco); m.rotation.z = -lado * (verga * (1 - h) + 0.05 * bate); });
      cr.set(ease(t, f - 0.1, f + 0.7), af); mascote(t, 0, -af + esforco, 1, { cara: t < 2.6 ? 'feliz' : t < f ? 'neutro' : 'chocado', d: 2.95, e: 2.95, estica: 1.5, mudo: t > f, cab: [0.05, 0, 0.03 * Math.sin(t * 30) * (t > f ? 1 : 0)], ch: 0 });
      poeira(t, f - 0.05, V(0, 0, 1.4), 1.8, '#C9C4BC', 12, 1.0, 0.6); poeira(t, T('A2:meio') + 0.05, V(0, 0, 1.4), 2.0, '#C9C4BC', 12, 1.0, 0.6); for (const x of [-3.2, 3.2]) poeira(t, q2 + 0.38, V(x, 0, 2.2), 2.4, '#D9D2C4', 14, 1.2, 0.8); estoura(t, q2, V(0, 2.3, 2.3), 2.6, '#FFD23E', 16, 0.8, 0.55);
      const susto = entre(t, q2, q2 + 0.3); gente(VILA.paco, t, -5.3, 0.14, -2.3, 0.5, susto > 0 ? 'Acenar' : 'Andar', susto > 0 ? 0.5 + 0.9 * entre(t, q2, q2 + 1.5) : 0); gente(VILA.dora, t, 5.4, 0.14, -2.3, -0.5, susto > 0 ? 'Acenar' : 'Andar', susto > 0 ? 0.6 + 0.9 * entre(t, q2, q2 + 1.5) : 0);
      REG('onibus', V(0, y0 + 1.3, 1), 3.4); if (t > f - 0.1) REG('afunda', V(0, 0.3, 1), 1); if (t > T('A2.2') - 0.1) REG('partido', V(0, 1.3, 1), 3.6); carimbo(t, T('A2.2:segundos') + 0.15, T('A3') - 0.35, 'ruim', 0.56, 0.5, 0.42); return; }
    const a = T('A3') - 0.35, q = T('A3.2'); desenhaPalco(t, { k: [0, 1, 2, 3, 4].map((i) => pop(entre(t, a + 0.1 + i * 0.16, a + 0.5 + i * 0.16))), treme: t > q - 0.1 ? 1 : 0.35, pula: t < q ? Math.floor((t - a) * 3) % 5 : -1 });
    mascote(t, X.PALCO - 6.5, 0, 0.4, { cara: 'feliz', d: 0.4 + 1.7 * ease(t, T('A3:cinco') - 0.3, T('A3:cinco')), e: 0.2, ry: 0.35 });
  } };
};
