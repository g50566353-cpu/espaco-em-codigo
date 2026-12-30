#!/usr/bin/env python3
"""Gera o plano.json da fechadura (câmera, sons e nomes). Corte seco: a cauda negativa acaba o vídeo dois quadros depois da voz."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); YC = 4.75
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), round(y, 2), z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
F = lambda dx, dy, az, el, dist: cam(dx, YC + dy, 0, az, el, dist)
INICIO = cam(0.05, 1.38, 0.35, -30, 6, 3.6)
PLANOS = [
 ('inicio', 'a chave errada entra e trava', 'chave', cam(0.1, 1.38, 0.35, -24, 5, 3.8), {}),
 ('A1.3', 'a chave força e não gira', 'chave', cam(-0.28, 1.25, 0.3, -12, 7, 1.8), {'cam_de': cam(-0.28, 1.25, 0.3, -30, 12, 2.1)}),
 ('A1.4', 'a cara de quem não entende', 'mascote', cam(0.16, 1.44, 0.3, -10, 3, 3.3), {'cam_de': cam(0.12, 1.42, 0.3, -20, 4, 3.8)}),
 ('B1', 'a fechadura ampliada abre', 'fechadura', F(-0.1, 0.65, -4, 2, 12.0), {'cam_de': F(0.1, 0.65, -18, 6, 13.2), 'curva': 'chega'}),
 ('B1.3', 'os cinco pares de pinos caem', 'pinos', F(0.1, 0.85, 4, 3, 8.7), {'cam_de': F(0.1, 0.8, 15, 5, 9.8)}),
 ('B2', 'a linha de corte aparece', 'linha', F(0.1, 0.6, -4, 1, 8.4), {'cam_de': F(-1.0, 0.5, -30, 8, 6.4)}),
 ('B2.2', 'um pino atravessa a linha', 'linha', F(0.05, 0.7, 5, 2, 5.6), {'cam_de': F(0.0, 0.7, 12, 3, 6.2)}),
 ('C1', 'sem chave os pinos de cima caem', 'pinos', F(0.1, 0.75, -3, 2, 8.7), {'cam_de': F(0.1, 0.8, -12, 4, 9.6)}),
 ('C2', 'a chave do vizinho entra', 'chave', F(-0.5, 0.5, 2, 2, 12.2), {'cam_de': F(-0.9, 0.5, 10, 4, 12.8)}),
 ('C2.2', 'os dentes são outros', 'dentes', F(0.05, 0.35, -6, 6, 7.4), {'cam_de': F(-0.1, 0.35, -14, 9, 8.2)}),
 ('C2.3', 'uns altos, outros baixos', 'pinos', F(0.1, 0.65, 4, 1, 8.0), {'curva': 'chega'}),
 ('C2:travou', 'reprovado', 'cilindro', F(-0.2, 0.6, -4, 3, 12.0), {'cam_de': F(-0.1, 0.6, 3, 2, 11.2)}),
 ('D1', 'a chave certa entra', 'chave', F(-0.5, 0.5, -2, 2, 12.0), {'cam_de': F(-0.9, 0.5, -12, 4, 12.8)}),
 ('D1.2', 'cada dentinho sobe um pino', 'dentes', F(0.05, 0.5, 6, 3, 7.8), {'cam_de': F(-0.1, 0.45, 14, 5, 8.6)}),
 ('D2', 'os cinco cortes em linha', 'linha', F(0.1, 0.65, 0, 1, 8.2), {'curva': 'chega'}),
 ('D2.3', 'o cilindro gira livre', 'cilindro', F(-0.1, 0.45, -14, 22, 10.2), {'cam_de': F(0.0, 0.5, -4, 10, 9.8)}),
 ('D2.4', 'o trinco corre e a porta abre', 'trinco', cam(0.05, 1.38, 0.2, -8, 5, 4.1), {'cam_de': cam(0.06, 1.34, 0.2, -16, 8, 3.1)}),
 ('E1', 'de volta: um dente só', 'dentes', F(0.05, 0.45, -5, 4, 6.6), {'cam_de': F(0.05, 0.5, -14, 6, 8.0)}),
 ('E1.3', 'meio milímetro', 'dentes', F(0.12, 0.42, 5, 3, 3.7), {'curva': 'chega'}),
 ('E1.5', 'a porta inteira travada', 'porta', cam(0.05, 1.42, 0.2, -12, 4, 5.0), {'cam_de': cam(0.0, 1.36, 0.2, -22, 6, 3.8)}),
 ('Q1', 'trancado do lado de fora', 'porta', cam(-0.1, 2.0, 0, 4, 2, 7.0), {'cam_de': cam(-0.1, 2.1, 0, -8, 3, 8.6)}),
 ('Q1.3', 'sim ou nunca?', 'mascote', cam(0.2, 1.72, 0.4, 2, 2, 5.0), {'curva': 'chega'}),
]
SONS = [(0.06, 'trinco', 0.5), (0.7, 'trava', 1.0), (1.12, 'carimbo', 0.95), ('A1:trava+0.11', 'trava', 0.9), ('A1:gira+0.11', 'trava', 0.75), ('A1:jeito+0.14', 'trava', 0.75), ('A1:nenhum+0.17', 'trava', 0.8),
 ('B1:ela', 'grave', 0.25), *[(f'B1:cinco+{0.13 + 0.15 * i:.2f}', 'tique', 0.8) for i in range(5)], ('B1:molas', 'plim', 0.35), ('B2', 'plim', 0.4), ('B2:atravessar', 'tique', 0.8), ('B2:gira+0.07', 'trava', 0.8), ('C1:descem+0.12', 'tique', 0.8), ('C1:descem+0.3', 'tique', 0.8), ('C1:atravessam', 'grave', 0.28),
 ('C2:buraco', 'trinco', 0.5), ('C2:demais', 'tique', 0.7), ('C2:menos', 'tique', 0.7), ('C2:travou+0.11', 'trava', 1.0), ('C2:reprovado+0.02', 'carimbo', 0.95), ('D1:pino', 'trinco', 0.5), *[(f'D2:cinco+{0.13 * i:.2f}', 'tique', 0.7) for i in range(5)], ('D2:reta', 'plim', 0.45),
 ('D2:puxa', 'trinco', 0.9), ('D2:aprovado+0.01', 'carimbo', 0.95), ('D2:aprovado+0.3', 'plim', 0.45), ('E1:milimetro', 'tique', 0.8), ('E1:travar+0.14', 'trava', 0.9), ('E1:porta+0.11', 'trava', 0.9), ('E1:inteira+0.15', 'carimbo', 0.7), ('Q1:trancado', 'grave', 0.28), ('Q1:sim', 'tique', 0.6), ('Q1:nunca', 'tique', 0.6)]
FORCA = {'trava': 1.7, 'carimbo': 1.35, 'trinco': 1.9}   # os sons secos têm de aparecer por cima da voz
NOMES = ['chave', 'fechadura', 'cilindro', 'pinos', 'molas', 'linha', 'dentes', 'trinco', 'porta', 'mascote']
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
em = lambda e: e if isinstance(e, str) else f'inicio+{e}'
eventos = [{'tipo': 'som', 'em': em(e), 'nota': n, 'volume': round(v * FORCA.get(n, 1), 2)} for e, n, v in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'Como funciona uma fechadura comum por dentro', 'estilo': 'vivo', 'poeira': False, 'fundo': -5, 'cauda': 0.03, 'legenda_blocos': 3, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
