"""As ferramentas do modo Código: ler, buscar, editar e rodar comandos, sempre dentro da pasta do projeto."""
import difflib
import fnmatch
import os
import re
import signal
import subprocess
import threading
import time
from pathlib import Path

from .cerebro import Parou
from .ferramentas import Contexto, Falha, Ferramenta

IGNORADAS = {'.git', 'node_modules', '__pycache__', '.venv', 'venv', 'dist', 'build', '.next', 'target', '.cache'}
SECRETOS = ('.env', '.env.*', '*.pem', '*.key', '*.p12', 'id_rsa*', 'id_ed25519*', '.npmrc', '.netrc', 'credentials*', '.git-credentials')
MAIOR = 1_000_000


def resolver(pasta: str, caminho: str) -> Path:
    """O caminho vem do modelo: resolve os '..' e os atalhos, e recusa o que sair da pasta do projeto."""
    raiz = Path(pasta).resolve()
    alvo = (raiz / caminho).resolve()
    if alvo != raiz and raiz not in alvo.parents:
        raise Falha('Esse caminho fica fora da pasta do projeto.')
    return alvo


def secreto(alvo: Path) -> bool:
    nome = alvo.name.lower()
    return any(fnmatch.fnmatch(nome, p) for p in SECRETOS) and nome not in ('.env.example', '.env.sample')


def percorrer(raiz: Path):
    for atual, pastas, arquivos in os.walk(raiz):
        pastas[:] = sorted(p for p in pastas if p not in IGNORADAS)
        for nome in sorted(arquivos):
            yield Path(atual) / nome


def casa_padrao(relativo: str, padrao: str) -> bool:
    return fnmatch.fnmatch(relativo, padrao) or fnmatch.fnmatch(relativo.rsplit('/', 1)[-1], padrao.removeprefix('**/'))


def ler_texto(alvo: Path) -> str:
    if not alvo.is_file():
        raise Falha('Esse arquivo não existe.')
    if alvo.stat().st_size > MAIOR:
        raise Falha('O arquivo passa de 1 MB. Use buscar_texto ou um comando para ver só um pedaço.')
    dados = alvo.read_bytes()
    if b'\0' in dados[:8000]:
        raise Falha('Esse arquivo não é de texto.')
    return dados.decode('utf-8', 'replace')


def listar(e, ctx: Contexto) -> str:
    raiz, padrao = Path(ctx.conversa.pasta).resolve(), e.get('padrao') or '*'
    achados = [r for a in percorrer(raiz) if casa_padrao(r := a.relative_to(raiz).as_posix(), padrao)]
    if not achados:
        return 'Nenhum arquivo encontrado.'
    return '\n'.join(achados[:400]) + (f'\n(mostrando 400 de {len(achados)})' if len(achados) > 400 else '')


def ler(e, ctx: Contexto) -> str:
    alvo = resolver(ctx.conversa.pasta, e['caminho'])
    if secreto(alvo) and ctx.perguntar(f'Ler {alvo.name}?', 'Este arquivo costuma guardar senhas ou chaves. O conteúdo vai para o modelo.') != 'sim':
        raise Falha('A pessoa não deixou ler esse arquivo.')
    linhas = ler_texto(alvo).splitlines()
    inicio = max(1, e.get('inicio', 1))
    trecho = linhas[inicio - 1:inicio - 1 + min(2000, max(1, e.get('linhas', 2000)))]
    corpo = '\n'.join(f'{inicio + i:>5}  {t}' for i, t in enumerate(trecho))
    fim = inicio + len(trecho) - 1
    return (corpo or '(vazio)') + (f'\n(linhas {inicio} a {fim} de {len(linhas)})' if fim < len(linhas) else '')


def buscar(e, ctx: Contexto) -> str:
    try:
        regra = re.compile(e['expressao'], re.IGNORECASE if e.get('ignorar_maiusculas') else 0)
    except re.error as erro:
        raise Falha(f'Expressão regular inválida: {erro}') from erro
    raiz, achados = Path(ctx.conversa.pasta).resolve(), []
    for arquivo in percorrer(raiz):
        relativo = arquivo.relative_to(raiz).as_posix()
        if ctx.parar.is_set():
            raise Parou
        # um atalho pode apontar para fora do projeto
        if secreto(arquivo) or arquivo.is_symlink() or not casa_padrao(relativo, e.get('padrao') or '*'):
            continue
        try:
            texto = ler_texto(arquivo)
        except (Falha, OSError):
            continue
        for i, linha in enumerate(texto.splitlines(), 1):
            if regra.search(linha[:2000]):
                achados.append(f'{relativo}:{i}: {linha.strip()[:240]}')
                if len(achados) >= 200:
                    return '\n'.join(achados) + '\n(parei em 200 resultados)'
    return '\n'.join(achados) or 'Nada encontrado.'


