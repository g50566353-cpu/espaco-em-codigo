"""O molde das ferramentas e o contexto que cada execução recebe."""
import threading
import uuid
from dataclasses import dataclass, field
from typing import Callable

from .cerebro import Parou


class Falha(Exception):
    """Erro que o modelo lê e pode corrigir."""


@dataclass
class Ferramenta:
    nome: str
    descricao: str
    campos: dict                                   # nome -> (tipo JSON, descrição)
    funcao: Callable                               # (entrada, contexto) -> texto
    obrigatorios: tuple = ()
    resumo: Callable = lambda e: ''                # o que a tela mostra ao lado do nome

    def definicao(self, rapido: bool) -> dict:
        d = {'name': self.nome, 'description': self.descricao, 'input_schema': {
            'type': 'object', 'properties': {n: {**(t if isinstance(t, dict) else {'type': t}), 'description': x} for n, (t, x) in self.campos.items()},
            'required': list(self.obrigatorios)}}
        if rapido:                                 # só a API real entende
            d['eager_input_streaming'] = True
        return d

    def conferir(self, entrada) -> None:
        """Com o envio em pedaços, a API não confere os campos: quem confere é o app, antes de executar."""
        if not isinstance(entrada, dict):
            raise Falha('A entrada precisa ser um objeto JSON.')
        for nome in self.obrigatorios:
            if nome not in entrada:
                raise Falha(f'Falta o campo "{nome}".')
        tipos = {'string': str, 'integer': int, 'boolean': bool, 'array': list, 'object': dict}
        for nome, valor in entrada.items():
            if nome not in self.campos:
                raise Falha(f'Campo desconhecido: "{nome}".')
            tipo = self.campos[nome][0]
            tipo = tipo['type'] if isinstance(tipo, dict) else tipo
            if not isinstance(valor, tipos[tipo]) or (tipo == 'integer' and isinstance(valor, bool)):
                raise Falha(f'O campo "{nome}" precisa ser do tipo {tipo}.')


@dataclass
class Contexto:
    conversa: object
    ajustes: dict
    emitir: Callable
    parar: threading.Event = field(default_factory=threading.Event)
    pedidos: dict = field(default_factory=dict)    # aprovações esperando resposta
    trava: threading.Lock = field(default_factory=threading.Lock)

    def perguntar(self, titulo: str, detalhe: str = '', formato: str = 'texto', opcoes=('sim', 'nao')) -> str:
        """Mostra um cartão de aprovação e espera a pessoa. Quem aperta Parar encerra a espera."""
        numero, espera = uuid.uuid4().hex, threading.Event()
        pedido = {'espera': espera, 'resposta': 'nao', 'opcoes': opcoes}
        with self.trava:
            self.pedidos[numero] = pedido
        self.emitir({'tipo': 'aprovar', 'id': numero, 'titulo': titulo, 'detalhe': detalhe, 'formato': formato, 'opcoes': list(opcoes)})
        while not espera.wait(0.2):
            if self.parar.is_set():
                break
        with self.trava:
            self.pedidos.pop(numero, None)
        self.emitir({'tipo': 'aprovado', 'id': numero, 'resposta': pedido['resposta'] if espera.is_set() else 'nao'})
        if self.parar.is_set():
            raise Parou
        return pedido['resposta']

    def responder(self, numero: str | None, resposta: str) -> bool:
        """Sem número, responde ao pedido que estiver aberto (é o caso dos atalhos do teclado)."""
        with self.trava:
            pedido = self.pedidos.get(numero) if numero else next(iter(self.pedidos.values()), None)
            if not pedido or resposta not in pedido['opcoes'] or pedido['espera'].is_set():
                return False
            pedido['resposta'] = resposta
            pedido['espera'].set()
            return True

    def interromper(self) -> None:
        self.parar.set()
