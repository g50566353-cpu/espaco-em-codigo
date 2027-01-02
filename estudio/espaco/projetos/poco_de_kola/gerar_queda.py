#!/usr/bin/env python3
"""Gera queda_tempo.js: em que segundo da queda (de cabeça, 75 kg, com ar) se chega a cada profundidade. É o que o cronômetro da tela mostra."""
import math, os
AQUI = os.path.dirname(os.path.abspath(__file__)); g, R, M = 9.81, 8.314, 0.029
TP = [(0, 5), (3000, 45), (5000, 72), (7000, 120), (10000, 160), (12262, 180)]
def T(z):
    for (a, x), (b, y) in zip(TP, TP[1:]):
        if z <= b: return 273.15 + x + (y - x) * (z - a) / (b - a)
    return 453
z = v = t = 0.0; P = 101325.0; dt = 0.01; tab = [(0, 0)]; prox = 100
while z < 12262:
    rho = P * M / (R * T(z)); v += (g - 0.5 * rho * 0.25 * v * v / 75) * dt; z += v * dt; P += rho * g * v * dt; t += dt
    if z >= prox: tab.append((prox, round(t, 1))); prox += 100
tab.append((12262, round(t, 1)))
open(os.path.join(AQUI, 'queda_tempo.js'), 'w').write('// Gerado por gerar_queda.py: [profundidade em metros, segundos de queda].\nexport const QUEDA = ' + str([list(x) for x in tab]) + ';\n'); print(round(t, 1), 's', round(t / 60, 2), 'min')
