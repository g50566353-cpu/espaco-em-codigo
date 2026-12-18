#!/usr/bin/env python3
"""Gera o plano.json de "E se a gente voasse?".

Coordenadas do mundo (as mesmas do extra.js), em metros: o mascote na origem, de frente para +z; a falésia
em x = 8 e o mar a leste (+x). A câmera fica do lado de -x (az negativo) quando o mar deve aparecer atrás.
Nos trechos em que a câmera segue o avião, a subida e o voo (C2.2 a C3, D1 a D2, E2.5 e Q1), o extra.js
refaz a câmera; aqui esses planos só levam a posição aproximada e "borrao": false.
"""
import json
import sys

SAIDA = sys.argv[1] if len(sys.argv) > 1 else 'estudio/espaco/projetos/e_se_voassemos/plano.json'


def cam(alvo, az, el, dist, mm=35):
    return {'alvo': [round(v, 2) for v in alvo], 'az': az, 'el': el, 'dist': dist, 'mm': mm}


INICIO = cam((0.6, 1.0, 0), -40, 16, 8.5)
SEGUE = {'borrao': False}

# (de, novo, heroi, câmera no fim do plano, curva, opções)
PLANOS = [
    ('inicio', 'o mascote no morro, na beira do mar, pergunta', 'mascote', cam((0.5, 1.0, 0), -36, 15, 8.0), 'suave', {}),
    ('A1.3', 'ele bate os braços', 'bracos', cam((0.3, 1.1, 0), -28, 8, 7.0), 'suave', {}),
    ('A2', 'ele pula batendo os braços, o mar atrás', 'mascote', cam((1.0, 1.0, 0), -46, 12, 10), 'suave', {}),
    ('A2.2', 'os braços caem', 'mascote', cam((0.3, 1.05, 0), -30, 8, 6.5), 'suave', {}),
    ('A2.3', 'o peito acende vermelho', 'peito', cam((0, 1.05, 0.1), -14, 4, 3.8), 'suave', {}),
    ('B1', 'a gaivota chega e para no ar do lado dele', 'passaro', cam((0.7, 1.45, 0.25), -16, 10, 7.2), 'suave', {}),
    ('B1.2', 'o músculo do peito da gaivota acende em dourado', 'musculo', cam((1.25, 1.85, 0.45), 4, 14, 3.4), 'suave', {}),
    ('B1.3', 'o rótulo: um décimo do corpo', 'musculo', cam((1.25, 1.95, 0.45), 10, 12, 4.0), 'suave', {}),
    ('B2', 'a faixa pequena no peito dele, ao lado da gaivota', 'peito', cam((0.6, 1.3, 0.2), -2, 6, 6.6), 'suave', {'cam_de': cam((0.6, 1.3, 0.2), -8, 7, 7.0)}),
    ('B2.2', 'ele bate os braços com força', 'bracos', cam((0.2, 1.1, 0), -30, 8, 8), 'suave', {}),
    ('B2.3', 'pula e cai, a poeira sobe', 'mascote', cam((0.2, 0.7, 0), -40, 4, 7.5), 'suave', {}),
    ('C1', 'as pernas acendem em dourado', 'pernas', cam((0, 0.5, 0), -20, 8, 5.0), 'suave', {}),
    ('C1.2', 'ele marcha no lugar', 'pernas', cam((0, 0.5, 0), 12, 6, 4.6), 'suave', {}),
    ('C2', 'o avião a pedal no morro, 1979', 'aviao', cam((-3, 3, 0), 32, 26, 30), 'suave', {'cam_de': cam((-3, 3, 0), 26, 22, 33)}),
    ('C2.2', 'o avião sai do morro e desce sobre o mar', 'mar', cam((-1, 1.6, 0), -50, 20, 26), 'suave', SEGUE),
    ('C2.3', 'a falésia da Inglaterra embaixo, a França no horizonte', 'mar', cam((11, -2.4, 0), -80, 8, 24), 'suave', SEGUE),
    ('C2.4', 'ele pedala, a hélice gira', 'aviao', cam((30, -2.9, 0), 22, 6, 6.2), 'suave', SEGUE),
    ('C3', 'a asa inteira, de cima', 'asas', cam((45, -1.5, 0), 34, 36, 36), 'suave', SEGUE),
    ('C3.2', 'a régua dourada: trinta metros', 'regua', cam((57, -1.3, 0), 30, 40, 40), 'suave', SEGUE),
    ('C3.3', 'o avião todo sobre o mar', 'aviao', cam((66, -2.1, 0), 52, 16, 19), 'suave', SEGUE),
    ('C3.4', 'o rótulo: 32 kg', 'peso', cam((72, -2.1, 0), 62, 10, 12.5), 'suave', SEGUE),
    ('D1', 'ele sobe do morro ao lado da régua dourada', 'mascote', cam((0, 0.9, 0), 18, 6, 6.5), 'suave', {**SEGUE, 'cam_de': cam((0, 0.9, 0), 18, 6, 6.5)}),
    ('D1.2', 'a marca de 1 km passa', 'altura', cam((0, 4.9, 0), 30, 2, 8.5), 'suave', SEGUE),
    ('D1.3', 'a temperatura cai', 'termometro', cam((0, 7.3, 0), 22, 0, 6.5), 'suave', SEGUE),
    ('D1.4', 'o rótulo: menos 6 graus a cada km', 'termometro', cam((0, 10.5, 0), 32, -2, 8.5), 'suave', SEGUE),
    ('D2', 'o jato passa atrás dele', 'jato', cam((0, 37, 0), 30, -6, 34), 'suave', SEGUE),
    ('D2.2', 'gelo nele: menos 50 graus', 'frio', cam((0, 40.9, 0), 18, 4, 4.8), 'suave', SEGUE),
    ('D2.3', 'poucos pontinhos de ar em volta', 'frio', cam((0, 40.9, 0), 28, 6, 5.6), 'suave', SEGUE),
    ('D2.4', 'ele abre a boca e não respira', 'mascote', cam((0, 41.1, 0), 12, 3, 3.9), 'suave', SEGUE),
    ('E1', 'de volta ao morro', 'mascote', cam((0.5, 1.0, 0), -36, 8, 8.5), 'suave', {'cam_de': cam((0.5, 1.0, 0), -30, 7, 7.5)}),
    ('E1.2', 'o morro e o mar inteiros', 'mascote', cam((2.5, 1.8, 0), -44, 8, 16), 'suave', {}),
    ('E1.3', 'o mundo vira Titã: céu laranja, lago escuro', 'tita', cam((3, 2.5, -1), -46, 10, 20), 'suave', {}),
    ('E1.4', 'Saturno em miniatura, com Titã em volta', 'saturno', cam((2.0, 3.4, -1.7), -16, -2, 14), 'suave', {}),
    ('E2', 'duas caixas de ar: a da Terra e a do Titã', 'ar', cam((0.1, 1.1, 0.3), -6, 8, 10), 'suave', {}),
    ('E2.2', 'a do Titã tem quatro vezes mais ar', 'ar', cam((1.45, 1.1, 0.3), 6, 6, 5.0), 'suave', {}),
    ('E2.3', 'a seta do peso encolhe para um sétimo', 'peso2', cam((0.35, 0.95, 0.2), -8, 6, 6.4), 'suave', {'cam_de': cam((0.35, 0.95, 0.2), -14, 6, 6.8)}),
    ('E2.4', 'asas presas nos braços', 'asasbraco', cam((0, 1.4, 0), -4, 8, 7.2), 'suave', {}),
    ('E2.5', 'ele bate as asas e sai do chão', 'mascote', cam((0, 2.0, 0.4), 24, 8, 7), 'suave', SEGUE),
    ('Q1', 'ele para no ar, de frente', 'mascote', cam((0, 3.3, 0.6), 4, 4, 5.2), 'suave', SEGUE),
    ('Q1.3', 'ele sai voando em volta', 'mascote', cam((0, 3.3, -1), -18, 10, 8.5), 'suave', SEGUE),
]

