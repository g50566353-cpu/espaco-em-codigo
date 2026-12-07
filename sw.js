// Guarda o jogo no aparelho para ele abrir sem internet.
// VERSAO muda sozinha a cada versão nova do jogo (o script tools/make-pwa.js calcula).
const VERSAO = 'mico-dourado-8e08731cd2';
const ARQUIVOS = ["./","./index.html","./manifest.webmanifest","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/favicon-32.png"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO)
    .then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('mico-dourado-') && k !== VERSAO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Só cuida dos arquivos do jogo. Outras pastas do mesmo endereço (como a loja em supripav/) vão direto
// para a rede, sem passar por aqui e sem tocar na cópia guardada do jogo.
const DO_JOGO = new Set(ARQUIVOS.map((u) => new URL(u, self.registration.scope).pathname));
const doCache = (pedido, opcoes) => caches.open(VERSAO).then((c) => c.match(pedido, opcoes));

// A página do jogo vem primeiro da rede, para a versão nova aparecer assim que sai. Se a rede falha ou demora
// mais de 3 s, vem a cópia guardada (e a rede, quando chega, atualiza a cópia).
// O resto (ícones e manifesto): primeiro o que está guardado; se não estiver, a rede.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !DO_JOGO.has(url.pathname)) return;
  if (req.mode === 'navigate') {
    let gravar = Promise.resolve();
    const rede = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
      if (res.redirected) return Response.redirect(res.url, 302);
      if (res.ok) {
        const copia = res.clone();
        gravar = caches.open(VERSAO).then((c) => c.put('./index.html', copia));
      }
      return res;
    });
    e.waitUntil(rede.then(() => gravar).catch(() => {}));
    e.respondWith(new Promise((resolve) => {
      let feito = false;
      const usa = (r) => { if (!feito && r) { feito = true; resolve(r); } };
      const guardada = () => doCache('./index.html');
      const espera = setTimeout(() => guardada().then(usa), 3000);
      rede.then((r) => { clearTimeout(espera); if (r.status < 500) usa(r); else guardada().then((g) => usa(g || r)); },
        () => { clearTimeout(espera); guardada().then((g) => usa(g || Response.error())); });
    }));
    return;
  }
  e.respondWith(doCache(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
