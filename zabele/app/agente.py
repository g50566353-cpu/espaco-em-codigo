"""O laço do agente: pede ao modelo, executa as ferramentas que ele chamar, devolve os resultados e repete."""
import json
from pathlib import Path

from . import modos
from .cerebro import Cerebro, Parou, custo, explicar
from .computador import NAO_RODOU, NOMES_SIMPLES, SEM_EFEITO, Mesa, Vigia, contexto_simples, descrever, impedimentos, uma_mesa
from .ferramentas import Contexto, Falha
from .web import fonte

LIMITE_CAPTURAS = 90                               # a API aceita um número limitado de imagens por pedido


def resultado(bloco, conteudo, erro=False) -> dict:
    r = {'type': 'tool_result', 'tool_use_id': bloco.id, 'content': conteudo or '(vazio)'}
    if getattr(bloco, 'toolset_name', None):
        r['toolset_name'] = bloco.toolset_name
    if erro:
        r['is_error'] = True
    return r


def rodar(ctx: Contexto, texto: str, imagens=()) -> None:
    """Responde a uma mensagem da pessoa. Tudo o que acontece sai por ctx.emitir."""
    conv = ctx.conversa
    mostrar, guardados = ctx.emitir, []

    def emitir(ev):
        guardar(guardados, ev)
        mostrar(ev)

    ctx.emitir = emitir
    conv.tela.append({'quem': 'pessoa', 'texto': texto, 'imagens': len(imagens)})
    if not conv.mensagens:
        conv.titulo = ' '.join(texto.split())[:60] or 'Imagem'
    mesa_presa = False
    try:
        cerebro = Cerebro(conv.cerebro, conv.modelo, conv.url)
        if conv.modo == 'computador':
            faltam = impedimentos()
            if faltam:
                raise Falha(' '.join(faltam))
            mesa_presa = uma_mesa.acquire(blocking=False)
            if not mesa_presa:
                raise Falha('Já há uma tarefa usando o computador. Espere terminar ou aperte Parar.')
        conteudo = [{'type': 'text', 'text': primeira(conv, texto)}]
        conteudo += [{'type': 'image', 'source': {'type': 'base64', 'media_type': i['tipo'], 'data': i['dados']}} for i in imagens]
        conv.mensagens.append({'role': 'user', 'content': conteudo})
        if conv.modo == 'computador':
            with Vigia(ctx) as vigia, Mesa(ctx, vigia) as mesa:
                laco(ctx, cerebro, mesa)
        else:
            laco(ctx, cerebro)
    except Parou:
        emitir({'tipo': 'aviso', 'texto': 'Parei.'})
    except Falha as erro:
        emitir({'tipo': 'erro', 'texto': str(erro)})
    except Exception as erro:                      # o que vier do serviço vira uma frase com o que fazer
        emitir({'tipo': 'erro', 'texto': explicar(erro, conv.cerebro)})
    finally:
        if mesa_presa:
            uma_mesa.release()
        conv.tela.append({'quem': 'ia', 'partes': guardados})
        conv.salvar()
        mostrar({'tipo': 'fim', 'custo': conv.custo, 'titulo': conv.titulo, 'mudancas': list(conv.originais)})


def primeira(conv, texto: str) -> str:
    """Na primeira mensagem do modo Código, junta as instruções que o próprio projeto traz."""
    if conv.modo != 'codigo' or conv.mensagens:
        return texto
    for nome in ('AGENTS.md', 'CLAUDE.md'):
        arquivo = Path(conv.pasta) / nome
        if arquivo.is_file() and not arquivo.is_symlink():
            return f'<instrucoes_do_projeto arquivo="{nome}">\n{arquivo.read_text("utf-8", "replace")[:20000]}\n</instrucoes_do_projeto>\n\n{texto}'
    return texto


def guardar(lista: list, ev: dict) -> None:
    """Junta os pedaços do fluxo para a página poder remontar a conversa depois."""
    tipo = ev['tipo']
    if tipo in ('texto', 'saida') and lista and lista[-1]['tipo'] == tipo:
        lista[-1]['texto'] = (lista[-1]['texto'] + ev['texto'])[-200000:]
    elif tipo in ('texto', 'saida', 'ferramenta', 'dif', 'imagem', 'aviso', 'erro'):
        lista.append(dict(ev))
    elif tipo == 'plano':
        lista[:] = [p for p in lista if p['tipo'] != 'plano'] + [dict(ev)]


