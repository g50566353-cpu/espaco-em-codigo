#!/usr/bin/env python3
"""Gera o plano.json de "A origem do Natal" (câmera, sons e nomes).

Coordenadas do mundo, em metros: uma praça só, a câmera fica do lado +z. O calendário e Roma ficam à esquerda,
o estábulo no centro, a árvore e a casa da janela à direita. Os cortes de lugar são `cam_de`.
"""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28):
    return {'alvo': [round(x, 2), y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
TUDO = cam(0.45, 2.5, 0, 0, 6, 20.5)
INICIO = cam(0.45, 2.4, 0, 5, 5, 18.2)
# (quando, o que há de novo, herói, para onde a câmera vai, opções: cam_de = corte)
PLANOS = [
    ('inicio', 'o Natal completo', 'natal', cam(0.45, 2.45, 0, 2, 6, 19.4), {}),
    ('A1.2', 'a árvore some', 'arvore', cam(0.5, 2.5, 0, 0, 6, 19.6), {}),
    ('A1.3', 'o Papai Noel some', 'noel', cam(0.4, 2.4, 0, -2, 6, 19.0), {}),
    ('A1.4', 'o calendário some', 'calendario', cam(0.2, 2.4, 0, -3, 6, 18.6), {}),
    ('A2', 'a praça vazia', 'mascote', cam(-0.4, 1.6, 1.6, 0, 6, 11.5), {}),
    ('B1', 'a estrela chega ao estábulo', 'estrela', cam(-0.3, 3.0, -1, 2, 4, 14.4), {'cam_de': cam(-0.6, 3.4, -1, 8, 3, 15.0)}),
    ('B1.3', 'o menino na manjedoura', 'jesus', cam(0, 1.7, -1, 0, 8, 9.6), {}),
    ('B1.4', 'Belém', 'estabulo', cam(0, 2.6, -1, -3, 7, 13.0), {}),
    ('B2', 'a Bíblia aberta', 'biblia', cam(-0.2, 2.1, 1, 3, 7, 10.6), {}),
    ('C1', 'o calendário sem dia', 'calendario', cam(-4.6, 2.8, -0.8, -4, 6, 14.2), {'cam_de': cam(-3.9, 2.4, -0.4, 4, 7, 12.6)}),
    ('C1.3', 'Roma', 'roma', cam(-5.4, 3.0, -1.8, -4, 6, 17.6), {}),
    ('C2', 'a página vira: 25', 'calendario', cam(-3.55, 2.5, 0, 2, 5, 11.0), {'curva': 'chega'}),
    ('C3', 'o Sol nasce atrás do templo', 'sol', cam(-5.7, 4.3, -2.6, -4, 2, 18.0), {'curva': 'chega'}),
    ('C4', 'o calendário volta para março', 'calendario', cam(-3.5, 2.9, 0, 3, 5, 11.6), {'curva': 'chega'}),
    ('C4.2', 'nove meses passam', 'calendario', cam(-3.5, 3.0, 0, 0, 4, 11.2), {}),
    ('D1', 'a casa e o bispo', 'nicolau', cam(7.9, 2.5, 0, -2, 6, 14.6), {'cam_de': cam(7.5, 2.4, 0, -9, 7, 13.6)}),
    ('D1.3', 'o ouro voa', 'ouro', cam(7.8, 2.3, 0, 2, 5, 13.8), {}),
    ('D2', 'ele olha para a gente', 'nicolau', cam(6.6, 1.7, 1, 0, 4, 9.8), {'curva': 'chega'}),
    ('E1', 'o ano 1223', 'ano', cam(0, 3.1, -0.8, 3, 6, 14.0), {'cam_de': cam(0.4, 3.3, -0.8, 9, 7, 14.8)}),
    ('E1.2', 'Francisco', 'francisco', cam(-0.15, 2.3, -0.4, 4, 6, 14.0), {}),
    ('E1.3', 'o presépio vivo', 'estabulo', cam(0, 2.5, -0.8, -2, 7, 14.0), {}),
    ('E2', 'a árvore cresce', 'arvore', cam(3.9, 3.5, -1.4, 0, 3, 17.0), {'cam_de': cam(3.2, 3.2, -1.4, 7, 4, 15.4)}),
    ('E2.3', 'as maçãs', 'macas', cam(3.7, 3.4, -1.4, -5, 3, 15.8), {}),
    ('F1', 'Nicolau de novo', 'nicolau', cam(6.9, 2.4, 0, 2, 5, 14.0), {'cam_de': cam(7.0, 2.1, 0.4, 7, 6, 12.6)}),
    ('F1.3', 'vira Sinterklaas', 'sinter', cam(7.0, 2.1, 0.4, 0, 5, 13.2), {}),
    ('F2', 'a placa muda', 'noel', cam(6.8, 2.0, 0.6, -2, 5, 12.6), {}),
    ('F2.2', 'vira Papai Noel', 'noel', cam(6.9, 1.8, 0.8, 0, 5, 12.0), {}),
    ('F3', 'a roupa vermelha', 'noel', cam(7.0, 1.7, 0.8, 3, 4, 11.4), {}),
    ('F3.2', 'o refrigerante', 'refri', cam(7.3, 1.9, 0.8, 0, 4, 12.0), {}),
    ('F3.4', 'o quadro antigo', 'quadro', cam(7.75, 2.5, 0.8, -2, 4, 14.4), {}),
    ('Q1', 'o Natal completo de volta', 'mascote', cam(0.45, 2.4, 0, 0, 6, 18.6), {'cam_de': cam(0.2, 2.2, 0, -7, 7, 16.8)}),
    ('Q1.2', 'a árvore', 'arvore', cam(0.7, 2.6, 0, 3, 6, 19.0), {}),
    ('Q1.3', 'o presépio', 'estabulo', cam(0.4, 2.4, 0, 0, 6, 18.4), {}),
    ('Q1.4', 'ele acena', 'mascote', cam(0.45, 2.5, 0, -2, 6, 19.6), {}),
]
SONS = [('A1.2', 'tique'), ('A1.3', 'tique'), ('A1:data', 'tique'), ('A2:tudo', 'grave'), ('B1:nascimento', 'plim'), ('B1:jesus', 'plim'), ('B2:dia', 'tique'), ('C1:trezentos', 'plim'), ('C1:roma', 'grave'), ('C2:vinte', 'impacto'), ('C3:sol', 'plim'), ('C4:nove', 'tique'),
        ('D1:bispo', 'plim'), ('D1:ouro', 'tique'), ('D1:janela', 'tique'), ('D2', 'plim'), ('E1:mil', 'grave'), ('E1:francisco', 'plim'), ('E1:boi', 'tique'), ('E1:burro', 'tique'), ('E2:arvore', 'plim'), ('E2:macas', 'plim'),
        ('F1:holanda', 'tique'), ('F1:virou', 'plim'), ('F2', 'tique'), ('F2:santa', 'plim'), ('F2:nosso', 'plim'), ('F3:refrigerante', 'tique'), ('F3:mais', 'impacto'), ('Q1', 'plim'), ('Q1:arvore', 'tique'), ('Q1:presepio', 'tique')]
TREMORES = [('C2:vinte', 0.002, 0.2)]
NOMES = ['natal', 'arvore', 'noel', 'calendario', 'mascote', 'estrela', 'jesus', 'estabulo', 'biblia', 'ano', 'roma', 'sol', 'conta', 'nicolau', 'ouro', 'janela', 'francisco', 'boi', 'burro', 'placa', 'macas', 'sinter', 'refri', 'quadro']
planos, anterior = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
eventos = [{'tipo': 'som', 'em': em, 'nota': n} for em, n in SONS] + [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'A origem do Natal', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos')
