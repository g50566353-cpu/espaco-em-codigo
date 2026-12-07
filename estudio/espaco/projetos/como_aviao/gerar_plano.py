#!/usr/bin/env python3
"""Gera o plano.json de "Como é feito um avião".

Cada plano começa onde o anterior terminou: o "de" da câmera de um plano é o "para" do anterior.
Coordenadas do mundo (as mesmas do extra.js): x ao longo da linha (o avião anda para +x), y para cima,
z para o lado da câmera. Estações: trem e corpo em x 0, cauda em 40, teste do ar em 80, motores em 120,
arco de pintura em 180, cabeceira em 235.
"""
import json
import sys

SAIDA = sys.argv[1] if len(sys.argv) > 1 else 'estudio/espaco/projetos/como_aviao/plano.json'


def cam(alvo, az, el, dist, mm):
    return {'alvo': [round(v, 2) for v in alvo], 'az': az, 'el': el, 'dist': dist, 'mm': mm}


INICIO = cam((234, 4.6, 0), 50, 8, 78, 30)
SEGUE = cam((234, 4.5, 0), 52, 9, 80, 30)   # a mesma chave em que a câmera que segue o avião começa

# (de, novo, heroi, câmera no fim do plano, curva, opções)
PLANOS = [
    # o gancho: o avião pronto na cabeceira, a explosão das peças e os rebites
    ('inicio', 'o avião pronto, parado na cabeceira da pista, de noite', 'aviao', cam((234, 5.0, 0), 46, 10, 84, 30), 'suave', {}),
    ('A1.3', 'o avião se desmonta: as peças grandes e milhares de pecinhas voam', 'pecas', cam((234, 6.0, 0), 36, 14, 130, 28), 'meio', {}),
    ('A2', 'as peças paradas no ar em volta do avião', 'pecas', cam((234, 6.0, 0), 32, 17, 116, 28), 'suave', {}),
    ('A2.2', 'milhares de pontos de prata brilham: os rebites', 'rebites', cam((234, 6.0, 0), 30, 19, 102, 28), 'suave', {}),
    ('A3', 'as peças voltam para o lugar e o avião se fecha', 'aviao', cam((234, 5.0, 0), 42, 11, 84, 30), 'suave', {}),
    ('A3.2', 'o avião inteiro de novo, a câmera chega perto', 'aviao', cam((234, 4.8, 0), 48, 9, 80, 30), 'suave', {}),
    # a fita volta: a fábrica inteira se desmonta ao contrário, vista do alto
    ('A3:volta', 'a fita volta: a câmera sobe e a linha inteira corre para trás', None, cam((95, 0, 0), 84, 50, 270, 24), 'parte', {}),
    ('A3:volta+1.14', 'do alto, a câmera desce até o começo da linha, onde o trem chega', None, cam((-150, 4, 0), 58, 9, 92, 32), 'chega', {}),
    # o corpo chega de trem
    ('B1', 'o corpo do avião, sem asas, chega deitado num vagão de trem', 'corpo', cam((-106, 4, 0), 54, 10, 80, 30), 'meio', {}),
    ('B1.2', 'o trem anda pelo trilho até a fábrica', 'trem', cam((-62, 4, 0), 52, 10, 76, 30), 'meio', {}),
    ('B1.3', 'o vagão com o corpo comprido chega perto', 'trem', cam((-28, 4.2, 0), 52, 11, 74, 30), 'meio', {}),
    ('B1.4', 'uma linha dourada risca o trilho para trás até sumir: três mil quilômetros', 'trem', cam((-70, 2, 0), 84, 7, 100, 26), 'suave', {}),
    ('B1.5', 'o trem para embaixo da primeira estação', 'trem', cam((-50, 2.5, 0), 80, 8, 92, 26), 'suave', {'veu': True}),
    # por dentro: canos e fios
    ('B2', 'a parede do corpo some e dá para ver o vazio por dentro', 'corpo', cam((4, 3.8, 0), 40, 40, 40, 24), 'suave', {'macro': True}),
    ('B2.2', 'os canos aparecem do nariz para a cauda', 'canos', cam((3, 3.6, 0), 46, 44, 38, 24), 'suave', {'macro': True}),
    ('B2.3', 'os fios dourados correm pela parede como veias', 'fios', cam((1, 3.6, 0), 50, 46, 38, 24), 'suave', {'macro': True}),
    ('B2.4', 'cinquenta e oito quilômetros de fio, do nariz até a cauda', 'fios', cam((0, 3.8, 0), 44, 42, 44, 24), 'suave', {'macro': True}),
    # o guindaste, as asas e as rodas
    ('C1', 'a parede fecha e o guindaste desce o gancho', 'guindaste', cam((0, 10, 0), 34, 6, 66, 24), 'suave', {}),
    ('C1.2', 'o guindaste levanta o corpo do vagão e o trem vai embora', 'guindaste', cam((0, 11, 0), 30, 4, 70, 24), 'suave', {}),
    ('C1.3', 'as asas chegam pelos lados em carrinhos e encaixam no corpo', 'asas', cam((0, 8, 0), 72, 18, 80, 24), 'suave', {}),
    ('C1.4', 'as rodas descem e o avião é posto no chão', 'rodas', cam((0, 4.5, 0), 60, 6, 60, 24), 'suave', {}),
    # a asa é o tanque
    ('C2', 'a asa de perto, vista de cima', 'asas', cam((-1, 3, 8), 50, 30, 30, 24), 'suave', {'macro': True}),
    ('C2.3', 'a asa fica transparente e se enche de combustível, da raiz até a ponta', 'tanque', cam((-1.5, 3, 9.5), 56, 32, 30, 24), 'suave', {'macro': True}),
    ('C2.4', 'o avião sai andando com o tanque cheio', 'tanque', cam((22, 4, 4), 42, 20, 48, 24), 'suave', {'macro': True}),
    # a cauda
    ('D1', 'o guindaste traz a cauda pendurada e encaixa em cima', 'cauda', cam((26, 14, 0), 34, 4, 70, 26), 'chega', {}),
    # o teste do ar
    ('D2', 'o avião anda até o teste do ar', 'aviao', cam((78, 5, 0), 44, 14, 80, 28), 'suave', {}),
    ('D2.2', 'uma mangueira enche o avião de ar e anéis azuis correm pelo corpo', 'aviao', cam((80, 5, 0), 40, 12, 76, 28), 'suave', {}),
    ('D2.3', 'o corpo estufa e uma barra dourada sobe: a altura de sempre', 'ar', cam((88, 12, -2), 40, 12, 100, 28), 'suave', {}),
    ('D2.5', 'a barra sobe até o dobro da altura', 'ar', cam((90, 15, -2), 38, 10, 108, 28), 'suave', {}),
    ('D2.6', 'o avião todo estufado, no dobro da altura', 'ar', cam((86, 9, 0), 42, 12, 95, 28), 'suave', {}),
    ('D2.7', 'um pontinho de luz corre pela emenda procurando vazamento', 'ar', cam((79, 5, 1.6), 30, 10, 26, 24), 'suave', {'macro': True}),
    ('D2:vazamento', 'achou: um vazamento soprando ar', 'ar', cam((92, 5, 1.6), 36, 10, 32, 24), 'suave', {'macro': True, 'veu': True}),
    # os motores
    ('D3', 'o avião anda até os motores, que esperam em carrinhos', 'motores', cam((118, 3, 10), 58, 14, 56, 28), 'suave', {'cam_de': cam((113, 3, 10), 56, 15, 62, 28)}),
    ('D3.2', 'os carrinhos levam os motores para baixo da asa', 'motores', cam((124, 2.5, 9), 60, 12, 42, 28), 'suave', {}),
    ('D3.3', 'os motores sobem e travam embaixo da asa: entram por último', 'motores', cam((125, 2.5, 6), 62, 10, 36, 28), 'suave', {}),
    # duas semanas
    ('D4', 'o avião completo, ainda sem pintura, sai da estação', 'aviao', cam((128, 5, 4), 50, 22, 92, 24), 'suave', {}),
    ('D4.2', 'catorze luzes no chão: cada uma é um dia', 'semanas', cam((110, 2, 21), 40, 40, 98, 24), 'suave', {}),
    ('D4.3', 'treze luzes acesas: menos de duas semanas', 'semanas', cam((114, 2, 20), 36, 47, 106, 24), 'suave', {}),
    # a pintura
    ('E1', 'o avião verde entra no arco de pintura', 'pintura', cam((176, 7, 0), 50, 14, 74, 28), 'suave', {'cam_de': cam((158, 6, 0), 50, 16, 100, 28)}),
    ('E1.2', 'jatos de tinta pintam o avião do nariz para a cauda', 'tinta', cam((182, 6, 0), 46, 12, 68, 28), 'suave', {}),
    ('E1.3', 'o avião sai do arco branco e azul', 'tinta', cam((196, 5, 0), 48, 12, 76, 28), 'suave', {}),
    # o primeiro voo
    ('E2', 'o avião pronto anda até a cabeceira da pista', 'aviao', cam((226, 4.6, 0), 50, 10, 80, 30), 'suave', {'veu': True}),
    ('E2.2', 'o avião para na pista, igual ao primeiro quadro', 'aviao', SEGUE, 'suave', {}),
    ('E2.3', 'o avião acelera pela pista e decola', 'voo', SEGUE, 'suave', {'borrao': False}),
    ('E2.4', 'o avião sobe e recolhe as rodas', 'voo', SEGUE, 'suave', {'borrao': False}),
    ('E2.5', 'o avião voando, ganhando altura', 'voo', SEGUE, 'suave', {'borrao': False}),
    # a pergunta
    ('Q1', 'o teto some e aparecem as poltronas', 'aviao', SEGUE, 'suave', {'borrao': False, 'macro': True}),
    ('Q1.2', 'a poltrona da janela acende em dourado', 'janela', SEGUE, 'suave', {'borrao': False, 'macro': True}),
    ('Q1.3', 'a poltrona do corredor acende em azul, e a câmera segue voando com o avião', 'corredor', SEGUE, 'suave', {'borrao': False, 'macro': True, 'veu': True}),
]

