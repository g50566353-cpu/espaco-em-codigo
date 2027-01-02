#!/usr/bin/env python3
"""Gera o plano.json de "E se você caísse no poço de Kola?" (câmera, sons, vento e nomes). Corte seco: acaba junto com a última palavra."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), round(y, 2), z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
INICIO = cam(0, 0.05, 0, 0, 3, 6.4)
PLANOS = [
 ('inicio', 'escorrega e cai de cabeça', 'mascote', cam(0, 0, 0, 0, 0, 6.9), {}),
 ('A1.2', 'vem na direção da câmera e a boca do poço some', 'mascote', cam(0, 0.1, 0, 0, 0, 4.3, 24), {'cam_de': cam(0, 0.1, 0, 0, 0, 5.0, 24), 'curva': 'chega'}),
 ('A1.4', 'quase quatro minutos caindo', 'mascote', cam(0, 0, 0, 0, 0, 7.6), {'cam_de': cam(0, 0, 0, 0, 0, 6.2)}),
 ('B1', 'o poço de Kola, na Rússia', 'poco', cam(0.05, 1.5, 0, 0, 6, 6.6), {'cam_de': cam(0.05, 1.5, 0, -7, 8, 7.4), 'curva': 'chega'}),
 ('B1.3', 'só 23 centímetros', 'regua', cam(0, 0.52, 0.5, 0, 40, 1.4), {'cam_de': cam(0, 0.56, 0.48, -14, 48, 2.3), 'curva': 'chega'}),
 ('B1.5', 'a broca desce 12.262 metros', 'corte', cam(0, 0, 0, 0, 0, 7.6), {'cam_de': cam(0, 0.05, 0, 0, 0, 7.2)}),
 ('B2', 'os ombros não passam no furo', 'ombros', cam(0, 1.3, 0, 0, 12, 5.0), {'cam_de': cam(0, 1.35, 0, 6, 14, 5.5), 'curva': 'chega'}),
 ('C1', 'o paraquedas não abre', 'paraquedas', cam(0, 0.3, 0, 0, 0, 7.2), {'cam_de': cam(0, 0.3, 0, 0, 0, 7.8)}),
 ('C1.4', 'bate numa parede e na outra', 'mascote', cam(0, 0.25, 0, 0, 0, 6.6), {'cam_de': cam(0, 0.3, 0, 0, 0, 7.2), 'continuo': True}),
 ('D1', 'queda livre', 'mascote', cam(0, 0.1, 0, 0, 0, 4.3, 24), {'cam_de': cam(0, 0.1, 0, 0, 0, 5.2, 24), 'curva': 'chega'}),
 ('D1.2', 'cinco quilômetros: setenta graus', 'mascote', cam(0, 0.05, 0, 0, 0, 7.0), {'cam_de': cam(0, 0.05, 0, 0, 0, 7.5)}),
 ('D1.4', 'dez quilômetros: passa de 140', 'mascote', cam(0, 0.05, 0, 0, 0, 6.8), {'cam_de': cam(0, 0.05, 0, 0, 0, 7.3)}),
 ('D1.6', 'o ovo frita no ar', 'ovo', cam(0.05, 0.1, 0, 0, 0, 5.4), {'cam_de': cam(0.1, 0.05, 0, 0, 0, 5.0), 'curva': 'chega'}),
 ('E1', 'o fundo em brasa', 'mascote', cam(0, 0.1, 0, 0, 2, 7.0), {'cam_de': cam(0, 0.3, 0, 0, 5, 7.8), 'curva': 'chega'}),
 ('E1.3', 'a rocha aperta', 'mascote', cam(0, 0.05, 0, 0, 1, 6.0), {'cam_de': cam(0, 0.1, 0, 0, 2, 7.0), 'continuo': True}),
 ('F1', 'a tampa cai e é soldada', 'tampa', cam(0, 1.06, 0.1, 0, 16, 4.8), {'cam_de': cam(0, 1.06, 0.1, -9, 20, 5.3), 'curva': 'chega'}),
 ('Q1', 'espiar a tampa', 'mascote', cam(0, 1.32, 0, 0, 10, 5.0), {'cam_de': cam(0, 1.2, 0, 6, 14, 4.5)}),
]
SONS = [('inicio+0.03', 'trava', 0.8), ('A1.4', 'tique', 0.5), *[(f'A1.4+{round(0.2 + i * 0.17, 2)}', 'tique', 0.45) for i in range(8)], ('A1.4+1.75', 'plim', 0.4),
 ('B1', 'impacto', 0.35), ('B1.2', 'plim', 0.35), ('B1.3+0.15', 'trava', 0.7), ('B1.3+0.42', 'plim', 0.35), *[(f'B1.5+{round(0.5 + i * 0.5, 2)}', 'tique', 0.5) for i in range(5)], ('B1.7+0.1', 'impacto', 0.45),
 ('B2+0.05', 'tique', 0.5), ('B2+0.9', 'trava', 0.7), ('B2.2+0.15', 'plim', 0.45), ('B2.2+1.06', 'tique', 0.6),
 ('C1', 'tique', 0.6), ('C1.2-0.08', 'trava', 0.6), ('C1.2+0.44', 'trava', 0.6), ('C1.3+0.07', 'trava', 0.5), ('C1.4+0.32', 'carimbo', 0.55), ('C1.4+0.86', 'carimbo', 0.55), ('C1.5+0.12', 'carimbo', 0.55), ('C1.5+0.62', 'carimbo', 0.55), ('C1.6', 'carimbo', 0.95),
 ('D1', 'tique', 0.6), ('D1.2+0.1', 'plim', 0.35), ('D1.3+0.92', 'tique', 0.6), ('D1.4+0.06', 'plim', 0.35), ('D1.5+0.4', 'tique', 0.6), ('D1.6+0.36', 'trinco', 0.7), ('D1.7', 'carimbo', 0.95),
 ('E1+0.02', 'impacto', 0.45), ('E1.2+0.9', 'tique', 0.6), ('E1.3', 'grave', 0.45), ('E1.4', 'grave', 0.4), ('F1+0.42', 'carimbo', 0.8), ('F1.2+0.05', 'tique', 0.4), ('F1.3', 'plim', 0.35), ('Q1.2+0.5', 'trinco', 0.8), ('Q1.4', 'plim', 0.45), ('Q1.5', 'trava', 0.8)]
VENTO = [('inicio', 'B1', 0.42), ('C1', 'D1', 0.2), ('D1', 'E1', 0.24)]
FORCA = {'trava': 1.7, 'carimbo': 1.35, 'trinco': 1.9}   # os sons secos têm de aparecer por cima da voz
NOMES = ['mascote', 'abismo', 'cronometro', 'poco', 'bandeira', 'regua', 'corte', 'ombros', 'paraquedas', 'parede', 'placa5', 'placa10', 'termometro', 'ovo', 'fundo', 'setas', 'tampa', 'sim', 'nunca']
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
eventos = [{'tipo': 'som', 'em': e, 'nota': n, 'volume': round(v * FORCA.get(n, 1), 2)} for e, n, v in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'E se você caísse no poço de Kola?', 'estilo': 'vivo', 'poeira': False, 'fundo': -5, 'cauda': 0.03, 'legenda_blocos': 3, 'extra': 'extra.js', 'vento': [{'de': a, 'ate': b, 'volume': v} for a, b, v in VENTO], 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
