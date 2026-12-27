// B: do Sol à telha. Um pulso atravessa o espaço, os fótons caem, um metro quadrado brilha, a telha esquenta e chega o painel.
export default (c) => {
  const { THREE, V, T, REG, PI, ease, entre, pop, clamp, lerp, estudio, foton, ESTACAO, kt, P, brilha, placa, hash, casa, mundo, estoura } = c, { malha, basico, mat, tela, grupo } = kt;
  // o espaço: o Sol à esquerda, a Terra à direita (perto e pequenos demais de propósito: é uma maquete)
  const X = ESTACAO.SOL, e = estudio(X, '#2A2F86', '#0B0F3C', '#0B0F3C'); e.children[1].visible = false; P.sol2.g.position.set(-5.6, 0.6, -1); e.add(P.sol2.g);
  const est = []; for (let i = 0; i < 90; i++) { const s = malha(new THREE.CircleGeometry(0.03 + 0.05 * hash(i), 8), basico('#FFFFFF'), e, [(hash(i * 3) - 0.5) * 34, (hash(i * 7) - 0.3) * 18, -8.5]); est.push(s); }
  const mar = tela(1024, 512, (g, w, h) => { g.fillStyle = '#1E8BEB'; g.fillRect(0, 0, w, h); g.fillStyle = '#4CC04A'; for (const [x, y, a, b, r] of [[230, 150, 90, 60, 0.3], [300, 320, 55, 105, -0.25], [540, 250, 75, 110, 0.1], [560, 130, 110, 45, 0], [730, 140, 150, 70, 0.1], [860, 350, 60, 38, 0], [130, 110, 60, 40, 0.4]]) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); } g.fillStyle = '#F2FBFF'; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 40, w, 40); });
  const terra = grupo(e, [5.6, 3.3, 0]), glo = malha(new THREE.SphereGeometry(1.25, 48, 32), mat('#FFFFFF', { map: mar, roughness: 0.6, emissive: new THREE.Color('#1E6BD8'), emissiveIntensity: 0.18 }), terra); terra.rotation.z = -0.35; malha(new THREE.SphereGeometry(1.36, 40, 28), basico('#8FD8FF', { transparent: true, opacity: 0.18, depthWrite: false }), terra);
  const pulsos = Array.from({ length: 7 }, () => foton(e)), caminho = malha(new THREE.PlaneGeometry(1, 0.05), basico('#FFE27A', { transparent: true, opacity: 0.5 }), e);
  // os fótons que chovem na casa e o metro quadrado, colados na água do telhado
  const chuva = Array.from({ length: 34 }, () => foton(mundo)), DIR = V(0.42, -0.8, -0.42).normalize(); const quad = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), DIR); chuva.forEach((f) => { f.quaternion.copy(quad); f.scale.setScalar(0.85); });
  const metro = grupo(casa.agua, [-1.1, 0.0, 0.06]), mM = basico('#FFE27A', { transparent: true, opacity: 0.55, depthWrite: false }); malha(new THREE.PlaneGeometry(1.5, 1.5), mM, metro); for (const [x, y, a, b] of [[0, 0.75, 1.6, 0.1], [0, -0.75, 1.6, 0.1], [0.75, 0, 0.1, 1.6], [-0.75, 0, 0.1, 1.6]]) malha(new THREE.BoxGeometry(a, b, 0.1), basico('#FFFFFF'), metro, [x, y, 0.02]);
  const calor = Array.from({ length: 9 }, () => { const g = grupo(mundo), m = basico('#FF4A2A', { transparent: true, opacity: 0.9 }); malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => V(0.12 * Math.sin(i / 24 * 3 * PI), i / 24 * 0.9, 0))), 60, 0.06, 10), m, g); return { g, m }; });
  // usado também pelos capítulos E e J: fótons caindo no telhado com força a (0 a 1)
  c.choverLuz = (t, a) => chuva.forEach((f, i) => { const v = (t * 0.95 + hash(i)) % 1, x = -6 + 12 * hash(i * 3.7), z0 = -1.3 + 2.0 * hash(i * 5.1), y = 5.05 - (z0 + 1.6) * 0.88, d = 6.5 * (1 - v); f.visible = hash(i * 9.3) < a; f.position.set(x - DIR.x * d, y - DIR.y * d, z0 - DIR.z * d); });
  c.esconderLuz = () => { chuva.forEach((f) => { f.visible = false; }); metro.visible = false; calor.forEach((q) => { q.g.visible = false; }); };
  c.esquentar = (t, a) => calor.forEach((q, i) => { const v = (t * 0.7 + i / 9) % 1; q.g.visible = a > 0.02; q.g.position.set(-5 + 1.25 * i, 4.4 + 1.3 * v + 0.35 * (i % 2), 0.2 - 0.6 * (i % 2)); q.m.opacity = a * Math.sin(PI * v); });
  return { de: 'B1', desenhar(t, S) {
    glo.rotation.y = 0.35 * t + 2.2; S.paineis = 0; S.trilhos = 0; S.desce = S.entra = S.bat = 0; S.tv = 1; S.sol = [-26, 9, -90]; S.modo = 0; S.leds = 0;
    if (t < T('B3')) { REG('sol', V(X - 5.6, 3.3, 0), 2.7); REG('terra', V(X + 5.6, 3.3, 0), 1.3); brilha(V(X - 5.6, 3.3, -1.6), 9, '#FFC23E', 0.8, t, 0.9);
      const a = T('B2') + 0.25, b = T('B2.2') + 1.5, u = entre(t, a, b); pulsos.forEach((f, i) => { const v = u * 1.0 - i * 0.03; f.visible = t > a && v > 0; const x = lerp(-3.0, 4.3, clamp(v)); f.position.set(x, 3.3 + 0.32 * ((i % 3) - 1), 0.4); f.scale.setScalar(0.75); if (clamp(v) >= 1) f.visible = false; }); caminho.visible = u > 0; caminho.scale.x = Math.max(0.01, 7.3 * u); caminho.position.set(-3 + 3.65 * u, 3.3, 0.1);
      if (u > 0) REG('viagem', V(X + lerp(-3, 4.3, u), 3.3, 0.4), 0.8); const min = Math.min(8, Math.floor(u * 8.33)); placa(min + ' min', V(X + 0.6, 5.35, 0.5), pop(entre(t, a, a + 0.3)), 0.85); estoura(t, b - 0.02, V(X + 4.4, 3.3, 1.4), 1.6, '#FFE27A', 12, 0.6); return; }
    REG('telhado', V(0, 4.3, -0.4), 2.6); REG('fotons', V(0, 6, 0.4), 2.2);
    const some = 1 - ease(t, T('B7') - 0.3, T('B7')); c.choverLuz(t, (t < T('B4') ? 0.6 : 1) * (0.35 + 0.65 * some)); const k = pop(entre(t, T('B5.2') - 0.1, T('B5.2') + 0.3)) * (1 - ease(t, T('B6') - 0.1, T('B6') + 0.2)); metro.visible = k > 0.01; metro.scale.setScalar(Math.max(0.01, k)); mM.opacity = 0.45 + 0.2 * Math.sin(t * 6); if (k > 0.2) REG('metro', V(-1.1, 4.3, -0.4), 0.9);
    placa('1.000 W', V(-1.1, 6.1, 0.4), pop(entre(t, T('B5:mil') - 0.1, T('B5:mil') + 0.25)) * (1 - ease(t, T('B6') - 0.1, T('B6') + 0.1)), 0.75);
    const q = ease(t, T('B6.2'), T('B6:esquentar') + 0.4) * some; S.telha = q; c.esquentar(t, q); if (q > 0.1) REG('telha', V(0, 4.3, -0.4), 2.4);
    if (t > T('B7') - 0.05) { S.paineis = 0.999 * entre(t, T('B7:ele') - 0.1, T('B7.2') + 0.7); REG('painel', V(0, 4.3, -0.3), 2.4); estoura(t, T('B7.2') + 0.5, V(0, 4.8, 1.0), 4.6, '#BFE0FF', 14, 0.9); }
  } };
};
