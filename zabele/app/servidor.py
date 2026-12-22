"""O servidor local. Só atende esta máquina, só com a senha da sessão, e só páginas do próprio app.

Um site aberto no navegador da pessoa poderia tentar falar com esta porta. Por isso cada pedido precisa da senha
(sorteada a cada início), o Host tem de ser o endereço local (contra DNS rebinding) e a Origem, se vier, também."""
import base64
import hmac
import json
import os
import platform
import queue
import threading
from pathlib import Path

import anyio
from starlette.applications import Starlette
from starlette.concurrency import run_in_threadpool
from starlette.responses import FileResponse, JSONResponse, Response, StreamingResponse
from starlette.routing import Route

from . import VERSAO, agente, ajustes, cerebro, codigo, cofre, conversas, imagem
from .computador import SISTEMA, impedimentos
from .ferramentas import Contexto, Falha
from .modos import MODOS

PAGINA = Path(__file__).parent / 'pagina'
ESTATICOS = {'/': ('index.html', 'text/html'), '/app.js': ('app.js', 'text/javascript'), '/texto.js': ('texto.js', 'text/javascript'),
             '/voz.js': ('voz.js', 'text/javascript'), '/estilo.css': ('estilo.css', 'text/css')}
CABECALHOS = {
    'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store',
}
MAIOR_PEDIDO = 30_000_000
IMAGENS = {'image/png', 'image/jpeg', 'image/webp', 'image/gif'}


class Recusa(Exception):
    def __init__(self, texto, codigo=400):
        super().__init__(texto)
        self.codigo = codigo


class Porteiro:
    """Confere cada pedido antes de qualquer rota."""

    def __init__(self, app, senha, porta):
        self.app, self.senha = app, senha.encode()
        self.hosts = {f'127.0.0.1:{porta}', f'localhost:{porta}'}

    async def __call__(self, scope, receive, send):
        if scope['type'] != 'http':
            return await self.app(scope, receive, send)
        h = {k.decode('latin-1').lower(): v.decode('latin-1') for k, v in scope['headers']}
        origem = h.get('origin')
        if h.get('host') not in self.hosts or (origem and origem not in {f'http://{x}' for x in self.hosts}):
            return await Response('Endereço recusado.', 403)(scope, receive, send)
        if scope['path'] not in ESTATICOS and not hmac.compare_digest(h.get('x-zabele', '').encode(), self.senha):
            return await Response('Abra o app pelo link que o iniciador mostrou.', 401)(scope, receive, send)
        tamanho = h.get('content-length', '0')
        if scope['method'] == 'POST' and (not tamanho.isdigit() or int(tamanho) > MAIOR_PEDIDO or 'content-length' not in h):
            return await Response('Pedido grande demais.', 413)(scope, receive, send)

        async def enviar(m):
            if m['type'] == 'http.response.start':
                m['headers'] = [*m['headers'], *((k.lower().encode(), v.encode()) for k, v in CABECALHOS.items())]
            await send(m)
        await self.app(scope, receive, enviar)


rodando: dict[str, Contexto] = {}
trava = threading.Lock()


def usando_computador() -> bool:
    with trava:
        return any(c.conversa.modo == 'computador' for c in rodando.values())


def livre_do_computador() -> None:
    """Enquanto a IA controla a tela, ela poderia clicar neste painel. Então nada muda por aqui até ela terminar."""
    if usando_computador():
        raise Recusa('Espere a tarefa no computador terminar ou aperte Parar.', 409)


async def corpo(pedido) -> dict:
    try:
        dados = json.loads(await pedido.body())
    except ValueError as erro:
        raise Recusa('Pedido inválido.') from erro
    if not isinstance(dados, dict):
        raise Recusa('Pedido inválido.')
    return dados


def achar(pedido) -> conversas.Conversa:
    c = conversas.abrir(pedido.path_params['id'])
    if not c:
        raise Recusa('Conversa não encontrada.', 404)
    return c


