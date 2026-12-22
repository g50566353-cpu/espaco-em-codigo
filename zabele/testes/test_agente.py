import json
import os
import sys
import threading
import time

import pytest
from falso import texto, usar

from app import agente, cofre, conversas, imagem, web
from app.codigo import desfazer, resolver
from app.ferramentas import Falha


def resultados(pedido):
    return [b for b in pedido['messages'][-1]['content'] if b['type'] == 'tool_result']


def test_conversa_simples_no_claude(falso, contexto):
    ctx = contexto()
    falso.roteiro = [[{'type': 'thinking', 'thinking': 'hum'}, texto('Olá, tudo bem com você?')]]
    agente.rodar(ctx, 'oi')
    assert ctx.tudo() == 'Olá, tudo bem com você?'
    p, h = falso.pedidos[0], {k.lower(): v for k, v in falso.cabecalhos[0].items()}
    assert p['model'] == 'claude-opus-5-6' and p['thinking']['type'] == 'adaptive' and p['output_config'] == {'effort': 'medium'} and p['fallbacks'] == 'default'
    assert h['authorization'] == 'Bearer sk-ant-teste-secreto'     # a chave do cofre, não o token que está no ambiente
    assert 'server-side-fallback-2026-07-01' in h['anthropic-beta']
    assert ctx.conversa.custo == pytest.approx((1000 * 4 + 500 * 20) / 1e6)
    agente.rodar(ctx, 'e agora?')                          # a segunda volta manda o histórico inteiro, com o pensamento
    assert falso.pedidos[1]['messages'][1]['content'][0] == {'type': 'thinking', 'thinking': 'hum', 'signature': 'assinatura'}


def test_conversa_reabre_do_disco(falso, contexto):
    ctx = contexto()
    falso.roteiro = [[texto('Oi.')]]
    agente.rodar(ctx, 'primeira pergunta')
    conversas._memoria.clear()
    c = conversas.abrir(ctx.conversa.id)
    assert c.titulo == 'primeira pergunta' and c.mensagens == ctx.conversa.mensagens and c.tela[1]['partes'][0]['texto'] == 'Oi.'


def test_cerebro_gratis_nao_recebe_o_que_nao_conhece(falso, contexto):
    ctx = contexto(claude=False)
    agente.rodar(ctx, 'oi')
    p = falso.pedidos[0]
    assert not {'thinking', 'output_config', 'fallbacks', 'cache_control', 'betas'} & set(p) and isinstance(p['system'], str)
    assert {t['name'] for t in p['tools']} == {'gerar_imagem', 'buscar_web', 'abrir_pagina'}
    assert all('eager_input_streaming' not in t and 'type' not in t for t in p['tools'])


def test_pesquisa_do_claude_vira_citacao_numerada(falso, contexto):
    cita = {'type': 'web_search_result_location', 'cited_text': 'x', 'encrypted_index': 'y', 'title': 'IBGE', 'url': 'https://ibge.gov.br/a'}
    ctx = contexto('pesquisa')
    falso.roteiro = [[texto('O Brasil tem 213 milhões', citations=[cita]), texto(' de pessoas.')]]
    agente.rodar(ctx, 'população')
    assert ctx.tudo() == 'O Brasil tem 213 milhões [1] de pessoas.'
    assert ctx.conversa.fontes == [{'url': 'https://ibge.gov.br/a', 'titulo': 'IBGE'}]
    assert [t['type'] for t in falso.pedidos[0]['tools']] == ['web_search_20260318', 'web_fetch_20260318']
    assert all(t['allowed_callers'] == ['direct'] for t in falso.pedidos[0]['tools'])


