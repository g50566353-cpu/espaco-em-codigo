/* Supripav: carrinho, pedido pelo WhatsApp, PIX (QR Code e Copia e Cola), busca no catálogo,
   mapa que só carrega com um toque e Google Analytics só depois do "Aceitar".
   Sem bibliotecas. O QR Code vem de js/qrcode.js (só na página Pagar com PIX). */
(function () {
  'use strict';

  var C = window.SUPRIPAV || {};
  var RAIZ = C.raiz || '';
  var CHAVE_PEDIDO = 'supripav:pedido:v1';
  var CHAVE_ULTIMO = 'supripav:ultimo-pedido:v1';
  var CHAVE_COOKIES = 'supripav:analytics:v1';
  // palavras de ligação que a busca ignora (a mesma lista está em tools/build.mjs)
  var PALAVRAS_VAZIAS = {};
  'a o as os e ou de da do das dos em no na nos nas para pra com sem por um uma ate'.split(' ').forEach(function (x) { PALAVRAS_VAZIAS[x] = true; });
  var CHECK = '<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  // ---------- ajudantes ----------
  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dinheiro(v) { var p = v.toFixed(2).split('.'); return 'R$ ' + p[0].replace(/\B(?=(\d{3})+$)/g, '.') + ',' + p[1]; }
  function semAcento(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function linkWhatsApp(texto) { return 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent(texto); }
  function limitarQtd(v) { var n = parseInt(v, 10); if (!(n >= 1)) n = 1; return Math.min(999, n); }

  // ---------- armazenamento (o navegador pode recusar, por exemplo em aba anônima) ----------
  var memoria = {};
  var armazem = (function () {
    var nomes = ['localStorage', 'sessionStorage'];
    for (var i = 0; i < nomes.length; i++) {
      try { var s = window[nomes[i]]; s.setItem('supripav:teste', '1'); s.removeItem('supripav:teste'); return s; } catch (e) { /* tenta o próximo */ }
    }
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(memoria, k) ? memoria[k] : null; },
      setItem: function (k, v) { memoria[k] = String(v); },
      removeItem: function (k) { delete memoria[k]; }
    };
  })();
  // a mensagem do último pedido (nome, endereço) fica só nesta aba e some quando ela fecha
  var sessao = (function () {
    try { var s = window.sessionStorage; s.setItem('supripav:teste', '1'); s.removeItem('supripav:teste'); return s; } catch (e) { return armazem; }
  })();
  function ler(chave, onde) { try { var v = (onde || armazem).getItem(chave); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function gravar(chave, valor, onde) { try { (onde || armazem).setItem(chave, JSON.stringify(valor)); } catch (e) { /* sem espaço: segue sem guardar */ } }
  function apagar(chave, onde) { try { (onde || armazem).removeItem(chave); } catch (e) { /* nada a fazer */ } }

  // ---------- Google Analytics, só com consentimento ----------
  var gaLigado = false;
  var fila = [];
  function escolhaCookies() { var v = ler(CHAVE_COOKIES); return v && (v.escolha === 'sim' || v.escolha === 'nao') ? v.escolha : null; }
  function ligarAnalytics() {
    if (gaLigado || !C.ga4) return;
    gaLigado = true;
    window['ga-disable-' + C.ga4] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', C.ga4);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.ga4);
    document.head.appendChild(s);
    fila.forEach(function (ev) { window.gtag('event', ev[0], ev[1]); });
    fila = [];
  }
  function evento(nome, params) {
    if (!C.ga4) return;
    var escolha = escolhaCookies();
    if (escolha === 'sim') { ligarAnalytics(); window.gtag('event', nome, params || {}); }
    else if (escolha === null) fila.push([nome, params || {}]);
  }
  function apagarCookiesGa() {
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (nome.indexOf('_ga') !== 0) return;
      var partes = location.hostname.split('.');
      for (var i = 0; i < partes.length; i++) {
        var dominio = partes.slice(i).join('.');
        document.cookie = nome + '=; Max-Age=0; path=/; domain=' + dominio;
      }
      document.cookie = nome + '=; Max-Age=0; path=/';
    });
  }
  function mostrarAvisoCookies() {
    if (!C.ga4 || $('.cookies')) return;
    var div = document.createElement('div');
    div.className = 'cookies';
    div.setAttribute('role', 'region');
    div.setAttribute('aria-label', 'Aviso de cookies');
    div.innerHTML = '<p>Usamos o Google Analytics para saber quais páginas ajudam mais quem compra. Ele só é ligado se você aceitar. ' +
      '<a href="' + RAIZ + 'politica-de-privacidade/">Política de privacidade</a></p>' +
      '<div class="cookies__botoes"><button class="botao botao--principal" type="button" data-cookies="sim">Aceitar</button>' +
      '<button class="botao botao--linha" type="button" data-cookies="nao">Recusar</button></div>';
    document.body.appendChild(div);
  }
  function decidirCookies(escolha) {
    gravar(CHAVE_COOKIES, { escolha: escolha, quando: new Date().toISOString() });
    var aviso = $('.cookies');
    if (aviso) aviso.parentNode.removeChild(aviso);
    if (escolha === 'sim') ligarAnalytics();
    else { fila = []; window['ga-disable-' + C.ga4] = true; apagarCookiesGa(); }
  }

  // ---------- aviso visual + leitor de tela ----------
  var tempoAviso;
  function avisar(texto, link) {
    var t = $('[data-toast]');
    if (!t) return;
    t.textContent = '';
    var span = document.createElement('span');
    span.textContent = texto;
    t.appendChild(span);
    if (link) { var a = document.createElement('a'); a.href = link.href; a.textContent = link.texto; t.appendChild(a); }
    t.classList.add('toast--visivel');
    clearTimeout(tempoAviso);
    var esconder = function () {
      if (t.contains(document.activeElement)) { tempoAviso = setTimeout(esconder, 2000); return; }
      t.classList.remove('toast--visivel');
      t.textContent = '';
    };
    tempoAviso = setTimeout(esconder, 5000);
  }
  function confirmarBotao(b, texto) {
    if (!b.hasAttribute('data-original')) b.setAttribute('data-original', b.innerHTML);
    b.classList.add('feito');
    b.innerHTML = CHECK + esc(texto);
    clearTimeout(b._volta);
    b._volta = setTimeout(function () { b.classList.remove('feito'); b.innerHTML = b.getAttribute('data-original'); }, 2500);
  }

  // ---------- carrinho ----------
  function lerPedido() {
    var p = ler(CHAVE_PEDIDO);
    if (!p || !Array.isArray(p.itens)) p = { itens: [] };
    p.itens = p.itens.filter(function (i) { return i && typeof i.slug === 'string' && i.qtd > 0; });
    return p;
  }
  function gravarPedido(p) { p.atualizado = Date.now(); gravar(CHAVE_PEDIDO, p); atualizarContadores(false); }
  function adicionar(slug, qtd) {
    var p = lerPedido();
    var item = null;
    p.itens.forEach(function (i) { if (i.slug === slug) item = i; });
    if (item) item.qtd = Math.min(999, item.qtd + qtd);
    else p.itens.push({ slug: slug, qtd: Math.min(999, qtd) });
    gravarPedido(p);
  }
  function unidades(p) { return p.itens.reduce(function (s, i) { return s + i.qtd; }, 0); }
  function atualizarContadores(pular) {
    var n = unidades(lerPedido());
    $$('[data-contador-pedido]').forEach(function (el) {
      el.textContent = n;
      if (pular) { el.classList.remove('pulou'); void el.offsetWidth; el.classList.add('pulou'); }
    });
    // o número fica escondido do leitor de tela, que lê a frase inteira, no singular ou no plural
    $$('[data-contador-leitor]').forEach(function (el) { el.textContent = n === 1 ? '1 item no pedido' : n + ' itens no pedido'; });
    // CTA fixo do celular: pedido vazio pede orçamento no WhatsApp; com itens, leva para finalizar o pedido
    $$('[data-cta-vazio]').forEach(function (el) { el.hidden = n > 0; });
    $$('[data-cta-cheio]').forEach(function (el) { el.hidden = n === 0; });
  }

  // ---------- PIX: BR Code estático (padrão EMV do Banco Central) ----------
  function crc16(s) {
    var crc = 0xFFFF;
    for (var i = 0; i < s.length; i++) {
      crc ^= s.charCodeAt(i) << 8;
      for (var j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    return ('0000' + crc.toString(16).toUpperCase()).slice(-4);
  }
  function campo(id, valor) { var v = String(valor); return id + (v.length < 10 ? '0' : '') + v.length + v; }
  function textoPix(s, max) { return semAcento(s).toUpperCase().replace(/[^A-Z0-9 .\-]/g, '').slice(0, max).trim(); }
  function payloadPix(o) {
    var conta = campo('00', 'br.gov.bcb.pix') + campo('01', o.chave);
    var p = campo('00', '01') + campo('26', conta) + campo('52', '0000') + campo('53', '986');
    if (o.valor) p += campo('54', o.valor.toFixed(2));
    p += campo('58', 'BR') + campo('59', textoPix(o.nome, 25)) + campo('60', textoPix(o.cidade, 15));
    p += campo('62', campo('05', o.txid || '***'));
    p += '6304';
    return p + crc16(p);
  }
  function lerValor(txt) {
    var s = String(txt == null ? '' : txt).replace(/[^\d,.]/g, '');
    if (!s) return null;
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    else if ((s.match(/\./g) || []).length > 1 || /^\d{1,3}\.\d{3}$/.test(s)) s = s.replace(/\./g, '');
    if (!/^\d+(\.\d{0,2})?$/.test(s)) return null;
    var v = Math.round(parseFloat(s) * 100) / 100;
    return v > 0 && v < 1e8 ? v : null;
  }
  function limparPedido(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20); }
  function qrSvg(texto, valor) {
    if (!window.SupripavQR) return '<p>Não deu para desenhar o QR Code. Use o PIX Copia e Cola logo abaixo.</p>';
    var m = window.SupripavQR.matriz(texto, 'M');
    var n = m.tamanho, borda = 4, d = '';
    for (var y = 0; y < n; y++) {
      var x = 0;
      while (x < n) {
        if (m.linhas[y][x]) {
          var ini = x;
          while (x < n && m.linhas[y][x]) x++;
          d += 'M' + (ini + borda) + ' ' + (y + borda) + 'h' + (x - ini) + 'v1h-' + (x - ini) + 'z';
        } else x++;
      }
    }
    var lado = n + 2 * borda;
    return '<svg viewBox="0 0 ' + lado + ' ' + lado + '" role="img" shape-rendering="crispEdges" data-versao="' + m.versao + '" aria-label="QR Code do PIX para a Supripav' +
      (valor ? ', valor ' + esc(dinheiro(valor)) : ', sem valor definido') + '"><rect width="100%" height="100%" fill="#FFFFFF"/><path fill="#000000" d="' + d + '"/></svg>' +
      '<p>Aponte a câmera do app do banco para o QR Code.</p>';
  }
  window.SupripavPix = { payload: payloadPix, crc16: crc16, lerValor: lerValor };

  // ---------- copiar ----------
  function mostrarCopiado(msg) {
    var alvo = $('[data-copiado]');
    if (alvo) { alvo.textContent = ''; setTimeout(function () { alvo.textContent = msg; }, 30); }
    else avisar(msg);
  }
  function copiarAntigo(texto) {
    var t = document.createElement('textarea');
    t.value = texto;
    t.setAttribute('readonly', '');
    t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(t);
    t.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(t);
    return ok;
  }
  function copiar(texto, msg) {
    var falhou = function () { mostrarCopiado(copiarAntigo(texto) ? msg : 'Não deu para copiar. Toque e segure no texto para copiar.'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(function () { mostrarCopiado(msg); }, falhou);
    else falhou();
  }

  // ---------- cliques (um ouvinte só, para tudo) ----------
  document.addEventListener('click', function (e) {
    var alvo = e.target;
    if (!alvo || !alvo.closest) return;

    var b = alvo.closest('[data-adicionar]');
    if (b) {
      var qtd = 1;
      var idQtd = b.getAttribute('data-qtd-de');
      if (idQtd) { var campoQtd = document.getElementById(idQtd); qtd = limitarQtd(campoQtd && campoQtd.value); }
      var slug = b.getAttribute('data-adicionar'), nome = b.getAttribute('data-nome');
      adicionar(slug, qtd);
      atualizarContadores(true);
      confirmarBotao(b, b.closest('.cartao') ? 'Adicionado' : 'Adicionado ao pedido');   // no cartão o botão é estreito; o aviso embaixo diz o resto
      avisar((qtd > 1 ? qtd + ' un. de ' : '') + nome + ' no pedido.', { href: RAIZ + 'pedido/', texto: 'Ver meu pedido' });
      evento('add_to_cart', { currency: 'BRL', items: [{ item_id: slug, item_name: nome, quantity: qtd }] });
      return;
    }

    var kit = alvo.closest('[data-adicionar-kit]');
    if (kit) {
      var itens = kit.getAttribute('data-adicionar-kit').split(' ');
      itens.forEach(function (s) { adicionar(s, 1); });
      atualizarContadores(true);
      confirmarBotao(kit, 'Kit adicionado ao pedido');
      avisar('Kit ' + kit.getAttribute('data-nome') + ' no pedido: ' + itens.length + ' ferramentas.', { href: RAIZ + 'pedido/', texto: 'Ver meu pedido' });
      evento('add_to_cart', { currency: 'BRL', items: itens.map(function (s) { return { item_id: s, quantity: 1 }; }) });
      return;
    }

    var passo = alvo.closest('[data-passo]');
    if (passo) {
      var campoPasso = passo.parentNode.querySelector('input');
      campoPasso.value = limitarQtd(limitarQtd(campoPasso.value) + parseInt(passo.getAttribute('data-passo'), 10));
      campoPasso.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }

    var foto = alvo.closest('[data-ir]');
    if (foto) {
      var link = foto.parentNode.querySelector('.cartao__nome a');
      if (link) { if (e.metaKey || e.ctrlKey) window.open(link.href); else location.href = link.href; }
      return;
    }

    var cookies = alvo.closest('[data-cookies]');
    if (cookies) { decidirCookies(cookies.getAttribute('data-cookies')); return; }
    if (alvo.closest('[data-abrir-cookies]')) { mostrarAvisoCookies(); var primeiro = $('.cookies button'); if (primeiro) primeiro.focus(); return; }

    var copiarCampo = alvo.closest('[data-copiar]');
    if (copiarCampo) {
      var origem = document.getElementById(copiarCampo.getAttribute('data-copiar'));
      if (origem && origem.value) { copiar(origem.value, 'Código PIX copiado. No app do banco, escolha Pix Copia e Cola e cole.'); evento('copiar_pix'); }
      return;
    }
    var copiarTexto = alvo.closest('[data-copiar-texto]');
    if (copiarTexto) { copiar(copiarTexto.getAttribute('data-copiar-texto'), 'Chave PIX copiada.'); evento('copiar_chave_pix'); return; }
    if (alvo.closest('[data-copiar-link]')) { copiarLinkPagamento(); return; }

    var mapa = alvo.closest('[data-mapa-carregar]');
    if (mapa) {
      var caixa = mapa.closest('[data-mapa]');
      caixa.innerHTML = '<iframe title="Mapa com a localização da Supripav" src="https://maps.google.com/maps?q=' +
        encodeURIComponent(caixa.getAttribute('data-mapa')) + '&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
      evento('ver_mapa');
      return;
    }

    var comEvento = alvo.closest('[data-evento]');
    if (comEvento) evento(comEvento.getAttribute('data-evento'), { link_url: comEvento.href });
  });

  // ---------- menu do celular ----------
  function iniciarMenu() {
    var botao = $('.topo__menu'), menu = document.getElementById('menu');
    if (!botao || !menu) return;
    var fechar = function () { menu.classList.remove('aberto'); botao.setAttribute('aria-expanded', 'false'); };
    botao.addEventListener('click', function () {
      var abrir = !menu.classList.contains('aberto');
      menu.classList.toggle('aberto', abrir);
      botao.setAttribute('aria-expanded', String(abrir));
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) fechar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fechar(); botao.focus(); } });
    document.addEventListener('click', function (e) { if (menu.classList.contains('aberto') && !e.target.closest('.topo__barra')) fechar(); });
  }

  // ---------- página do produto: quantidade muda o texto do WhatsApp ----------
  function iniciarProduto() {
    var p = C.produto, campoQtd = document.getElementById('qtd'), linkWa = $('[data-wa-produto]');
    if (!p) return;
    evento('view_item', { currency: 'BRL', value: p.preco || 0, items: [{ item_id: p.slug, item_name: p.nome, item_category: p.categoria }] });
    if (!campoQtd || !linkWa) return;
    var atualizar = function () {
      var q = limitarQtd(campoQtd.value);
      var texto = 'Olá, Supripav! Quero um orçamento de: ' + (q > 1 ? q + ' un. de ' : '') + p.nome + '. ' + p.url;
      linkWa.href = linkWhatsApp(texto);
      $$('[data-wa-pagina]').forEach(function (a) { a.href = linkWa.href; });
    };
    campoQtd.addEventListener('input', atualizar);
    campoQtd.addEventListener('change', function () { campoQtd.value = limitarQtd(campoQtd.value); atualizar(); });
  }

  // ---------- busca no catálogo ----------
  function iniciarBusca() {
    var campoBusca = document.getElementById('busca'), form = $('[data-busca-form]');
    if (!campoBusca || !form) return;
    var cartoes = $$('[data-busca]'), grupos = $$('[data-grupo]'), nada = $('[data-sem-resultado]'), termo = $('[data-busca-termo]'), status = $('[data-busca-status]');
    var palavras = function (s) {
      return semAcento(s).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(function (x) { return x && !PALAVRAS_VAZIAS[x]; });
    };
    // cada palavra digitada tem de ser o começo de uma palavra do cartão ("rastelos" acha "rastelo");
    // com 2 ou 3 letras, a palavra inteira ("pá" acha a pá, não "Pacetta"; "pás" acha "pá")
    var casa = function (texto, partes) {
      return partes.every(function (x) {
        var inteira = x.length === 2 || x.length === 3;
        var tem = function (y) { return texto.indexOf(' ' + y + (inteira ? ' ' : '')) >= 0; };
        return tem(x) || (x.length >= 3 && x.slice(-1) === 's' && tem(x.slice(0, -1)));
      });
    };
    var filtrar = function () {
      var bruto = campoBusca.value.trim(), partes = palavras(bruto), achados = 0;
      // primeiro pelo nome, rótulo, marca e descrição; se nada aparecer, vale também o nome da categoria
      var comCategoria = partes.length > 0 && !cartoes.some(function (c) { return casa(c.getAttribute('data-busca'), partes); });
      cartoes.forEach(function (c) {
        var texto = c.getAttribute('data-busca') + (comCategoria ? c.getAttribute('data-busca-cat') || '' : '');
        var ok = casa(texto, partes);
        c.hidden = !ok;
        if (ok) achados++;
      });
      grupos.forEach(function (g) { g.hidden = !g.querySelector('[data-busca]:not([hidden])'); });
      nada.hidden = achados > 0;
      termo.textContent = bruto;
      status.textContent = partes.length ? (achados === 1 ? '1 ferramenta encontrada' : achados + ' ferramentas encontradas') : '';
      try { history.replaceState(null, '', bruto ? '?busca=' + encodeURIComponent(bruto) : location.pathname); } catch (e) { /* sem histórico */ }
    };
    campoBusca.addEventListener('input', filtrar);
    form.addEventListener('submit', function (e) { e.preventDefault(); filtrar(); if (campoBusca.value.trim()) evento('search', { search_term: campoBusca.value.trim() }); });
    var inicial = new URLSearchParams(location.search).get('busca');
    if (inicial) { campoBusca.value = inicial; filtrar(); evento('search', { search_term: inicial }); }
  }

  // ---------- Meu pedido ----------
  function totalPedido(p, cat) {
    var total = 0;
    for (var i = 0; i < p.itens.length; i++) {
      var d = cat[p.itens[i].slug];
      if (!d || !d.p) return null;
      total += d.p * p.itens[i].qtd;
    }
    return Math.round(total * 100) / 100;
  }
  function novoNumero() {
    var d = new Date(), letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    var aleatorio = new Uint32Array(4);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(aleatorio);
    else for (var k = 0; k < 4; k++) aleatorio[k] = Math.floor(Math.random() * 4294967295);
    for (var i = 0; i < 4; i++) s += letras.charAt(aleatorio[i] % letras.length);
    return 'SP-' + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '-' + s;
  }
  function iniciarPedido() {
    var lista = $('[data-pedido-itens]');
    if (!lista) return;
    var cat = window.SUPRIPAV_CATALOGO || {};
    var vazio = $('[data-pedido-vazio]'), resumo = $('[data-pedido-resumo]'), caixa = $('[data-pedido-caixa]'), form = $('[data-pedido-form]');
    var titulo = document.getElementById('titulo-itens');

    var pedidoValido = function () { var p = lerPedido(); p.itens = p.itens.filter(function (i) { return cat[i.slug]; }); return p; };
    var htmlItem = function (i) {
      var d = cat[i.slug];
      return '<li class="item" data-slug="' + esc(i.slug) + '">' +
        '<img src="' + esc(RAIZ + d.i) + '" width="640" height="480" alt="' + esc(d.a) + '">' +
        '<div><p class="item__nome"><a href="' + esc(RAIZ + d.u) + '">' + esc(d.n) + '</a></p>' +
        '<p class="item__preco">' + (d.p ? esc(dinheiro(d.p)) + ' cada' : 'Preço sob consulta') + '</p>' +
        '<div class="item__acoes"><div class="quantidade" role="group" aria-label="Quantidade de ' + esc(d.n) + '">' +
        '<button type="button" data-passo="-1" aria-label="Diminuir a quantidade">−</button>' +
        '<input type="number" inputmode="numeric" min="1" max="999" step="1" value="' + i.qtd + '" aria-label="Quantidade">' +
        '<button type="button" data-passo="1" aria-label="Aumentar a quantidade">+</button></div>' +
        '<button class="remover" type="button" data-remover>Remover<span class="so-leitor"> ' + esc(d.n) + '</span></button></div></div></li>';
    };
    var atualizarResumo = function () {
      var p = pedidoValido(), u = unidades(p), total = totalPedido(p, cat);
      resumo.innerHTML = '<div><dt>No pedido</dt><dd>' + p.itens.length + (p.itens.length === 1 ? ' ferramenta, ' : ' ferramentas, ') + u + (u === 1 ? ' unidade' : ' unidades') + '</dd></div>' +
        '<div><dt>Total</dt><dd>' + (total === null ? 'sob consulta' : esc(dinheiro(total))) + '</dd></div>' +
        (total === null ? '<div><dt class="so-leitor">Observação</dt><dd class="nota" style="font-weight:500">A gente manda o valor no WhatsApp ' + esc(C.resposta) + '.</dd></div>' : '');
    };
    var desenhar = function () {
      var p = pedidoValido(), tem = p.itens.length > 0;
      vazio.hidden = tem; lista.hidden = !tem; resumo.hidden = !tem; caixa.hidden = !tem;
      lista.innerHTML = p.itens.map(htmlItem).join('');
      if (tem) atualizarResumo();
      return p;
    };
    var inicial = desenhar();
    if (inicial.itens.length) {
      evento('begin_checkout', { currency: 'BRL', items: inicial.itens.map(function (i) { return { item_id: i.slug, item_name: cat[i.slug].n, quantity: i.qtd }; }) });
    }

    lista.addEventListener('change', function (e) {
      if (!e.target.matches('input')) return;
      var li = e.target.closest('[data-slug]'), q = limitarQtd(e.target.value);
      e.target.value = q;
      var p = lerPedido();
      p.itens.forEach(function (i) { if (i.slug === li.getAttribute('data-slug')) i.qtd = q; });
      gravarPedido(p);
      atualizarResumo();
    });
    lista.addEventListener('click', function (e) {
      var rem = e.target.closest('[data-remover]');
      if (!rem) return;
      var li = rem.closest('[data-slug]'), slug = li.getAttribute('data-slug');
      var proximo = li.nextElementSibling || li.previousElementSibling;
      var proxSlug = proximo ? proximo.getAttribute('data-slug') : null;
      var p = lerPedido();
      p.itens = p.itens.filter(function (i) { return i.slug !== slug; });
      gravarPedido(p);
      desenhar();
      avisar(cat[slug].n + ' saiu do pedido.');
      var foco = proxSlug ? $('[data-slug="' + proxSlug + '"] .item__nome a', lista) : null;
      if (foco) foco.focus(); else if (!vazio.hidden) $('a', vazio).focus(); else titulo.focus();
    });

    var campoEndereco = $('[data-campo-endereco]'), notaCartao = $('[data-nota-cartao]');
    // mostra o endereço só para entrega e o aviso do link só para cartão (também quando o navegador devolve a escolha anterior)
    var sincronizarEscolhas = function () {
      campoEndereco.hidden = form.elements.entrega.value !== 'receber';
      if (notaCartao) notaCartao.hidden = !form.elements.pagamento || form.elements.pagamento.value !== 'cartao';
    };
    $$('input[name="entrega"], input[name="pagamento"]', form).forEach(function (r) { r.addEventListener('change', sincronizarEscolhas); });
    sincronizarEscolhas();
    var marcar = function (campo, erro, invalido) {
      erro.hidden = !invalido;
      campo.classList.toggle('campo-invalido', invalido);
      if (invalido) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
      return invalido;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = pedidoValido();
      if (!p.itens.length) { desenhar(); return; }
      var f = form.elements;
      var dados = {
        nome: f.nome.value.trim(), empresa: f.empresa.value.trim(), entrega: f.entrega.value, endereco: f.endereco.value.trim(), obs: f.obs.value.trim(),
        pagamento: f.pagamento && f.pagamento.value === 'cartao' ? 'cartao' : 'pix'
      };
      var errNome = marcar(f.nome, document.getElementById('erro-nome'), dados.nome.length < 2);
      var errEnd = marcar(f.endereco, document.getElementById('erro-endereco'), dados.entrega === 'receber' && dados.endereco.length < 6);
      if (errNome || errEnd) { (errNome ? f.nome : f.endereco).focus(); return; }

      var numero = novoNumero(), total = totalPedido(p, cat);
      var linhas = ['Olá, Supripav! Quero fazer este pedido pelo site.', '', '*Pedido ' + numero + '*'];
      p.itens.forEach(function (i) { var d = cat[i.slug]; linhas.push('• ' + i.qtd + ' un. ' + d.n + (d.p ? ' (' + dinheiro(d.p) + ' cada)' : '')); });
      if (total !== null) linhas.push('', '*Total pelo site:* ' + dinheiro(total));
      linhas.push('', '*Nome:* ' + dados.nome);
      if (dados.empresa) linhas.push('*Empresa/obra:* ' + dados.empresa);
      linhas.push('*Entrega:* ' + (dados.entrega === 'receber' ? 'receber em ' + dados.endereco : 'retirar com vocês'));
      linhas.push('*Pagamento:* ' + (dados.pagamento === 'cartao' ? 'cartão de crédito (link de pagamento)' : 'PIX'));
      if (dados.obs) linhas.push('*Observações:* ' + dados.obs);
      var receber = dados.entrega === 'receber';
      var pergunta = total !== null ? 'Podem confirmar o estoque' + (receber ? ' e o frete' : '') : 'Podem me passar o valor' + (receber ? ', o frete' : '') + ' e o prazo';
      if (dados.pagamento === 'cartao') pergunta += (pergunta.indexOf(' e ') >= 0 ? ',' : '') + ' e me mandar o link de pagamento';
      linhas.push('', pergunta + '?');
      var url = linkWhatsApp(linhas.join('\n'));

      gravar(CHAVE_ULTIMO, {
        numero: numero, url: url, total: total, entrega: dados.entrega, pagamento: dados.pagamento, quando: Date.now(),
        itens: p.itens.map(function (i) { return { n: cat[i.slug].n, q: i.qtd }; })
      }, sessao);
      evento('generate_lead', { currency: 'BRL', value: total || 0, pedido: numero, pagamento: dados.pagamento });
      var janela = null;
      try { janela = window.open(url, '_blank'); } catch (erro) { janela = null; }
      if (janela) { try { janela.opener = null; } catch (erro2) { /* outra origem */ } }
      apagar(CHAVE_PEDIDO);
      location.href = RAIZ + 'obrigado/?pedido=' + encodeURIComponent(numero);
    });
  }

  // ---------- Obrigado ----------
  function iniciarObrigado() {
    var caixa = $('[data-obrigado-resumo]');
    if (!caixa) return;
    var numero = limparPedido(new URLSearchParams(location.search).get('pedido'));
    var ultimo = ler(CHAVE_ULTIMO, sessao);
    var campoNumero = $('[data-obrigado-numero]'), botaoWa = $('[data-obrigado-wa]'), botaoPix = $('[data-obrigado-pix]');
    var botaoCartao = $('[data-obrigado-cartao]'), passoPagamento = $('[data-passo-pagamento]');
    if (ultimo && ultimo.numero && (!numero || ultimo.numero === numero)) numero = ultimo.numero; else ultimo = null;
    if (!/^SP-\d{4}-[A-Z0-9]{4}$/.test(numero)) return;
    campoNumero.textContent = 'Pedido ' + numero;
    campoNumero.hidden = false;
    var pix = RAIZ + 'pagar-com-pix/?pedido=' + encodeURIComponent(numero);
    var cartao = RAIZ + 'pagar-com-cartao/?pedido=' + encodeURIComponent(numero);
    if (ultimo) {
      botaoWa.href = ultimo.url;
      if (ultimo.total && ultimo.entrega === 'retirar') { pix += '&valor=' + ultimo.total.toFixed(2); cartao += '&valor=' + ultimo.total.toFixed(2); }
      // quem escolheu a forma de pagamento no pedido vê só o caminho dela
      var forma = ultimo.pagamento === 'cartao' || ultimo.pagamento === 'pix' ? ultimo.pagamento : '';
      if (forma) {
        if (passoPagamento) passoPagamento.textContent = passoPagamento.getAttribute('data-texto-' + forma);
        var outro = forma === 'cartao' ? botaoPix : botaoCartao;
        if (outro) outro.hidden = true;
      }
      caixa.innerHTML = '<h2>Itens do pedido</h2><ul>' + ultimo.itens.map(function (i) { return '<li>' + i.q + ' un. ' + esc(i.n) + '</li>'; }).join('') + '</ul>' +
        (ultimo.total ? '<p><strong>Total pelo site: ' + esc(dinheiro(ultimo.total)) + '</strong>' + (ultimo.entrega === 'receber' ? ' (mais o frete, que a gente informa no WhatsApp)' : '') + '</p>' : '') +
        (forma ? '<p>Pagamento: ' + (forma === 'cartao' ? 'cartão de crédito, pelo link de pagamento' : 'PIX') + '</p>' : '');
      caixa.hidden = false;
    }
    botaoPix.href = pix;
    if (botaoCartao) botaoCartao.href = cartao;
  }

  // ---------- Pagar com cartão (o site só leva até o WhatsApp; nada de dados do cartão aqui) ----------
  function iniciarCartao() {
    var botao = $('[data-wa-cartao]');
    if (!botao) return;
    var params = new URLSearchParams(location.search);
    var numero = limparPedido(params.get('pedido')), valor = lerValor(params.get('valor'));
    if (numero) {
      var info = $('[data-cartao-pedido]');
      info.textContent = 'Pedido ' + numero + (valor ? ', no valor de ' + dinheiro(valor) : '');
      info.hidden = false;
    }
    if (numero || valor) {
      botao.href = linkWhatsApp('Olá, Supripav! Quero pagar ' + (numero ? 'o pedido ' + numero : 'o meu pedido') +
        (valor ? ', no valor de ' + dinheiro(valor) + ',' : '') + ' no cartão de crédito. Podem me mandar o link de pagamento?');
    }
    evento('ver_cartao', { value: valor || 0, currency: 'BRL' });
  }

  // ---------- Pagar com PIX ----------
  function copiarLinkPagamento() {
    var form = $('[data-pix-form]');
    if (!form) return;
    var valor = lerValor(form.elements.valor.value), numero = limparPedido(form.elements.pedido.value);
    if (!valor) { mostrarCopiado('Digite o valor antes de copiar o link.'); form.elements.valor.focus(); return; }
    var link = location.origin + location.pathname + '?valor=' + valor.toFixed(2) + (numero ? '&pedido=' + encodeURIComponent(numero) : '');
    copiar(link, 'Link de pagamento copiado. Cole na conversa com o cliente.');
  }
  function iniciarPix() {
    var caixaQr = $('[data-pix-qr]'), form = $('[data-pix-form]');
    if (!caixaQr || !form || !C.pix) return;
    var campoValor = form.elements.valor, campoPedido = form.elements.pedido;
    var codigo = $('[data-pix-codigo]'), saida = $('[data-pix-valor]'), erro = document.getElementById('erro-valor'), comprovante = $('[data-wa-comprovante]');
    var params = new URLSearchParams(location.search);
    var v0 = lerValor(params.get('valor'));
    if (v0) campoValor.value = v0.toFixed(2).replace('.', ',');
    if (params.get('pedido')) campoPedido.value = limparPedido(params.get('pedido'));
    var ultimoPayload = '';
    // a caixa do Copia e Cola cresce até mostrar o código inteiro
    var ajustarCodigo = function () { codigo.style.height = 'auto'; codigo.style.height = (codigo.scrollHeight + 4) + 'px'; };
    window.addEventListener('resize', ajustarCodigo);
    var atualizar = function () {
      var bruto = campoValor.value.trim(), valor = lerValor(bruto), invalido = bruto !== '' && valor === null;
      erro.hidden = !invalido;
      campoValor.classList.toggle('campo-invalido', invalido);
      if (invalido) { campoValor.setAttribute('aria-invalid', 'true'); return; }
      campoValor.removeAttribute('aria-invalid');
      var numero = limparPedido(campoPedido.value);
      var payload = payloadPix({ chave: C.pix.chave, nome: C.pix.nome, cidade: C.pix.cidade, valor: valor, txid: numero.replace(/-/g, '').slice(0, 25) });
      if (payload === ultimoPayload) return;
      ultimoPayload = payload;
      codigo.value = payload;
      ajustarCodigo();
      caixaQr.innerHTML = qrSvg(payload, valor);
      saida.textContent = valor ? 'Valor: ' + dinheiro(valor) : 'Sem valor: você digita o valor no app do banco.';
      comprovante.href = linkWhatsApp('Olá, Supripav! Segue o comprovante do PIX' + (numero ? ' do pedido ' + numero : '') + (valor ? ', no valor de ' + dinheiro(valor) : '') + '.');
    };
    campoValor.addEventListener('input', atualizar);
    campoPedido.addEventListener('input', atualizar);
    form.addEventListener('submit', function (e) { e.preventDefault(); atualizar(); });
    atualizar();
    evento('ver_pix', { value: lerValor(campoValor.value) || 0, currency: 'BRL' });
  }

  // ---------- começo ----------
  iniciarMenu();
  atualizarContadores(false);
  window.addEventListener('storage', function (e) { if (e.key === CHAVE_PEDIDO) atualizarContadores(false); });
  iniciarProduto();
  iniciarBusca();
  iniciarPedido();
  iniciarObrigado();
  iniciarPix();
  iniciarCartao();
  if (C.ga4) {
    var escolha = escolhaCookies();
    if (escolha === 'sim') ligarAnalytics();
    else if (escolha === null) mostrarAvisoCookies();
  }
})();
