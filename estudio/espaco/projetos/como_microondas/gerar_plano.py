#!/usr/bin/env python3
"""Gera o plano.json de "Como funciona o micro-ondas".

Cada plano começa onde o anterior terminou (o "de" da câmera é o "para" do anterior), menos os cortes
no mesmo eixo de tela (cam_de). Coordenadas do mundo (as mesmas do extra.js): a cavidade em volta da
origem, a frente (a porta) para +z, o magnetron em MG = (2.3, -0.25, -0.4). A câmera fica na frente
(az perto de 0) ou um pouco para a direita (az positivo), do lado do compartimento aberto.
"""
import json
import sys

SAIDA = sys.argv[1] if len(sys.argv) > 1 else 'estudio/espaco/projetos/como_microondas/plano.json'


def cam(alvo, az, el, dist, mm=35):
    return {'alvo': [round(v, 2) for v in alvo], 'az': az, 'el': el, 'dist': dist, 'mm': mm}


MG = (2.3, -0.25, -0.4)
FORNO = (0.55, -0.05, 0.0)
L1 = (-0.55, 0.1, 1.35)
L2 = (0.55, 0.25, 2.15)
INICIO = cam((3.6, 0.0, 0.4), 24, 8, 10)

# (de, novo, heroi, câmera no fim do plano, curva, opções)
PLANOS = [
    ('inicio', 'o rapaz de camisa azul entra andando perto do magnetron', 'pessoa', cam((3.3, 0.0, 0.4), 20, 8, 9), 'suave', {}),
    ('A1.2', 'anéis de radar saem da antena', 'magnetron', cam((3.0, 0.0, 0.3), 16, 8, 8), 'suave', {}),
    ('A1.3', 'o chocolate no bolso dele acende', 'chocolate', cam((3.8, 0.2, 1.1), 14, 8, 3.6), 'suave', {}),
    ('A1.4', 'o chocolate derrete e escorre na camisa', 'chocolate', cam((3.9, 0.3, 1.15), 18, 6, 3.6), 'suave', {}),
    ('A2.2', 'as paredes chegam e fecham o forno em volta', 'caixa', cam((1.4, -0.1, 0.3), 16, 12, 17), 'parte', {}),
    ('A2.3', 'o forno inteiro, a porta aberta, o prato desce', 'caixa', cam((1.3, -0.1, 0.3), 12, 14, 17), 'suave', {}),
    ('A2.4', 'a comida no prato, soltando vapor, sem chama nenhuma', 'comida', cam((0, -0.6, 0.2), 8, 20, 5.2), 'suave', {}),
    ('B1.2', 'o magnetron acende no canto', 'magnetron', cam((2.3, -0.1, -0.2), 7, 8, 5.0), 'suave', {'cam_de': cam((2.3, -0.1, -0.2), 9, 9, 5.6)}),
    ('B1.3', 'a onda nasce na antena e sobe pelo guia', 'ondas', cam((2.1, 0.35, -0.3), 5, 8, 5.2), 'suave', {}),
    ('B1.4', 'as ondas entram na cavidade', 'ondas', cam((0.4, 0.1, 0.0), 10, 12, 12.5), 'suave', {}),
    ('B2', 'a seta do campo vira de um lado para o outro', 'ondas', cam((-0.4, 0.35, 0.7), 8, 8, 7.0), 'suave', {}),
    ('B2.2', 'a seta vira tão rápido que borra', 'ondas', cam((-0.35, 0.45, 0.8), 4, 8, 6.0), 'suave', {}),
    ('B3', 'a lupa abre na comida: moléculas de água', 'agua', cam((-0.3, -0.2, 0.8), 6, 10, 6.0), 'suave', {}),
    ('B3.3', 'as moléculas giram pra lá e pra cá', 'agua', cam(L1, 4, 6, 4.2), 'suave', {}),
    ('B3.5', 'as moléculas esquentam e a comida fica quente', 'calor', cam((-0.3, -0.2, 0.8), 8, 12, 5.6), 'suave', {}),
    ('C1', 'as paredes de metal brilham', 'paredes', cam((0.2, 0, -0.3), 10, 16, 13.5), 'suave', {}),
    ('C1.2', 'as ondas batem e voltam, um brilho em cada quique', 'paredes', cam((0.1, 0, 0), 14, 10, 11.5), 'suave', {}),
    ('C1.3', 'as ondas ficam presas dentro da caixa', 'paredes', cam((0.3, 0, 0), 8, 12, 13.5), 'suave', {}),
    ('C2', 'a porta fecha', 'porta', cam((0.1, 0, 1.0), 6, 10, 12.5), 'suave', {}),
    ('C2.2', 'a lupa mostra a tela da porta de lado', 'furos', cam(L2, 0, 6, 4.6), 'suave', {}),
    ('C2.4', 'a onda chega na tela', 'onda12', cam(L2, -4, 4, 4.3), 'suave', {}),
    ('C2.6', 'a onda bate e volta', 'onda12', cam(L2, 2, 6, 4.4), 'suave', {}),
    ('C2.7', 'a luz passa pelos furinhos', 'luz', cam(L2, 6, 4, 4.3), 'suave', {}),
    ('D1', 'a porta abre de novo; o chão da cavidade', 'caixa', cam((0.2, -0.4, 0.2), 10, 28, 10), 'suave', {}),
    ('D1.2', 'manchas azuis frias aparecem no chão', 'pontos', cam((0, -1.0, 0), 6, 42, 7.5), 'suave', {}),
    ('D1.3', 'as manchas ficam paradas no mesmo lugar', 'pontos', cam((0, -1.0, 0), -6, 48, 7.0), 'suave', {}),
    ('D1.4', 'o prato gira e leva a comida pelos pontos', 'prato', cam((0, -0.9, 0), 10, 38, 9.5), 'suave', {}),
    ('D2', 'o prato sai pela porta', 'prato', cam((0, -0.6, 0.8), 14, 22, 9), 'suave', {}),
    ('D2.2', 'um chocolate comprido desce', 'barra', cam((0, -0.9, 0), 8, 30, 7.2), 'suave', {}),
    ('D2.3', 'o chocolate derrete em manchas', 'manchas', cam((0, -0.95, 0), 4, 34, 5.8), 'suave', {}),
    ('D2.4', 'a régua dourada: seis centímetros', 'regua', cam((0.3, -0.85, 0.3), 2, 22, 3.6), 'suave', {}),
    ('D2.5', 'a conta aparece em dourado', 'luzvel', cam((0.05, -0.2, 0.5), 4, 14, 7.0), 'suave', {}),
    ('D2.7', 'o resultado: a velocidade da luz', 'luzvel', cam((0.05, -0.1, 0.6), -2, 10, 6.6), 'suave', {}),
    ('E1', 'a comida volta no prato', 'comida', cam((0, -0.7, 0.2), 10, 14, 6.0), 'suave', {}),
    ('E1.2', 'a comida abre ao meio', 'corte', cam((0, -0.75, 0.1), 4, 10, 4.6), 'suave', {}),
    ('E1.3', 'as ondas entram só pela borda', 'borda', cam((0, -0.75, 0.0), 0, 6, 3.7), 'suave', {}),
    ('E1.4', 'a marca de dois centímetros', 'borda', cam((-0.35, -0.65, 0.0), -4, 6, 3.1), 'suave', {}),
    ('E1.5', 'o meio fica quente depois', 'meio', cam((0, -0.75, 0.0), 4, 8, 3.9), 'suave', {}),
    ('E2', 'um bloco de gelo no prato; as ondas atravessam', 'gelo', cam((0, -0.6, 0.2), 12, 14, 6.0), 'suave', {}),
    ('E2.3', 'o forno inteiro no descongelar', 'gelo', cam((0.8, -0.2, 0.0), 18, 12, 8.5), 'suave', {}),
    ('E2.4', 'o magnetron liga e desliga', 'liga', cam((2.3, 0.0, -0.2), 5, 8, 5.6), 'suave', {}),
    ('F1', 'um garfo no prato', 'garfo', cam((0, -0.9, 0.1), 10, 24, 5.2), 'suave', {'cam_de': cam((0, -0.9, 0.1), 14, 26, 6.4)}),
    ('F1.2', 'a energia corre para as pontas', 'garfo', cam((0.4, -0.85, 0.0), 14, 18, 3.8), 'suave', {}),
    ('F1.3', 'faíscas nas pontas', 'faisca', cam((0.66, -0.9, 0.0), 12, 14, 2.7), 'suave', {}),
    ('Q1', 'o rapaz vira para a câmera ao lado do forno', 'pessoa', cam((1.5, -0.1, 0.4), 14, 10, 15), 'suave', {'cam_de': cam((1.5, -0.1, 0.4), 10, 10, 14)}),
    ('Q1.2', 'ele acena', 'pessoa', cam((1.8, -0.1, 0.5), 18, 10, 17), 'suave', {}),
    ('Q1.3', 'a câmera recua devagar', 'caixa', cam((1.4, -0.1, 0.3), 22, 10, 16.5), 'suave', {}),
    ('Q1.4', 'a câmera segue andando, o forno ligado', 'caixa', cam((1.4, -0.1, 0.3), 28, 9, 18), 'suave', {}),
]