def test_pesquisa_do_claude_de_ponta_a_ponta(falso, contexto):
    busca = {'type': 'server_tool_use', 'id': 'srvtoolu_1', 'name': 'web_search', 'input': {'query': 'censo 2022'}}
    achados = {'type': 'web_search_tool_result', 'tool_use_id': 'srvtoolu_1', 'content': [{'type': 'web_search_result', 'url': 'https://ibge.gov.br/censo', 'title': 'Censo', 'encrypted_content': 'segredo==', 'page_age': None}]}
    abre = {'type': 'server_tool_use', 'id': 'srvtoolu_2', 'name': 'web_fetch', 'input': {'url': 'https://ibge.gov.br/censo'}}
    pagina = {'type': 'web_fetch_tool_result', 'tool_use_id': 'srvtoolu_2', 'content': {'type': 'web_fetch_result', 'url': 'https://ibge.gov.br/censo', 'retrieved_at': None,
              'content': {'type': 'document', 'title': 'Censo 2022', 'citations': {'enabled': True}, 'source': {'type': 'text', 'media_type': 'text/plain', 'data': '203 milhões'}}}}
    cita = {'type': 'char_location', 'cited_text': '203 milhões', 'document_index': 0, 'document_title': 'Censo 2022', 'start_char_index': 0, 'end_char_index': 11}
    ctx = contexto('pesquisa')
    falso.roteiro = [[busca, achados, abre, pagina, texto('Eram 203 milhões', citations=[cita])], [texto('Sim', citations=[cita])]]
    agente.rodar(ctx, 'quantos?')
    assert ctx.tudo() == 'Eram 203 milhões [1]' and ctx.conversa.fontes == [{'url': 'https://ibge.gov.br/censo', 'titulo': 'Censo 2022'}]
    assert [(e['nome'], e['resumo']) for e in ctx.tipos('ferramenta')] == [('web_search', 'censo 2022'), ('web_fetch', 'https://ibge.gov.br/censo')]
    assert ctx.conversa.custo == pytest.approx((1000 * 4 + 500 * 20) / 1e6 + 0.01)
    agente.rodar(ctx, 'certeza?')                          # os blocos da busca voltam intactos, com o conteúdo cifrado
    volta = falso.pedidos[1]['messages'][1]['content']
    assert volta[0]['input'] == busca['input'] and volta[1]['content'][0]['encrypted_content'] == 'segredo==' and volta[3]['content']['url'] == 'https://ibge.gov.br/censo'
    assert len(ctx.conversa.fontes) == 1


def test_parar_enquanto_o_modelo_pensa_calado(falso, contexto):
    ctx = contexto()
    falso.silencio, falso.roteiro = 15, [[texto('tarde demais')]]
    threading.Timer(0.8, ctx.interromper).start()
    inicio = time.monotonic()
    agente.rodar(ctx, 'x')
    assert time.monotonic() - inicio < 2 and ctx.tudo() == '' and ctx.tipos('aviso')[0]['texto'] == 'Parei.'
    time.sleep(0.5)
    assert falso.caiu is True                              # a ligação caiu do outro lado: o serviço para de gerar


def test_codigo_conserta_e_roda(falso, contexto, projeto):
    ctx = contexto('codigo', pasta=str(projeto))
    falso.roteiro = [
        [usar('ler_arquivo', {'caminho': 'soma.py'}), usar('listar_arquivos', {})],
        [usar('editar_arquivo', {'caminho': 'soma.py', 'antigo': 'a - b', 'novo': 'a + b'})],
        [usar('rodar_comando', {'comando': f'"{sys.executable}" -c "import soma; print(soma.soma(2, 3))"'})],
        [texto('Consertei.')]]
    agente.rodar(ctx, 'conserte a soma')
    assert (projeto / 'soma.py').read_text() == 'def soma(a, b):\n    return a + b\n'
    assert 'a - b' in resultados(falso.pedidos[1])[0]['content']
    assert resultados(falso.pedidos[3])[0]['content'].startswith('Código de saída: 0\n5')
    assert [e['formato'] for e in ctx.tipos('aprovar')] == ['dif', 'comando']
    assert desfazer(ctx.conversa) == ['soma.py'] and 'a - b' in (projeto / 'soma.py').read_text()


def test_codigo_recusado_nao_muda_nada(falso, contexto, projeto):
    ctx = contexto('codigo', respostas='nao', pasta=str(projeto))
    falso.roteiro = [[usar('escrever_arquivo', {'caminho': 'novo.py', 'conteudo': 'x'}), usar('rodar_comando', {'comando': 'touch passou'})]]
    agente.rodar(ctx, 'crie')
    assert not (projeto / 'novo.py').exists() and not (projeto / 'passou').exists()
    assert all(r['is_error'] for r in resultados(falso.pedidos[1]))