async def estatico(pedido):
    nome, tipo = ESTATICOS[pedido.url.path]
    return FileResponse(PAGINA / nome, media_type=tipo)


def estado() -> dict:
    a = ajustes.ler()
    return {'versao': VERSAO, 'ajustes': a, 'chaves': cofre.situacao(), 'cofre': cofre.disponivel(), 'modelos': ajustes.MODELOS_CLAUDE,
            'sistema': SISTEMA, 'computador': usando_computador(), 'pronto': a['cerebro'] == 'gratis' or bool(cofre.ler('claude'))}


async def ver_estado(pedido):
    return JSONResponse(await run_in_threadpool(estado))


async def mudar_ajustes(pedido):
    livre_do_computador()
    try:
        ajustes.gravar(await corpo(pedido))
    except ValueError as erro:
        raise Recusa(str(erro)) from erro
    return JSONResponse(await run_in_threadpool(estado))


async def mudar_chave(pedido):
    livre_do_computador()
    d = await corpo(pedido)
    nome, valor = d.get('nome'), d.get('valor')
    if nome not in cofre.NOMES or not isinstance(valor, str) or len(valor) > 500 or not valor.isascii() or any(c.isspace() for c in valor.strip()):
        raise Recusa('Essa chave não parece válida.')
    try:
        await run_in_threadpool(cofre.guardar if valor.strip() else lambda n, _: cofre.apagar(n), nome, valor)
    except cofre.SemCofre as erro:
        raise Recusa(str(erro)) from erro
    return JSONResponse(await run_in_threadpool(estado))


async def testar(pedido):
    """Um pedido que não gasta crédito: só lista os modelos."""
    def tentar():
        a = ajustes.ler()
        try:
            c = cerebro.Cerebro.dos_ajustes(a)
            if c.real:
                c.cliente.models.retrieve(c.modelo, timeout=20)
            else:
                import httpx
                chave = cofre.ler('gratis')
                r = httpx.get(a['url_gratis'] + '/v1/models', headers={'Authorization': f'Bearer {chave}'} if chave else {}, timeout=20)
                if r.status_code in (401, 403):
                    return {'ok': False, 'texto': 'O cérebro grátis respondeu, mas recusou a chave.'}
                r.raise_for_status()
            return {'ok': True, 'texto': 'Funcionou: o cérebro respondeu.'}
        except Exception as erro:
            if type(erro).__module__.startswith('httpx'):
                return {'ok': False, 'texto': 'Não consegui falar com o cérebro grátis. Ele está aberto? Confira o endereço.'}
            return {'ok': False, 'texto': cerebro.explicar(erro, a['cerebro'])}
    return JSONResponse(await run_in_threadpool(tentar))


async def listar_conversas(pedido):
    return JSONResponse(await run_in_threadpool(conversas.listar))


async def criar_conversa(pedido):
    livre_do_computador()
    d, a = await corpo(pedido), ajustes.ler()
    modo, permissao, pasta = d.get('modo'), d.get('permissao') or 'perguntar', ''
    if modo not in MODOS or permissao not in ('perguntar', 'edicoes', 'livre'):
        raise Recusa('Modo desconhecido.')
    if modo == 'codigo':
        caminho = Path(str(d.get('pasta') or '')).expanduser()
        if not caminho.is_absolute() or not caminho.is_dir():
            raise Recusa('Escolha uma pasta que exista.')
        caminho = caminho.resolve()
        if caminho in (Path(caminho.anchor), Path.home().resolve()):
            raise Recusa('Escolha a pasta de um projeto, não a pasta pessoal inteira nem o disco inteiro.')
        pasta = str(caminho)
    if modo == 'computador' and not a['aceitou_computador']:
        raise Recusa('Leia e aceite o aviso do modo Computador antes.', 403)
    claude = a['cerebro'] == 'claude'
    c = conversas.nova(modo=modo, cerebro=a['cerebro'], modelo=a['modelo_claude'] if claude else (a['modelo_gratis'] or 'auto'),
                       url='' if claude else a['url_gratis'], pasta=pasta, permissao=permissao)
    return JSONResponse(c.publica())


