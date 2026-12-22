// Markdown para HTML, pequeno e seguro: tudo é escapado antes, e só as marcas conhecidas viram etiquetas.
const esc = (t) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function linha(t, fontes) {
  const guardados = [];
  const guarda = (html) => `\u0000${guardados.push(html) - 1}\u0000`;
  t = t.replace(/\u0000/g, '').replace(/`([^`]+)`/g, (_, c) => guarda(`<code>${esc(c)}</code>`));
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, n, u) => guarda(`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`));
  t = t.replace(/\[(\d{1,3})\]/g, (tudo, n) => {
    const f = fontes[n - 1];
    return f && /^https?:/.test(f.url) ? guarda(`<a class="cita" href="${esc(f.url)}" title="${esc(f.titulo)}" target="_blank" rel="noopener noreferrer">${n}</a>`) : tudo;
  });
  t = t.replace(/https?:\/\/[^\s<>()\u0000]+[^\s<>()\u0000.,;:!?]/g, (u) => guarda(`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>`));
  t = esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/~~(.+?)~~/g, '<s>$1</s>');
  // um pedaço guardado pode ter outro dentro (código no nome de um link)
  for (let i = 0; i < 3 && t.includes('\u0000'); i++) t = t.replace(/\u0000(\d+)\u0000/g, (_, n) => guardados[n] ?? '');
  return t;
}

export function marcar(texto, fontes = []) {
  const L = texto.replace(/\r/g, '').split('\n'), saida = [];
  const L1 = (t) => linha(t, fontes);
  let i = 0;
  while (i < L.length) {
    const l = L[i];
    let m;
    if ((m = l.match(/^\s*(```+|~~~+)\s*([\w+#.-]*)/))) {
      const corpo = [], recuo = l.match(/^\s*/)[0].length;
      for (i++; i < L.length && !L[i].trim().startsWith(m[1]); i++) corpo.push(L[i].slice(Math.min(recuo, L[i].match(/^\s*/)[0].length)));
      i++;
      saida.push(`<div class="bloco"><div class="topo"><span>${esc(m[2] || 'texto')}</span><button type="button" class="copiar">Copiar</button></div><pre><code>${esc(corpo.join('\n'))}</code></pre></div>`);
    } else if ((m = l.match(/^(#{1,6})\s+(.*)/))) {
      const n = Math.min(6, m[1].length + 2);
      saida.push(`<h${n}>${L1(m[2])}</h${n}>`); i++;
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) {
      saida.push('<hr>'); i++;
    } else if (/^\s*>/.test(l)) {
      const q = [];
      while (i < L.length && /^\s*>/.test(L[i])) q.push(L[i++].replace(/^\s*> ?/, ''));
      saida.push(`<blockquote>${marcar(q.join('\n'), fontes)}</blockquote>`);
    } else if (l.includes('|') && /^\s*\|?[\s:|-]*-[\s:|-]*$/.test(L[i + 1] || '') && L[i + 1].includes('|')) {
      const celulas = (t) => t.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const cab = celulas(l), corpo = [];
      for (i += 2; i < L.length && L[i].includes('|'); i++) corpo.push(celulas(L[i]));
      saida.push(`<div class="tabela"><table><thead><tr>${cab.map((c) => `<th>${L1(c)}</th>`).join('')}</tr></thead><tbody>${corpo.map((r) => `<tr>${cab.map((_, k) => `<td>${L1(r[k] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
      const itens = [], raiz = l.match(/^\s*/)[0].length, ordem = /^\s*\d/.test(l), inicio = parseInt(l, 10) || 1;
      while (i < L.length) {
        const r = L[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)/);
        if (r && r[1].length <= raiz + 1 && /\d/.test(r[2]) === ordem) { itens.push([r[3]]); i++; }
        else if (itens.length && (/^\s{2,}\S/.test(L[i]) || (L[i].trim() === '' && /^\s{2,}\S/.test(L[i + 1] || '')))) itens.at(-1).push(L[i++].replace(/^\s{1,4}/, ''));
        else if (L[i].trim() === '' && /^\s*([-*+]|\d+[.)])\s+/.test(L[i + 1] || '') && /^\s*\d/.test(L[i + 1]) === ordem) i++;
        else break;
      }
      const tag = ordem ? 'ol' : 'ul';
      saida.push(`<${tag}${ordem && inicio > 1 ? ` start="${inicio}"` : ''}>${itens.map(([p, ...resto]) => `<li>${L1(p)}${resto.length ? marcar(resto.join('\n'), fontes) : ''}</li>`).join('')}</${tag}>`);
    } else if (l.trim() === '') i++;
    else {
      const p = [];
      while (i < L.length && L[i].trim() !== '' && !/^\s*(```|~~~|#{1,6}\s|>|[-*+]\s|\d+[.)]\s)/.test(L[i])) p.push(L[i++]);
      if (!p.length) p.push(L[i++]);
      saida.push(`<p>${p.map(L1).join('<br>')}</p>`);
    }
  }
  return saida.join('');
}

export function dif(texto) {
  return texto.trimEnd().split('\n').filter((l) => !/^(---|\+\+\+) /.test(l)).map((l) => `<span class="${l[0] === '+' ? 'mais' : l[0] === '-' ? 'menos' : l[0] === '@' ? 'onde' : ''}">${esc(l) || ' '}</span>`).join('');
}

// o texto que a voz lê: sem código, sem endereços e sem marcas
export const falado = (t) => t.replace(/```[\s\S]*?(```|$)/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\[\d+\]/g, '').replace(/https?:\/\/\S+/g, '').replace(/[*_#`>|~]/g, '').replace(/\s+/g, ' ').trim();