SONS = [
    ('A1:voar', 'plim'), ('A2:problema', 'grave'), ('A2:peito', 'tique'),
    ('B1:musculo', 'plim'), ('B1:decimo', 'tique'), ('B2:bate', 'tique'), ('B2:chao', 'impacto'),
    ('C1:pernas', 'plim'), ('C2:mil', 'plim'), ('C2:pedalando', 'tique'), ('C3:trinta', 'tique'), ('C3:quilos', 'plim'),
    ('D1:esfria', 'tique'), ('D1:seis', 'plim'), ('D2:cinquenta', 'grave'), ('D2:respirar', 'tique'),
    ('E1:tita', 'impacto'), ('E1:saturno', 'plim'), ('E2:denso', 'plim'), ('E2:setimo', 'tique'), ('E2:voar', 'plim'),
    ('Q1:comenta', 'tique'),
]
TREMORES = [('B2:chao', 0.004, 0.25), ('E1:tita', 0.004, 0.3)]
NOMES = ['mascote', 'bracos', 'peito', 'passaro', 'musculo', 'pernas', 'aviao', 'mar', 'asas', 'regua', 'peso', 'altura',
         'termometro', 'jato', 'frio', 'tita', 'saturno', 'ar', 'peso2', 'asasbraco']

planos = []
anterior = INICIO
for de, novo, heroi, para, curva, op in PLANOS:
    op = dict(op)
    cam_de = op.pop('cam_de', None)
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.46, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}}
    if heroi:
        p['heroi'] = heroi
    p.update(op)
    planos.append(p)
    anterior = para

eventos = [{'tipo': 'som', 'em': em, 'nota': nota} for em, nota in SONS]
eventos += [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]

plano = {'titulo': 'E se a gente voasse?', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js',
         'objetos': {}, 'planos': planos, 'eventos': eventos}
with open(SAIDA, 'w', encoding='utf-8') as f:
    json.dump(plano, f, ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos -> {SAIDA}')