def diferenca(antes: str, depois: str, nome: str) -> str:
    return ''.join(difflib.unified_diff(antes.splitlines(True), depois.splitlines(True), f'{nome} (antes)', f'{nome} (depois)'))[:30000]


def gravar(ctx: Contexto, alvo: Path, antes: str | None, depois: str) -> str:
    raiz = Path(ctx.conversa.pasta).resolve()
    relativo, dif = alvo.relative_to(raiz).as_posix(), diferenca(antes or '', depois, alvo.name)
    if antes == depois:
        return 'O arquivo já estava assim.'
    if ctx.conversa.permissao == 'perguntar' or secreto(alvo) or '.git' in alvo.relative_to(raiz).parts:
        if ctx.perguntar(f'{"Criar" if antes is None else "Mudar"} {relativo}?', dif, 'dif') != 'sim':
            raise Falha('A pessoa não aprovou esta mudança. Pergunte o que ela prefere.')
    alvo = resolver(ctx.conversa.pasta, relativo)          # confere de novo: a espera pode ter sido longa
    ctx.conversa.originais.setdefault(relativo, antes)     # para o botão Desfazer
    alvo.parent.mkdir(parents=True, exist_ok=True)
    with open(alvo, 'w', encoding='utf-8', newline='') as f:
        f.write(depois)
    ctx.emitir({'tipo': 'dif', 'arquivo': relativo, 'texto': dif})
    return f'Pronto: {relativo} {"criado" if antes is None else "atualizado"}.'


def cru(alvo: Path) -> str:
    """O texto exato do disco, com as quebras de linha do Windows preservadas."""
    ler_texto(alvo)                                        # recusa arquivo grande ou que não é de texto
    try:
        return alvo.read_bytes().decode('utf-8')
    except UnicodeDecodeError as erro:
        raise Falha('O arquivo não está em UTF-8; editar por aqui estragaria os acentos.') from erro


def escrever(e, ctx: Contexto) -> str:
    alvo = resolver(ctx.conversa.pasta, e['caminho'])
    if alvo.is_dir():
        raise Falha('Esse caminho é uma pasta.')
    return gravar(ctx, alvo, cru(alvo) if alvo.exists() else None, e['conteudo'])


def editar(e, ctx: Contexto) -> str:
    alvo = resolver(ctx.conversa.pasta, e['caminho'])
    texto, antigo, novo = cru(alvo), e['antigo'], e['novo']
    if '\r\n' in texto and '\r\n' not in antigo:
        antigo, novo = antigo.replace('\n', '\r\n'), novo.replace('\n', '\r\n')
    vezes = texto.count(antigo) if antigo else 0
    if not vezes:
        raise Falha('Não achei esse trecho. Leia o arquivo de novo e copie o trecho exato.')
    if vezes > 1 and not e.get('todas'):
        raise Falha(f'O trecho aparece {vezes} vezes. Inclua mais linhas em volta ou use todas=true.')
    return gravar(ctx, alvo, texto, texto.replace(antigo, novo))


def ambiente() -> dict:
    """O comando não herda chaves nem senhas do ambiente."""
    return {k: v for k, v in os.environ.items() if not re.search(r'KEY|TOKEN|SECRET|PASSW|CHAVE|CREDENTIAL', k, re.I)}


def encerrar(processo: subprocess.Popen) -> None:
    try:
        if os.name == 'nt':
            subprocess.run(['taskkill', '/F', '/T', '/PID', str(processo.pid)], capture_output=True)
        else:
            os.killpg(processo.pid, signal.SIGKILL)
    except (ProcessLookupError, PermissionError):
        pass


def rodar(e, ctx: Contexto) -> str:
    comando, limite = e['comando'], min(600, max(1, e.get('segundos', 120)))
    if ctx.conversa.permissao != 'livre' and ctx.perguntar('Rodar este comando?', comando, 'comando') != 'sim':
        raise Falha('A pessoa não aprovou este comando. Pergunte o que ela prefere.')
    grupo = {'creationflags': subprocess.CREATE_NEW_PROCESS_GROUP} if os.name == 'nt' else {'start_new_session': True}
    processo = subprocess.Popen(comando, shell=True, cwd=ctx.conversa.pasta, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, env=ambiente(), **grupo)
    pedacos, tamanho = [], 0

    def colher():
        nonlocal tamanho
        for bruto in iter(lambda: processo.stdout.read1(4096), b''):
            texto = bruto.decode('utf-8', 'replace')
            ctx.emitir({'tipo': 'saida', 'texto': texto})
            pedacos.append(texto)
            tamanho += len(texto)
            while tamanho > 60000 and len(pedacos) > 1:    # guarda o fim, que é onde os erros aparecem
                tamanho -= len(pedacos.pop(0))

    leitor = threading.Thread(target=colher, daemon=True)
    leitor.start()
    fim, estourou = time.monotonic() + limite, False
    while processo.poll() is None:
        if ctx.parar.is_set() or time.monotonic() > fim:
            estourou = not ctx.parar.is_set()
            encerrar(processo)
            break
        time.sleep(0.05)
    leitor.join(2)
    if ctx.parar.is_set():
        raise Parou
    saida = ''.join(pedacos)[-20000:].strip() or '(sem saída)'
    if estourou:
        return f'Passou de {limite} s e foi encerrado.\n{saida}'
    return f'Código de saída: {processo.returncode}\n{saida}'


