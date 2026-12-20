#!/usr/bin/env python3
"""Gera o plano.json de "Como se faz um chão de vidro no ar".

Coordenadas do mundo (as mesmas do extra.js), em metros: a borda do penhasco em x = 0, a terra em x < 0
(topo em y = 0), a viga saindo para +x (35 m) e o rio lá embaixo (y = -150). A câmera fica do lado +z.
"""
import json, sys
SAIDA = sys.argv[1] if len(sys.argv) > 1 else 'estudio/espaco/projetos/mirante_vidro/plano.json'

def cam(alvo, az, el, dist, mm=28):
    return {'alvo': [round(v, 2) for v in alvo], 'az': az, 'el': el, 'dist': dist, 'mm': mm}

INICIO = cam((16, 2, 0), 24, 12, 64)
CARIMBO = cam((8, 5, 6), 2, 5, 52)
PLANOS = [
    ('inicio', 'o mirante pronto, com gente em cima', 'mirante', cam((16, 1, 0), 20, 26, 62), {}),
    ('A1.2', 'a linha dourada desce até o rio: 360 m', 'altura', cam((34, -62, 0), 10, 3, 250), {}),
    ('A1.3', 'o rio lá embaixo', 'rio', cam((30, -110, 0), 14, 24, 150), {}),
    ('A2', 'o mirante some; a Tainá chega', 'taina', cam((-7, 2, -7), 14, 8, 26), {'cam_de': cam((-4, 4, -4), 28, 10, 40)}),
    ('B1', 'a viga sai da terra para o vazio', 'viga', cam((6, 0, 0), 6, 14, 82), {}),
    ('B1.2', 'o penhasco embaixo da viga', 'penhasco', cam((4, -14, 0), -8, 6, 100), {}),
    ('B2', 'a viga solta', 'viga', cam((10, 0, 0), 12, 10, 84), {}),
    ('B2.2', 'a viga tomba', 'viga', cam((12, -10, 0), 8, 4, 96), {}),
    ('B2.3', 'REPROVADO', 'carimbo', cam((14, 4, 6), 0, 4, 56), {}),
    ('B3', 'a parte de trás da viga, na terra', 'viga', cam((-12, -2, 0), -10, 8, 64), {}),
    ('B3.2', 'a rocha fica transparente: as barras descem', 'ancora', cam((-16, -9, 3), -2, 4, 72), {}),
    ('B3.3', 'o concreto enche os furos', 'ancora', cam((-15, -10, 3), 6, 2, 66), {}),
    ('C1', 'as placas de vidro de janela', 'vidro', cam((10, 2, 0), 24, 22, 48), {}),
    ('C1.2', 'o mascote vai pisar', 'vidro', cam((2, 2.5, 0), 28, 18, 32), {}),
    ('C1.3', 'a placa estoura', 'vidro', cam((2, 1, 0), 18, 8, 32), {}),
    ('C1.4', 'REPROVADO', 'carimbo', cam((6, 5, 6), 0, 5, 46), {}),
    ('C2', 'a placa entra no forno', 'forno', cam((-30, 4, 0), 12, 10, 42), {'cam_de': cam((-26, 6, 0), 20, 14, 50)}),
    ('C2.2', 'o forno a 620 graus', 'forno', cam((-30, 7, 2), 0, 6, 38), {}),
    ('C2.3', 'os jatos de ar', 'ar', cam((-18, 5, 0), -10, 8, 34), {}),
    ('C3', 'o corte: a casca apertada', 'casca', cam((-16, 8, 6), 0, 4, 32), {}),
    ('C3.2', 'quatro vezes mais forte', 'vidro', cam((-16, 9.5, 6), 6, 4, 34), {}),
    ('C4', 'a placa temperada na viga racha', 'vidro', cam((2.5, 2, 0), 30, 40, 26), {}),
    ('C4.2', 'vira caquinhos', 'cacos', cam((3, -2, 0), 12, 8, 34), {}),
    ('C4.3', 'REPROVADO', 'carimbo', cam((5, 5, 6), 0, 5, 46), {}),
    ('D1', 'as camadas de vidro e plástico', 'camadas', cam((2.5, 5, 0), 24, 14, 30), {}),
    ('D1.2', 'elas se juntam', 'plastico', cam((2.5, 3, 0), 8, 6, 24), {}),
    ('D1.3', 'a de cima racha', 'camadas', cam((2.5, 3, 0), 28, 30, 26), {}),
    ('D1.4', 'o mascote sobe e ela segura', 'camadas', cam((1, 3, 0), 20, 12, 30), {}),
    ('D2', 'gente andando no mirante', 'gente', cam((16, 3, 0), 24, 16, 64), {}),
    ('D2.2', 'tudo balança', 'balanco', cam((20, -2, 0), 10, 4, 76), {}),
    ('D3', 'os blocos nas molas embaixo da ponta', 'amortecedor', cam((28, -5, 0), 12, -4, 40), {}),
    ('D3.2', 'balançam ao contrário', 'amortecedor', cam((28, -4, 0), -6, 0, 38), {}),
    ('D3.3', 'três no Grand Canyon', 'amortecedor', cam((28, -6, 0), 14, 4, 46), {}),
    ('D3.4', 'doze toneladas cada', 'amortecedor', cam((28, -9, 4), 0, 2, 48), {}),
    ('E1', 'APROVADO', 'carimbo', cam((18, 4, 0), 14, 12, 84), {'cam_de': cam((20, 4, 0), 18, 14, 92)}),
    ('Q1', 'o mascote na ponta', 'mascote', cam((30, 3.5, 0), 16, 12, 17), {'cam_de': cam((28, 4, 0), 24, 16, 24)}),
    ('Q1.2', 'olhando para baixo, pelo vidro', 'mascote', cam((30, 2, 0), 20, 82, 34), {'cam_de': cam((30, 2, 0), 20, 72, 32)}),
    ('Q1.3', 'ele acena', 'mascote', cam((30, 4, 0), 4, 8, 17), {'cam_de': cam((30, 4, 0), 14, 10, 20)}),
]
SONS = [('A1:trezentos', 'plim'), ('A2:construir', 'tique'), ('B1:trinta', 'plim'), ('B2:tomba', 'grave'),
        ('B2:reprovado', 'impacto'), ('B3:rocha', 'tique'), ('C1:estoura', 'grave'), ('C1:reprovado', 'impacto'),
        ('C2:seiscentos', 'plim'), ('C3:quatro', 'plim'), ('C4:caquinhos', 'grave'), ('C4:reprovado', 'impacto'),
        ('D1:plastico', 'tique'), ('D2:balancar', 'grave'), ('D3:contrario', 'tique'), ('D3:doze', 'plim'),
        ('E1:aprovado', 'plim'), ('Q1:comenta', 'tique')]
TREMORES = [('B2:tomba', 0.003, 0.3), ('C1:estoura', 0.003, 0.25), ('C4:caquinhos', 0.003, 0.25)]
NOMES = ['mirante', 'altura', 'rio', 'taina', 'viga', 'penhasco', 'carimbo', 'ancora', 'rocha', 'vidro', 'mascote',
         'forno', 'ar', 'casca', 'cacos', 'camadas', 'plastico', 'gente', 'balanco', 'amortecedor', 'vale']

planos, anterior = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None)
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': 'suave'}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
eventos = [{'tipo': 'som', 'em': em, 'nota': n} for em, n in SONS]
eventos += [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
plano = {'titulo': 'Como se faz um chão de vidro no ar', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js',
         'objetos': {}, 'planos': planos, 'eventos': eventos}
json.dump(plano, open(SAIDA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos -> {SAIDA}')
