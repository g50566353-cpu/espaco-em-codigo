// B: superforça. O caminhão na mão, o peso que desce até a sola, a conta da pressão, o sapatão, o avião e o prédio.
export default (c) => {
  const { THREE, V, T, REG, PI, ease, entre, pop, clamp, lerp, trilha, hash, mascote, mundo, vazio, estudio, F, PC, kt, poeira, estoura, carimbo, placa, seta, copia, cratera, titulo, heroi, mao, brilha, sombra, X } = c, { mat, malha, grupo, basico, tela } = kt;
  const XR = 20, ZR = 2.5, MAO = 1.84;
  // ---------- a rua: o caminhão, o peso em setas douradas e o buraco ----------
  const rua = grupo(mundo), cam = F.caminhao.clone(); rua.add(cam); cam.userData.corpo = 'caminhao'; const cr = cratera(rua, XR, ZR);
  const setas = Array.from({ length: 16 }, () => { const s = seta(rua, '#FFC22E', 0.34, 0.1, 0.17); return s; });
  const chapa = malha(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 48), mat('#7FC4FF', { roughness: 0.15, metalness: 0.5 }), rua, [XR, 0.03, ZR]); chapa.userData.chao = true;
  // o sapatão de palhaço: um par que cresce em volta do pé dele; e o nariz vermelho
  const sap = [-1, 1].map((l) => { const g = PC.tenis(rua, [0, 0, 0], '#E8303A'); PC.esf(0.34, mat('#FFD23E', { roughness: 0.4 }), g, [0, 0.62, 1.0]); g.traverse((o) => { o.userData.encaixe = true; }); return g; });
  const nariz = PC.esf(0.085, mat('#E8303A', { roughness: 0.25 }), heroi.gCabeca, [0, 0.33, 0.4]); nariz.userData.encaixe = true;
  // ---------- a sola: o par de tênis em cima da folha; o pneu e a sola com as barras; o prego ----------
  const so = estudio(X.SOLA, '#FFC46B', '#E8763A', '#F0A860'), calca = heroi.mats.calca;
  const perna = (g, x) => { PC.cil(0.36, 0.36, 9, calca, g, [x, 5.6, -0.5]); };
  const par = grupo(so, [0, 0.06, 0.1]); par.userData.corpo = 'par'; for (const x of [-0.56, 0.56]) { const t = PC.tenis(par, [x, 0, 0]); perna(t, 0); } par.traverse((o) => { o.userData.encaixe = true; });
  const folha = malha(new THREE.BoxGeometry(3.25, 0.03, 2.5), mat('#FFFFFF', { roughness: 0.9, emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 0.15 }), so, [0, 0.02, 0.1]); for (let i = 0; i < 9; i++) { const l = malha(new THREE.PlaneGeometry(3.1, 0.02), basico('#8FB4E8', { polygonOffset: true, polygonOffsetFactor: -2 }), folha, [0, 0.017, -1 + i * 0.25]); l.rotation.x = -PI / 2; }
  const pesao = [-1, 1].map((l) => { const s = seta(so, '#FF4A3A', 1.5, 0.36, 0.7); s.rotation.z = -PI / 2; s.position.set(l * 2.15, 2.6, 0.3); return s; });
  const cmp = grupo(so, [11, 0, 0]), pn = PC.pneu(cmp, [-2.3, 1.32, -0.6], 1.3), pe = PC.tenis(cmp, [2.2, 0, -0.6]); perna(pe, 0); pe.userData.corpo = 'pe'; pn.userData.corpo = 'pneu'; pe.rotation.y = -0.5;
  const bar = [[-0.55, '#3ED06A'], [3.9, '#FF4A3A']].map(([x, cor]) => { const b = malha(new THREE.BoxGeometry(0.8, 1, 0.5), PC.brilho(cor, 0.25), cmp, [x, 0, 0.2]); b.geometry.translate(0, 0.5, 0); return b; });
  const pg = PC.prego(so, [-12, 0, 0]), mart = F.martelo.clone(), KM = 0.95, pivo = grupo(so, [-12, 0, 0]); mart.scale.setScalar(KM); pivo.add(mart);
  // a face que bate é medida no próprio modelo: a ponta -x da cabeça (a parte de cima); com o cabo deitado ela aponta para baixo, no centro do prego
  const cab0 = new THREE.Box3(); mart.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.x < -0.6) cab0.expandByPoint(v); } }); const faceX = cab0.min.x * KM, faceY = (cab0.min.y + cab0.max.y) / 2 * KM, faceZ = (cab0.min.z + cab0.max.z) / 2 * KM, BRACO = 2.6;
  mart.rotation.z = PI / 2; mart.position.set(-BRACO + faceY, -faceX, -faceZ);
  // ---------- a pista: o avião apoiado nas rodas, as setas que espalham o peso e o pedaço de lataria ----------
  const pi = vazio(X.PISTA), ch = (w, d, m, y, z) => { const p = malha(new THREE.PlaneGeometry(w, d), m, pi, [0, y, z]); p.rotation.x = -PI / 2; p.userData.chao = true; }; ch(500, 500, mat('#63C94A', { roughness: 0.95 }), -0.05, -80); ch(300, 24, mat('#6A7288', { roughness: 0.95 }), 0, 2); for (let i = -14; i < 15; i++) { const f = malha(new THREE.PlaneGeometry(3, 0.35), basico('#FFFFFF', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), pi, [i * 7, 0.01, 8.6]); f.rotation.x = -PI / 2; }
  const torre = grupo(pi, [-16, 0, -26]); PC.cil(1.2, 1.6, 11, mat('#F2F5FA'), torre, [0, 5.5, 0]); PC.cil(2.7, 2.0, 2.2, mat('#2F6FB8', { roughness: 0.1 }), torre, [0, 12, 0]); PC.cil(3, 3, 0.5, mat('#FF5A4A'), torre, [0, 13.3, 0]); for (let i = 0; i < 9; i++) copia('nuvem', pi, -40 + i * 10, 15 + 5 * hash(i), -60, 1.6 + hash(i * 3)); for (let i = 0; i < 8; i++) copia('arvore', pi, -34 + i * 10, -0.05, -24 - 6 * hash(i), 1.2);
  const av = PC.aviao(pi);   // o bico aponta para -x; asas ao longo de z
  const verdes = [[1.5, 4.9], [0.3, 2.4], [0.3, -2.4], [1.5, -4.9]].map(([x, z]) => { const s = seta(pi, '#2FCB6A', 1.15, 0.28, 0.55); s.rotation.z = PI / 2; s.userData.p = [x, z]; return s; }), rodas = [0, 1, 2].map(() => { const s = seta(pi, '#2FCB6A', 0.85, 0.24, 0.46); s.rotation.z = PI / 2; return s; }), verm = [-1, 1].map(() => { const s = seta(pi, '#FF3A3A', 0.8, 0.22, 0.42); s.rotation.z = -PI / 2; return s; });
  const lat = PC.lataria(pi), furo = PC.lataria(pi, true); lat.userData.corpo = 'lataria';
  // ---------- o prédio pela quina ----------
  const pr = vazio(X.PREDIO), cho = malha(new THREE.PlaneGeometry(260, 260), mat('#C9D0DE', { roughness: 0.95 }), pr, [0, -0.01, 0]); cho.rotation.x = -PI / 2; cho.userData.chao = true; const gr = malha(new THREE.PlaneGeometry(260, 120), mat('#63C94A', { roughness: 0.95 }), pr, [0, 0.0, -68]); gr.rotation.x = -PI / 2; gr.userData.chao = true;
  const pd = F.predio.clone(); pd.position.set(3.4, 0, -2.5); pr.add(pd); pd.userData.corpo = 'predio'; copia('comercial', pr, -11, 0, -16); copia('sobrado', pr, 15, 0, -14); for (let i = 0; i < 5; i++) copia('arvore', pr, -18 + i * 3.4, 0, -9 - 2 * hash(i), 1); for (let i = 0; i < 7; i++) copia('nuvem', pr, -30 + i * 10, 17 + 4 * hash(i), -50, 1.5);
  const QX = 3.4 - 5.72, QZ = -2.5 + 4.05, desce = Array.from({ length: 6 }, () => { const s = seta(pr, '#FFC22E', 0.9, 0.28, 0.5); s.rotation.z = -PI / 2; return s; }), tij = PC.tijolo(pr); tij.userData.corpo = 'tijolo'; const vao = malha(new THREE.PlaneGeometry(0.66, 0.3), basico('#3A1E1A', { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), pr, [QX + 0.45, 1.15, QZ + 0.012]);
  const some = (l) => l.forEach((o) => { o.visible = false; });

  const naRua = (t) => {
    rua.visible = true; const a = T('B2:mete'), sobe = T('B2.2:levanta'), rac = T('B5.2:asfalto'), af0 = T('B5.3:afunda'), sp = T('B65.2:cada'), ind = T('B7');
    const y = trilha(t, [[sobe - 0.5, 0], [sobe + 0.5, 2.15], [sobe + 0.95, 2.15], [sobe + 1.3, MAO - 0.16]]), z = trilha(t, [[sobe + 0.35, ZR - 2.0], [sobe + 0.95, ZR]]), bu = t > T('B65') - 0.05 ? 0 : 0.9 * ease(t, af0 - 0.05, af0 + 0.45), treme = 0.01 * Math.sin(t * 45) * (t > T('B3') && t < T('B6.fim') ? 1 : 0);
    const firme = t > ind - 0.05, xr = XR; cam.visible = t < ind - 0.05; cam.position.set(xr, y - bu + treme, z); cam.rotation.set(0, 0, 0); cr.set(t > T('B65') - 0.05 ? 0 : 0.45 * ease(t, rac - 0.1, rac + 0.3) + 0.55 * ease(t, af0 - 0.05, af0 + 0.4));
    const k = ease(t, sobe - 0.3, sobe + 0.6), pega = ease(t, a - 0.1, a + 0.3); chapa.visible = firme; if (firme) chapa.scale.setScalar(pop(entre(t, T('B7:chao') - 0.1, T('B7:chao') + 0.25)) || 0.01);
    const pulo = firme ? 0.5 * Math.sin(PI * entre(t, T('B7:indestrutivel') - 0.35, T('B7:indestrutivel') + 0.05)) : 0;
    mascote(t, xr, firme ? 0.08 + pulo : -bu + treme, ZR, firme ? { cara: 'feliz', d: 0.5, e: 0.5 } : { cara: t < T('B3') ? 'feliz' : t < T('B65') ? 'chocado' : 'triste', dx: -lerp(0.9 * pega, 3.0, k), ex: -lerp(0.9 * pega, 3.0, k), d: 0.12, e: 0.12, estica: 1 + 0.5 * k, ch: 0, rx: 0 });
    // o peso: setas que descem do caminhão pelos braços, pelas pernas e chegam na sola
    const ate = trilha(t, [[T('B3.2') - 0.1, 0], [T('B3.2:bracos') + 0.1, 0.4], [T('B3.3') + 0.1, 0.45], [T('B3.3:pernas') + 0.2, 0.8], [T('B3.4') + 0.2, 1]]), fim = t > T('B65') - 0.05 || firme;
    setas.forEach((s, i) => { const l = i % 2 ? 1 : -1, u = ((i >> 1) / 8 + t * 0.45) % 1; s.visible = !fim && t < T('B5.2') && ate > 0.02 && u < ate; if (!s.visible) return; const yy = lerp(1.78, 0.1, u), xx = l * (u < 0.45 ? 0.5 : lerp(0.5, 0.15, ease(u, 0.45, 0.66))); s.position.set(xr + xx, yy - bu, ZR + 0.42); s.rotation.z = -PI / 2; const e = Math.min(1, u * 8, (1 - u) * 8, (ate - u) * 12 + 0.02); s.scale.setScalar(Math.max(0.01, e * 0.8)); });
    if (!fim && t > T('B3.4') - 0.1) { const b = ease(t, T('B3.4:sola') - 0.2, T('B3.4:sola') + 0.1); for (const l of [-1, 1]) brilha(V(xr + l * 0.13, 0.05 - bu, ZR + 0.3), 0.75 * b, '#FF5A2E', 0.8 * b); REG('sola', V(xr, 0.15, ZR), 0.4); }
    const cres = t > T('B65') - 0.05 && !firme ? ease(t, T('B65.2:sapato') - 0.15, T('B65.2:maior')) : -1; sap.forEach((g, i) => { const l = i ? 1 : -1; g.visible = cres >= 0; g.position.set(xr + l * lerp(0.13, 0.36, Math.max(0, cres)), 0.01, ZR + 0.05 + 0.18 * Math.max(0, cres)); g.rotation.y = l * 0.42 * Math.max(0, cres); g.scale.setScalar(lerp(0.25, 0.56, Math.max(0, cres))); }); nariz.visible = t > T('B65.3:palhaco') - 0.25 && !firme; if (nariz.visible) nariz.scale.setScalar(Math.max(0.01, pop(entre(t, T('B65.3:palhaco') - 0.25, T('B65.3:palhaco') + 0.05))));
    placa('20 toneladas', V(xr, Math.min(y - bu + 3.1, 3.5), z + 0.6), t < T('B65') ? pop(entre(t, T('B2:vinte') - 0.05, T('B2:vinte') + 0.25)) * (1 - ease(t, sobe - 0.5, sobe - 0.3)) : 0, 0.62);
    if (cres >= 0) placa('5x maior', V(xr + 1.55, 0.95, ZR + 0.6), pop(entre(t, T('B65.2:cinco') - 0.05, T('B65.2:cinco') + 0.25)), 0.5);
    poeira(t, rac, V(xr, 0, ZR + 0.5), 1.4, '#C9C4BC', 10, 0.9, 0.5); poeira(t, af0 + 0.1, V(xr, 0, ZR + 0.5), 1.9, '#C9C4BC', 12, 1.0, 0.6); if (firme) estoura(t, T('B7:indestrutivel') + 0.05, V(xr, 0.25, ZR + 0.6), 1.5, '#FFFFFF', 10, 0.45, 0.45);
    REG('caminhao', V(xr, y - bu + 1.3, z), 2.8); REG('peso', V(xr, 1 - bu, ZR), 0.9); if (t > rac - 0.2) { REG('racha', V(xr, 0.05, ZR), 1); REG('afunda', V(xr, 0.3, ZR), 1); } REG('sapatao', V(xr, 0.3, ZR), 0.8); carimbo(t, T('B6') + 0.12, T('B65') - 0.06, 'ruim', 0.56, 0.5, 0.42);
  };
  const sola = (t) => {
    const b4 = T('B4'), b5 = T('B5'), pr0 = T('B5.4'); const cai = ease(t, b4 - 0.1, b4 + 0.35); pesao.forEach((s) => { s.position.y = 2.6 - 0.35 * Math.abs(Math.sin((t - b4) * 3.2)); s.scale.setScalar(Math.max(0.01, cai)); }); placa('20 toneladas', V(X.SOLA, 2.75, 0.3), t < b5 - 0.3 ? pop(entre(t, b4 - 0.05, b4 + 0.25)) : 0, 0.7);
    folha.visible = t > T('B4.2:folha') - 0.45; const fo = ease(t, T('B4.2:folha') - 0.45, T('B4.2:folha') - 0.05); folha.position.z = lerp(6, 0.1, fo); par.position.y = 0.06 + 0.35 * Math.sin(PI * entre(t, T('B4.2:folha') - 0.5, T('B4.2:folha') + 0.05)); placa('folha A4', V(X.SOLA + 1.9, 0.55, 1.9), pop(entre(t, T('B4.2:papel') - 0.1, T('B4.2:papel') + 0.2)) * (t < b5 - 0.2 ? 1 : 0), 0.46);
    const q = ease(t, T('B5:vezes') - 0.1, T('B5:pressao')); bar[0].scale.y = Math.max(0.01, 0.82 * ease(t, b5, b5 + 0.4)); bar[1].scale.y = Math.max(0.01, 0.82 * ease(t, b5, b5 + 0.4) + 3.28 * q); placa('pneu', V(X.SOLA + 11 - 2.3, 3.1, 0.3), t > b5 - 0.1 && t < pr0 - 0.3 ? 1 : 0, 0.46); placa('5x', V(X.SOLA + 11 + 3.9, 4.45, 0.8), t < pr0 - 0.3 ? pop(entre(t, T('B5:cinco') - 0.05, T('B5:cinco') + 0.25)) : 0, 0.7);
    // três marteladas; o prego desce a cada uma
    const bt = [pr0 + 0.16, pr0 + 0.62, pr0 + 1.08]; let d = 0, ang = 0.62; bt.forEach((x) => { d += 0.42 * ease(t, x, x + 0.07); ang -= 0.62 * Math.pow(entre(t, x - 0.16, x), 2); ang += 0.62 * ease(t, x + 0.1, x + 0.28); }); pg.prego.position.y = 1.8 - d;
    // o eixo do braço fica na altura do topo do prego: na batida (ang = 0) a face encosta exatamente nele e desce junto
    pivo.position.set(-12 + BRACO, 1.8 - d + 2.03, 0.1); pivo.rotation.z = -ang; bt.forEach((x) => estoura(t, x, V(X.SOLA - 12, pg.prego.position.y + 2.0, 0.6), 0.9, '#FFF1B0', 8, 0.35, 0.28));
    REG('sola', V(X.SOLA, 0.4, 0.2), 1.3); REG('folha', V(X.SOLA, 0.1, 0.2), 1.5); REG('pneu', V(X.SOLA + 11, 1.6, 0), 3); REG('prego', V(X.SOLA - 12, 2.4, 0), 1.4);
  };
  const LX = -3.2, LY = 1.85;   // onde ele arranca o pedaço: na lateral, na frente da asa
  const pista = (t) => {
    const mz = T('B8.4'), pu = T('B9'), sai = T('B9.2'), as = pop(entre(t, T('B8.2:asas') - 0.15, T('B8.2:asas') + 0.25)), ro = pop(entre(t, T('B8.3:rodas') - 0.15, T('B8.3:rodas') + 0.25)), lim = t < mz - 0.1, alto = t >= mz - 0.1 && t < pu - 0.1;
    av.position.set(0, alto ? MAO - 0.97 + 0.015 * Math.sin(t * 43) : 0, 0); av.rotation.z = alto ? 0.035 * Math.sin(t * 2.2) : 0; verdes.forEach((s) => { const [x, z] = s.userData.p; s.visible = as > 0.02 && lim; s.scale.setScalar(Math.max(0.01, as)); s.position.set(x, 2.55 + 0.12 * Math.sin(t * 5), z); }); rodas.forEach((s, i) => { s.visible = ro > 0.02 && lim; s.scale.setScalar(Math.max(0.01, ro)); s.position.set([-4.3, 0.75, 0.75][i], 0.62 + 0.06 * Math.sin(t * 5), [0.62, 1.95, -1.95][i]); });
    REG('aviao', V(X.PISTA, 2, 0), 5); REG('asas', V(X.PISTA, 1.9, 3), 2.5); REG('rodas', V(X.PISTA, 0.5, 1), 2.2); some(verm); furo.visible = lat.visible = t > sai - 0.05;
    if (lim) return mascote(t, X.PISTA - 7.3, 0, 2.6, { cara: 'feliz', ry: -0.15, d: 0.2 + 1.5 * ease(t, T('B7.2:objeto') - 0.2, T('B7.2:objeto') + 0.1), e: 0.2 });
    if (alto) { mascote(t, X.PISTA + 0.01 * Math.sin(t * 45), 0, 0, { ry: -PI / 2, cara: 'chocado', d: 2.95, e: 2.95, estica: 1.5 }); const v = pop(entre(t, T('B8.5:duas') - 0.15, T('B8.5:duas') + 0.2)); verm.forEach((s, i) => { s.visible = v > 0.02; s.scale.setScalar(Math.max(0.01, v)); s.position.set(-0.4, 1.3 + 0.08 * Math.sin(t * 6), (i ? 1 : -1) * 1.15); s.rotation.set(0, -PI / 2, PI / 2, 'YXZ'); }); REG('maos', V(X.PISTA, 1.7, 0), 0.8); return; }
    const w = ease(t, sai - 0.05, sai + 0.35), px = X.PISTA + LX, pz = 1.58 + 1.5 * w, tr = 0.014 * Math.sin(t * 47) * (t < sai ? 1 : 0); furo.position.set(LX, LY + 0.1, 1.0);
    mascote(t, px + tr, 0, pz, { ry: PI * (1 - w), rx: -0.12 * (1 - w), cara: w > 0.3 ? 'surpreso' : 'bravo', dx: -lerp(1.75, 1.35, w), ex: -lerp(1.75, 1.35, w), d: 0.1, e: 0.1 });
    const h = mao(1).add(mao(-1)).multiplyScalar(0.5); lat.position.set(h.x - X.PISTA, h.y - 0.12, h.z + 0.1); lat.rotation.set(-0.1, 0, 0.08 * Math.sin(t * 3)); REG('maos', V(px, 1.3, pz), 0.8); REG('lataria', lat.getWorldPosition(V()), 0.7); estoura(t, sai, V(px, 1.8, 2.2), 1.4, '#FFD23E', 12, 0.5, 0.45);
  };
  const noPredio = (t) => {
    const s1 = T('B10.3'), nm = T('B10.4'), ti = T('B10.5'), w = ease(t, ti + 0.1, ti + 0.6), mx = X.PREDIO + QX - 0.15 - 0.75 * w, mz = QZ + 0.62 + 0.55 * w, forca = t > T('B10:tenta') && t < ti ? 1 : 0, tr = 0.014 * Math.sin(t * 45) * forca; mascote(t, mx + tr, 0, mz, { ry: lerp(2.5, 0.1, w), cara: w > 0.3 ? 'triste' : 'bravo', dx: -lerp(1.45, 1.3, w), ex: -lerp(1.45, 1.3, w), d: 0.12, e: 0.12, rx: 0.0 });
    desce.forEach((s, i) => { const u = (i / 6 + t * 0.16) % 1; s.visible = t > s1 - 0.1 && t < nm - 0.1; s.position.set(QX + 0.95, lerp(12.5, 2.2, u), QZ + 0.9); s.scale.setScalar(1.7 * Math.max(0.01, Math.min(1, u * 7, (1 - u) * 7, (t - s1 + 0.1) * 5))); }); vao.visible = tij.visible = w > 0.001 || t > ti + 0.05; const h = mao(1).add(mao(-1)).multiplyScalar(0.5); tij.position.set(h.x - X.PREDIO, h.y + 0.1, h.z + 0.14); tij.rotation.y = lerp(1.2, 0.1, w); REG('predio', V(X.PREDIO + 2, 6, 1), 4); REG('tijolo', tij.getWorldPosition(V()), 0.35); poeira(t, ti + 0.1, V(X.PREDIO + QX + 0.3, 0.8, QZ + 0.5), 0.8, '#E0B8A0', 8, 0.8, 0.5); carimbo(t, T('B11') + 0.12, T('B12') - 0.06, 'ruim', 0.56, 0.5, 0.26);
  };
  return { de: 'B1', esconder() { rua.visible = nariz.visible = lat.visible = furo.visible = false; some(verdes); some(rodas); some(verm); av.position.y = av.rotation.z = 0; }, desenhar(t) {
    if (t < T('B2') - 0.3) return titulo(t, T('B1:superforca'), 0, 'SUPERFORÇA');
    if (t >= T('B4') - 0.1 && t < T('B5.2') - 0.1 || t >= T('B5.4') - 0.12 && t < T('B6') - 0.05) return sola(t);
    if (t < T('B7.2') - 0.1) return naRua(t);
    if (t < T('B10') - 0.1) return pista(t);
    if (t < T('B12') - 0.05) return noPredio(t);
    mascote(t, 74, 0, 2.5, { cara: t < T('B12.2') ? 'triste' : 'surpreso', cab: [-0.55 * ease(t, T('B12.2') - 0.2, T('B12.2') + 0.3), 0, 0], d: 0.15 + 2.2 * ease(t, T('B12.2:ceu') - 0.4, T('B12.2:ceu')), e: 0.15 }); REG('ceu', V(74, 12, -30), 6);
  } };
};
