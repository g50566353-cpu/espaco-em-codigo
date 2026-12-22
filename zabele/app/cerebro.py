"""O cérebro: um pedido ao modelo, em fluxo, pelo SDK oficial da Anthropic.

O mesmo caminho serve aos dois cérebros. O "claude" fala com a API da Anthropic. O "gratis" fala com um serviço local
que entende o mesmo protocolo (o FreeLLMAPI, por exemplo), mas sem os recursos que só a API real tem: busca na web do
servidor, ferramenta de computador, troca automática de modelo e pensamento adaptativo."""
import queue
import socket
import threading

import anthropic

from . import ajustes, cofre

URL_CLAUDE = 'https://api.anthropic.com'      # fixo: nunca herda o ANTHROPIC_BASE_URL do ambiente
PRECOS = {                                    # US$ por milhão de tokens: entrada, saída, cache lido (o gravado custa 1,25x a entrada)
    'claude-opus-5-6': (4, 20, 0.20),
    'claude-sonnet-5-6': (2, 10, 0.10),
    'claude-haiku-5-5': (0.10, 0.50, 0.01),
}


class Parou(Exception):
    """A pessoa apertou Parar."""


class SemChave(Exception):
    """Falta a chave do cérebro escolhido."""


class Cerebro:
    def __init__(self, tipo: str, modelo: str, url: str):
        self.tipo, self.modelo = tipo, modelo
        self.real = tipo == 'claude'
        chave = cofre.ler(tipo)
        if not chave and self.real:
            raise SemChave('Falta a chave do Claude. Abra os Ajustes e cole a chave da sua conta.')
        # o Ollama, por exemplo, não pede chave; o SDK exige algum valor
        self.cliente = anthropic.Anthropic(api_key=chave or 'sem-chave', base_url=URL_CLAUDE if self.real else url, timeout=600)
        self.cliente.auth_token = None        # nem o ANTHROPIC_AUTH_TOKEN

    @classmethod
    def dos_ajustes(cls, a: dict) -> 'Cerebro':
        return cls('claude', a['modelo_claude'], '') if a['cerebro'] == 'claude' else cls('gratis', a['modelo_gratis'] or 'auto', a['url_gratis'])

    def pedido(self, *, sistema, mensagens, ferramentas, esforco, container=None) -> dict:
        p = {'model': self.modelo, 'messages': mensagens, 'tools': ferramentas}
        if not self.real:
            return {**p, 'system': sistema, 'max_tokens': 8192}
        p.update(
            system=[{'type': 'text', 'text': sistema, 'cache_control': {'type': 'ephemeral'}}],
            max_tokens=64000,
            cache_control={'type': 'ephemeral'},
            thinking={'type': 'adaptive', 'display': 'summarized'},
            output_config={'effort': esforco},
        )
        if 'haiku' not in self.modelo:        # se o filtro de segurança recusar por engano, outro modelo responde
            p.update(betas=['server-side-fallback-2026-07-01'], fallbacks='default')
        if container:
            p['container'] = container
        return p

    def turno(self, emitir, parar, ao_citar, **pedido):
        """Faz um pedido e devolve a mensagem inteira. O texto vai saindo por emitir()."""
        for tentativa in range(3):
            try:
                return self.receber(emitir, parar, ao_citar, self.pedido(**pedido))
            except ValueError:
                # o SDK não conseguiu ler o JSON de uma ferramenta: pede de novo, no máximo duas vezes
                if tentativa == 2:
                    raise
                emitir({'tipo': 'refazer'})

    def receber(self, emitir, parar, ao_citar, pedido):
        """A leitura fica em outra linha de execução. O modelo pode passar minutos pensando em silêncio, e o Parar tem
        de valer nesse tempo também, não só quando chega o próximo pedaço."""
        fila, aberto = queue.Queue(), []

        def ler():
            try:
                with self.cliente.beta.messages.stream(**pedido) as fluxo:
                    aberto.append(fluxo)
                    for ev in fluxo:
                        if parar.is_set():
                            return
                        fila.put(('evento', ev))
                    fila.put(('fim', fluxo.get_final_message()))
            except BaseException as erro:             # segue para quem está esperando do outro lado da fila
                fila.put(('erro', erro))
        threading.Thread(target=ler, daemon=True).start()
        prontos = []                                  # os blocos que já terminaram, para achar o endereço de uma citação
        while True:
            if parar.is_set():
                desligar(aberto)
                raise Parou
            try:
                tipo, ev = fila.get(timeout=0.15)
            except queue.Empty:
                continue
            if tipo == 'fim':
                return ev
            if tipo == 'erro':
                raise ev
            if ev.type == 'text':
                emitir({'tipo': 'texto', 'texto': ev.text})
            elif ev.type == 'thinking':
                emitir({'tipo': 'pensando', 'texto': ev.thinking})
            elif ev.type == 'content_block_start':
                if ev.content_block.type == 'thinking':
                    emitir({'tipo': 'pensando', 'texto': ''})
                elif ev.content_block.type in ('tool_use', 'server_tool_use'):
                    emitir({'tipo': 'preparando', 'nome': ev.content_block.name})
            elif ev.type == 'content_block_stop':
                bloco = ev.content_block
                prontos.append(bloco)
                if bloco.type == 'text':
                    ao_citar(bloco, prontos)
                elif bloco.type == 'server_tool_use' and bloco.name in ('web_search', 'web_fetch'):
                    emitir({'tipo': 'ferramenta', 'nome': bloco.name, 'resumo': str(bloco.input.get('query') or bloco.input.get('url') or '')[:300]})
                    emitir({'tipo': 'preparando', 'nome': bloco.name})


