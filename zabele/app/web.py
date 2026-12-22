"""Busca e leitura de páginas para o cérebro grátis. O Claude usa a busca da própria Anthropic."""
import ipaddress
import socket
from urllib.parse import urljoin, urlparse

import httpx

from .ferramentas import Contexto, Falha, Ferramenta


def publico(url: str) -> str:
    """Só páginas públicas: o modelo não pode usar esta ferramenta para ler o roteador nem serviços da máquina."""
    partes = urlparse(url)
    if partes.scheme not in ('http', 'https') or not partes.hostname:
        raise Falha('Só abro endereços http ou https.')
    try:
        destinos = {info[4][0] for info in socket.getaddrinfo(partes.hostname, partes.port or (443 if partes.scheme == 'https' else 80))}
    except (OSError, UnicodeError) as erro:
        raise Falha('Não achei esse site.') from erro
    if not all(ipaddress.ip_address(d.split('%')[0]).is_global for d in destinos):
        raise Falha('Esse endereço é da rede interna, e não abro.')
    return url


def fonte(ctx: Contexto, url: str, titulo: str) -> int:
    """Cada página ganha um número fixo na conversa, que é o que aparece como [n] na resposta."""
    fontes = ctx.conversa.fontes
    for i, f in enumerate(fontes, 1):
        if f['url'] == url:
            return i
    fontes.append({'url': url, 'titulo': (titulo or url)[:200]})
    ctx.emitir({'tipo': 'fontes', 'fontes': fontes})
    return len(fontes)


def buscar_web(e, ctx: Contexto) -> str:
    from ddgs import DDGS
    from ddgs.exceptions import DDGSException
    try:
        achados = DDGS(timeout=15).text(e['consulta'], region=e.get('regiao') or 'br-pt', max_results=8)
    except DDGSException as erro:
        raise Falha('A busca não respondeu agora. Tente outra consulta.') from erro
    linhas = [f"[{fonte(ctx, r['href'], r['title'])}] {r['title']}\n{r['href']}\n{r['body']}" for r in achados if r.get('href')]
    return '\n\n'.join(linhas) or 'Nenhum resultado.'


def abrir_pagina(e, ctx: Contexto) -> str:
    import trafilatura
    url = e['url']
    try:
        with httpx.Client(timeout=20, headers={'User-Agent': 'Mozilla/5.0 (compatible; assistente-pessoal)'}) as c:
            for _ in range(6):
                with c.stream('GET', publico(url)) as r:
                    if r.is_redirect:                      # cada desvio passa pela mesma conferência
                        url = urljoin(url, r.headers.get('location', ''))
                        continue
                    r.raise_for_status()
                    tipo = r.headers.get('content-type', '')
                    if 'html' not in tipo and 'text' not in tipo:
                        raise Falha(f'Essa página não é de texto ({tipo.split(";")[0]}).')
                    dados = b''
                    for pedaco in r.iter_bytes():
                        dados += pedaco
                        if len(dados) > 3_000_000:
                            break
                    codificacao = r.encoding or 'utf-8'
                    break
            else:
                raise Falha('A página desvia vezes demais.')
    except httpx.HTTPStatusError as erro:
        raise Falha(f'A página respondeu com erro {erro.response.status_code}.') from erro
    except httpx.HTTPError as erro:
        raise Falha('Não consegui abrir a página.') from erro
    html = dados.decode(codificacao, 'replace')
    texto = trafilatura.extract(html, include_tables=True) or ''
    meta = trafilatura.extract_metadata(html)
    if not texto:
        raise Falha('Não achei texto nessa página.')
    n = fonte(ctx, url, getattr(meta, 'title', '') or url)
    data = getattr(meta, 'date', None)
    return f'[{n}] {url}' + (f' (data: {data})' if data else '') + f'\n\n{texto[:16000]}' + ('\n(cortado)' if len(texto) > 16000 else '')


FERRAMENTAS = [
    Ferramenta('buscar_web', 'Busca na web. Cada resultado vem com um número [n] para citar.',
               {'consulta': ('string', 'O que buscar'), 'regiao': ('string', 'Região, como br-pt ou us-en (padrão br-pt)')}, buscar_web, ('consulta',), lambda e: e.get('consulta', '')),
    Ferramenta('abrir_pagina', 'Abre uma página da web e devolve o texto. Use antes de afirmar algo que só apareceu no resumo da busca.',
               {'url': ('string', 'Endereço da página')}, abrir_pagina, ('url',), lambda e: e.get('url', '')),
]
