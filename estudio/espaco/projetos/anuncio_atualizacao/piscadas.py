#!/usr/bin/env python3
"""Piscada no quadro gravado: pixel que muda e volta (A, B, A) entre três quadros seguidos da mesma cena. Uso: python3 piscadas.py"""
import json, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__))
def cheia(v):
    # Só o miolo de manchas de 7x7: borda fina que anda com a câmera também muda e volta, mas não é piscada.
    s = np.pad(np.cumsum(np.cumsum(v, 0, np.int32), 1), ((1, 0), (1, 0))); return s[7:, 7:] - s[:-7, 7:] - s[7:, :-7] + s[:-7, :-7] == 49
def cena(c):
    n = c['ate'] - c['de']; a = b = None; pior = []
    for k in range(n):
        x = np.asarray(Image.open(f"{AQUI}/saida/q/{c['cena']}/{k:04d}.jpg").convert('RGB').reduce(2), np.int16)
        if a is not None:
            volta = (np.abs(x - a).max(2) < 14) & (np.minimum(np.abs(b - a).max(2), np.abs(b - x).max(2)) > 45); volta = cheia(volta); pior.append((int(volta.sum()), k - 1, volta))
        a, b = b, x
    pior.sort(key=lambda p: -p[0]); m, k, v = pior[0]; ys, xs = np.nonzero(v)
    return c['cena'], m, k, (int(np.median(xs)), int(np.median(ys))) if m else None, sum(p[0] > 20 for p in pior), v.size
def tira(nome, k):
    # Três quadros seguidos lado a lado, para olhar a suspeita.
    f = [Image.open(f"{AQUI}/saida/q/{nome}/{j:04d}.jpg").convert('RGB') for j in (k - 1, k, k + 1)]; w = 330; h = w * f[0].height // f[0].width; t = Image.new('RGB', (w * 3 + 8, h)); [t.paste(x.resize((w, h)), (i * (w + 4), 0)) for i, x in enumerate(f)]; t.save(f'{AQUI}/saida/suspeita_{nome}.jpg')
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as e:
        for nome, m, k, onde, muitos, tam in e.map(cena, json.load(open(f'{AQUI}/cortes.json'))['cortes']): print(f'{nome:13} pior {m:6} px ({m / tam:.3%}) no quadro {k}, perto de {onde}; quadros com mais de 20 px: {muitos}') or (m > 20 and tira(nome, k))
    # Primeiro quadro errado depois do corte (neblina, câmera ou detalhe antigo): a mudança do quadro 0 para o 1 não pode ser muito maior que a das outras.
    for c in json.load(open(f'{AQUI}/cortes.json'))['cortes']:
        q = [np.asarray(Image.open(f"{AQUI}/saida/q/{c['cena']}/{k:04d}.jpg").convert('L').reduce(8), np.float32) for k in range(min(14, c['ate'] - c['de']))]; d = [float(np.abs(b - a).mean()) for a, b in zip(q, q[1:])]; r = d[0] / max(0.3, float(np.median(d[1:]))); print(f"{c['cena']:13} começo {d[0]:.2f}, mediana {np.median(d[1:]):.2f}", '  <-- OLHAR' if r > 1.8 else '')
