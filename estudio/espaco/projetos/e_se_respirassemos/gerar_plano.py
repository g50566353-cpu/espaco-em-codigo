#!/usr/bin/env python3
"""Gera o plano.json de "E se a gente respirasse debaixo d'água?".

Coordenadas do mundo (as mesmas do extra.js), em metros: o mascote na origem, de frente para +z; as caixas
de um litro à direita dele (x = 1,25 e 2,35); o peixe à esquerda (x = -2,05) e depois o béquer (x = -1,45);
os sessenta cubos na areia à frente e à direita (x = 0,6 a 1,1). Quando a fala muda de lugar, o plano novo
corta no mesmo eixo (cam_de), para a câmera não gastar a fala viajando.
"""
import json
import sys

SAIDA = sys.argv[1] if len(sys.argv) > 1 else 'estudio/espaco/projetos/e_se_respirassemos/plano.json'


def cam(alvo, az, el, dist, mm=35):
    return {'alvo': [round(v, 2) for v in alvo], 'az': az, 'el': el, 'dist': dist, 'mm': mm}


INICIO = cam((0, 1.2, 0), -26, 10, 6.0)
CX = (1.8, 1.45, 0.3)

# (de, novo, heroi, câmera no fim do plano, curva, opções)
PLANOS = [
    ('inicio', 'o mascote no fundo do mar, tapando o nariz', 'mascote', cam((0, 1.15, 0), -18, 8, 5.0), 'suave', {}),
    ('A1.3', 'a câmera recua: a superfície lá em cima, a areia embaixo', 'mar', cam((0, 2.2, 0), -24, -4, 9.5), 'suave', {}),
    ('A2', 'ele solta o nariz e nada no lugar', 'mascote', cam((0, 1.3, 0), -12, 4, 5.5), 'suave', {}),
    ('A2.2', 'um punhado de bolhas sobe', 'bolhas', cam((0.1, 1.8, 0), -6, -8, 4.6), 'suave', {}),
    ('A2.3', 'de perto: tem pouco', 'mascote', cam((0, 1.3, 0), 4, 4, 4.0), 'suave', {}),
    ('B1', 'as caixas de um litro ao lado dele: a de água', 'caixaagua', cam((1.7, 1.45, 0.3), -2, 4, 6.2), 'suave', {'cam_de': cam((1.6, 1.45, 0.3), -10, 4, 6.6)}),
    ('B1.2', 'a de água tem um pontinho; a de ar, quarenta', 'caixaagua', cam(CX, 4, 4, 6.4), 'suave', {}),
    ('B1.3', 'a caixa de ar de perto', 'caixaar', cam((2.3, 1.5, 0.3), 12, 4, 4.0), 'suave', {}),
    ('B2', 'de volta à caixa de água', 'caixaagua', cam((1.35, 1.35, 0.3), -6, 6, 4.2), 'suave', {}),
    ('B2.2', 'ela afunda: a seta do peso', 'peso', cam((1.4, 0.95, 0.3), -14, 10, 4.2), 'suave', {}),
    ('B2.3', 'o peito dele acende e sobe e desce', 'peito', cam((0, 1.2, 0.1), -18, 4, 3.2), 'suave', {'cam_de': cam((0, 1.2, 0.1), -26, 4, 3.6)}),
    ('B2.4', 'o peito cansado, de frente', 'peito', cam((0, 1.25, 0.1), -2, 6, 2.9), 'suave', {}),
    ('C1', 'o peixe chega e para do lado dele', 'peixe', cam((-1.25, 1.35, 0.1), -8, 6, 6.0), 'suave', {'cam_de': cam((-1.15, 1.35, 0.1), -16, 6, 6.6)}),
    ('C1.2', 'a guelra acende', 'guelras', cam((-2.15, 1.45, 0.2), 6, 6, 2.2), 'suave', {}),
    ('C2', 'a água entra pela boca, dourada', 'fluxo', cam((-2.15, 1.45, 0.3), 0, 8, 2.6), 'suave', {}),
    ('C2.2', 'as lâminas finas atrás da tampa', 'laminas', cam((-2.25, 1.42, 0.3), 14, 4, 1.5), 'suave', {}),
    ('C2.3', 'a água sai pelo lado, azul', 'fluxo', cam((-2.0, 1.42, 0.4), -12, 10, 2.6), 'suave', {}),
    ('C2.4', 'sempre no mesmo sentido', 'fluxo', cam((-2.05, 1.42, 0.3), 2, 6, 3.0), 'suave', {}),
    ('C3', 'o peixe, o mascote e as barras', 'barras', cam((-1.25, 1.05, 0.7), -6, 6, 4.8), 'suave', {'cam_de': cam((-1.35, 1.1, 0.6), -10, 6, 5.0)}),
    ('C3.2', 'a barra do peixe sobe até 80%', 'barras', cam((-1.1, 0.95, 0.8), 4, 6, 4.4), 'suave', {}),
    ('C3.3', 'o ar vai e volta pelo nariz dele', 'peito', cam((-0.7, 1.1, 0.6), -2, 6, 4.8), 'suave', {}),
    ('C3.4', 'a barra dele para em 25%', 'barras', cam((-0.8, 1.0, 0.7), 6, 6, 4.8), 'suave', {}),
    ('D1', 'o peixe vai embora; o mascote de corpo inteiro', 'mascote', cam((0.3, 1.0, 0.3), -14, 8, 5.4), 'suave', {'cam_de': cam((0.2, 1.0, 0.3), -20, 8, 5.8)}),
    ('D1.2', 'os cubos de um litro começam a se empilhar', 'cubos', cam((0.75, 0.45, 0.6), -16, 16, 3.0), 'suave', {'cam_de': cam((0.6, 0.6, 0.5), -22, 14, 3.6)}),
    ('D1.3', 'a pilha cresce', 'cubos', cam((0.85, 0.35, 0.6), -4, 18, 2.5), 'suave', {}),
    ('D1.4', 'sessenta litros: o relógio de um minuto', 'cubos', cam((0.7, 0.6, 0.5), -20, 10, 3.6), 'suave', {}),
    ('D2', 'a água escurece em volta dele', 'mascote', cam((0, 1.2, 0), -10, 6, 4.8), 'suave', {'cam_de': cam((0.1, 1.1, 0.1), -4, 6, 4.2)}),
    ('D2.2', 'uma luz acende do lado esquerdo dele', 'mascote', cam((-0.6, 1.0, 0.2), -18, 8, 5.4), 'suave', {}),
    ('E1', 'o béquer na areia: 1966', 'bequer', cam((-1.45, 0.5, 0.55), 2, 10, 2.6), 'suave', {'cam_de': cam((-1.4, 0.55, 0.55), -8, 12, 3.0)}),
    ('E1.2', 'o camundongo desce no líquido', 'camundongo', cam((-1.45, 0.42, 0.55), 8, 6, 1.6), 'suave', {}),
    ('E1.3', 'o líquido cheio de pontinhos de oxigênio', 'bequer', cam((-1.45, 0.5, 0.55), -6, 10, 2.9), 'suave', {}),
    ('E1.4', 'ele respira lá dentro', 'camundongo', cam((-1.45, 0.38, 0.55), 10, 4, 1.4), 'suave', {}),
    ('E2', 'de volta às caixas: o litro do líquido', 'caixaliquido', cam((2.1, 1.5, 0.3), 8, 4, 4.4), 'suave', {'cam_de': cam((2.0, 1.5, 0.3), 0, 4, 4.8)}),
    ('E2.2', 'vinte pontinhos onde a água tem um', 'caixaliquido', cam(CX, 2, 4, 6.4), 'suave', {}),
    ('E2.3', 'a caixa de água', 'caixaagua', cam((1.45, 1.45, 0.3), -8, 4, 4.2), 'suave', {}),
    ('E2.4', '1996: bebês prematuros', 'bebes', cam((2.25, 1.8, 0.3), 4, 4, 4.2), 'suave', {}),
    ('E2.5', 'as duas caixas e o rótulo', 'caixaliquido', cam(CX, -4, 4, 6.6), 'suave', {}),
    ('Q1', 'ele olha para a câmera e acena', 'mascote', cam((0, 1.25, 0), 2, 4, 4.4), 'suave', {'cam_de': cam((0, 1.2, 0), -6, 4, 5.0)}),
    ('Q1.2', 'de perto', 'mascote', cam((0, 1.3, 0), -6, 6, 4.4), 'suave', {}),
    ('Q1.3', 'ele sobe nadando', 'mascote', cam((0, 2.1, 0), -18, 2, 6.4), 'suave', {}),
]

