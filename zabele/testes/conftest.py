import sys
import threading
from pathlib import Path

import keyring
import pytest
from keyring.backend import KeyringBackend

sys.path.insert(0, str(Path(__file__).parent.parent))
sys.path.insert(0, str(Path(__file__).parent))
from falso import Falso  # noqa: E402

from app import ajustes, cerebro, cofre, conversas  # noqa: E402
from app.ferramentas import Contexto  # noqa: E402


class CofreDeTeste(KeyringBackend):
    priority = 1

    def __init__(self):
        super().__init__()
        self.d = {}

    def get_password(self, s, n):
        return self.d.get((s, n))

    def set_password(self, s, n, v):
        self.d[s, n] = v

    def delete_password(self, s, n):
        self.d.pop((s, n), None)


@pytest.fixture(autouse=True)
def casa(tmp_path, monkeypatch):
    monkeypatch.setenv('ZABELE_CASA', str(tmp_path / 'casa'))
    monkeypatch.setenv('ANTHROPIC_BASE_URL', 'http://nao-use.invalid')
    monkeypatch.setenv('ANTHROPIC_AUTH_TOKEN', 'nao-use')
    keyring.set_keyring(CofreDeTeste())
    conversas._memoria.clear()
    return tmp_path


@pytest.fixture
def falso(monkeypatch):
    f = Falso()
    monkeypatch.setattr(cerebro, 'URL_CLAUDE', f.url)
    cofre.guardar('claude', 'sk-ant-teste-secreto')
    ajustes.gravar({'url_gratis': f.url, 'url_imagem': f.url})
    yield f
    f.fechar()
    assert f.problemas == []


@pytest.fixture
def projeto(tmp_path):
    p = tmp_path / 'projeto'
    p.mkdir()
    (p / 'soma.py').write_text('def soma(a, b):\n    return a - b\n', 'utf-8')
    (p / '.env').write_text('SENHA=abc', 'utf-8')
    return p


@pytest.fixture
def contexto():
    """Cria um contexto que grava os acontecimentos e responde às aprovações com o que o teste mandar."""
    def criar(modo='conversa', respostas='sim', claude=True, **k):
        c = conversas.nova(modo=modo, cerebro='claude' if claude else 'gratis', modelo='claude-opus-5-6' if claude else 'auto',
                           url='' if claude else ajustes.ler()['url_gratis'], **k)
        ctx = Contexto(conversa=c, ajustes=ajustes.ler(), emitir=None)
        ctx.eventos = []

        def emitir(ev):
            ctx.eventos.append(ev)
            if ev['tipo'] == 'aprovar' and respostas is not None:
                r = respostas(ev) if callable(respostas) else respostas
                threading.Timer(0.01, ctx.responder, [ev['id'], r]).start()
        ctx.emitir = emitir
        ctx.tipos = lambda t: [e for e in ctx.eventos if e['tipo'] == t]
        ctx.tudo = lambda: ''.join(e['texto'] for e in ctx.tipos('texto'))
        return ctx
    return criar
