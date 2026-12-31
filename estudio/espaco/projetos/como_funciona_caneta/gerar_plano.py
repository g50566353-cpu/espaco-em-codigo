#!/usr/bin/env python3
"""Gera o plano.json da caneta (câmera, sons e nomes). Corte seco: o vídeo acaba dois quadros depois da voz."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); YB = 3.9
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), round(y, 2), z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
Z = lambda dx, dy, az, el, dist: cam(dx, YB + dy, 0, az, el, dist)
INICIO = cam(0.18, 1.5, 0.1, -16, 10, 5.0)
PLANOS = [
 ('inicio', 'a caneta sem bolinha jorra e mancha tudo', 'tinta', cam(0.18, 1.45, 0.1, -8, 9, 4.6), {}),
 ('A1.2', 'o bico está vazio', 'ponta', cam(-0.08, 1.14, 0.12, 6, 5, 1.75), {'cam_de': cam(-0.05, 1.18, 0.12, 14, 8, 2.3)}),
 ('A1.4', 'a caneta no bolso, limpa', 'bolso', cam(0.06, 1.52, 0.2, -4, 3, 2.3), {'cam_de': cam(0.04, 1.55, 0.2, -14, 4, 2.9)}),
 ('B1', 'a ponta ampliada e cortada', 'bico', Z(0, 1.7, -4, 3, 9.6), {'cam_de': Z(0, 1.9, -16, 6, 12.5), 'curva': 'chega'}),
 ('B1.2', 'a bolinha de metal', 'bolinha', Z(0, 0.55, 5, 3, 7.0), {'cam_de': Z(0, 0.3, 12, 4, 6.2)}),
 ('B1.4', 'igual ao roll-on', 'desodorante', Z(1.5, 1.7, -3, 3, 14.6), {'cam_de': Z(1.4, 1.7, -10, 4, 15.4)}),
 ('B2', 'a caneta sai do papel e a bolinha fecha o bico', 'bolinha', Z(0, 1.3, 4, 2, 7.4), {'cam_de': Z(-0.2, 0.9, 14, 9, 10.2)}),
 ('B2.3', 'a tinta grossa para', 'tinta', Z(0, 1.95, -4, 2, 7.6), {'curva': 'chega'}),
 ('C1', 'a bolinha encosta e gira', 'bolinha', Z(-0.1, 0.75, 4, 7, 8.4), {'cam_de': Z(0, 0.9, 12, 9, 9.6)}),
 ('C1.3', 'o risco sai no papel', 'risco', Z(-0.5, 0.45, 14, 13, 8.2), {'curva': 'chega'}),
 ('C1.4', 'aprovado', 'risco', Z(-0.1, 1.0, 4, 8, 12.4), {'cam_de': Z(-0.2, 0.9, 10, 10, 11.4)}),
 ('D1', 'a caneta inteira e o furinho', 'furo', cam(-0.05, 2.0, 0.1, -4, 4, 5.4), {'cam_de': cam(0.05, 1.9, 0.1, -14, 6, 6.2)}),
 ('D1.2', 'o furinho de perto', 'furo', cam(-0.4, 2.33, 0.2, 4, 3, 1.9), {'curva': 'chega'}),
 ('D1.4', 'o ar entra pelo furo', 'ar', cam(0.12, 2.3, 0, -3, 3, 5.0), {'cam_de': cam(0.15, 2.2, 0, 8, 5, 5.8)}),
 ('D2', 'o dedo tampa o furo', 'furo', cam(0.14, 2.25, 0, 3, 3, 4.9), {'cam_de': cam(0.2, 2.25, 0, 14, 4, 4.4)}),
 ('D2.3', 'a tinta trava', 'tinta', cam(0.1, 2.15, 0, -4, 3, 5.4), {'curva': 'chega'}),
 ('E1', 'a tampa e o furo do topo', 'tampa', cam(0.05, 2.1, 0, -8, 38, 4.5), {'cam_de': cam(0.1, 1.85, 0, -22, 26, 5.6)}),
 ('E1.3', 'salvar vidas', 'tampa', cam(0.12, 2.35, 0, -3, 14, 5.6), {'curva': 'chega'}),
 ('E2', 'a tampa entala no caminho do ar', 'garganta', cam(0, 2.35, 0, 0, 2, 8.6), {'cam_de': cam(0, 2.5, 0, -10, 4, 9.6)}),
 ('E2.3', 'o ar passa pelo furo', 'ar', cam(0, 2.2, 0, 5, 3, 6.0), {'curva': 'chega'}),
 ('Q1', 'você já sabia?', 'mascote', cam(0.16, 2.15, 0.1, 2, 3, 5.3), {'cam_de': cam(0.12, 2.1, 0.1, -8, 5, 6.0)}),
 ('Q1.4', 'sim ou descobriu agora?', 'mascote', cam(0.3, 2.15, 0.1, 5, 3, 4.8), {'curva': 'chega'}),
]
SONS = [(0.04, 'grave', 0.45), (1.12, 'carimbo', 0.95), ('A1:ponta', 'tique', 0.6), ('A1:nao-0.12', 'trinco', 0.7), ('A1:bolso', 'plim', 0.35), ('B1:bolinha', 'plim', 0.35), ('B1:dura', 'tique', 0.8), ('B1:encaixada+0.16', 'trava', 0.75), ('B1:desodorante', 'plim', 0.35),
 ('B2:fecha+0.08', 'trava', 0.9), ('B2:nao', 'trava', 0.6), ('C1:arrastou+0.1', 'tique', 0.7), ('C1:gira', 'trinco', 0.5), ('C1:passa', 'plim', 0.35), ('C1:aprovado+0.03', 'carimbo', 0.95), ('D1:furinho', 'tique', 0.7), ('D1:meio', 'plim', 0.35), ('D1:ar', 'trinco', 0.4), ('D1:pressao', 'plim', 0.35),
 ('D2:tampar+0.12', 'trava', 0.8), ('D2:vacuo', 'grave', 0.35), ('D2:trava+0.02', 'trava', 1.0), ('D2:descer', 'tique', 0.6), ('E1:segredo', 'trinco', 0.5), ('E1:furo', 'tique', 0.7), ('E1:salvar', 'plim', 0.5), ('E2:tampa+0.06', 'trava', 0.8), ('E2:ar', 'plim', 0.45), ('E2:dentro', 'tique', 0.6), ('Q1:furinho', 'tique', 0.7), ('Q1:sim', 'tique', 0.6), ('Q1:descobriu', 'tique', 0.6)]
FORCA = {'trava': 1.7, 'carimbo': 1.35, 'trinco': 1.9}   # os sons secos têm de aparecer por cima da voz
NOMES = ['ponta', 'tinta', 'bolso', 'bico', 'bolinha', 'desodorante', 'papel', 'risco', 'furo', 'ar', 'tampa', 'garganta', 'mascote']
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
em = lambda e: e if isinstance(e, str) else f'inicio+{e}'
eventos = [{'tipo': 'som', 'em': em(e), 'nota': n, 'volume': round(v * FORCA.get(n, 1), 2)} for e, n, v in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'Como funciona a ponta da caneta esferográfica', 'estilo': 'vivo', 'poeira': False, 'fundo': -5, 'cauda': 0.03, 'legenda_blocos': 3, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
