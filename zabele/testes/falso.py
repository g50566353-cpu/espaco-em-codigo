"""Um serviço falso que fala o protocolo Messages em fluxo e a rota de imagens. Serve para testar o app sem gastar crédito.

Ele também confere o que recebe: o histórico só pode crescer, e toda ferramenta chamada precisa de resposta."""
import base64
import io
import json
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from PIL import Image

SERVIDOR = {'web_search_tool_result', 'web_fetch_tool_result'}
CAMPOS = {'server_tool_use': {'type', 'id', 'name', 'input', 'caller'}, **{t: {'type', 'tool_use_id', 'content', 'caller'} for t in SERVIDOR}, 'text': {'type', 'text', 'citations'}, 'thinking': {'type', 'thinking', 'signature'}, 'tool_use': {'type', 'id', 'name', 'input', 'toolset_name', 'caller'}}


def texto(t, **k):
    return {'type': 'text', 'text': t, **k}


def usar(nome, entrada, **k):
    usar.n = getattr(usar, 'n', 0) + 1
    return {'type': 'tool_use', 'id': f'toolu_{usar.n:04d}', 'name': nome, 'input': entrada, **k}


class Falso:
    def __init__(self):
        self.roteiro, self.pedidos, self.problemas, self.cabecalhos, self.imagens = [], [], [], [], []
        self.pausa, self.silencio, self.erro_imagem, self.recusou, self.caiu = 0, 0, None, False, None
        dono = self

        class Rota(BaseHTTPRequestHandler):
            protocol_version = 'HTTP/1.1'

            def log_message(self, *a):
                pass

            def json(self, codigo, corpo):
                dados = json.dumps(corpo).encode()
                self.send_response(codigo)
                self.send_header('content-type', 'application/json')
                self.send_header('content-length', str(len(dados)))
                self.end_headers()
                self.wfile.write(dados)

            def do_GET(self):
                self.json(200, {'data': [{'id': 'auto'}]})

            def do_POST(self):
                corpo = json.loads(self.rfile.read(int(self.headers['content-length'])))
                if self.path.startswith('/v1/images/generations'):
                    dono.imagens.append(corpo)
                    if dono.erro_imagem:
                        return self.json(*dono.erro_imagem)
                    b = io.BytesIO()
                    l, a = map(int, corpo['size'].split('x'))
                    Image.linear_gradient('L').resize((l, a)).convert('RGB').save(b, 'JPEG')
                    return self.json(200, {'data': [{'b64_json': base64.b64encode(b.getvalue()).decode()}]})
                dono.cabecalhos.append(dict(self.headers))
                dono.conferir(corpo)
                dono.pedidos.append(corpo)
                passo = dono.roteiro.pop(0) if dono.roteiro else [texto('Fim do roteiro.')]
                if isinstance(passo, tuple):
                    return self.json(*passo)
                try:
                    self.fluxo(passo, corpo)
                except (BrokenPipeError, ConnectionResetError):
                    pass

            def fluxo(self, passo, corpo):
                blocos, motivo = (passo['blocos'], passo.get('motivo')) if isinstance(passo, dict) else (passo, None)
                motivo = motivo or ('tool_use' if any(b['type'] == 'tool_use' for b in blocos) else 'end_turn')
                self.send_response(200)
                self.send_header('content-type', 'text/event-stream')
                self.send_header('connection', 'close')
                self.end_headers()

                def ev(tipo, **k):
                    self.wfile.write(f'event: {tipo}\ndata: {json.dumps({"type": tipo, **k})}\n\n'.encode())
                    self.wfile.flush()
                ev('message_start', message={'id': 'msg_1', 'type': 'message', 'role': 'assistant', 'model': corpo['model'], 'content': [], 'stop_reason': None, 'stop_sequence': None, 'usage': {'input_tokens': 1000, 'output_tokens': 1}})
                if dono.silencio:                          # pensa calado, como o modelo de verdade
                    self.connection.settimeout(dono.silencio)
                    try:
                        dono.caiu = self.connection.recv(1) == b''
                    except TimeoutError:
                        dono.caiu = False
                for i, b in enumerate(blocos):
                    if b['type'] in SERVIDOR:
                        ev('content_block_start', index=i, content_block=b)
                    elif b['type'] == 'text':
                        ev('content_block_start', index=i, content_block={'type': 'text', 'text': ''})
                        for c in b.get('citations', []):
                            ev('content_block_delta', index=i, delta={'type': 'citations_delta', 'citation': c})
                        for p in range(0, len(b['text']), 12):
                            ev('content_block_delta', index=i, delta={'type': 'text_delta', 'text': b['text'][p:p + 12]})
                            time.sleep(dono.pausa)
                    elif b['type'] == 'thinking':
                        ev('content_block_start', index=i, content_block={'type': 'thinking', 'thinking': '', 'signature': ''})
                        ev('content_block_delta', index=i, delta={'type': 'thinking_delta', 'thinking': b['thinking']})
                        ev('content_block_delta', index=i, delta={'type': 'signature_delta', 'signature': 'assinatura'})
                    else:
                        ev('content_block_start', index=i, content_block={**b, 'input': {}})
                        bruto = json.dumps(b['input'])
                        for p in range(0, len(bruto), 40):
                            ev('content_block_delta', index=i, delta={'type': 'input_json_delta', 'partial_json': bruto[p:p + 40]})
                    ev('content_block_stop', index=i)
                dono.recusou = motivo == 'refusal'
                ev('message_delta', delta={'stop_reason': motivo, 'stop_sequence': None}, usage={'output_tokens': 500, 'server_tool_use': {'web_search_requests': sum(b.get('name') == 'web_search' for b in blocos), 'web_fetch_requests': 0}})
                ev('message_stop')

        self.servidor = ThreadingHTTPServer(('127.0.0.1', 0), Rota)
        self.servidor.daemon_threads = True
        self.url = f'http://127.0.0.1:{self.servidor.server_port}'
        threading.Thread(target=self.servidor.serve_forever, daemon=True).start()

    def conferir(self, corpo):
        m = corpo['messages']
        if self.pedidos and not self.recusou and self.pedidos[-1].get('system') == corpo.get('system') and m[:len(self.pedidos[-1]['messages'])] != self.pedidos[-1]['messages']:
            self.problemas.append('o histórico foi editado')
        for i, msg in enumerate(m):
            if not msg['content']:
                self.problemas.append('mensagem vazia')
            blocos = msg['content'] if isinstance(msg['content'], list) else []
            for b in blocos:
                if msg['role'] == 'assistant' and set(b) - CAMPOS[b['type']]:
                    self.problemas.append(f'campo a mais em {b["type"]}: {set(b) - CAMPOS[b["type"]]}')
            pedidas = {b['id'] for b in blocos if b['type'] == 'tool_use'}
            if pedidas:
                depois = m[i + 1]['content'] if i + 1 < len(m) and isinstance(m[i + 1]['content'], list) else []
                respostas = {b['tool_use_id'] for b in depois if b['type'] == 'tool_result'}
                if respostas != pedidas:
                    self.problemas.append('ferramenta sem resposta')

    def fechar(self):
        self.servidor.shutdown()
        self.servidor.server_close()
