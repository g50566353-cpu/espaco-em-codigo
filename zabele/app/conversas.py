"""As conversas, em ~/.zabele/conversas. As do modo Computador têm imagens da tela e ficam só na memória."""
import json
import re
import threading
import time
import uuid
from dataclasses import asdict, dataclass, field, fields

from . import ajustes

_memoria: dict[str, 'Conversa'] = {}
_trava = threading.Lock()


@dataclass
class Conversa:
    modo: str
    cerebro: str                                   # a conversa fica presa ao cérebro e ao modelo em que começou
    modelo: str
    url: str = ''
    pasta: str = ''
    permissao: str = 'perguntar'                   # perguntar, edicoes (só no Código) ou livre
    titulo: str = 'Nova conversa'
    id: str = field(default_factory=lambda: uuid.uuid4().hex)
    criada: float = field(default_factory=time.time)
    mexida: float = field(default_factory=time.time)
    mensagens: list = field(default_factory=list)  # o histórico no formato da API: só cresce, nunca é editado
    tela: list = field(default_factory=list)       # o que a página mostra ao reabrir
    fontes: list = field(default_factory=list)
    originais: dict = field(default_factory=dict)  # arquivos antes da primeira mudança, para o Desfazer
    recipiente: str = ''
    custo: float = 0.0
    capturas: int = 0

    def salvar(self) -> None:
        self.mexida = time.time()
        if self.modo == 'computador':
            return
        destino = pasta() / f'{self.id}.json'
        provisorio = destino.with_suffix('.tmp')
        provisorio.write_text(json.dumps(asdict(self), ensure_ascii=False), 'utf-8')
        provisorio.replace(destino)

    def publica(self) -> dict:
        return {c: getattr(self, c) for c in ('id', 'modo', 'cerebro', 'modelo', 'pasta', 'permissao', 'titulo', 'criada', 'mexida', 'tela', 'fontes', 'custo')} | {'mudancas': list(self.originais)}


def pasta():
    p = ajustes.casa() / 'conversas'
    p.mkdir(exist_ok=True)
    return p


def nova(**dados) -> Conversa:
    c = Conversa(**dados)
    with _trava:
        _memoria[c.id] = c
    return c


def abrir(numero: str) -> Conversa | None:
    if not re.fullmatch(r'[0-9a-f]{32}', numero):
        return None
    with _trava:
        if numero not in _memoria:
            try:
                dados = json.loads((pasta() / f'{numero}.json').read_text('utf-8'))
            except (OSError, ValueError):
                return None
            nomes = {f.name for f in fields(Conversa)}
            _memoria[numero] = Conversa(**{k: v for k, v in dados.items() if k in nomes})
        return _memoria[numero]


def listar() -> list[dict]:
    achadas = {}
    for arquivo in pasta().glob('*.json'):
        try:
            d = json.loads(arquivo.read_text('utf-8'))
            achadas[d['id']] = {c: d[c] for c in ('id', 'titulo', 'modo', 'mexida')}
        except (OSError, ValueError, KeyError):
            continue
    with _trava:
        for c in _memoria.values():
            if c.mensagens:
                achadas[c.id] = {'id': c.id, 'titulo': c.titulo, 'modo': c.modo, 'mexida': c.mexida}
    return sorted(achadas.values(), key=lambda c: -c['mexida'])


def apagar(numero: str) -> None:
    if abrir(numero):
        with _trava:
            _memoria.pop(numero, None)
        (pasta() / f'{numero}.json').unlink(missing_ok=True)
