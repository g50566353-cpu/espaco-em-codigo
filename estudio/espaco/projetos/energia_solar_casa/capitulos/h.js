// H: o Sol vai embora, a rua apaga, o inversor se separa dela e a bateria devolve o que guardou.
export default (c) => {
  const { THREE, V, T, REG, PI, ease, entre, pop, clamp, lerp, ESTACAO, kt, brilha, estoura, mundo, casa, CASA, COR, P, bloco } = c, { malha, basico, mat, grupo, caixa } = kt;
  // a chave que separa a casa da rua, do lado de fora da parede
  const ch = grupo(mundo, [7.6, 2.5, -0.4]); malha(bloco(THREE, 1.7, 1.5, 0.22, 0.12), mat('#FFFFFF', { roughness: 0.35, emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 0.15 }), ch); for (const s of [-1, 1]) malha(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 24), mat('#FFC22E', { roughness: 0.3 }), ch, [s * 0.5, -0.15, 0.16]).rotation.x = PI / 2; const lam = grupo(ch, [-0.5, -0.15, 0.3]), mLam = mat('#19C6B8', { roughness: 0.3, emissive: new THREE.Color('#19C6B8'), emissiveIntensity: 0.3 }); malha(bloco(THREE, 1.12, 0.18, 0.12, 0.05), mLam, lam, [0.5, 0, 0]); caixa(-0.06, 0.06, -2.5, -0.75, -0.08, 0.04, mat('#8D98BC'), ch);
  c.esconderH = () => { ch.visible = false; };
  // a casa sem luz da rua; depois de H7.2 ela é alimentada pela bateria
  c.noiteSemRua = (t, S) => { S.noite = 1; S.rua = 0; S.desce = S.entra = 0; S.lua = [30, 7, -90]; S.casa = 1; S.tv = 1; S.bat = 1; S.batSent = -1; S.quadro = 1; S.fioTv = 1; S.modo = 1; S.leds = 1; S.carga = 0.85; };
  return { de: 'H1', desenhar(t, S) {
    const em = (n) => t >= T(n) - 0.001, n = ease(t, T('H1') + 0.2, T('H1.2') + 0.9), ap = ease(t, T('H2:apaga') - 0.08, T('H2:apaga') + 0.45), volta = ease(t, T('H7.2') - 0.05, T('H7.2') + 0.6);
    S.noite = n; S.por = Math.sin(PI * clamp(n)) * 0.75; S.sol = n < 0.98 ? [lerp(-20, 22, n), lerp(9, -18, n), -90] : null; S.lua = em('H2') ? [30, 7, -90] : null; S.carga = 0.95; S.desce = S.entra = 1 - n > 0.35 ? 1 : 0; S.modo = 1; S.rua = 1 - ap; S.tv = em('H2') ? (volta > 0.7 ? 1 : 1 - ap) : 1; S.casa = 1 - ap + volta; S.fioTv = S.quadro = em('H7') ? volta : 1 - ap > 0.5 ? 1 : 0; S.leds = S.casa > 0.4 || em('H3') ? 1 : 0; S.ruaFio = em('H1.2') && ap < 0.5 ? 1 : 0; S.bat = 0; S.batSent = -1;
    if (S.sol) REG('sol', V(S.sol[0], S.sol[1] + 7, -90), 7); REG('paineis', V(0, 4.3, -0.4), 2.5); if (em('H2')) { REG('bairro', V(0, 3, -4), 9); if (ap > 0.05) REG('apagao', V(-20, 3, -3), 4); }
    if (em('H3') && !em('H5')) { const a = ease(t, T('H3.2') - 0.05, T('H3:desliga') + 0.25); ch.visible = true; lam.rotation.z = 0.95 * a; mLam.color.set(a > 0.5 ? '#FF5A4A' : '#19C6B8'); mLam.emissive.copy(mLam.color); S.modo = 0; S.leds = 0; S.casa = 0.5; REG('inversor', V(...CASA.INV), 0.6); REG('desliga', V(7.6, 2.5, -0.2), 0.95); estoura(t, T('H3:desliga') + 0.15, V(7.6, 2.5, 0.3), 1.3, '#FF9A8A', 10, 0.5); brilha(V(CASA.INV[0], CASA.INV[1], -3.5), 2.6, '#FF8A5C', 0.6 * (1 - ease(t, T('H3.2') - 0.2, T('H3.2'))), t, 0.8); }
    if (em('H4') && !em('H5')) { P.leo.g.visible = true; c.naEscada(t, P.leo, 10.2, 5.1, 3.1, 5.6); REG('eletricista', V(10.2, 4.0, 5.3), 1.1); }
    if (em('H5')) { S.bat = ease(t, T('H5') + 0.1, T('H5') + 0.6); S.casa = 0.5 + 0.5 * volta; S.modo = em('H7') ? 1 : 2; REG('bateria', V(...CASA.BAT), 0.75); if (!em('H6')) brilha(V(CASA.BAT[0], CASA.BAT[1], -3.5), 3.2, COR.ion, 0.75 * ease(t, T('H5:chama') - 0.1, T('H5:chama') + 0.3), t, 0.9); }
    if (em('H6') && !em('H6.2')) { const u = 1 - ease(t, T('H6') + 0.1, T('H6.2') - 0.05), p = c.bolaEm(t, u, true); c.raioG.visible = u < 0.9; c.raioG.position.set(p.x - ESTACAO.MORRO + 1.6, p.y + 1.5, 0.2); }
    if (em('H6.2') && !em('H7')) { c.celulaAberta(true); c.ionsEm(t, 1 - ease(t, T('H6.2') - 0.1, T('H6.3') + 0.9), -1); }
    if (em('H7') && !em('H7.2')) c.chavear(t, ease(t, T('H7') - 0.2, T('H7') + 0.7), ease(t, T('H7') + 0.5, T('H7') + 1.2));
    if (em('H7.2')) REG('caminho', V(0.5, 2.4, -3.0), 2.6);
  } };
};