SONS = [
    ('A1:chocolate', 'plim'), ('A1:derreteu', 'tique'), ('A2:micro', 'impacto'), ('A2:fogo', 'tique'),
    ('B1:magnetron', 'grave'), ('B1:ondas', 'plim'), ('B2:cinco', 'tique'), ('B3:calor', 'plim'),
    ('C1:batem', 'tique'), ('C2:porta', 'impacto'), ('C2:passa', 'tique'), ('C2:luz', 'plim'),
    ('D1:frios', 'grave'), ('D1:gira', 'tique'), ('D2:manchas', 'plim'), ('D2:seis', 'tique'), ('D2:velocidade', 'plim'),
    ('E1:dentro', 'impacto'), ('E1:meio', 'grave'), ('E2:gelo', 'tique'), ('E2:liga', 'tique'),
    ('F1:faiscas', 'impacto'), ('Q1:comenta', 'tique'),
]
TREMORES = [('A2:micro', 0.004, 0.25), ('C2:porta', 0.004, 0.25), ('F1:faiscas', 0.005, 0.3)]
NOMES = ['pessoa', 'magnetron', 'chocolate', 'caixa', 'comida', 'ondas', 'agua', 'calor', 'paredes', 'porta', 'furos', 'onda12',
         'luz', 'pontos', 'prato', 'barra', 'manchas', 'regua', 'luzvel', 'corte', 'borda', 'meio', 'gelo', 'liga',
         'garfo', 'faisca']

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

plano = {'titulo': 'Como funciona o micro-ondas', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js',
         'objetos': {}, 'planos': planos, 'eventos': eventos}
with open(SAIDA, 'w', encoding='utf-8') as f:
    json.dump(plano, f, ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos -> {SAIDA}')