def laco(ctx: Contexto, cerebro: Cerebro, mesa=None) -> None:
    conv = ctx.conversa
    sistema = modos.sistema(conv, cerebro, ctx.ajustes['nome'])
    definicoes, minhas = modos.ferramentas(conv, cerebro, mesa)
    inicio = len(conv.mensagens) - 1               # onde está a mensagem que a pessoa acabou de mandar
    for _ in range(modos.VOLTAS[conv.modo]):
        if ctx.parar.is_set():
            raise Parou
        resposta = cerebro.turno(ctx.emitir, ctx.parar, lambda b, prontos: citacoes(ctx, b, prontos), sistema=sistema, mensagens=conv.mensagens, ferramentas=definicoes,
                                 esforco=modos.ESFORCO[conv.modo], container=conv.recipiente or None)
        conv.custo += custo(conv.modelo, resposta.usage)
        if getattr(resposta, 'container', None):
            conv.recipiente = resposta.container.id
        motivo = resposta.stop_reason
        if motivo == 'refusal':                    # o pedido recusado sai do histórico, senão seria recusado de novo junto com o próximo
            del conv.mensagens[inicio:]
            raise Falha('O modelo recusou este pedido por segurança. Tente explicar de outro jeito.')
        if resposta.content:
            conv.mensagens.append({'role': 'assistant', 'content': [b.to_dict() for b in resposta.content]})
        chamadas = [b for b in resposta.content if b.type == 'tool_use']
        if motivo == 'pause_turn':
            continue
        if motivo != 'tool_use' or not chamadas:
            if chamadas:                           # cortada no meio: responde sem executar, para o histórico continuar válido
                conv.mensagens.append({'role': 'user', 'content': [resultado(b, 'Não executado: a resposta foi cortada.', True) for b in chamadas]})
            if motivo == 'max_tokens':
                ctx.emitir({'tipo': 'aviso', 'texto': 'A resposta foi cortada por tamanho. Peça para continuar.'})
            return
        executar(ctx, chamadas, minhas, mesa)
        if conv.capturas >= LIMITE_CAPTURAS:
            raise Falha('Esta tarefa já usou muitas capturas de tela. Comece uma nova para continuar.')
    ctx.emitir({'tipo': 'aviso', 'texto': 'Cheguei ao limite de passos desta tarefa. Diga "continue" para seguir.'})


def executar(ctx: Contexto, chamadas: list, minhas: dict, mesa) -> None:
    """Executa uma leva em ordem. Toda chamada recebe resposta, mesmo se a pessoa parar no meio."""
    resultados, falhou, parou = [], False, False
    try:
        if mesa:
            aprovar_leva(ctx, chamadas, mesa)
        for bloco in chamadas:
            if ctx.parar.is_set():
                raise Parou
            na_mesa = mesa is not None and (bloco.toolset_name == 'computer' if getattr(bloco, 'toolset_name', None) else bloco.name in NOMES_SIMPLES)
            if na_mesa and falhou:
                resultados.append(resultado(bloco, NAO_RODOU, True))
                continue
            r = na_tela(ctx, bloco, mesa) if na_mesa else comum(ctx, bloco, minhas, mesa)
            # uma ação negada ou que falhou segura o resto da leva
            falhou = falhou or (mesa is not None and (bool(r.get('is_error')) or r['content'] == 'nao'))
            resultados.append(r)
        if ctx.parar.is_set():
            raise Parou
    except Parou:
        parou = True
    feitas = {r['tool_use_id'] for r in resultados}
    resultados += [resultado(b, NAO_RODOU if getattr(b, 'toolset_name', None) else 'Interrompido pela pessoa.', True) for b in chamadas if b.id not in feitas]
    ctx.conversa.mensagens.append({'role': 'user', 'content': resultados})
    if parou:
        raise Parou


