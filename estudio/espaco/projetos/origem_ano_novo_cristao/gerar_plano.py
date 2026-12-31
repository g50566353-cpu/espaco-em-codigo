#!/usr/bin/env python3
"""Gera o plano.json do Ano Novo cristão (câmera, sons e nomes). Corte seco: o vídeo acaba junto com a última palavra."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), round(y, 2), z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
_l = {f['id']: f for f in json.load(open(os.path.join(AQUI, 'linhas.json')))['linhas']}['E1']['pedacos']
PASSO = (_l[1]['palavras'][0]['t0'] - _l[0]['palavras'][0]['t0']) / 5   # a contagem 5, 4, 3, 2, 1 divide o primeiro pedaço da fala E1
INICIO = cam(0.12, 2.0, 0, -8, 3, 6.6)
PLANOS = [
 ('inicio', 'a folhinha vira os anos até 2027 e o zoom cai no d.C.', 'calendario', cam(-0.02, 1.88, 0, 2, 0, 4.12), {'curva': 'chega'}),
 ('A1:mundo', 'o mundo inteiro em 2027', 'globo', cam(0.08, 2.25, 0, 0, 2, 6.7), {'cam_de': cam(0.08, 2.15, 0, -9, 4, 7.6), 'curva': 'chega'}),
 ('A1.4', 'e se fosse o ano 10.000?', 'dezmil', cam(0.06, 2.75, 0, 3, 0, 5.7), {'curva': 'chega'}),
 ('B1', 'o mesmo calendário em quase todo o planeta', 'globo', cam(0.08, 2.1, 0, 2, 2, 6.7), {'cam_de': cam(0.08, 2.1, 0, -8, 5, 7.4)}),
 ('B1.2', 'o monge Dionísio, ano 525', 'monge', cam(0, 1.42, 0, 3, 3, 4.9), {'cam_de': cam(0, 1.5, 0, -8, 5, 5.6), 'curva': 'chega'}),
 ('B1.3', 'a história em duas partes', 'linha', cam(0, 2.2, 0, 0, 1, 6.5), {'cam_de': cam(0, 2.2, 0, -9, 3, 7.2), 'curva': 'chega'}),
 ('B1.6', 'o nascimento de Jesus no meio da linha', 'presepio', cam(0, 1.5, -0.6, 2, 3, 7.5), {'cam_de': cam(0, 1.6, -0.6, -7, 5, 8.6)}),
 ('C1', 'Êxodo 12 na Bíblia', 'biblia', cam(0, 2.0, 0, 3, 2, 5.7), {'cam_de': cam(0, 1.95, 0, -8, 5, 6.3)}),
 ('C1.3', 'Moisés no Egito', 'moises', cam(0, 1.28, 0, 2, 2, 7.0), {'cam_de': cam(-0.3, 1.2, 0, -5, 3, 6.4)}),
 ('C1.6', 'o povo livre no mar aberto', 'povo', cam(0, 1.18, 0, 0, 5, 7.0), {'cam_de': cam(0, 1.3, 0, 5, 7, 7.6)}),
 ('D1', 'os oito dias do Natal', 'dias', cam(0, 2.5, 0, 0, 1, 7.0), {'cam_de': cam(0, 2.5, 0, -7, 3, 7.6), 'curva': 'chega'}),
 ('D1.3', 'Lucas 2: o menino recebe o nome', 'presepio', cam(0, 1.45, -0.3, 0, 2, 6.5), {'cam_de': cam(0, 1.55, -0.6, 6, 4, 7.8)}),
 ('E1', 'a contagem dos segundos', 'relogio', cam(0.05, 2.1, 0, 0, 2, 6.2), {'cam_de': cam(0.05, 2.05, 0, 8, 4, 6.9), 'curva': 'chega'}),
 ('E1.2', 'a multidão com velas na frente da igreja', 'igreja', cam(0, 1.88, -1.6, 1, 4, 10.2), {'cam_de': cam(0, 1.95, -1.7, -6, 6, 11.6)}),
 ('E1.4', 'o culto', 'culto', cam(0, 1.95, -0.6, 0, 3, 7.0), {'cam_de': cam(0, 2.05, -0.6, 5, 5, 7.7), 'curva': 'chega'}),
 ('E1.5', 'a família em oração', 'familia', cam(0, 1.4, 0, 0, 5, 6.3), {'cam_de': cam(0, 1.45, 0, -6, 7, 6.9), 'curva': 'chega'}),
 ('E1.6', 'obrigado, 2026', 'velho', cam(0, 2.25, 0, 2, 2, 5.9), {'cam_de': cam(0, 2.25, 0, -7, 3, 6.5), 'curva': 'chega'}),
 ('E1.7', '2027 entregue a Deus', 'novo', cam(0, 2.45, 0, 0, 0, 6.8), {}),
 ('F1', 'Eclesiastes 3 na Bíblia', 'biblia', cam(0, 2.0, 0, -3, 2, 5.7), {'cam_de': cam(0, 1.95, 0, 8, 5, 6.3)}),
 ('F1.2', 'a mesma árvore nas quatro estações', 'estacoes', cam(0.1, 1.9, 0, 0, 3, 7.4), {'cam_de': cam(0.1, 2.0, 0, -6, 5, 8.2)}),
 ('Q1', 'no culto', 'culto', cam(0, 1.9, -0.4, 1, 3, 6.6), {'cam_de': cam(0, 2.0, -0.4, -4, 4, 7.3)}),
 ('Q1.2', 'em casa', 'familia', cam(0, 1.36, 0, -1, 5, 6.0), {'cam_de': cam(0, 1.45, 0, 5, 6, 6.6)}),
 ('Q1.3', 'os dois: comenta aí', 'mascote', cam(0, 1.36, 0, 0, 2, 6.8), {'cam_de': cam(0, 1.4, 0, 3, 3, 7.5), 'curva': 'chega'}),
]
SONS = [(0.05, 'trinco', 0.7), (0.22, 'trinco', 0.7), (0.39, 'trinco', 0.7), (0.56, 'trinco', 0.7), (0.88, 'plim', 0.6), ('A1:mundo', 'tique', 0.6), ('A1:dez-0.7', 'trinco', 0.6), ('A1:dez-0.48', 'trinco', 0.6), ('A1:dez-0.32', 'trava', 0.9),
 ('B1:calendario', 'tique', 0.6), ('B1:calendario+0.51', 'tique', 0.5), ('B1:calendario+1.02', 'tique', 0.5), ('B1:cristao', 'plim', 0.35), ('B1:historia', 'tique', 0.6), ('B1:antes', 'trava', 0.7), ('B1:depois', 'plim', 0.5), ('B1:nascimento', 'plim', 0.35),
 ('C1', 'grave', 0.3), ('C1:exodo', 'plim', 0.4), ('C1:marcar', 'impacto', 0.35), ('C1:como+0.4', 'carimbo', 0.95), ('C1:livramento', 'plim', 0.35),
 ('D1', 'tique', 0.6), ('D1:oitavo', 'trava', 0.9), ('D1:lucas', 'tique', 0.5), ('D1:nome-0.4', 'plim', 0.5), *[(f'E1+{round(i * PASSO, 3)}', 'tique', 0.9) for i in range(1, 5)],
 ('E1:vigilia', 'plim', 0.3), ('E1:culto', 'tique', 0.5), ('E1:orando', 'tique', 0.4), ('E1:agradecendo', 'plim', 0.35), ('E1:entregando', 'plim', 0.5), ('F1:eclesiastes', 'plim', 0.4), ('F1:certo', 'tique', 0.6), ('F1:cada', 'tique', 0.6), ('F1:debaixo', 'tique', 0.6),
 ('Q1:culto', 'tique', 0.5), ('Q1:orando', 'tique', 0.5), ('Q1:dois', 'plim', 0.4), ('Q1:comenta', 'tique', 0.6)]
FORCA = {'trava': 1.7, 'carimbo': 1.35, 'trinco': 1.9}   # os sons secos têm de aparecer por cima da voz
NOMES = ['calendario', 'dc', 'globo', 'dezmil', 'monge', 'linha', 'antes', 'depois', 'presepio', 'nome', 'biblia', 'moises', 'egito', 'mes', 'povo', 'dias', 'relogio', 'igreja', 'culto', 'familia', 'velho', 'novo', 'estacoes', 'mascote', 'igrejinha']
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
em = lambda e: e if isinstance(e, str) else f'inicio+{e}'
eventos = [{'tipo': 'som', 'em': em(e), 'nota': n, 'volume': round(v * FORCA.get(n, 1), 2)} for e, n, v in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'Por que estamos em 2027?', 'estilo': 'vivo', 'poeira': False, 'fundo': -5, 'cauda': 0.03, 'legenda_blocos': 3, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