SONS = [
    ('A1:trezentas', 'grave'), ('A2:rebites', 'plim'), ('A3:vira', 'impacto'),
    ('B1:trem', 'grave'), ('B1:tres', 'plim'), ('B2:canos', 'tique'), ('B2:cinquenta', 'plim'),
    ('C1:levanta', 'grave'), ('C1:asas+0.2', 'impacto'), ('C1:rodas', 'tique'), ('C2:tanque', 'plim'),
    ('D1:cauda+0.4', 'impacto'), ('D2:enchem', 'grave'), ('D2:dobro', 'plim'), ('D2:vazamento', 'tique'),
    ('D3:fim', 'impacto'), ('D4:duas', 'plim'),
    ('E1:pintura', 'grave'), ('E1:trinta', 'plim'),
    ('E2.3:voo', 'grave'), ('E2:teste', 'plim'),
    ('Q1:janela', 'plim'), ('Q1:corredor', 'plim'), ('Q1:comenta', 'tique'),
]
TREMORES = [('C1:asas+0.2', 0.008, 0.35), ('D1:cauda+0.4', 0.007, 0.3), ('D3:fim', 0.006, 0.3), ('E2.3:voo', 0.004, 0.6)]
NOMES = ['aviao', 'pecas', 'rebites', 'linha', 'corpo', 'trem', 'canos', 'fios', 'guindaste', 'asas', 'rodas', 'tanque',
         'cauda', 'ar', 'motores', 'semanas', 'pintura', 'tinta', 'voo', 'janela', 'corredor']

planos = []
anterior = INICIO
for de, novo, heroi, para, curva, op in PLANOS:
    op = dict(op)
    cam_de = op.pop('cam_de', None)  # corte seco (mesmo eixo de tela): a câmera já começa no lugar novo
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.46, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}}
    if heroi:
        p['heroi'] = heroi
    p.update(op)
    planos.append(p)
    anterior = para

eventos = [{'tipo': 'som', 'em': em, 'nota': nota} for em, nota in SONS[:3]]
eventos.append({'tipo': 'rebobinar', 'em': 'A3:volta', 'ate': 'B1'})
eventos += [{'tipo': 'som', 'em': em, 'nota': nota} for em, nota in SONS[3:]]
eventos += [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]

plano = {'titulo': 'Como é feito um avião', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js',
         'objetos': {}, 'planos': planos, 'eventos': eventos}
with open(SAIDA, 'w', encoding='utf-8') as f:
    json.dump(plano, f, ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos -> {SAIDA}')
