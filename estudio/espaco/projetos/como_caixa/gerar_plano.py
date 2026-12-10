#!/usr/bin/env python3
"""Gera o plano.json de "Como é feita uma caixa de som".

Cada plano começa onde o anterior terminou (o "de" da câmera é o "para" do anterior), menos os cortes
no mesmo eixo de tela (cam_de). Coordenadas do mundo (as mesmas do extra.js): o alto-falante grande em
W0 = (0, -0.8, 0), eixo para +z; a câmera fica do lado +x (o lado aberto do corte), az positivo.
"""
import json
import sys

SAIDA = sys.argv[1] if len(sys.argv) > 1 else 'estudio/espaco/projetos/como_caixa/plano.json'
Y0 = -0.8


def cam(alvo, az, el, dist, mm=35):
    return {'alvo': [round(v, 2) for v in alvo], 'az': az, 'el': el, 'dist': dist, 'mm': mm}


CAIXA = (0, -0.2, -1.4)
INICIO = cam(CAIXA, 38, 12, 33)

# (de, novo, heroi, câmera no fim do plano, curva, opções)
PLANOS = [
    ('inicio', 'a caixa de som pronta, tocando, com o lado aberto', 'caixa', cam(CAIXA, 46, 11, 31), 'suave', {}),
    ('A1.2', 'a câmera chega no lado aberto e o cone de papel acende', 'cone', cam((0, Y0, -0.8), 66, 10, 12), 'suave', {}),
    ('A2.2', 'o ímã acende no fundo', 'ima', cam((0, Y0, -1.5), 74, 8, 10), 'suave', {}),
    ('A2.3', 'a bobina de cobre acende', 'bobina', cam((0, Y0, -1.3), 78, 10, 9), 'suave', {}),
    ('A2.4', 'as ondas azuis saem fortes pela frente', 'ondas', cam((0, Y0, 0.6), 58, 10, 18), 'suave', {}),
    ('A2.5', 'a fita volta: a caixa se desmonta e as peças sobem', 'pecas', cam((0, 1.0, -1.2), 48, 22, 30), 'parte', {}),
    ('B1', 'o ímã desce sozinho e pousa', 'ima', cam((0, Y0, -1.8), 56, 28, 9), 'chega', {}),
    ('B1.2', 'o ímã de perto: o anel com o furo no meio', 'ima', cam((0, Y0, -1.8), 40, 38, 8), 'suave', {}),
    ('B2', 'a bobina desce para dentro do vão do ímã', 'bobina', cam((0, Y0, -1.5), 62, 22, 8), 'suave', {}),
    ('B2.2', 'o fio de cobre enrolado, de perto', 'bobina', cam((0, Y0, -1.4), 70, 16, 5.5), 'suave', {'macro': True}),
    ('B3', 'a luva laranja (o calço) entra e centraliza a bobina', 'calco', cam((0, Y0, -1.0), 64, 18, 8), 'suave', {}),
    ('B3.2', 'o cone de papel desce e cola na bobina', 'cone', cam((0, Y0, -0.9), 58, 16, 11), 'suave', {}),
    ('B3.3', 'a borda mole de borracha fecha o cone', 'borda', cam((0, Y0, -0.6), 70, 12, 10), 'suave', {}),
    ('B3.4', 'o calço sai pela frente', 'calco', cam((0, Y0, -0.4), 62, 10, 11), 'suave', {}),
    ('C1', 'os fios aparecem atrás, saindo da bobina', 'bobina', cam((0, Y0 + 0.6, -1.7), 72, 12, 10), 'suave', {}),
    ('C1.2', 'pulsos dourados correm pelos fios até a bobina', 'corrente', cam((0, Y0 + 0.8, -2.2), 78, 14, 11), 'suave', {}),
    ('C2', 'a bobina acende: virou ímã', 'bobina', cam((0, Y0, -1.4), 84, 12, 7), 'suave', {}),
    ('C2.2', 'a seta puxa para trás e empurra para a frente', 'setas', cam((0.6, Y0, -1.1), 80, 10, 8), 'suave', {}),
    ('C2.3', 'o cone treme', 'cone', cam((0, Y0, -0.7), 86, 8, 11), 'suave', {}),
    ('C2.4', 'as ondas azuis saem empurrando o ar', 'ondas', cam((0, Y0, 0.8), 80, 8, 17), 'suave', {}),
    ('D1', 'de lado: o alto-falante solto, ondas fracas', 'cone', cam((0, Y0, -0.4), 88, 5, 19), 'suave', {}),
    ('D1.3', 'atrás aparecem as ondas vermelhas', 'cone', cam((0, Y0, -0.8), 88, 6, 20), 'suave', {}),
    ('D2', 'o som de trás, vermelho, sai pelas costas', 'tras', cam((0, Y0, -1.0), 89, 6, 19), 'suave', {}),
    ('D2.2', 'o vermelho dá a volta e apaga o azul num clarão', 'frente', cam((0, Y0, 0.2), 88, 6, 19), 'suave', {}),
    ('D3', 'as paredes da caixa chegam e fecham em volta', 'caixa', cam(CAIXA, 60, 14, 31), 'suave', {}),
    ('D3.3', 'lá dentro, o som de trás fica preso e apaga', 'caixa', cam(CAIXA, 72, 10, 28), 'suave', {}),
    ('D4', 'o furo embaixo acende', 'furo', cam((0, -3.0, -0.8), 54, 10, 10), 'suave', {'cam_de': cam((0, -2.6, -1.0), 58, 12, 12)}),
    ('D4.2', 'um pulso vermelho desce, passa pelo duto e sai azul', 'furo', cam((0, -2.6, -1.0), 70, 8, 11), 'suave', {}),
    ('D4.3', 'as ondas da frente crescem: reforçou o grave', 'frente', cam((0, -1.6, 0.4), 46, 10, 30), 'suave', {}),
    ('E1', 'o tweeter desce em cima', 'tweeter', cam((0, 2.4, -0.4), 40, 14, 8), 'suave', {'cam_de': cam((0, 2.2, -0.4), 44, 16, 10)}),
    ('E1.2', 'anéis dourados finos e rápidos', 'tweeter', cam((0, 2.4, 0.2), 36, 12, 6.5), 'suave', {}),
    ('E1.4', 'o tweeter faz os agudos', 'tweeter', cam((0, 2.2, 0.2), 30, 10, 9), 'suave', {}),
    ('E2', 'o cone de papel de novo', 'cone', cam((0, Y0, -0.5), 24, 6, 12), 'suave', {'cam_de': cam((0, Y0, -0.5), 30, 8, 14)}),
    ('E2.3', 'o cone ganha um tom antigo e um anel dourado', 'ano', cam((0, Y0, -0.3), 18, 4, 11), 'suave', {}),
    ('Q1', 'a caixa inteira, pronta', 'caixa', cam(CAIXA, 30, 10, 32), 'suave', {}),
    ('Q1.2', 'o grande solta ondas azuis largas', 'grave', cam((0, Y0, 0.5), 34, 8, 17), 'suave', {}),
    ('Q1.3', 'o pequeno solta anéis dourados rápidos', 'agudo', cam((0, 2.4, 0.2), 36, 10, 9), 'suave', {}),
    ('Q1.4', 'a câmera recua e segue andando, a caixa tocando', 'caixa', cam(CAIXA, 22, 9, 34), 'suave', {}),
]