async def ver_conversa(pedido):
    return JSONResponse(achar(pedido).publica())


async def apagar_conversa(pedido):
    c = achar(pedido)
    if c.id in rodando:
        raise Recusa('Pare a tarefa antes de apagar.', 409)
    await run_in_threadpool(conversas.apagar, c.id)
    return JSONResponse({'ok': True})


async def mudar_permissao(pedido):
    livre_do_computador()
    c, d = achar(pedido), await corpo(pedido)
    if d.get('permissao') not in ('perguntar', 'edicoes', 'livre'):
        raise Recusa('Permissão desconhecida.')
    c.permissao = d['permissao']
    return JSONResponse(c.publica())


def conferir_imagens(lista) -> list:
    if not isinstance(lista, list) or len(lista) > 5:
        raise Recusa('Mande até 5 imagens.')
    for i in lista:
        if not isinstance(i, dict) or i.get('tipo') not in IMAGENS or not isinstance(i.get('dados'), str) or len(i['dados']) > 7_000_000:
            raise Recusa('Imagem inválida ou grande demais (até 5 MB).')
        try:
            base64.b64decode(i['dados'], validate=True)
        except ValueError as erro:
            raise Recusa('Imagem inválida.') from erro
    return lista


async def mandar(pedido):
    c, d = achar(pedido), await corpo(pedido)
    texto = d.get('texto')
    if not isinstance(texto, str) or not texto.strip() or len(texto) > 200_000:
        raise Recusa('Escreva uma mensagem.')
    imagens = conferir_imagens(d.get('imagens') or [])
    fila: queue.Queue = queue.Queue()
    ctx = Contexto(conversa=c, ajustes=ajustes.ler(), emitir=fila.put)
    with trava:
        if c.id in rodando:
            raise Recusa('Esta conversa ainda está respondendo.', 409)
        if any(r.conversa.modo == 'computador' for r in rodando.values()) or (c.modo == 'computador' and rodando):
            raise Recusa('Enquanto a IA usa o computador, nada mais roda junto. Espere ou aperte Parar.', 409)
        rodando[c.id] = ctx

    def trabalhar():
        try:
            agente.rodar(ctx, texto.strip(), imagens)
        finally:
            with trava:
                rodando.pop(c.id, None)
            fila.put(None)
    threading.Thread(target=trabalhar, daemon=True).start()

    async def fluxo():
        try:
            while True:
                try:
                    ev = await anyio.to_thread.run_sync(lambda: fila.get(timeout=10), abandon_on_cancel=True)
                except queue.Empty:
                    yield b': vivo\n\n'                    # mantém a ligação aberta e percebe quando a página fecha
                    continue
                if ev is None:
                    return
                yield b'data: ' + json.dumps(ev, ensure_ascii=False).encode() + b'\n\n'
        finally:
            ctx.interromper()                             # a página fechou: ninguém está olhando, então para
    return StreamingResponse(fluxo(), media_type='text/event-stream')


async def parar(pedido):
    ctx = rodando.get(pedido.path_params['id'])
    if ctx:
        ctx.interromper()
    return JSONResponse({'ok': bool(ctx)})


async def aprovar(pedido):
    d, ctx = await corpo(pedido), rodando.get(pedido.path_params['id'])
    if not isinstance(d.get('pedido'), str) or not isinstance(d.get('resposta'), str):
        raise Recusa('Pedido inválido.')
    return JSONResponse({'ok': bool(ctx and ctx.responder(d['pedido'], d['resposta']))})