def test_codigo_nao_sai_da_pasta(projeto, tmp_path):
    (tmp_path / 'fora.txt').write_text('segredo')
    (projeto / 'atalho').symlink_to(tmp_path)
    for ruim in ('../fora.txt', '/etc/passwd', 'atalho/fora.txt', 'a/../../fora.txt'):
        with pytest.raises(Falha):
            resolver(str(projeto), ruim)
    assert resolver(str(projeto), 'sub/novo.py').name == 'novo.py'


def test_arquivo_de_senha_pede_licenca_ate_no_modo_livre(falso, contexto, projeto):
    ctx = contexto('codigo', respostas='nao', pasta=str(projeto), permissao='livre')
    falso.roteiro = [[usar('ler_arquivo', {'caminho': '.env'}), usar('buscar_texto', {'expressao': 'SENHA'})]]
    agente.rodar(ctx, 'leia')
    r = resultados(falso.pedidos[1])
    assert r[0]['is_error'] and 'abc' not in json.dumps(falso.pedidos[1]) and r[1]['content'] == 'Nada encontrado.'


def test_comando_nao_herda_chaves(falso, contexto, projeto, monkeypatch):
    monkeypatch.setenv('MINHA_API_KEY', 'vazou')
    ctx = contexto('codigo', pasta=str(projeto), permissao='livre')
    falso.roteiro = [[usar('rodar_comando', {'comando': 'env'})]]
    agente.rodar(ctx, 'x')
    assert 'vazou' not in resultados(falso.pedidos[1])[0]['content'] and 'PATH=' in resultados(falso.pedidos[1])[0]['content']


def test_quebras_de_linha_do_windows(falso, contexto, projeto):
    (projeto / 'w.txt').write_bytes(b'um\r\ndois\r\ntres\r\n')
    ctx = contexto('codigo', pasta=str(projeto), permissao='livre')
    falso.roteiro = [[usar('editar_arquivo', {'caminho': 'w.txt', 'antigo': 'um\ndois', 'novo': 'um\n2'})]]
    agente.rodar(ctx, 'x')
    assert (projeto / 'w.txt').read_bytes() == b'um\r\n2\r\ntres\r\n'


def test_entrada_invalida_volta_como_erro(falso, contexto, projeto):
    ctx = contexto('codigo', pasta=str(projeto), permissao='livre')
    falso.roteiro = [[usar('escrever_arquivo', {'caminho': 'a.txt'}), usar('rodar_comando', {'comando': 5}), usar('inexistente', {}),
                      usar('editar_arquivo', {'caminho': 'soma.py', 'antigo': 'zzz', 'novo': 'y'}), usar('atualizar_plano', {'itens': ['x']})]]
    agente.rodar(ctx, 'x')
    assert all(r['is_error'] for r in resultados(falso.pedidos[1])) and not (projeto / 'a.txt').exists()


def test_parar_no_meio_do_comando(falso, contexto, projeto):
    ctx = contexto('codigo', pasta=str(projeto), permissao='livre')
    falso.roteiro = [[usar('rodar_comando', {'comando': 'sleep 30; touch passou'}), usar('escrever_arquivo', {'caminho': 'b.txt', 'conteudo': 'x'})]]
    threading.Timer(0.8, ctx.interromper).start()
    inicio = time.monotonic()
    agente.rodar(ctx, 'x')
    assert time.monotonic() - inicio < 5 and not (projeto / 'b.txt').exists() and len(falso.pedidos) == 1
    ctx.parar.clear()
    agente.rodar(ctx, 'continue')                          # o histórico continua válido (o serviço falso confere)
    assert len(falso.pedidos) == 2


def test_parar_no_meio_do_texto(falso, contexto):
    ctx = contexto()
    falso.pausa, falso.roteiro = 0.05, [[texto('palavra ' * 200)]]
    threading.Timer(0.5, ctx.interromper).start()
    inicio = time.monotonic()
    agente.rodar(ctx, 'x')
    assert time.monotonic() - inicio < 3 and ctx.tipos('aviso')[0]['texto'] == 'Parei.'


def test_resposta_cortada_nao_executa(falso, contexto, projeto):
    ctx = contexto('codigo', pasta=str(projeto), permissao='livre')
    falso.roteiro = [{'blocos': [usar('escrever_arquivo', {'caminho': 'meio.txt', 'conteudo': 'pela metade'})], 'motivo': 'max_tokens'}]
    agente.rodar(ctx, 'x')
    assert not (projeto / 'meio.txt').exists()
    agente.rodar(ctx, 'continue')


