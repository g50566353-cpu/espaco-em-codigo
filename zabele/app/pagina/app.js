import { marcar, dif, falado } from '/texto.js';
import { Voz, temMicrofone } from '/voz.js';

const $ = (id) => document.getElementById(id);
const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
const icone = (nome) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', `#i-${nome}`); s.append(u); return s; };

// a senha da sessão vem depois do #; fica só nesta aba e sai da barra de endereço
const senha = location.hash.slice(1) || sessionStorage.getItem('senha') || '';
if (location.hash) { sessionStorage.setItem('senha', senha); history.replaceState(null, '', '/'); }

async function api(caminho, corpo, metodo) {
  const r = await fetch(`/api/${caminho}`, { method: metodo || (corpo === undefined ? 'GET' : 'POST'), headers: { 'X-Zabele': senha, 'Content-Type': 'application/json' }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
  if (r.status === 401) throw new Error('Esta página perdeu o acesso. Abra o app de novo pelo link que o iniciador mostrou.');
  const d = await r.json().catch(() => ({ erro: 'O app não respondeu direito.' }));
  if (!r.ok) throw new Error(d.erro || 'Algo deu errado.');
  return d;
}

const MODOS = {
  conversa: { nome: 'Conversa', dica: 'Pergunte qualquer coisa', frase: 'Sobre o que vamos conversar?', ideias: ['Me explique buracos negros como se eu tivesse 12 anos', 'Me ajude a escrever um convite de aniversário', 'Crie uma imagem de um tucano astronauta'] },
  pesquisa: { nome: 'Pesquisa', dica: 'O que você quer descobrir?', frase: 'Pesquiso em várias fontes, confiro e mostro de onde veio.', ideias: ['Quais são os carros elétricos mais baratos do Brasil hoje?', 'O que se sabe sobre água em Marte?', 'Vale a pena aprender a programar com IA? Compare opiniões'] },
  imagens: { nome: 'Imagens', dica: 'Descreva a imagem', frase: 'Descreva a cena. Quanto mais detalhe, melhor.', ideias: ['Onça-pintada na chuva, luz de fim de tarde, foto', 'Cidade flutuante sobre o Pantanal, ilustração', 'Logotipo simples de uma padaria, traço grosso'] },
  codigo: { nome: 'Código', dica: 'O que vamos construir ou consertar?', frase: 'Leio o projeto, faço a mudança e testo.', ideias: ['Explique como este projeto está organizado', 'Crie um jogo da cobrinha em um arquivo HTML', 'Ache e conserte o erro que faz os testes falharem'] },
  computador: { nome: 'Computador', dica: 'O que devo fazer no computador?', frase: 'Vejo a tela e uso o mouse e o teclado para você.', ideias: ['Abra a calculadora e faça 17 vezes 23', 'Organize os ícones da área de trabalho por nome', 'Abra o navegador e procure a previsão do tempo'] },
};
const PERMISSOES = { codigo: { perguntar: 'Pergunta antes de mudar', edicoes: 'Muda arquivos, pergunta comandos', livre: 'Faz tudo sem perguntar' }, computador: { perguntar: 'Pergunta a cada passo', livre: 'Só pergunta o importante' } };
const NOMES = { listar_arquivos: 'Listou arquivos', ler_arquivo: 'Leu', buscar_texto: 'Procurou', escrever_arquivo: 'Escreveu', editar_arquivo: 'Editou', rodar_comando: 'Rodou', gerar_imagem: 'Criou imagem', atualizar_plano: 'Plano', buscar_web: 'Buscou na web', abrir_pagina: 'Abriu', web_search: 'Buscou na web', web_fetch: 'Abriu página' };

const S = { modo: 'conversa', conversa: null, ocupado: false, estado: null, anexos: [], formato: 'quadrada', base: null, pasta: localStorage.getItem('pasta') || '', permissao: { codigo: 'perguntar', computador: 'perguntar' }, porVoz: false, pip: null };

// ---------- montagem ----------
for (const [m, d] of Object.entries(MODOS)) {
  const b = el('button', 'linha'); b.dataset.modo = m; b.append(icone(m), d.nome);
  b.onclick = () => { trocar(m); fecharLado(); };
  $('modos').append(b);
}
const fecharLado = () => { document.body.classList.remove('aberto'); $('veu').hidden = true; };
$('menu').onclick = () => { document.body.classList.add('aberto'); $('veu').hidden = false; };
$('veu').onclick = fecharLado;

function trocar(modo, conversa = null) {
  if (S.ocupado) return;
  S.modo = modo; S.conversa = conversa; S.base = null; limparAnexos();
  document.body.dataset.modo = modo;
  for (const b of $('modos').children) b.toggleAttribute('aria-current', b.dataset.modo === modo && true);
  $('titulo').textContent = conversa?.titulo || MODOS[modo].nome;
  $('texto').placeholder = MODOS[modo].dica;
  $('fala').replaceChildren(); $('aovivo').hidden = true;
  const galeria = modo === 'imagens';
  $('galeria').hidden = !galeria; $('fala').hidden = galeria;
  $('anexar').hidden = galeria;
  $('desfazer').hidden = !conversa?.mudancas?.length;
  mostrarGasto(conversa?.custo);
  if (conversa) remontar(conversa);
  if (galeria) S.carga = carregarGaleria();
  vazio(); opcoes(); selo(); realcar();
  $('texto').focus({ preventScroll: true });
}

function vazio() {
  const v = $('vazio'), m = MODOS[S.modo];
  const cheio = S.modo === 'imagens' ? $('galeria').children.length : $('fala').children.length;
  v.replaceChildren(); v.hidden = !!cheio;
  if (cheio) return;
  v.append(el('p', 'frase', m.frase));
  if (S.estado && !S.estado.pronto && S.modo !== 'imagens') {
    const b = el('button', 'cheio', 'Escolher o cérebro');
    b.onclick = abrirAjustes;
    v.append(el('p', 'nota', 'Falta só uma coisa: dizer qual modelo vai responder e guardar a chave.'), b);
    return;
  }
  const ideias = el('div', 'ideias');
  for (const t of m.ideias) { const b = el('button', '', t); b.onclick = () => { $('texto').value = t; ajustarAltura(); $('texto').focus(); }; ideias.append(b); }
  v.append(ideias);
}

function selo() {
  if (!S.estado) return;
  const c = S.conversa, a = S.estado.ajustes;
  $('selo').textContent = S.modo === 'imagens' ? '' : (c?.cerebro || a.cerebro) === 'claude' ? (S.estado.modelos[c?.modelo || a.modelo_claude] || c?.modelo || '').split(' (')[0] : `Grátis · ${c?.modelo || a.modelo_gratis}`;
}
const mostrarGasto = (v) => { $('gasto').textContent = v > 0 ? `US$ ${v < 0.01 ? '<0,01' : v.toFixed(2).replace('.', ',')}` : ''; $('gasto').title = 'Gasto estimado desta conversa, sem contar a busca na web'; };

function escolha(rotulo, itens, atual, ao) {
  const s = el('select'); s.setAttribute('aria-label', rotulo);
  for (const [v, t] of Object.entries(itens)) s.append(new Option(t, v, false, v === atual));
  s.onchange = () => ao(s.value);
  return s;
}

function opcoes() {
  const o = $('opcoes'); o.replaceChildren();
  if (S.modo === 'imagens') {
    o.append(escolha('Formato', { quadrada: 'Quadrada', retrato: 'Retrato', paisagem: 'Paisagem' }, S.formato, (v) => { S.formato = v; }));
    if (S.base) { const b = el('button', 'pilula', 'Mudando uma imagem'); b.type = 'button'; b.append(icone('x')); b.onclick = () => { S.base = null; opcoes(); }; o.append(b); }
  }
  if (S.modo === 'codigo') {
    const pasta = S.conversa?.pasta || S.pasta, b = el('button', 'pilula', pasta ? pasta.split(/[\\/]/).pop() : 'Escolher a pasta');
    b.type = 'button'; b.title = pasta; b.disabled = !!S.conversa; b.onclick = () => abrirPasta(S.pasta); o.append(b);
  }
  if (PERMISSOES[S.modo]) {
    o.append(escolha('Permissão', PERMISSOES[S.modo], S.conversa?.permissao || S.permissao[S.modo], async (v) => {
      S.permissao[S.modo] = v;
      if (S.conversa) try { S.conversa = await api(`conversas/${S.conversa.id}/permissao`, { permissao: v }); } catch (e) { aviso(e.message); opcoes(); }
    }));
  }
  if (S.modo === 'computador') {
    if (temMicrofone) { const b = el('button', 'pilula', voz.ligada && voz.direto ? 'Mãos livres: ligado' : 'Mãos livres'); b.type = 'button'; b.setAttribute('aria-pressed', voz.ligada && voz.direto); b.onclick = () => { voz.ligada ? voz.desligar() : voz.ligar(true); }; o.append(b); }
    if (window.documentPictureInPicture) { const b = el('button', 'pilula', 'Janelinha'); b.type = 'button'; b.title = 'Um painel pequeno que fica por cima dos outros programas'; b.onclick = janelinha; o.append(b); }
  }
  o.hidden = !o.children.length;
}

// ---------- a conversa na tela ----------
const palco = $('palco');
let grudado = true;
palco.onscroll = () => { grudado = palco.scrollHeight - palco.scrollTop - palco.clientHeight < 80; };
const rolar = () => { if (grudado) palco.scrollTop = palco.scrollHeight; };

function daPessoa(texto, imagens = []) {
  const b = el('article', 'pessoa'), t = el('div', '', texto);
  for (const i of imagens) { const img = el('img'); img.src = `data:${i.tipo};base64,${i.dados}`; img.alt = 'Imagem enviada'; b.append(img); }
  b.append(t); $('fala').append(b); $('vazio').hidden = true;
}

// desenha a resposta conforme os acontecimentos chegam; serve para o ao vivo e para reabrir uma conversa
class Resposta {
  constructor(fontes = []) {
    this.caixa = el('article', 'ia'); this.fontes = fontes; this.textos = []; this.passos = null; $('fala').append(this.caixa); $('vazio').hidden = true;
  }
  texto(t) {
    if (!this.atual) { this.atual = { cru: '', no: el('div', 'prosa') }; this.textos.push(this.atual); this.caixa.append(this.atual.no); this.passos = null; }
    this.atual.cru += t;
    if (!this.agendado) this.agendado = requestAnimationFrame(() => { this.agendado = 0; this.pintar(); rolar(); });
  }
  pintar() { for (const t of this.textos) t.no.innerHTML = marcar(t.cru, this.fontes); }
  estado(t) {
    if (!t) { this.linha?.remove(); this.linha = null; return; }
    this.linha ||= el('p', 'estado'); this.linha.textContent = t; this.caixa.append(this.linha);
  }
  bloco(no) { this.atual = null; this.caixa.append(no); }
  passo(nome, resumo) {
    if (!this.passos) { this.passos = el('ol', 'passos'); this.bloco(this.passos); }
    this.atual = null;
    const li = el('li'); li.append(el('span', '', NOMES[nome] || resumo)); if (NOMES[nome] && resumo) li.append(el('code', '', resumo));
    this.passos.append(li); this.ultimo = li; this.saida = null;
  }
  aplicar(ev) {
    if (!['preparando', 'pensando', 'tela', 'fontes'].includes(ev.tipo)) this.estado('');
    switch (ev.tipo) {
      case 'texto': this.texto(ev.texto); break;
      case 'pensando': this.estado('Pensando'); break;
      case 'preparando': this.estado({ web_search: 'Buscando na web', web_fetch: 'Lendo uma página' }[ev.nome] || 'Preparando o próximo passo'); break;
      case 'refazer': this.estado('Refazendo o pedido'); break;
      case 'ferramenta': if (ev.nome !== 'atualizar_plano') this.passo(ev.nome, ev.resumo); break;
      case 'falhou': this.ultimo?.append(el('em', '', ev.texto)); break;
      case 'saida':
        if (!this.saida) { const d = el('details', 'saida'); d.append(el('summary', '', 'Saída'), this.saida = el('pre')); d.open = !this.antiga; (this.ultimo || this.caixa).append(d); }
        this.saida.textContent = (this.saida.textContent + ev.texto).slice(-30000); this.saida.scrollTop = this.saida.scrollHeight; break;
      case 'dif': { const d = el('details', 'dif'), p = el('pre'); p.innerHTML = dif(ev.texto); d.append(el('summary', '', ev.arquivo), p); (this.ultimo || this.caixa).append(d); break; }
      case 'plano': {
        const u = el('ul', 'plano'); for (const i of ev.itens) { const li = el('li', i.estado, i.texto); u.append(li); }
        if (this.lista) this.lista.replaceWith(u); else this.bloco(u);
        this.lista = u; break;
      }
      case 'imagem': { const f = el('figure', 'imagem'), img = el('img'); img.alt = ev.descricao; figura(img, ev.nome); f.append(img); this.bloco(f); break; }
      case 'fontes': this.fontes = ev.fontes; this.pintar(); break;
      case 'aviso': case 'erro': this.bloco(el('p', ev.tipo, ev.texto)); break;
      case 'aprovar': this.cartao(ev); break;
      case 'aprovado': document.querySelectorAll(`[data-pedido="${ev.id}"]`).forEach((c) => c.remove()); pintarPip(); break;
      case 'tela': $('aovivo').hidden = false; $('tela').src = `data:image/jpeg;base64,${ev.imagem}`; break;
    }
  }
  cartao(ev) {
    S.pedido = ev;
    this.bloco(cartao(ev));
    if (S.modo === 'computador') { pintarPip(ev); if (S.porVoz) voz.falar(`${ev.titulo} ${ev.detalhe.replaceAll('•', '')}`); }
  }
  fim() {
    this.estado(''); cancelAnimationFrame(this.agendado); this.agendado = 0; this.pintar();
    if (this.fontes.length && this.textos.length) {
      const d = el('details', 'fontes'), l = el('ol'); d.append(el('summary', '', `${this.fontes.length} fontes`), l);
      for (const f of this.fontes) { const li = el('li'), a = el('a', '', f.titulo); if (/^https?:/.test(f.url)) { a.href = f.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.append(a, el('small', '', new URL(f.url).hostname.replace(/^www\./, ''))); } l.append(li); }
      this.caixa.append(d);
    }
  }
}

function cartao(ev) {
  const c = el('div', `cartao f-${ev.formato}`); c.dataset.pedido = ev.id; c.setAttribute('role', 'group'); c.setAttribute('aria-label', ev.titulo);
  c.append(el('strong', '', ev.titulo));
  if (ev.detalhe) { const d = el(ev.formato === 'dif' || ev.formato === 'comando' ? 'pre' : 'p'); if (ev.formato === 'dif') d.innerHTML = dif(ev.detalhe); else d.textContent = ev.detalhe; c.append(d); }
  const b = el('div', 'botoes'), teclas = S.modo === 'computador';
  for (const [r, t, k] of [['sim', 'Permitir', 'cheio'], ['livre', 'Permitir até o fim', 'leve'], ['nao', 'Não', 'leve']]) {
    if (!ev.opcoes.includes(r)) continue;
    const x = el('button', k, t + (teclas && r === 'sim' ? ' (F8)' : teclas && r === 'nao' ? ' (F9)' : '')); x.type = 'button'; x.onclick = () => responder(ev.id, r); b.append(x);
  }
  c.append(b); return c;
}
const responder = (pedido, resposta) => S.conversa && api(`conversas/${S.conversa.id}/aprovar`, { pedido, resposta }).catch((e) => aviso(e.message));

function remontar(c) {
  for (const m of c.tela) {
    if (m.quem === 'pessoa') { daPessoa(m.texto); if (m.imagens) $('fala').lastChild.append(el('small', '', m.imagens === 1 ? '1 imagem enviada' : `${m.imagens} imagens enviadas`)); }
    else { const r = new Resposta(c.fontes); r.antiga = true; m.partes.forEach((p) => r.aplicar(p)); r.fim(); }
  }
  grudado = true; rolar();
}

// ---------- mandar ----------
function ocupar(sim) {
  S.ocupado = sim; document.body.classList.toggle('ocupado', sim);
  $('enviar').replaceChildren(icone(sim ? 'parar' : 'enviar')); $('enviar').setAttribute('aria-label', sim ? 'Parar' : 'Enviar');
  $('nova').disabled = sim; for (const b of [...$('modos').children, ...$('lista').querySelectorAll('button')]) b.disabled = sim;
  for (const s of $('opcoes').querySelectorAll('select')) s.disabled = sim;
}

async function mandar(texto) {
  if (S.ocupado) return parar();
  texto = texto.trim();
  if (!texto) return;
  if (S.modo === 'imagens') return criarImagem(texto);
  if (S.modo === 'codigo' && !S.conversa && !S.pasta) return abrirPasta('');
  if (S.modo === 'computador' && !S.estado.ajustes.aceitou_computador) return $('d-aviso').showModal();
  ocupar(true);
  let r;
  try {
    if (!S.conversa) S.conversa = await api('conversas', { modo: S.modo, pasta: S.pasta, permissao: S.permissao[S.modo] || 'perguntar' });
    const imagens = S.anexos.map(({ tipo, dados }) => ({ tipo, dados }));
    grudado = true; daPessoa(texto, imagens);
    $('texto').value = ''; ajustarAltura(); limparAnexos(); opcoes(); ocupar(true);
    r = new Resposta(S.conversa.fontes); r.estado('Pensando'); rolar();
    await fluxo(`conversas/${S.conversa.id}/mensagem`, { texto, imagens }, (ev) => {
      if (ev.tipo === 'fim') { mostrarGasto(ev.custo); $('titulo').textContent = ev.titulo; S.conversa.fontes = r.fontes; $('desfazer').hidden = !ev.mudancas.length; } else r.aplicar(ev);
      rolar();
    });
  } catch (e) { r ? r.aplicar({ tipo: 'erro', texto: e.message }) : aviso(e.message); }
  r?.fim(); pintarPip(); ocupar(false); rolar(); listar();
  if (S.modo === 'computador' && S.porVoz && r) voz.falar(falado(r.textos.at(-1)?.cru || ''));
}

async function fluxo(caminho, corpo, ao) {
  const r = await fetch(`/api/${caminho}`, { method: 'POST', headers: { 'X-Zabele': senha, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro || 'O app não respondeu.');
  const leitor = r.body.pipeThrough(new TextDecoderStream()).getReader();
  let resto = '', acabou = false;
  for (;;) {
    const { value, done } = await leitor.read();
    if (done) break;
    const partes = (resto + value).split('\n\n'); resto = partes.pop();
    for (const p of partes) if (p.startsWith('data: ')) { const ev = JSON.parse(p.slice(6)); acabou ||= ev.tipo === 'fim'; ao(ev); }
  }
  if (!acabou) throw new Error('A ligação com o app caiu.');
}
const parar = () => { voz.calar(); return S.conversa && api(`conversas/${S.conversa.id}/parar`, {}).catch(() => {}); };

function aviso(texto) {
  document.querySelector('.recado')?.remove();
  const a = el('p', 'recado', texto); a.setAttribute('role', 'alert'); $('caixa').before(a); setTimeout(() => a.remove(), 8000);
}

// ---------- imagens ----------
async function figura(img, nome) {
  try { const r = await fetch(`/api/imagens/${nome}`, { headers: { 'X-Zabele': senha } }); if (!r.ok) throw 0; img.src = URL.createObjectURL(await r.blob()); } catch { img.alt = 'Esta imagem não está mais no computador.'; }
}
function quadro(nome, legenda = '') {
  const f = el('figure'), img = el('img'), b = el('div', 'botoes'); img.alt = legenda || 'Imagem criada'; img.loading = 'lazy';
  const baixar = el('button', 'leve', 'Baixar'), mudar = el('button', 'leve', 'Mudar');
  baixar.onclick = () => { const a = el('a'); a.href = img.src; a.download = nome; a.click(); };
  mudar.onclick = () => { S.base = nome; opcoes(); $('texto').placeholder = 'O que devo mudar nesta imagem?'; $('texto').focus(); };
  b.append(baixar, mudar); f.append(img, b); figura(img, nome); return f;
}
async function carregarGaleria() {
  try { const nomes = await api('imagens'); if (S.modo === 'imagens') { $('galeria').replaceChildren(...nomes.map((n) => quadro(n))); vazio(); } } catch (e) { aviso(e.message); }
}
async function criarImagem(descricao) {
  ocupar(true); $('enviar').disabled = true;
  await S.carga;                                     // senão a lista que ainda está chegando apagaria a imagem nova
  const espera = el('figure', 'espera'); espera.append(el('p', '', 'Criando a imagem')); $('galeria').prepend(espera); $('vazio').hidden = true; palco.scrollTop = 0;
  try {
    const { nome } = await api('imagens', { descricao, formato: S.formato, base: S.base });
    espera.replaceWith(quadro(nome, descricao)); $('texto').value = ''; S.base = null; ajustarAltura();
  } catch (e) { espera.remove(); aviso(e.message); }
  $('enviar').disabled = false; ocupar(false); $('texto').placeholder = MODOS.imagens.dica; opcoes(); vazio();
}

function limparAnexos() { S.anexos = []; $('anexos').replaceChildren(); }
async function anexar(arquivos) {
  for (const f of arquivos) {
    if (S.anexos.length >= 5) { aviso('Até 5 imagens por mensagem.'); break; }
    if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) { aviso('Só imagens PNG, JPEG, WebP ou GIF.'); continue; }
    // reduz antes de mandar: a API recusa imagem grande demais
    const foto = await createImageBitmap(f).catch(() => null);
    if (!foto) { aviso('Não consegui abrir esta imagem.'); continue; }
    const k = Math.min(1, 1568 / Math.max(foto.width, foto.height)), c = el('canvas'); c.width = Math.round(foto.width * k); c.height = Math.round(foto.height * k);
    c.getContext('2d').drawImage(foto, 0, 0, c.width, c.height);
    const png = f.type === 'image/png', url = c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.9), item = { tipo: png ? 'image/png' : 'image/jpeg', dados: url.split(',')[1] };
    S.anexos.push(item);
    const b = el('button'), img = el('img'); img.src = url; img.alt = f.name; b.type = 'button'; b.title = 'Tirar'; b.append(img, icone('x')); b.onclick = () => { S.anexos = S.anexos.filter((a) => a !== item); b.remove(); };
    $('anexos').append(b);
  }
}

// ---------- voz ----------
const voz = new Voz({
  aoParcial: (t) => { if (t) $('texto').value = t; ajustarAltura(); },
  aoEstado: (ligada, erro) => { $('mic').setAttribute('aria-pressed', ligada); if (erro) aviso(erro); if (S.modo === 'computador') opcoes(); if (S.ocupado) ocupar(true); },
  aoTexto: (t) => {
    const f = t.toLowerCase().replace(/[.!?,]/g, '').trim();
    if (S.ocupado) {
      if (/^(pare|para|parar|chega|cancela|cancelar)$/.test(f)) parar();
      else if (S.pedido && /^(sim|pode|pode ir|pode sim|permitir|aceito|ok)$/.test(f)) responder(S.pedido.id, 'sim');
      else if (S.pedido && /^(não|nao|não pode|negar|recuso)$/.test(f)) responder(S.pedido.id, 'nao');
      $('texto').value = '';
      return;
    }
    $('texto').value = t; ajustarAltura();
    if (voz.direto) { S.porVoz = true; mandar(t); }
  },
});
$('mic').hidden = !temMicrofone;
$('mic').onclick = () => (voz.ligada ? voz.desligar() : voz.ligar(false));

// ---------- a janelinha por cima dos outros programas ----------
async function janelinha() {
  try {
    const j = S.pip = await documentPictureInPicture.requestWindow({ width: 360, height: 260 });
    const css = j.document.createElement('link'); css.rel = 'stylesheet'; css.href = `${location.origin}/estilo.css`;
    j.document.head.append(css); j.document.title = S.estado.ajustes.nome; j.document.body.className = 'pip';
    j.addEventListener('pagehide', () => { S.pip = null; }); pintarPip(S.ocupado ? S.pedido : null);
  } catch (e) { aviso('O navegador não deixou abrir a janelinha.'); }
}
function pintarPip(ev) {
  if (!ev) S.pedido = null;
  if (!S.pip) return;
  const b = S.pip.document.body; b.replaceChildren(el('b', '', S.estado.ajustes.nome));
  if (ev) b.append(cartao(ev)); else b.append(el('p', 'nota', S.ocupado ? 'Trabalhando. Esc duas vezes para parar.' : 'Pronta.'));
  if (S.ocupado) { const p = el('button', 'cheio', 'Parar'); p.onclick = parar; b.append(p); }
}

// ---------- lista, ajustes e pasta ----------
async function listar() {
  const l = await api('conversas').catch(() => []);
  $('lista').replaceChildren(...l.map((c) => {
    const d = el('div', 'item'), b = el('button', 'linha'), x = el('button', 'icone');
    b.append(icone(c.modo), el('span', '', c.titulo)); b.title = c.titulo; b.dataset.conversa = c.id;
    b.onclick = async () => { try { const inteira = await api(`conversas/${c.id}`); trocar(c.modo, inteira); listar(); fecharLado(); } catch (e) { aviso(e.message); } };
    x.append(icone('x')); x.setAttribute('aria-label', `Apagar ${c.titulo}`);
    x.onclick = async () => { if (!confirm(`Apagar a conversa "${c.titulo}"?`)) return; try { await api(`conversas/${c.id}`, undefined, 'DELETE'); if (S.conversa?.id === c.id) trocar(S.modo); listar(); } catch (e) { aviso(e.message); } };
    b.disabled = x.disabled = S.ocupado; d.append(b, x); return d;
  }));
  realcar();
}
const realcar = () => { for (const b of $('lista').querySelectorAll('.linha')) b.toggleAttribute('aria-current', b.dataset.conversa === S.conversa?.id); };

function receber(estado) {
  S.estado = estado; const a = estado.ajustes;
  document.title = $('marca-nome').textContent = a.nome;
  $('modelo_claude').replaceChildren(...Object.entries(estado.modelos).map(([v, t]) => new Option(t, v, false, v === a.modelo_claude)));
  for (const r of document.getElementsByName('cerebro')) r.checked = r.value === a.cerebro;
  for (const d of document.querySelectorAll('[data-de]')) d.hidden = d.dataset.de !== a.cerebro;
  for (const c of ['url_gratis', 'modelo_gratis', 'url_imagem', 'modelo_imagem', 'nome']) if (document.activeElement !== $(c)) $(c).value = a[c];
  for (const [n, tem] of Object.entries(estado.chaves)) $(`chave-${n}`).placeholder = tem ? 'Guardada. Cole outra para trocar.' : 'Cole a chave aqui';
  if (!estado.cofre) $('cofre-nota').textContent = 'Este sistema não tem um cofre de senhas. Defina as chaves por variáveis de ambiente (veja o LEIA-ME).';
  selo(); vazio();
}
const abrirAjustes = () => { $('teste').textContent = ''; $('ajuste-erro').textContent = ''; $('d-ajustes').showModal(); };
$('abrir-ajustes').onclick = () => { fecharLado(); abrirAjustes(); };
async function ajustar(corpo, rota = 'ajustes') {
  $('ajuste-erro').textContent = ''; $('teste').textContent = '';
  try { receber(await api(rota, corpo)); return true; } catch (e) { $('ajuste-erro').textContent = e.message; return false; }
}
for (const r of document.getElementsByName('cerebro')) r.onchange = () => ajustar({ cerebro: r.value });
for (const c of ['modelo_claude', 'url_gratis', 'modelo_gratis', 'url_imagem', 'modelo_imagem', 'nome']) $(c).onchange = () => ajustar({ [c]: $(c).value.trim() });
for (const b of document.querySelectorAll('[data-chave]')) b.onclick = async () => {
  const campo = $(`chave-${b.dataset.chave}`), valor = campo.value.trim(); campo.value = '';
  if (!valor && !(S.estado.chaves[b.dataset.chave] && confirm('Apagar a chave guardada?'))) return;
  if (await ajustar({ nome: b.dataset.chave, valor }, 'chave')) $('teste').textContent = valor ? 'Chave guardada.' : 'Chave apagada.';
};
$('testar').onclick = async () => { $('teste').className = ''; $('teste').textContent = 'Testando'; try { const r = await api('testar', {}); $('teste').className = r.ok ? 'bom' : 'ruim'; $('teste').textContent = r.texto; } catch (e) { $('teste').textContent = e.message; } };

async function abrirPasta(caminho) {
  $('pasta-erro').textContent = '';
  try {
    const d = await api(`pastas${caminho ? `?caminho=${encodeURIComponent(caminho)}` : ''}`), junta = d.atual.endsWith(d.separador) ? d.atual : d.atual + d.separador;
    $('pasta-atual').value = d.atual;
    const item = (nome, destino) => { const b = el('button', 'linha', nome); b.type = 'button'; b.onclick = () => abrirPasta(destino); return b; };
    $('pastas').replaceChildren(...(d.acima ? [item('← Voltar', d.acima)] : []), ...d.pastas.map((p) => item(p, junta + p)));
  } catch (e) { $('pasta-erro').textContent = e.message; if (caminho && !$('d-pasta').open) { $('d-pasta').showModal(); return abrirPasta(''); } }
  if (!$('d-pasta').open) $('d-pasta').showModal();
}
$('pasta-atual').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); abrirPasta(e.target.value.trim()); } };
$('usar-pasta').onclick = () => { S.pasta = $('pasta-atual').value.trim(); localStorage.setItem('pasta', S.pasta); $('d-pasta').close(); opcoes(); $('texto').focus(); };
$('aceitar').onclick = async () => { try { receber(await api('ajustes', { aceitou_computador: true })); $('d-aviso').close(); const { faltam } = await api('computador'); if (faltam.length) aviso(faltam.join(' ')); else mandar($('texto').value); } catch (e) { aviso(e.message); } };
$('desfazer').onclick = async () => { if (!confirm('Voltar os arquivos ao que eram antes desta conversa? O que os comandos mudaram não entra.')) return; try { const { arquivos } = await api(`conversas/${S.conversa.id}/desfazer`, {}); $('desfazer').hidden = true; aviso(`Voltaram ao que eram: ${arquivos.join(', ')}`); } catch (e) { aviso(e.message); } };
$('nova').onclick = () => { trocar(S.modo); listar(); };

// ---------- caixa de texto ----------
const texto = $('texto');
const ajustarAltura = () => { texto.style.height = 'auto'; texto.style.height = `${Math.min(220, texto.scrollHeight)}px`; };
texto.oninput = ajustarAltura;
texto.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!S.ocupado) { S.porVoz = false; mandar(texto.value); } } };
$('caixa').onsubmit = (e) => { e.preventDefault(); S.porVoz = false; mandar(texto.value); };
$('anexar').onclick = () => $('arquivo').click();
$('arquivo').onchange = (e) => { anexar(e.target.files); e.target.value = ''; };
texto.onpaste = (e) => { const f = [...e.clipboardData.files]; if (f.length && S.modo !== 'imagens') { e.preventDefault(); anexar(f); } };
document.addEventListener('click', (e) => { const b = e.target.closest?.('.copiar'); if (b) navigator.clipboard.writeText(b.closest('.bloco').querySelector('code').textContent).then(() => { b.textContent = 'Copiado'; setTimeout(() => { b.textContent = 'Copiar'; }, 1500); }); });

try { receber(await api('estado')); trocar('conversa'); listar(); } catch (e) { trocar('conversa'); aviso(e.message); }