def plano(e, ctx: Contexto) -> str:
    itens = []
    for i in e['itens']:
        if not isinstance(i, dict) or not isinstance(i.get('texto'), str) or i.get('estado') not in ('fazer', 'fazendo', 'feito'):
            raise Falha('Cada item precisa de "texto" e de "estado" (fazer, fazendo ou feito).')
        itens.append({'texto': i['texto'][:200], 'estado': i['estado']})
    ctx.emitir({'tipo': 'plano', 'itens': itens[:30]})
    return 'Plano atualizado.'


def desfazer(conversa) -> list[str]:
    """Volta os arquivos mudados pelas ferramentas ao que eram. O que um comando mudou não entra aqui."""
    voltaram = []
    for relativo, antes in list(conversa.originais.items()):
        alvo = resolver(conversa.pasta, relativo)
        if antes is None:
            alvo.unlink(missing_ok=True)
        else:
            alvo.parent.mkdir(parents=True, exist_ok=True)
            with open(alvo, 'w', encoding='utf-8', newline='') as f:
                f.write(antes)
        voltaram.append(relativo)
    conversa.originais.clear()
    return voltaram


FERRAMENTAS = [
    Ferramenta('listar_arquivos', 'Lista os arquivos do projeto. Pastas como node_modules e .git ficam de fora.',
               {'padrao': ('string', 'Filtro, como *.py ou src/*')}, listar, resumo=lambda e: e.get('padrao', '')),
    Ferramenta('ler_arquivo', 'Lê um arquivo de texto do projeto, com o número das linhas.',
               {'caminho': ('string', 'Caminho a partir da pasta do projeto'), 'inicio': ('integer', 'Primeira linha (padrão 1)'), 'linhas': ('integer', 'Quantas linhas (até 2000)')},
               ler, ('caminho',), lambda e: e.get('caminho', '')),
    Ferramenta('buscar_texto', 'Procura uma expressão regular nos arquivos do projeto. Devolve arquivo:linha.',
               {'expressao': ('string', 'Expressão regular'), 'padrao': ('string', 'Filtro de arquivos, como *.js'), 'ignorar_maiusculas': ('boolean', 'Não diferencia maiúsculas')},
               buscar, ('expressao',), lambda e: e.get('expressao', '')),
    Ferramenta('escrever_arquivo', 'Cria um arquivo ou troca o conteúdo inteiro. Para mudar só um trecho, use editar_arquivo.',
               {'caminho': ('string', 'Caminho a partir da pasta do projeto'), 'conteudo': ('string', 'O conteúdo completo')}, escrever, ('caminho', 'conteudo'), lambda e: e.get('caminho', '')),
    Ferramenta('editar_arquivo', 'Troca um trecho exato de um arquivo. Leia o arquivo antes.',
               {'caminho': ('string', 'Caminho a partir da pasta do projeto'), 'antigo': ('string', 'O trecho atual, exato'), 'novo': ('string', 'O trecho novo'), 'todas': ('boolean', 'Troca todas as ocorrências')},
               editar, ('caminho', 'antigo', 'novo'), lambda e: e.get('caminho', '')),
    Ferramenta('rodar_comando', 'Roda um comando na pasta do projeto e devolve a saída. Não há teclado: use opções que não façam perguntas. Servidores que não terminam são encerrados no limite de tempo.',
               {'comando': ('string', 'O comando'), 'segundos': ('integer', 'Limite de tempo (padrão 120, até 600)')}, rodar, ('comando',), lambda e: e.get('comando', '')),
    Ferramenta('atualizar_plano', 'Mostra à pessoa a lista de passos de uma tarefa com três passos ou mais. Mande a lista inteira a cada mudança.',
               {'itens': ({'type': 'array', 'items': {'type': 'object', 'properties': {'texto': {'type': 'string'}, 'estado': {'type': 'string', 'enum': ['fazer', 'fazendo', 'feito']}}, 'required': ['texto', 'estado']}}, 'Os passos')},
               plano, ('itens',)),
]
