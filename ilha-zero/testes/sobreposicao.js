// confere sobreposição de botões e HUD em vários celulares deitados
// Uso: precisa de playwright e three@0.128.0 instalados na pasta de onde roda (node_modules/three/build/three.min.js).
const { chromium } = require('playwright');
const VPS = [[568, 320], [640, 360], [667, 375], [740, 360], [750, 342], [844, 390], [932, 430], [1024, 768]];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let total = 0;
  for (const [w, h] of VPS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.route('**/three.min.js', r => r.fulfill({ path: __dirname + '/node_modules/three/build/three.min.js', contentType: 'application/javascript' }));
    await pg.goto('file:///home/user/espaco-em-codigo/ilha-zero/index.html?debug=1&touch=1'); await pg.waitForTimeout(400);
    await pg.click('#btnPlay');
    await pg.evaluate(() => { const P = __ilha.player; __step(3); P.mode = 'air'; P.pos.set(-95, 40, -55); let n = 0; while (P.mode !== 'ground' && n++ < 3000) __step(1); __step(5);
      P.ammo.medium = 60; P.pickupItem({ kind: 'weapon', type: 'rifle', rarity: 2 }); P.pickupItem({ kind: 'weapon', type: Object.keys(__WT)[0], rarity: 1 }); P.mats.wood = 999; P.mats.stone = 999; P.mats.metal = 999; P.kills = 12;
      const f = document.getElementById('feed'); for (let i = 0; i < 5; i++) { const d = document.createElement('div'); d.textContent = 'Fagulha eliminou Biscoito'; f.appendChild(d); }
      __ilha.hud.prompt = 'Abrir baú'; __ilha.toast('Vila Pimenta', 9); __step(2); });
    for (const state of ['combate', 'construção']) {
      if (state === 'construção') await pg.evaluate(() => { __ilha.player.buildMode = true; __step(2); });
      await pg.waitForTimeout(100);
      const boxes = await pg.evaluate(() => {
        const sel = ['#tc .tb', '#slots', '#hp', '#sh', '#minimap', '#mats', '#topr', '#stormbox', '#ammo', '#mode', '#feed', '#prompt', '#toast'];
        const out = [];
        for (const s of sel) for (const el of document.querySelectorAll(s)) {
          const st = getComputedStyle(el); if (el.closest('[hidden]') || st.display === 'none' || st.visibility === 'hidden') continue;
          const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
          out.push({ n: el.id || el.textContent.trim().slice(0, 10), x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, btn: el.classList.contains('tb') });
        }
        return out;
      });
      const pad = 4, bad = [];
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const A = boxes[i], B = boxes[j];
        const g = (A.btn || B.btn) ? pad : 0;
        if (A.x0 < B.x1 + g && B.x0 < A.x1 + g && A.y0 < B.y1 + g && B.y0 < A.y1 + g) bad.push(`${A.n} x ${B.n}`);
      }
      const off = boxes.filter(a => a.x0 < 0 || a.y0 < 0 || a.x1 > innerWidthFix(w) || a.y1 > h).map(a => a.n + ' fora');
      function innerWidthFix(v) { return v; }
      total += bad.length + off.length;
      console.log(`${w}x${h} ${state}: ${bad.length + off.length ? [...bad, ...off].join('; ') : 'ok'}`);
      await pg.screenshot({ path: `ov_${w}_${state === 'combate' ? 'c' : 'b'}.png` });
    }
    if (errs.length) console.log('ERROS', errs);
    await ctx.close();
  }
  console.log('TOTAL', total); await b.close();
})();
