"""Geração de imagens por qualquer serviço com a rota /v1/images/generations (FreeLLMAPI, Pollinations e outros)."""
import base64
import io
import re
import time

import httpx
from PIL import Image

from . import ajustes, cofre
from .ferramentas import Contexto, Falha, Ferramenta
from .web import publico

TAMANHOS = {'quadrada': '1024x1024', 'retrato': '1024x1536', 'paisagem': '1536x1024'}
NOME = re.compile(r'^\d{8}-\d{6}-\d{3}\.png$')


def pasta():
    p = ajustes.casa() / 'imagens'
    p.mkdir(exist_ok=True)
    return p


def baixar(url: str) -> bytes:
    if url.startswith('data:'):
        return base64.b64decode(url.split(',', 1)[1])
    if not url.startswith('https://'):
        raise Falha('O serviço devolveu um endereço de imagem que não é seguro.')
    with httpx.stream('GET', publico(url), timeout=60) as r:
        r.raise_for_status()
        dados = b''
        for pedaco in r.iter_bytes():
            dados += pedaco
            if len(dados) > 25_000_000:
                raise Falha('A imagem é grande demais.')
    return dados


def gerar(descricao: str, formato: str, a: dict, base: str | None = None) -> str:
    """Pede a imagem, confere que é uma imagem mesmo e guarda em PNG. Devolve o nome do arquivo."""
    if formato not in TAMANHOS:
        raise Falha('Formato desconhecido: use quadrada, retrato ou paisagem.')
    chave = cofre.ler('imagem') or (cofre.ler('gratis') if a['url_imagem'] == a['url_gratis'] else None)
    corpo = {'prompt': descricao, 'n': 1, 'size': TAMANHOS[formato], 'response_format': 'b64_json'}
    if a['modelo_imagem']:
        corpo['model'] = a['modelo_imagem']
    if base:
        if not NOME.match(base) or not (pasta() / base).is_file():
            raise Falha('Não achei a imagem de partida.')
        corpo['image'] = 'data:image/png;base64,' + base64.b64encode((pasta() / base).read_bytes()).decode()
    cabecalho = {'Authorization': f'Bearer {chave}'} if chave else {}
    try:
        with httpx.Client(timeout=180) as c:
            r = c.post(a['url_imagem'] + '/v1/images/generations', json=corpo, headers=cabecalho)
            if r.status_code == 400 and 'response_format' in r.text:      # alguns modelos não conhecem este campo
                corpo.pop('response_format')
                r = c.post(a['url_imagem'] + '/v1/images/generations', json=corpo, headers=cabecalho)
    except httpx.ConnectError as erro:
        raise Falha('Não consegui falar com o serviço de imagens. Ele está aberto? Confira o endereço nos Ajustes.') from erro
    except httpx.HTTPError as erro:
        raise Falha('O serviço de imagens demorou demais ou caiu no meio.') from erro
    if r.status_code in (401, 403):
        raise Falha('O serviço de imagens recusou a chave. Confira nos Ajustes.')
    if r.status_code in (402, 429):
        raise Falha('O limite do serviço de imagens acabou por enquanto.')
    if r.status_code >= 400:
        raise Falha(f'O serviço de imagens respondeu com erro {r.status_code}: {r.text[:200]}')
    try:
        item = r.json()['data'][0]
        dados = base64.b64decode(item['b64_json']) if item.get('b64_json') else baixar(item['url'])
        imagem = Image.open(io.BytesIO(dados))
        imagem.load()
    except (KeyError, IndexError, TypeError, ValueError, OSError, httpx.HTTPError, Image.DecompressionBombError) as erro:
        raise Falha('O serviço respondeu, mas não veio uma imagem válida.') from erro
    nome = time.strftime('%Y%m%d-%H%M%S-') + f'{time.time_ns() // 1_000_000 % 1000:03d}.png'
    imagem.convert('RGBA' if 'A' in imagem.getbands() else 'RGB').save(pasta() / nome, 'PNG')
    return nome


def ferramenta(e, ctx: Contexto) -> str:
    nome = gerar(e['descricao'], e.get('formato') or 'quadrada', ctx.ajustes)
    ctx.emitir({'tipo': 'imagem', 'nome': nome, 'descricao': e['descricao']})
    return 'Imagem criada e já mostrada à pessoa. Você não consegue ver o resultado: não descreva detalhes que não pediu.'


FERRAMENTAS = [
    Ferramenta('gerar_imagem', 'Cria uma imagem a partir de uma descrição. Use só quando a pessoa pedir uma imagem, desenho ou ilustração.',
               {'descricao': ('string', 'Descrição detalhada: assunto, estilo, luz, enquadramento'), 'formato': ({'type': 'string', 'enum': list(TAMANHOS)}, 'Formato da imagem')},
               ferramenta, ('descricao',), lambda e: e.get('descricao', '')[:80]),
]