SONS = [
    ('A1:papel', 'plim'), ('A2:ima', 'tique'), ('A2:musica', 'grave'),
    ('B1:ima', 'impacto'), ('B2:bobina', 'tique'), ('B3:calco', 'tique'), ('B3:cone', 'impacto'), ('B3:sai', 'tique'),
    ('C1:eletricidade', 'plim'), ('C2:treme', 'grave'),
    ('D1:grave', 'tique'), ('D2:anula', 'impacto'), ('D3:caixa', 'grave'), ('D4:reforca', 'grave'),
    ('E1:vinte', 'plim'), ('E2:cem', 'plim'), ('Q1:grave', 'grave'), ('Q1:agudo', 'plim'), ('Q1:comenta', 'tique'),
]
TREMORES = [('B1:ima', 0.004, 0.25), ('B3:cone', 0.004, 0.25), ('D2:anula', 0.006, 0.3), ('D4:reforca', 0.005, 0.4)]
NOMES = ['caixa', 'cone', 'ima', 'bobina', 'ondas', 'pecas', 'calco', 'borda', 'corrente', 'setas', 'tras', 'frente',
         'furo', 'tweeter', 'ano', 'grave', 'agudo']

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

eventos = [{'tipo': 'som', 'em': em, 'nota': nota} for em, nota in SONS[:3]]
eventos.append({'tipo': 'rebobinar', 'em': 'A2:volta', 'ate': 'B1'})
eventos += [{'tipo': 'som', 'em': em, 'nota': nota} for em, nota in SONS[3:]]
eventos += [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]

plano = {'titulo': 'Como é feita uma caixa de som', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js',
         'objetos': {}, 'planos': planos, 'eventos': eventos}
with open(SAIDA, 'w', encoding='utf-8') as f:
    json.dump(plano, f, ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos -> {SAIDA}')
