# As câmeras, os sons e os tremores (lido por gerar_plano.py).
def S(*l): SONS.extend(l)
PA = X['PALCO']
# ---------- A: a abertura ----------
P('inicio', 'o ônibus em cima das mãos', 'mascote', cam(0, 2.3, 1, -2, 4, 11.5), cam(0, 2.0, 1, -9, 2, 9.0))
P('A2', 'ele afunda no asfalto', 'mascote', cam(0, 2.0, 1, 4, 6, 11.5))
P('A2.2', 'o ônibus parte ao meio', 'partido', cam(0, 1.9, 1, 0, 8, 13.0), **BOR)
P('A2.2:segundos', 'o carimbo', 'partido', cam(0, 1.9, 1, 0, 8, 12.6), **CAR)
P('A3-0.35', 'os cinco poderes', 'cinco', cam(PA - 0.8, 2.0, 0, 2, 5, 15.5), cam(PA - 0.8, 2.0, 0, -6, 4, 17))
P('A3.2', 'o quinto, escondido', 'quinto', cam(PA + 4.7, 2.1, 0, -4, 3, 6.2), curva='chega')
S((0.05, 'grave', 0.5), ('A2:fisica', 'impacto', 0.7), ('A2:meio', 'impacto', 0.6), ('A2:desastre', 'impacto', 0.9), ('A2.fim-0.12', 'carimbo', 1), ('A3:cinco', 'plim', 0.4), ('A3:bizarro', 'grave', 0.5))
TREMORES += [('A2:fisica', 0.004, 0.3), ('A2:desastre', 0.006, 0.4), ('A2.fim-0.12', 0.005, 0.25)]
P('B1', 'x', 'titulo', cam(PA - 4.7, 2.6, 0, 0, 3, 9), cam(PA - 4.7, 2.6, 0, 5, 3, 10), **TIT)
