#!/usr/bin/env python3
"""Gera o plano.json de "Como funciona o Bluetooth" (câmera, sons e nomes). Um palco só: a praça, em volta de x = 0."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
INICIO = cam(-0.45, 1.55, 0.2, -5, 5, 9.0)
PLANOS = [
 ('inicio', 'o fone tocando, sem fio', 'fone', cam(-0.4, 1.55, 0.2, 3, 6, 8.2), {}),
 ('A2', 'o celular gigante e as notas no ar', 'notas', cam(0, 1.85, 0.3, 0, 6, 11.4), {'curva': 'chega'}),
 ('B1', 'a tela do celular', 'celular', cam(-0.15, 1.8, 0.2, 4, 6, 10.9), {}),
 ('B1.3', 'os zeros e uns saem da tela', 'bits', cam(0, 1.9, 0.3, 2, 5, 10.6), {}),
 ('B2', 'o celular grita ondas de rádio', 'ondas', cam(0.05, 1.95, 0.3, -3, 5, 11.0), {}),
 ('B3', 'a onda apertada e a esticada', 'onda', cam(0.05, 2.3, 0.4, 0, 4, 10.4), {}),
 ('C1', 'o ar lotado de ondas', 'vizinhos', cam(0, 2.05, 0, 2, 7, 13.0), {'curva': 'chega'}),
 ('C1.3', 'o micro-ondas também', 'microondas', cam(0.05, 1.95, 0, -2, 7, 12.2), {}),
 ('C2', 'as pistas e o pacote que pula', 'pistas', cam(0.05, 2.6, 0.2, 0, 4, 12.2), {'curva': 'chega'}),
 ('C2:mil', 'mil e seiscentos pulos', 'pacote', cam(0.05, 2.75, 0.2, 4, 4, 12.4), {}),
 ('C3', 'a pista ocupada', 'ocupada', cam(0.05, 2.5, 0.2, -2, 4, 11.2), {}),
 ('D1', 'só o fone certo entende', 'fone', cam(0.05, 1.95, 0.2, 2, 6, 11.4), {}),
 ('D1.2', 'as chaves iguais', 'chaves', cam(0.05, 2.3, 0.4, -2, 5, 11.0), {}),
 ('E1', 'o inimigo', 'mascote', cam(0.95, 1.55, 0.5, -3, 5, 7.6), {'curva': 'chega'}),
 ('E2', 'o corpo cheio de água', 'agua', cam(0.0, 1.55, 0.3, 2, 5, 10.8), {'curva': 'chega'}),
 ('E3', 'o celular no bolso', 'bolso', cam(0.15, 1.2, 0.5, -5, 5, 6.4), {'curva': 'chega'}),
 ('F1', 'o rei antigo', 'rei', cam(0.1, 2.3, 0, 2, 5, 11.4), {'cam_de': cam(0.0, 2.4, 0, -8, 6, 12.4)}),
 ('F1.3', 'o dente azul', 'dente', cam(-0.55, 2.7, 0, 4, 2, 8.0), {}),
 ('F1.4', 'os dois reinos se juntam', 'reinos', cam(0.0, 1.95, 0.3, -2, 7, 11.2), {'curva': 'chega'}),
 ('Q1', 'o mascote estudando', 'mascote', cam(0, 1.3, 0.3, 0, 8, 7.6), {'cam_de': cam(0, 1.4, 0.3, -8, 9, 8.6)}),
 ('Q1.3', 'ele foge na nuvem', 'fugir', cam(0, 2.5, 0.1, 5, 3, 9.6), {}),
]
SONS = [('A1:fio', 'plim'), ('A2:atravessa', 'tique'), ('B1:zeros', 'plim'), ('B2:grita', 'grave'), ('B3:um', 'plim'), ('B3:zero', 'grave'), ('C1:lotado', 'grave'), ('C2:pula', 'plim'), ('C2:setenta', 'tique'), ('C2:mil', 'plim'), ('C3:ocupada', 'grave'), ('C3:desvia', 'plim'), ('D1:pareia', 'tique'), ('D1:secreta', 'impacto'),
 ('E1.2', 'impacto'), ('E2:corpo', 'tique'), ('E2:engole', 'grave'), ('E3:falha', 'grave'), ('F1:rei', 'impacto'), ('F1:azul', 'plim'), ('F1:noruega', 'plim'), ('Q1:estudar', 'tique'), ('Q1:fugir', 'plim')]
NOMES = ['fone', 'notas', 'celular', 'bits', 'ondas', 'onda', 'vizinhos', 'roteador', 'microondas', 'pacote', 'pistas', 'contador', 'ocupada', 'chaves', 'mascote', 'agua', 'bolso', 'rei', 'dente', 'reinos', 'estudar', 'fugir']
VOL = {'grave': 0.3, 'impacto': 0.35, 'plim': 0.55, 'tique': 0.7}
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
eventos = [{'tipo': 'som', 'em': e, 'nota': n, 'volume': VOL[n]} for e, n in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'Como funciona o Bluetooth', 'estilo': 'vivo', 'poeira': False, 'fundo': -4, 'cauda': 1.7, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