async def desfazer(pedido):
    livre_do_computador()
    c = achar(pedido)
    if c.id in rodando or c.modo != 'codigo':
        raise Recusa('Espere a tarefa terminar.', 409)
    try:
        voltaram = await run_in_threadpool(codigo.desfazer, c)
    except (Falha, OSError) as erro:
        raise Recusa(f'Não consegui desfazer tudo: {erro}') from erro
    await run_in_threadpool(c.salvar)
    return JSONResponse({'arquivos': voltaram})


async def criar_imagem(pedido):
    livre_do_computador()
    d = await corpo(pedido)
    if not isinstance(d.get('descricao'), str) or not d['descricao'].strip() or len(d['descricao']) > 8000:
        raise Recusa('Descreva a imagem.')
    base = d.get('base')
    try:
        nome = await run_in_threadpool(imagem.gerar, d['descricao'].strip(), d.get('formato') or 'quadrada', ajustes.ler(), base if isinstance(base, str) else None)
    except Falha as erro:
        raise Recusa(str(erro), 502) from erro
    return JSONResponse({'nome': nome})


async def listar_imagens(pedido):
    return JSONResponse(sorted((a.name for a in imagem.pasta().glob('*.png') if imagem.NOME.match(a.name)), reverse=True)[:200])


async def ver_imagem(pedido):
    nome = pedido.path_params['nome']
    if not imagem.NOME.match(nome) or not (imagem.pasta() / nome).is_file():
        raise Recusa('Imagem não encontrada.', 404)
    return FileResponse(imagem.pasta() / nome, media_type='image/png')


async def ver_pastas(pedido):
    """Para escolher a pasta do projeto: só nomes de pastas, sem arquivos."""
    def olhar():
        atual = Path(pedido.query_params.get('caminho') or Path.home()).expanduser()
        if not atual.is_absolute() or not atual.is_dir():
            raise Recusa('Essa pasta não existe.')
        atual = atual.resolve()
        try:
            dentro = sorted((p.name for p in atual.iterdir() if p.is_dir() and not p.name.startswith('.')), key=str.lower)[:500]
        except PermissionError as erro:
            raise Recusa('O sistema não deixa abrir essa pasta.') from erro
        return {'atual': str(atual), 'acima': str(atual.parent) if atual.parent != atual else None, 'pastas': dentro, 'separador': os.sep}
    return JSONResponse(await run_in_threadpool(olhar))


async def situacao_computador(pedido):
    return JSONResponse({'faltam': await run_in_threadpool(impedimentos), 'sistema': platform.system()})


async def recusar(pedido, erro):
    return JSONResponse({'erro': str(erro)}, erro.codigo)


def criar(senha: str, porta: int) -> Porteiro:
    r = Route
    app = Starlette(routes=[
        *(r(caminho, estatico) for caminho in ESTATICOS),
        r('/api/estado', ver_estado), r('/api/ajustes', mudar_ajustes, methods=['POST']), r('/api/chave', mudar_chave, methods=['POST']),
        r('/api/testar', testar, methods=['POST']),
        r('/api/conversas', listar_conversas), r('/api/conversas', criar_conversa, methods=['POST']),
        r('/api/conversas/{id}', ver_conversa), r('/api/conversas/{id}', apagar_conversa, methods=['DELETE']),
        r('/api/conversas/{id}/mensagem', mandar, methods=['POST']), r('/api/conversas/{id}/parar', parar, methods=['POST']),
        r('/api/conversas/{id}/aprovar', aprovar, methods=['POST']), r('/api/conversas/{id}/permissao', mudar_permissao, methods=['POST']),
        r('/api/conversas/{id}/desfazer', desfazer, methods=['POST']),
        r('/api/imagens', listar_imagens), r('/api/imagens', criar_imagem, methods=['POST']), r('/api/imagens/{nome}', ver_imagem),
        r('/api/pastas', ver_pastas), r('/api/computador', situacao_computador),
    ], exception_handlers={Recusa: recusar})
    return Porteiro(app, senha, porta)
