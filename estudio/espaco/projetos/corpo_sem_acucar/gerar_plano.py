#!/usr/bin/env python3
"""Gera o plano.json de "30 dias sem açúcar" (câmera, sons e nomes). Corte seco: o vídeo acaba junto com a última palavra."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), round(y, 2), z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
INICIO = cam(0.1, 1.78, 0, -4, 2, 6.9)
PLANOS = [
 ('inicio', 'o bolo gigante, a baba e o relógio correndo', 'bolo', cam(0.05, 1.78, 0, 0, 2, 7.2), {}),
 ('A1.4', 'o cérebro sabota com uma rosquinha na vara', 'cerebro', cam(0.1, 1.85, 0, 0, 1, 7.1), {'cam_de': cam(0.1, 1.85, 0, -6, 3, 7.7), 'curva': 'chega'}),
 ('B1', 'abstinência: o bolo proibido', 'mascote', cam(0, 1.78, 0, 0, 2, 6.9), {'cam_de': cam(0, 1.78, 0, 5, 4, 7.5)}),
 ('B1.3', 'cada doce sobe a dopamina', 'cerebro', cam(0.12, 2.0, 0, 0, 1, 7.2), {'cam_de': cam(0.12, 2.0, 0, -7, 3, 7.7), 'curva': 'chega'}),
 ('B1.5', 'irritado', 'mascote', cam(0, 1.42, 0, 0, 1, 4.9), {'cam_de': cam(0, 1.45, 0, 6, 3, 5.6), 'curva': 'chega'}),
 ('B1.6', 'dor de cabeça', 'mascote', cam(0, 1.6, 0, -2, 1, 5.5), {'cam_de': cam(0, 1.55, 0, -8, 2, 5.1), 'curva': 'chega'}),
 ('B1.7', 'come até a parede', 'parede', cam(0, 1.55, 0, 0, 1, 5.7), {'cam_de': cam(0, 1.6, 0, 7, 3, 6.4), 'curva': 'chega'}),
 ('C1', 'a virada', 'mascote', cam(0.05, 1.75, 0, 0, 2, 7.0), {'cam_de': cam(0.05, 1.75, 0, -7, 4, 7.6)}),
 ('C1.3', 'as papilas acordam', 'lingua', cam(0, 1.95, 0, 0, 1, 7.2), {'cam_de': cam(0, 1.95, 0, 7, 3, 7.9), 'curva': 'chega'}),
 ('C1.4', 'a maçã simples fica super doce', 'fruta', cam(0.06, 1.62, 0, 0, 3, 7.1), {'cam_de': cam(0.02, 1.58, 0, -5, 5, 7.0)}),
 ('D1', 'a pele no espelho', 'espelho', cam(0, 1.44, 0.4, 0, 0, 4.35), {'cam_de': cam(0, 1.44, 0.4, 5, 1, 4.9)}),
 ('D1.4', 'o sono depois de comer', 'sofa', cam(0.1, 1.72, 0, 0, 2, 6.4), {'cam_de': cam(0.1, 1.75, 0, -7, 4, 7.0)}),
 ('E1', 'a bateria enche', 'bateria', cam(0.02, 1.72, 0, 0, 1, 7.0), {'cam_de': cam(0.02, 1.75, 0, 7, 3, 7.6)}),
 ('E1.3', 'o dardo no meio do alvo', 'alvo', cam(0.05, 1.95, 0, 0, 1, 7.0), {'cam_de': cam(0.05, 1.9, 0, -8, 3, 7.5), 'curva': 'chega'}),
 ('E1.4', 'o ponteiro da balança desce', 'balanca', cam(0.0, 1.85, 0, 0, 1, 7.0), {'cam_de': cam(0.0, 1.85, 0, 6, 3, 7.5), 'curva': 'chega'}),
 ('E1.5', 'o prato cheio', 'prato', cam(0, 1.45, 0, 0, 5, 5.9), {'cam_de': cam(0, 1.5, 0, -5, 8, 6.4), 'curva': 'chega'}),
 ('F1', 'o susto', 'mascote', cam(0, 1.45, 0, 0, 0, 4.7), {'cam_de': cam(0, 1.5, 0, 0, 2, 5.8), 'curva': 'chega'}),
 ('F1.2', 'dois caminhos para a mesma área', 'recompensa', cam(0, 2.05, 0, 0, 1, 7.1), {'cam_de': cam(-0.1, 2.05, 0, -6, 3, 7.5)}),
 ('Q1', 'quantos dias?', 'mascote', cam(0, 1.68, 0, 0, 1, 7.0), {'cam_de': cam(0, 1.6, 0, 4, 3, 6.3)}),
]
SONS = [(0.62, 'carimbo', 0.95), *[(round(0.12 + i * 0.25, 2), 'tique', 0.45) for i in range(8) if abs(0.12 + i * 0.25 - 0.62) > 0.1], ('A1:trinta', 'plim', 0.35), ('A1:cerebro', 'grave', 0.35), ('A1:sabotar', 'tique', 0.5), ('A1:primeiros', 'trava', 0.7),
 ('B1:abstinencia', 'impacto', 0.35), *[(f'B1.3+{round(0.34 + i * 0.235, 3)}', 'tique', 0.6) for i in range(7)], ('B1:irritado', 'grave', 0.35), ('B1:dor', 'trava', 0.7), ('B1:comer', 'trinco', 0.8), ('B1:ate', 'trinco', 0.8), ('B1:parede+0.06', 'trinco', 0.9), ('B1.9', 'carimbo', 0.95),
 ('C1', 'tique', 0.6), ('C1:virada', 'plim', 0.5), ('C1:paladar', 'tique', 0.5), ('C1:super', 'plim', 0.5), ('C1.7', 'carimbo', 0.95),
 ('D1', 'tique', 0.6), ('D1:menos', 'tique', 0.5), ('D1:inflamacao', 'plim', 0.35), ('D1:sono', 'tique', 0.45), ('D1:depois', 'plim', 0.45),
 ('E1', 'tique', 0.6), ('E1:sumir', 'plim', 0.45), ('E1:foca+0.16', 'trava', 0.9), ('E1:peso', 'plim', 0.35), ('E1:fome', 'tique', 0.5),
 ('F1', 'impacto', 0.4), ('F1:ativa+0.3', 'plim', 0.45), ('F1:substancias', 'grave', 0.35), ('F1:quimicas+0.1', 'plim', 0.35), ('Q1', 'tique', 0.6), ('Q1.3', 'trava', 0.8), ('Q1.4', 'plim', 0.45)]
FORCA = {'trava': 1.7, 'carimbo': 1.35, 'trinco': 1.9}   # os sons secos têm de aparecer por cima da voz
NOMES = ['bolo', 'relogio', 'cerebro', 'contador', 'mascote', 'parede', 'lingua', 'fruta', 'espelho', 'sofa', 'bateria', 'alvo', 'balanca', 'prato', 'recompensa', 'frasco', 'tres', 'mes']
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
em = lambda e: e if isinstance(e, str) else f'inicio+{e}'
eventos = [{'tipo': 'som', 'em': em(e), 'nota': n, 'volume': round(v * FORCA.get(n, 1), 2)} for e, n, v in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': '30 dias sem açúcar', 'estilo': 'vivo', 'poeira': False, 'fundo': -5, 'cauda': 0.03, 'legenda_blocos': 3, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
