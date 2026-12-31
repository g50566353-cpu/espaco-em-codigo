#!/usr/bin/env python3
"""Gera o plano.json do Ano Novo (câmera, sons e nomes). Corte seco: o vídeo acaba junto com a última palavra."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), round(y, 2), z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
INICIO = cam(-0.02, 2.02, 0.1, -7, 3, 5.3)
PLANOS = [
 ('inicio', 'a folha de março é rasgada e o carimbo cai', 'calendario', cam(-0.02, 2.06, 0.1, 3, 3, 5.7), {}),
 ('A1.2', 'os quatro meses com número no nome', 'meses', cam(0, 3.42, 0, -3, 0, 5.3), {'cam_de': cam(0, 3.42, 0, -14, 2, 6.2), 'curva': 'chega'}),
 ('B1', 'o portão da Babilônia', 'babilonia', cam(0, 2.25, -4.6, 0, 3, 9.0), {'cam_de': cam(0, 2.35, -4.6, -12, 6, 11.5)}),
 ('B1.2', 'a roda do ano para em março', 'roda', cam(0, 2.12, 0, 3, 2, 6.0), {'cam_de': cam(0, 2.12, 0, 12, 4, 6.9), 'curva': 'chega'}),
 ('B1.3', 'a primavera floresce', 'flores', cam(0, 1.85, 0.2, -5, 7, 6.8), {}),
 ('B1.4', 'Roma também', 'roma', cam(0, 1.75, -0.5, 4, 3, 7.4), {'cam_de': cam(0, 1.85, -0.5, 12, 5, 8.6), 'curva': 'chega'}),
 ('B2', 'setembro é o 7, outubro é o 8', 'meses', cam(0, 3.42, 0, 4, 0, 5.3), {'cam_de': cam(0, 3.42, 0, 12, 1, 5.7)}),
 ('B2.3', 'novembro é o 9, dezembro é o 10', 'meses', cam(0, 3.36, 0, -4, 0, 5.1), {}),
 ('C1', 'Júlio César', 'cesar', cam(0, 1.86, 0, 0, 2, 5.6), {'cam_de': cam(0, 1.84, 0, -10, 3, 6.0)}),
 ('C1.2', 'a roda gira de março para janeiro', 'roda', cam(0.08, 1.5, 0, 3, 2, 7.2), {'cam_de': cam(0.08, 1.56, 0, 9, 3, 7.7)}),
 ('C2', 'Jano, o deus de duas caras', 'jano', cam(0.08, 2.3, 0, 3, 2, 5.5), {'cam_de': cam(0.15, 2.2, 0, -10, 4, 6.0)}),
 ('C2.3', 'uma cara olha para 2026', 'jano', cam(-0.52, 2.32, 0, -4, 1, 5.7), {'curva': 'chega'}),
 ('C2.4', 'a outra olha para 2027', 'jano', cam(0.52, 2.32, 0, 4, 1, 5.7), {'curva': 'chega'}),
 ('D1', 'o globo: a virada não é junta', 'globo', cam(0.1, 2.3, 0, 0, 2, 6.0), {'cam_de': cam(0.15, 2.25, 0, -8, 4, 6.8)}),
 ('D1.3', 'Kiribati entra primeiro', 'kiribati', cam(0.05, 2.5, 0, 0, 2, 5.5), {'curva': 'chega'}),
 ('D1.5', 'o vizinho entra 25 horas depois', 'samoa', cam(0.04, 2.32, 0, 0, 1, 5.9), {'curva': 'chega'}),
 ('E1', 'a roupa vira branca', 'branco', cam(0, 0.84, 0, 0, 3, 4.7), {'cam_de': cam(0, 0.95, 0, -10, 4, 5.3)}),
 ('E1.2', 'a turma de branco e a bandeira', 'branco', cam(0.1, 1.24, 0, 3, 3, 7.0), {'cam_de': cam(0.1, 1.38, 0, 9, 4, 7.8)}),
 ('E1.3', 'as praias do Rio', 'praia', cam(0.4, 1.86, 0, -1, 4, 10.3), {'cam_de': cam(0.4, 1.8, 0, 1, 4, 10.0)}),
 ('E1.4', 'anos 70', 'praia', cam(0.02, 1.05, 0, 4, 3, 5.7), {'cam_de': cam(0.02, 1.15, 0, 12, 4, 6.3)}),
 ('E1.5', 'o barquinho de flores da umbanda e do candomblé', 'barquinho', cam(0, 0.5, -4.4, 0, 7, 5.0), {'cam_de': cam(0, 0.55, -4.4, -10, 8, 5.7)}),
 ('E1.6', 'paz e renovação', 'barquinho', cam(0, 0.12, -5.2, 3, 11, 4.4), {'cam_de': cam(0, 0.05, -4.4, 8, 12, 3.9)}),
 ('F1', 'os fogos da meia-noite', 'mascote', cam(0, 4.3, 0, 0, 1, 9.6), {'cam_de': cam(0, 4.05, 0, 4, 1, 9.0)}),
 ('F1.2', 'a fogueira na China antiga', 'fogueira', cam(0, 1.65, 0, 2, 5, 7.3), {'cam_de': cam(0, 1.9, 0, -9, 7, 9.0)}),
 ('F1.3', 'o bambu estoura', 'bambu', cam(0, 1.35, 0, -2, 5, 6.5), {'cam_de': cam(0, 1.3, 0, 5, 6, 7.0)}),
 ('F1.4', 'as sombras fogem', 'sombra', cam(0, 1.8, 0, 3, 3, 7.2), {'curva': 'chega'}),
 ('Q1', 'de branco na festa', 'mascote', cam(-0.72, 0.95, 0, 2, 2, 5.0), {'cam_de': cam(-0.78, 1.12, 0, -5, 2, 5.9)}),
 ('Q1.3', 'de pijama no sofá', 'pijama', cam(1.3, 0.9, 0, -4, 4, 4.9), {'curva': 'chega'}),
 ('Q1:sofa', 'os dois: comenta aí', 'mascote', cam(0.42, 1.45, 0, 0, 2, 7.9), {'curva': 'chega'}),
]
SONS = [(0.03, 'trinco', 0.8), (0.5, 'trinco', 0.7), (1.13, 'carimbo', 1.0), ('A1.2', 'tique', 0.6), ('A1:escondida', 'plim', 0.45), ('B1', 'grave', 0.35), ('B1:marco', 'trava', 0.8), ('B1:primavera', 'plim', 0.4), ('B1:roma', 'tique', 0.6),
 ('B2:setembro+0.96', 'tique', 0.9), ('B2:oito', 'tique', 0.9), ('B2:novembro+0.66', 'tique', 0.9), ('B2:dezembro+0.66', 'trava', 0.8), ('C1:quarenta', 'tique', 0.7), ('C1:mudou', 'trinco', 0.6), ('C1:janeiro', 'trava', 0.9), ('C2:jano', 'grave', 0.35), ('C2:passou', 'tique', 0.6), ('C2:chegar', 'carimbo', 0.95),
 ('D1:nao', 'tique', 0.6), ('D1:fusos', 'plim', 0.35), ('D1:kiribati', 'tique', 0.7), ('D1:ano', 'plim', 0.45), ('D1:dia', 'trava', 0.7), ('D1:ultimos', 'tique', 0.6), ('E1:branco', 'plim', 0.5), ('E1:brasil', 'tique', 0.6), ('E1:rio', 'plim', 0.35), ('E1:setenta', 'tique', 0.6), ('E1:umbanda', 'plim', 0.3), ('E1:paz', 'plim', 0.4),
 ('F1:barulho', 'impacto', 0.4), ('F1:china', 'tique', 0.6), ('F1:bambu+0.05', 'impacto', 0.7), ('F1:bambu+0.05', 'carimbo', 0.5), ('F1:fogo+0.02', 'impacto', 0.7), ('F1:fogo+0.02', 'carimbo', 0.5), ('F1:espantar', 'trinco', 0.6), ('Q1:branco', 'plim', 0.35), ('Q1:pijama', 'tique', 0.7), ('Q1:comenta', 'tique', 0.6)]
FORCA = {'trava': 1.7, 'carimbo': 1.35, 'trinco': 1.9}   # os sons secos têm de aparecer por cima da voz
NOMES = ['calendario', 'meses', 'babilonia', 'roda', 'flores', 'roma', 'setembro', 'outubro', 'novembro', 'dezembro', 'cesar', 'jano', 'passou', 'chegar', 'globo', 'kiribati', 'samoa', 'branco', 'praia', 'barquinho', 'bambu', 'fogueira', 'sombra', 'mascote', 'pijama']
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
em = lambda e: e if isinstance(e, str) else f'inicio+{e}'
eventos = [{'tipo': 'som', 'em': em(e), 'nota': n, 'volume': round(v * FORCA.get(n, 1), 2)} for e, n, v in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'De onde vem o Ano Novo', 'estilo': 'vivo', 'poeira': False, 'fundo': -5, 'cauda': 0.03, 'legenda_blocos': 3, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