def comum(ctx: Contexto, bloco, minhas: dict, mesa) -> dict:
    if mesa is not None and bloco.name == 'pedir_confirmacao':
        acao = bloco.input.get('acao') if isinstance(bloco.input, dict) else None
        if not isinstance(acao, str) or not acao.strip():
            return resultado(bloco, 'Falta o campo "acao".', True)
        resposta = ctx.perguntar('Posso fazer isto?', acao, 'importante')
        mesa.marcar()
        return resultado(bloco, resposta)
    f = minhas.get(bloco.name)
    if not f:
        return resultado(bloco, f'A ferramenta {bloco.name} não existe.', True)
    try:
        f.conferir(bloco.input)
        ctx.emitir({'tipo': 'ferramenta', 'nome': f.nome, 'resumo': f.resumo(bloco.input)[:300]})
        return resultado(bloco, f.funcao(bloco.input, ctx))
    except Falha as erro:
        ctx.emitir({'tipo': 'falhou', 'texto': str(erro)})
        return resultado(bloco, str(erro), True)
    except OSError as erro:
        ctx.emitir({'tipo': 'falhou', 'texto': erro.strerror or 'erro de arquivo'})
        return resultado(bloco, f'Erro do sistema: {erro.strerror}', True)


def aprovar_leva(ctx: Contexto, chamadas: list, mesa: Mesa) -> None:
    """No modo cuidadoso, um sim vale para a leva mostrada, e só para ela."""
    mesa.liberadas = set()
    efeitos = [b for b in chamadas if b.name not in SEM_EFEITO and b.name != 'pedir_confirmacao']
    if not efeitos or mesa.livre:
        return
    lista = '\n'.join('• ' + descrever(b.name, b.input) for b in efeitos)
    resposta = ctx.perguntar('Posso fazer isto?', lista, 'acoes', ('sim', 'nao', 'livre'))
    mesa.marcar()                                  # a pessoa pode ter mexido no mouse para responder
    if resposta == 'livre':                        # vale até o fim desta tarefa, não da conversa
        mesa.livre = True
    if resposta != 'nao':
        mesa.liberadas = {b.id for b in efeitos}


def na_tela(ctx: Contexto, bloco, mesa: Mesa) -> dict:
    ctx.emitir({'tipo': 'ferramenta', 'nome': bloco.name, 'resumo': descrever(bloco.name, bloco.input)[:300]})
    if bloco.name in ('screenshot', 'zoom'):
        ctx.conversa.capturas += 1
    if getattr(bloco, 'toolset_name', None):
        r = dict(mesa.tool_result(bloco))
    else:                                          # cérebro grátis: a mesma ação, sem o envelope da ferramenta de computador
        try:
            r = resultado(bloco, mesa.call(contexto_simples(bloco), bloco.name, bloco.input))
        except Exception as erro:
            r = resultado(bloco, str(erro)[:1000], True)
    if r.get('is_error') and not ctx.parar.is_set():
        ctx.emitir({'tipo': 'falhou', 'texto': json.dumps(r['content'], ensure_ascii=False)[:300]})
    return r


def paginas_abertas(ctx: Contexto, prontos: list) -> list[tuple[str, str]]:
    """As páginas que o Claude abriu nesta conversa, na ordem: (endereço, título)."""
    antigos = [b for m in ctx.conversa.mensagens if m['role'] == 'assistant' and isinstance(m['content'], list) for b in m['content']]
    paginas = []
    for b in antigos + [b.to_dict() for b in prontos if b.type == 'web_fetch_tool_result']:
        if b['type'] == 'web_fetch_tool_result' and b['content'].get('type') == 'web_fetch_result':
            paginas.append((b['content']['url'], b['content']['content'].get('title') or ''))
    return paginas


def citacoes(ctx: Contexto, bloco, prontos: list) -> None:
    """Quando um trecho citado pelo Claude termina, põe o número das páginas logo depois dele."""
    numeros = []
    for c in getattr(bloco, 'citations', None) or []:
        url, titulo = getattr(c, 'url', None), getattr(c, 'title', None)
        if not url:                                # a citação de uma página aberta traz só a posição e o título do documento
            titulo, posicao, paginas = getattr(c, 'document_title', None) or '', getattr(c, 'document_index', -1), paginas_abertas(ctx, prontos)
            iguais = {u for u, t in paginas if t and t == titulo}
            url = iguais.pop() if len(iguais) == 1 else paginas[posicao][0] if 0 <= posicao < len(paginas) else ''
        if url.startswith(('http://', 'https://')):
            n = fonte(ctx, url, titulo or url)
            if n not in numeros:
                numeros.append(n)
    if numeros:
        ctx.emitir({'tipo': 'texto', 'texto': ' ' + ''.join(f'[{n}]' for n in numeros)})
