import json
import os

import keyring
import pytest
from falso import texto, usar
from starlette.testclient import TestClient

from app import conversas, servidor

SENHA = 'senha-de-teste'


@pytest.fixture
def cliente(falso):
    servidor.rodando.clear()
    return TestClient(servidor.criar(SENHA, 8765), base_url='http://127.0.0.1:8765', headers={'X-Zabele': SENHA})


def eventos(r):
    return [json.loads(l[6:]) for l in r.text.split('\n\n') if l.startswith('data: ')]


def test_porteiro(cliente):
    assert cliente.get('/api/estado').status_code == 200
    assert cliente.get('/api/estado', headers={'X-Zabele': 'errada'}).status_code == 401
    assert cliente.get('/', headers={'X-Zabele': ''}).status_code == 200                     # a página em si não tem segredo
    assert cliente.get('/api/estado', headers={'Host': 'site-ruim.com:8765'}).status_code == 403
    assert cliente.get('/', headers={'Host': 'site-ruim.com'}).status_code == 403
    assert cliente.post('/api/parar', headers={'Origin': 'https://site-ruim.com'}).status_code == 403
    assert "default-src 'none'" in cliente.get('/').headers['content-security-policy']


def test_chave_entra_e_nunca_sai(cliente, casa):
    r = cliente.post('/api/chave', json={'nome': 'imagem', 'valor': 'sk_muito_secreta'})
    assert r.json()['chaves']['imagem'] is True
    assert keyring.get_password('zabele-ia', 'imagem') == 'sk_muito_secreta'
    for rota in ('/api/estado', '/api/conversas', '/api/imagens'):
        assert 'secret' not in cliente.get(rota).text
    assert not any('sk_muito_secreta' in p.read_text('utf-8', 'replace') for p in casa.rglob('*') if p.is_file())
    assert cliente.post('/api/chave', json={'nome': 'imagem', 'valor': ''}).json()['chaves']['imagem'] is False
    assert cliente.post('/api/chave', json={'nome': 'outra', 'valor': 'x'}).status_code == 400


def test_ajustes_validam(cliente):
    assert cliente.post('/api/ajustes', json={'url_gratis': 'http://localhost:3001/v1/'}).json()['ajustes']['url_gratis'] == 'http://localhost:3001'
    for ruim in ({'url_gratis': 'http://exemplo.com'}, {'url_gratis': 'file:///x'}, {'cerebro': 'outro'}, {'aceitou_computador': 1}, {'x': 1}, {'modelo_claude': 'y'}, []):
        assert cliente.post('/api/ajustes', json=ruim).status_code == 400
    assert cliente.post('/api/testar').json()['ok'] in (True, False)


def test_conversa_pelo_servidor(cliente, falso):
    c = cliente.post('/api/conversas', json={'modo': 'conversa'}).json()
    falso.roteiro = [[texto('Olá!')]]
    ev = eventos(cliente.post(f"/api/conversas/{c['id']}/mensagem", json={'texto': 'oi'}))
    assert ev[-1]['tipo'] == 'fim' and ''.join(e['texto'] for e in ev if e['tipo'] == 'texto') == 'Olá!'
    assert cliente.get('/api/conversas').json()[0]['titulo'] == 'oi'
    assert cliente.delete(f"/api/conversas/{c['id']}").status_code == 200 and cliente.get('/api/conversas').json() == []


def test_pastas_e_projeto(cliente, projeto):
    assert cliente.get('/api/pastas', params={'caminho': str(projeto.parent)}).json()['pastas'] == ['casa', 'projeto']
    assert cliente.post('/api/conversas', json={'modo': 'codigo', 'pasta': str(projeto)}).status_code == 200
    for ruim in ('', 'relativa', '/', os.path.expanduser('~'), str(projeto / 'soma.py')):
        assert cliente.post('/api/conversas', json={'modo': 'codigo', 'pasta': ruim}).status_code == 400


def test_computador_exige_aceite_e_trava_o_painel(cliente):
    assert cliente.post('/api/conversas', json={'modo': 'computador'}).status_code == 403
    cliente.post('/api/ajustes', json={'aceitou_computador': True})
    c = conversas.abrir(cliente.post('/api/conversas', json={'modo': 'computador'}).json()['id'])
    servidor.rodando[c.id] = type('Ctx', (), {'conversa': c})()
    try:                                                   # a IA não pode se autorizar clicando no próprio painel
        assert cliente.post(f'/api/conversas/{c.id}/permissao', json={'permissao': 'livre'}).status_code == 409
        assert cliente.post('/api/ajustes', json={'nome': 'x'}).status_code == 409
        outra = conversas.nova(modo='conversa', cerebro='claude', modelo='claude-opus-5-6')
        assert cliente.post(f'/api/conversas/{outra.id}/mensagem', json={'texto': 'oi'}).status_code == 409
    finally:
        servidor.rodando.clear()


def test_imagens(cliente):
    nome = cliente.post('/api/imagens', json={'descricao': 'um gato'}).json()['nome']
    assert cliente.get('/api/imagens').json() == [nome] and cliente.get(f'/api/imagens/{nome}').headers['content-type'] == 'image/png'
    assert cliente.post('/api/imagens', json={'descricao': 'azul', 'base': nome}).status_code == 200
    assert cliente.get('/api/imagens/..%2Fajustes.json').status_code == 404
    assert cliente.post('/api/imagens', json={'descricao': 'x', 'base': '../a.png'}).status_code == 502


def test_mensagem_invalida(cliente):
    i = cliente.post('/api/conversas', json={'modo': 'conversa'}).json()['id']
    for ruim in ({'texto': ''}, {'texto': 5}, {'texto': 'a', 'imagens': [{'tipo': 'text/html', 'dados': ''}]}, {'texto': 'a', 'imagens': [{'tipo': 'image/png', 'dados': '***'}]}):
        assert cliente.post(f'/api/conversas/{i}/mensagem', json=ruim).status_code == 400
    assert cliente.get('/api/conversas/..%2f..%2fajustes').status_code == 404