SONS = [
    ('A1:respirar', 'plim'), ('A2:pouco', 'grave'),
    ('B1:quarenta', 'plim'), ('B2:oitocentas', 'grave'), ('B2:pesada', 'impacto'), ('B2:peito', 'tique'),
    ('C1:guelras', 'plim'), ('C2:boca', 'tique'), ('C2:lado', 'tique'), ('C3:oitenta', 'plim'), ('C3:quarto', 'tique'),
    ('D1:sessenta', 'plim'), ('D1:minuto', 'tique'), ('D2:verdade', 'grave'),
    ('E1:camundongo', 'plim'), ('E1:respirou', 'tique'), ('E2:vinte', 'plim'), ('E2:prematuros', 'tique'),
    ('Q1:comenta', 'tique'),
]
TREMORES = [('B2:pesada', 0.003, 0.25)]
NOMES = ['mascote', 'mar', 'bolhas', 'caixaagua', 'caixaar', 'peso', 'peito', 'peixe', 'guelras', 'fluxo', 'laminas',
         'barras', 'cubos', 'bequer', 'camundongo', 'caixaliquido', 'bebes']

planos = []
anterior = INICIO
for de, novo, heroi, para, curva, op in PLANOS:
    op = dict(op)
    cam_de = op.pop('cam_de', None)
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}}
    if heroi:
        p['heroi'] = heroi
    p.update(op)
    planos.append(p)
    anterior = para

eventos = [{'tipo': 'som', 'em': em, 'nota': nota} for em, nota in SONS]
eventos += [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]

plano = {'titulo': "E se a gente respirasse debaixo d'água?", 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js',
         'objetos': {}, 'planos': planos, 'eventos': eventos}
with open(SAIDA, 'w', encoding='utf-8') as f:
    json.dump(plano, f, ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos -> {SAIDA}')