def test_pausa_do_servidor_continua_e_recusa_avisa(falso, contexto):
    ctx = contexto()
    falso.roteiro = [{'blocos': [texto('um')], 'motivo': 'pause_turn'}, [texto(' dois')], {'blocos': [], 'motivo': 'refusal'}]
    agente.rodar(ctx, 'x')
    assert ctx.tudo() == 'um dois'
    agente.rodar(ctx, 'y')
    assert 'recusou' in ctx.tipos('erro')[0]['texto']
    agente.rodar(ctx, 'z')
    assert [m['content'][0]['text'] for m in falso.pedidos[-1]['messages'] if m['role'] == 'user'] == ['x', 'z']      # o pedido recusado não volta


@pytest.mark.parametrize('codigo, trecho', [(401, 'chave'), (404, 'modelo'), (400, 'recusou')])
def test_erros_viram_frases(falso, contexto, codigo, trecho):
    ctx = contexto()
    falso.roteiro = [(codigo, {'type': 'error', 'error': {'type': 'x', 'message': 'ruim'}})]
    agente.rodar(ctx, 'x')
    erro = ctx.tipos('erro')[0]['texto']
    assert trecho in erro and 'secreto' not in erro


def test_sem_chave_e_sem_servico(falso, contexto):
    ctx = contexto(claude=False)
    ctx.conversa.url = 'http://127.0.0.1:9'
    agente.rodar(ctx, 'x')
    assert 'FreeLLMAPI' in ctx.tipos('erro')[0]['texto']
    cofre.apagar('claude')
    ctx = contexto()
    agente.rodar(ctx, 'x')
    assert 'Falta a chave' in ctx.tipos('erro')[0]['texto']


def test_imagem_pela_conversa(falso, contexto):
    ctx = contexto()
    falso.roteiro = [[usar('gerar_imagem', {'descricao': 'um tucano', 'formato': 'paisagem'})], [texto('Pronto.')]]
    agente.rodar(ctx, 'desenhe')
    nome = ctx.tipos('imagem')[0]['nome']
    assert (imagem.pasta() / nome).read_bytes()[:4] == b'\x89PNG' and falso.imagens[0]['size'] == '1536x1024'


def test_imagem_com_erro(falso, contexto):
    ctx = contexto()
    falso.erro_imagem = (429, {'erro': 'x'})
    falso.roteiro = [[usar('gerar_imagem', {'descricao': 'um tucano'})]]
    agente.rodar(ctx, 'desenhe')
    assert 'limite' in resultados(falso.pedidos[1])[0]['content']


def test_pagina_da_rede_interna_e_recusada():
    for ruim in ('http://127.0.0.1:8765/', 'http://localhost/', 'http://192.168.0.1/', 'http://169.254.169.254/latest', 'http://[::1]/', 'file:///etc/passwd', 'http://0.0.0.0/'):
        with pytest.raises(Falha):
            web.publico(ruim)


def test_busca_e_leitura_do_cerebro_gratis(falso, contexto, monkeypatch):
    from ddgs.ddgs import DDGS
    monkeypatch.setattr(DDGS, 'text', lambda self, q, **k: [{'title': 'Zabelê', 'href': falso.url + '/ave', 'body': 'Uma ave.'}])
    monkeypatch.setattr(web, 'publico', lambda u: u)
    ctx = contexto('pesquisa', claude=False)
    falso.roteiro = [[usar('buscar_web', {'consulta': 'zabelê ave'})], [texto('É uma ave [1].')]]
    agente.rodar(ctx, 'o que é zabelê')
    assert resultados(falso.pedidos[1])[0]['content'].startswith('[1] Zabelê') and ctx.conversa.fontes[0]['titulo'] == 'Zabelê'


def test_limite_de_tempo_do_comando(falso, contexto, projeto):
    ctx = contexto('codigo', pasta=str(projeto), permissao='livre')
    falso.roteiro = [[usar('rodar_comando', {'comando': 'echo comecei; sleep 20', 'segundos': 1})]]
    agente.rodar(ctx, 'x')
    r = resultados(falso.pedidos[1])[0]['content']
    assert 'encerrado' in r and 'comecei' in r