def desligar(aberto: list) -> None:
    """Corta a ligação de verdade, para o serviço parar de gerar (e de cobrar) uma resposta que ninguém vai ler."""
    for fluxo in aberto:
        try:
            fluxo.response.extensions['network_stream'].get_extra_info('socket').shutdown(socket.SHUT_RDWR)
        except Exception:                             # já fechada, ou uma versão sem esse acesso: a leitura termina sozinha
            pass


def custo(modelo: str, uso) -> float:
    if modelo not in PRECOS or uso is None:
        return 0.0
    entrada, saida, lido = PRECOS[modelo]
    buscas = getattr(getattr(uso, 'server_tool_use', None), 'web_search_requests', 0) or 0      # US$ 10 por mil buscas
    return buscas * 0.01 + ((uso.input_tokens or 0) * entrada + (uso.output_tokens or 0) * saida + (uso.cache_read_input_tokens or 0) * lido
            + (uso.cache_creation_input_tokens or 0) * entrada * 1.25) / 1e6


def explicar(erro: Exception, tipo: str) -> str:
    """O erro em português, com o que fazer. Nunca inclui a chave."""
    quem = 'o Claude' if tipo == 'claude' else 'o cérebro grátis'
    if isinstance(erro, SemChave):
        return str(erro)
    if isinstance(erro, anthropic.AuthenticationError):
        return f'A chave de {quem} foi recusada. Confira a chave nos Ajustes.'
    if isinstance(erro, anthropic.PermissionDeniedError):
        return 'A sua conta não tem acesso a este modelo.'
    if isinstance(erro, anthropic.NotFoundError):
        return 'O modelo escolhido não existe neste serviço. Troque o modelo nos Ajustes.'
    if isinstance(erro, anthropic.RateLimitError):
        return f'Limite de uso atingido em {quem}. Espere um pouco e tente de novo.'
    if isinstance(erro, anthropic.BadRequestError):
        texto = str(getattr(erro, 'message', erro))
        if 'credit balance' in texto:
            return 'A conta da Anthropic está sem crédito.'
        if 'too long' in texto or 'context' in texto:
            return 'Esta conversa ficou longa demais. Comece uma conversa nova.'
        return f'O serviço recusou o pedido: {texto[:300]}'
    if isinstance(erro, anthropic.APIStatusError):
        return f'O serviço respondeu com erro {erro.status_code}. Tente de novo em instantes.'
    if isinstance(erro, anthropic.APIConnectionError):
        return ('Não consegui falar com a Anthropic. Confira a internet.' if tipo == 'claude'
                else 'Não consegui falar com o cérebro grátis. O FreeLLMAPI está aberto? Confira o endereço nos Ajustes.')
    return f'Erro inesperado: {type(erro).__name__}: {str(erro)[:300]}'
