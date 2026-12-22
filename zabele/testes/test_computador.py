"""O modo Computador de verdade: uma tela virtual, um terminal aberto, e mouse e teclado reais.

Rode com: xvfb-run -a -s "-screen 0 1600x1000x24" python -m pytest testes/test_computador.py"""
import base64
import io
import os
import shutil
import subprocess
import threading
import time

import pytest
from falso import texto, usar
from PIL import Image

if not os.environ.get('DISPLAY') or not shutil.which('xterm'):
    pytest.skip('precisa de uma tela e do xterm', allow_module_level=True)

from pynput import keyboard, mouse  # noqa: E402

from app import agente  # noqa: E402


def acao(nome, **entrada):
    return usar(nome, entrada, toolset_name='computer')


@pytest.fixture
def terminal(tmp_path):
    saida = tmp_path / 'digitado.txt'
    p = subprocess.Popen(['xterm', '-u8', '-geometry', '100x30+200+200', '-e', f'cat > {saida}'], env={**os.environ, 'LC_ALL': 'C.UTF-8'})
    time.sleep(1.2)
    mouse.Controller().position = (20, 20)
    yield saida
    p.kill()
    p.wait()


def resultados(pedido):
    return [b for b in pedido['messages'][-1]['content'] if b['type'] == 'tool_result']


def test_clica_e_digita_com_acentos(falso, contexto, terminal):
    ctx = contexto('computador')
    falso.roteiro = [
        [acao('screenshot')],
        [acao('left_click', coordinate=[320, 300]), acao('type', text='Olá, ação! Ç ü 100%\n'), acao('key', text='ctrl+d'), acao('screenshot')],
        [texto('Pronto.')]]
    agente.rodar(ctx, 'escreva olá')
    assert terminal.read_text('utf-8') == 'Olá, ação! Ç ü 100%\n'
    r = resultados(falso.pedidos[1])[0]
    foto = Image.open(io.BytesIO(base64.b64decode(r['content'][0]['source']['data'])))
    assert foto.size == (1280, 800) and r['toolset_name'] == 'computer'
    assert not any(x.get('is_error') for x in resultados(falso.pedidos[2]))
    assert len(ctx.tipos('aprovar')) == 1 and 'Digitar: Olá, ação!' in ctx.tipos('aprovar')[0]['detalhe']
    assert [t for t in falso.pedidos[0]['tools'] if t.get('type') == 'computer_toolset_20260801']


def test_recusar_nao_mexe_em_nada(falso, contexto, terminal):
    ctx = contexto('computador', respostas='nao')
    falso.roteiro = [[acao('left_click', coordinate=[320, 300]), acao('type', text='nao\n')]]
    agente.rodar(ctx, 'x')
    r = resultados(falso.pedidos[1])
    assert mouse.Controller().position == (20, 20) and terminal.read_text() == ''
    assert all(x['is_error'] for x in r) and 'Not executed: an earlier computer action in this turn failed.' in str(r[1]['content'])


def test_livre_nao_pergunta_mas_confirma_o_importante(falso, contexto, terminal):
    ctx = contexto('computador', permissao='livre', respostas='nao')
    falso.roteiro = [[acao('mouse_move', coordinate=[640, 400])], [usar('pedir_confirmacao', {'acao': 'Enviar o e-mail'}), acao('left_click', coordinate=[320, 300])]]
    agente.rodar(ctx, 'x')
    assert [e['detalhe'] for e in ctx.tipos('aprovar')] == ['Enviar o e-mail']
    r = resultados(falso.pedidos[2])
    assert r[0]['content'] == 'nao' and r[1]['is_error'] and mouse.Controller().position == (800, 500)


def test_mexer_no_mouse_pausa(falso, contexto, terminal):
    ctx = contexto('computador', permissao='livre', respostas='sim')
    emitir = ctx.emitir

    def ao_pensar(ev):
        if ev['tipo'] == 'texto' and 'agora' in ev['texto']:
            mouse.Controller().position = (900, 600)           # a pessoa pegou o mouse
        emitir(ev)
    ctx.emitir = ao_pensar
    falso.roteiro = [[acao('mouse_move', coordinate=[100, 100])], [texto('agora'), acao('left_click', coordinate=[320, 300])]]
    agente.rodar(ctx, 'x')
    assert 'mexeu no mouse' in ctx.tipos('aprovar')[0]['titulo']
    assert 'new screenshot' in str(resultados(falso.pedidos[2])[0]['content']) and mouse.Controller().position == (900, 600)


def test_esc_duas_vezes_para(falso, contexto, terminal):
    ctx = contexto('computador', permissao='livre')
    falso.roteiro = [[acao('wait', duration=20), acao('left_click', coordinate=[320, 300])]]
    pedido = {}

    def esc():
        time.sleep(1.5)
        k = keyboard.Controller()
        pedido['quando'] = time.monotonic()
        for _ in range(2):
            k.tap(keyboard.Key.esc)
            time.sleep(0.15)
    threading.Thread(target=esc).start()
    agente.rodar(ctx, 'x')
    assert time.monotonic() - pedido['quando'] < 2 and ctx.tipos('aviso')[-1]['texto'] == 'Parei.' and len(falso.pedidos) == 1


def test_f8_aceita_de_qualquer_programa(falso, contexto, terminal):
    ctx = contexto('computador', respostas=None)
    falso.roteiro = [[acao('mouse_move', coordinate=[640, 400])]]

    def f8():
        while not ctx.tipos('aprovar'):
            time.sleep(0.05)
        time.sleep(0.3)
        keyboard.Controller().tap(keyboard.Key.f8)
    threading.Thread(target=f8).start()
    agente.rodar(ctx, 'x')
    assert mouse.Controller().position == (800, 500)


def test_entradas_ruins(falso, contexto, terminal):
    ctx = contexto('computador', permissao='livre')
    ruins = [acao('left_click', coordinate=[5000, 1]), acao('key', text='tecla_que_nao_existe'), acao('scroll', scroll_direction='down', scroll_amount=9999), acao('left_click', coordinate='x')]
    falso.roteiro = [[r] for r in ruins]
    agente.rodar(ctx, 'x')
    assert all(resultados(p)[0]['is_error'] for p in falso.pedidos[1:5])


def test_cerebro_gratis_usa_o_computador(falso, contexto, terminal):
    ctx = contexto('computador', claude=False)
    falso.roteiro = [[usar('screenshot', {})], [usar('left_click', {'coordinate': [320, 300]}), usar('type', {'text': 'ok\n'}), usar('key', {'text': 'ctrl+d'})]]
    agente.rodar(ctx, 'x')
    assert resultados(falso.pedidos[1])[0]['content'][0]['type'] == 'image' and terminal.read_text() == 'ok\n'


def test_capturas_nao_vao_para_o_disco(falso, contexto, terminal, casa):
    ctx = contexto('computador', permissao='livre')
    falso.roteiro = [[acao('screenshot')]]
    agente.rodar(ctx, 'x')
    assert not [p for p in (casa / 'casa').rglob('*') if p.is_file() and 'conversas' in str(p)]


def test_cerebro_gratis_recusado_nao_mexe_em_nada(falso, contexto, terminal):
    ctx = contexto('computador', respostas='nao', claude=False)
    falso.roteiro = [[usar('left_click', {'coordinate': [320, 300]}), usar('type', {'text': 'nao\n'})]]
    agente.rodar(ctx, 'x')
    r = resultados(falso.pedidos[1])
    assert mouse.Controller().position == (20, 20) and terminal.read_text() == '' and all(x['is_error'] for x in r)
