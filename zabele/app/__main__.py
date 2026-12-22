"""Abre o app: python -m app [--porta 8765] [--sem-navegador]"""
import argparse
import secrets
import socket
import threading
import webbrowser

import uvicorn

from .servidor import criar


def porta_livre(desejada: int) -> int:
    for porta in range(desejada, desejada + 20):
        with socket.socket() as s:
            try:
                s.bind(('127.0.0.1', porta))
                return porta
            except OSError:
                continue
    raise SystemExit('Não achei uma porta livre. Feche outros programas e tente de novo.')


def principal():
    p = argparse.ArgumentParser(prog='zabele')
    p.add_argument('--porta', type=int, default=8765)
    p.add_argument('--sem-navegador', action='store_true')
    a = p.parse_args()
    porta, senha = porta_livre(a.porta), secrets.token_urlsafe(32)
    # a senha vai depois do #, que o navegador não manda pela rede nem guarda em registros de servidor
    endereco = f'http://127.0.0.1:{porta}/#{senha}'
    print(f'\n  Zabelê aberta em: {endereco}\n  Para fechar, aperte Ctrl+C nesta janela.\n', flush=True)
    if not a.sem_navegador:
        threading.Timer(1.0, webbrowser.open, [endereco]).start()
    uvicorn.run(criar(senha, porta), host='127.0.0.1', port=porta, log_level='warning', server_header=False, timeout_graceful_shutdown=2)


if __name__ == '__main__':
    principal()
