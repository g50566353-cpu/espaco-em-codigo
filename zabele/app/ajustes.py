"""Ajustes que não são segredo: ficam em ~/.zabele/ajustes.json. As chaves não passam por aqui (ver cofre.py)."""
import ipaddress
import json
import os
from pathlib import Path
from urllib.parse import urlparse

PADRAO = {
    'nome': 'Zabelê',
    'cerebro': 'claude',                      # 'claude' (pago) ou 'gratis' (FreeLLMAPI, Ollama ou outro que fale o protocolo Messages)
    'modelo_claude': 'claude-opus-5-6',
    'url_gratis': 'http://127.0.0.1:31415',   # a porta do FreeLLMAPI de mesa; a versão de servidor usa a 3001
    'modelo_gratis': 'auto',
    'url_imagem': 'http://127.0.0.1:31415',   # qualquer serviço com /v1/images/generations
    'modelo_imagem': '',
    'aceitou_computador': False,
}
MODELOS_CLAUDE = {
    'claude-opus-5-6': 'Opus 5.6 (padrão)',
    'claude-sonnet-5-6': 'Sonnet 5.6 (metade do preço)',
    'claude-haiku-5-5': 'Haiku 5.5 (o mais barato)',
}


def casa() -> Path:
    pasta = Path(os.environ.get('ZABELE_CASA') or Path.home() / '.zabele')
    pasta.mkdir(parents=True, exist_ok=True)
    return pasta


def endereco(valor: str) -> str:
    """Normaliza o endereço de um serviço. HTTP sem S só na própria máquina ou na rede de casa: a chave vai junto."""
    valor = (valor or '').strip().rstrip('/')
    if valor.endswith('/v1'):
        valor = valor[:-3]
    partes = urlparse(valor)
    if partes.scheme not in ('http', 'https') or not partes.hostname or partes.username:
        raise ValueError('Endereço inválido. Exemplo: http://127.0.0.1:31415')
    if partes.scheme == 'http' and partes.hostname != 'localhost':
        try:
            local = ipaddress.ip_address(partes.hostname).is_private
        except ValueError:
            local = False
        if not local:
            raise ValueError('Fora da sua máquina, o endereço precisa ser https://, porque a chave vai junto.')
    return valor


def ler() -> dict:
    try:
        salvo = json.loads((casa() / 'ajustes.json').read_text('utf-8'))
    except (OSError, ValueError):
        salvo = {}
    return {**PADRAO, **{k: v for k, v in salvo.items() if k in PADRAO}}


def gravar(novos: dict) -> dict:
    atual = ler()
    for campo, valor in novos.items():
        if campo not in PADRAO:
            raise ValueError(f'Ajuste desconhecido: {campo}')
        if type(valor) is not type(PADRAO[campo]):
            raise ValueError(f'Valor inválido em {campo}')
        if campo.startswith('url_'):
            valor = endereco(valor)
        if campo == 'cerebro' and valor not in ('claude', 'gratis'):
            raise ValueError('Cérebro desconhecido')
        if campo == 'modelo_claude' and valor not in MODELOS_CLAUDE:
            raise ValueError('Modelo desconhecido')
        if campo == 'nome':
            valor = valor.strip()[:30] or PADRAO['nome']
        atual[campo] = valor
    destino = casa() / 'ajustes.json'
    provisorio = destino.with_suffix('.tmp')
    provisorio.write_text(json.dumps(atual, ensure_ascii=False, indent=1), 'utf-8')
    provisorio.replace(destino)
    return atual
