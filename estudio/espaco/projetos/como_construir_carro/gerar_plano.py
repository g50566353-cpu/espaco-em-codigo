#!/usr/bin/env python3
"""Gera o plano.json de "Como é construído um carro".

Coordenadas do mundo (as mesmas do fabrica.js), em metros: a linha corre em x, a câmera fica do lado +z.
Cada estação começa num corte (cam_de), com a câmera já no lugar: o carro é que chega.
"""
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, 'plano.json')

def cam(x, y, z, az, el, dist, mm=28):
    # o quadro em pé é estreito: as distâncias do desenho levam este fator para caber o carro e o mascote
    return {'alvo': [x, y, z], 'az': az, 'el': el, 'dist': round(dist * (1.0 if x > 130 else 1.25), 2), 'mm': mm}

INICIO = cam(2.9, 1.6, 2.5, -10, 9, 13)
PLANOS = [
    ('inicio', 'o rolo de aço, com o mascote', 'rolo', cam(3.0, 1.5, 2.5, -4, 8, 12.4), {}),
    ('A1.2', 'o carro pronto ao lado', 'carro', cam(3.6, 1.4, 2.6, 6, 8, 11.6), {}),
    ('A2', 'o mascote chama', 'mascote', cam(2.4, 1.5, 3, -14, 8, 8.0), {}),
    ('A2.2', 'a fábrica inteira, vista da ponta', 'fabrica', cam(12, 2.5, -1, -52, 17, 25), {}),
    ('B1', 'a prensa e a chapa', 'prensa', cam(8.2, 2.4, 0, -10, 8, 11.8), {'cam_de': cam(7.4, 2.3, 0, -20, 10, 13)}),
    ('B1.2', 'o martelo esmaga a chapa', 'prensa', cam(8.6, 2.6, 0, -2, 5, 10.6), {}),
    ('B1.3', 'mil e seiscentas toneladas', 'prensa', cam(8.8, 3.4, 0, 4, 1, 10.4), {}),
    ('B2', 'os carrinhos caem', 'milcarros', cam(9, 9.5, 0, 12, 0, 27), {}),
    ('B2.2', 'mais de mil: a torre', 'milcarros', cam(9, 12.2, 0, 24, 3, 32), {}),
    ('B3', 'outra batida', 'prensa', cam(10.6, 2.7, 0, 4, 6, 12), {'cam_de': cam(9.8, 2.7, 0, -4, 6, 11.4)}),
    ('B3.3', 'saem o teto, a porta e o capô', 'teto', cam(12.4, 2.7, 0.8, 10, 5, 10.6), {}),
    ('C1', 'as partes se juntam', 'carroceria', cam(26, 1.6, 0, -8, 13, 12), {'cam_de': cam(26, 1.9, 0, -20, 18, 14)}),
    ('C1.2', 'os robôs soldam', 'robos', cam(26, 1.7, 0, 8, 10, 11), {}),
    ('C1.3', 'os pontos acendem: quatro mil', 'solda', cam(26, 1.9, 0, -8, 8, 9.6), {}),
    ('C2', 'a carroceria crua', 'carroceria', cam(25, 1.3, 0.6, -22, 9, 9.4), {}),
    ('C2.2', 'a ferrugem cresce', 'ferrugem', cam(25.3, 1.1, 0.6, -14, 7, 8.0), {}),
    ('C3', 'ele chega pendurado e desce', 'carroceria', cam(41, 1.9, 0, -6, 10, 11.6), {'cam_de': cam(40.6, 2.2, 0, -16, 12, 12.4)}),
    ('C3.2', 'dentro da piscina de tinta', 'tanque', cam(41.7, 1.2, 0, 4, 8, 10.2), {}),
    ('C3.3', 'os raios', 'choque', cam(42, 1.1, 0, 10, 6, 9.0), {}),
    ('C3.4', 'a tinta gruda e ele sobe', 'tinta', cam(41.8, 1.8, 0, -4, 7, 11), {}),
    ('D1', 'a cor cobre a carroceria', 'cor', cam(55.6, 1.6, 0, 12, 10, 10.6), {'cam_de': cam(55.2, 1.7, 0, -12, 12, 11.4)}),
    ('D1.2', 'ele entra no forno', 'forno', cam(65.4, 2.0, 0, 2, 8, 12), {'cam_de': cam(64.4, 2.0, 0, -12, 10, 12.6)}),
    ('D1.3', 'cento e cinquenta graus', 'forno', cam(65.6, 2.4, 0, 8, 5, 11.4), {}),
    ('D2', 'o carro pintado chega', 'carroceria', cam(83.4, 1.4, 0, -4, 8, 10.4), {'cam_de': cam(83, 1.5, 0, -14, 10, 11)}),
    ('D2.2', 'as portas são arrancadas', 'portas', cam(83.6, 2.1, 0, 8, 7, 11.4), {}),
    ('D3', 'o Léo e a Eva trazem os bancos', 'pessoal', cam(83.7, 1.4, 0, 2, 9, 12), {'cam_de': cam(83.7, 1.5, 0, -8, 11, 12.6)}),
    ('D3.2', 'os bancos entram pelos vãos', 'bancos', cam(83.7, 1.2, 0, 8, 12, 10.4), {}),
    ('E1', 'o motor sobe', 'motor', cam(84.4, 1.9, 0, 14, 4, 10.2), {'cam_de': cam(84, 1.9, 0, 4, 5, 11)}),
    ('E1.2', 'e encaixa por baixo', 'motor', cam(84.6, 2.1, 0, 22, 1, 9.0), {}),
    ('E1.3', 'encaixado', 'motor', cam(84, 2.6, 0, 8, 5, 11), {}),
    ('E1.4', 'as alianças e o confete', 'casamento', cam(83.8, 2.8, 0, -4, 5, 11.4), {}),
    ('E2', 'as rodas encaixam', 'rodas', cam(83.8, 1.3, 0, 8, 8, 10.4), {}),
    ('E2.2', 'as portas descem do trilho', 'portas', cam(83.8, 1.7, 0, -6, 8, 10.6), {}),
    ('E2.3', 'a chuva; o mascote no guarda-sol', 'chuva', cam(99.2, 1.8, 0, -6, 8, 11), {'cam_de': cam(98.8, 1.9, 0, -16, 10, 11.8)}),
    ('E2.4', 'a água bate e escorre', 'chuva', cam(99.1, 1.5, 0, 4, 7, 10.6), {}),
    ('F1', 'a chave no contato', 'chave', cam(107.4, 2.3, 0, 8, 6, 10.4), {'cam_de': cam(107, 2.2, 0, -4, 7, 11.2)}),
    ('F1.2', 'a chave gira', 'chave', cam(107.4, 2.5, 0.4, 14, 4, 8.8), {}),
    ('F1.3', 'os faróis acendem', 'farol', cam(108.2, 1.5, 0, 38, 7, 10), {}),
    ('F2', 'atrás dele, outro', 'fila', cam(111, 2.4, 0, 50, 10, 16), {'cam_de': cam(110, 2.2, 0, 44, 8, 14)}),
    ('F2.3', 'um a cada volta do relógio', 'fila', cam(112, 3.0, 0, 54, 10, 17.5), {}),
    ('Q1', 'o mascote de frente', 'mascote', cam(134, 1.35, 3, 0, 5, 7.4), {'cam_de': cam(134, 1.4, 3, -10, 6, 8.2)}),
    ('Q1.2', 'o volante', 'volante', cam(133.8, 1.3, 3, -5, 5, 7.4), {}),
    ('Q1.3', 'o banco do carona', 'carona', cam(134.1, 1.25, 3, 5, 5, 7.6), {}),
    ('Q1.4', 'ele acena', 'mascote', cam(134, 1.35, 3, 0, 5, 8.0), {}),
]
SONS = [('A1.2', 'plim'), ('A2.2', 'grave'), ('B1:esmaga', 'impacto'), ('B1:seiscentas', 'plim'), ('B2:mil', 'grave'), ('B3:segundos', 'impacto'), ('B3:teto', 'tique'), ('B3:porta', 'tique'), ('B3.5', 'tique'),
        ('C1:juntam', 'impacto'), ('C1:quatro', 'plim'), ('C2:enferruja', 'grave'), ('C3:piscina', 'grave'), ('C3:choque', 'plim'), ('D1:cor', 'tique'), ('D1:cinquenta', 'plim'),
        ('D2:arrancam', 'impacto'), ('D3:bancos', 'tique'), ('E1:baixo', 'impacto'), ('E1:casamento', 'plim'), ('E2:rodas', 'tique'), ('E2:voltam', 'tique'), ('E2:chuva', 'grave'),
        ('F1:chave', 'tique'), ('F1:liga', 'plim'), ('F2:minuto', 'plim'), ('Q1:volante', 'tique'), ('Q1:carona', 'tique')]
TREMORES = [('B1:esmaga', 0.006, 0.35), ('B3:segundos', 0.004, 0.25), ('D2:arrancam', 0.003, 0.25), ('E1:baixo', 0.002, 0.2)]
NOMES = ['rolo', 'carro', 'mascote', 'fabrica', 'prensa', 'chapa', 'milcarros', 'teto', 'porta', 'capo', 'robos', 'carroceria', 'solda', 'ferrugem', 'tanque', 'choque', 'tinta',
         'cor', 'forno', 'portas', 'pessoal', 'bancos', 'motor', 'casamento', 'rodas', 'chuva', 'chave', 'farol', 'fila', 'relogio', 'volante', 'carona']

planos, anterior = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None)
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': 'suave'}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
eventos = [{'tipo': 'som', 'em': em, 'nota': n} for em, n in SONS]
eventos += [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
plano = {'titulo': 'Como é construído um carro', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js',
         'objetos': {}, 'planos': planos, 'eventos': eventos}
json.dump(plano, open(SAIDA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos -> {SAIDA}')
