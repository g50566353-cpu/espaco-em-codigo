#!/usr/bin/env python3
"""Folha das fotos de prova: python3 folha.py a,b,c saida.jpg (três fotos por cena)."""
import sys, os, glob
from PIL import Image, ImageDraw
A = os.path.dirname(os.path.abspath(__file__)); L = sys.argv[1].split(','); w, h = 250, 444
t = Image.new('RGB', (w * 3 * min(2, len(L)) + 10, (h + 4) * ((len(L) + 1) // 2)))
for i, c in enumerate(L):
    for k, f in enumerate(sorted(glob.glob(f'{A}/saida/q/{c}/*.jpg'))[:3]):
        x, y = (i % 2) * (w * 3 + 10) + k * w, (i // 2) * (h + 4); t.paste(Image.open(f).resize((w - 3, h)), (x, y)); ImageDraw.Draw(t).text((x + 6, y + 4), c, fill='red')
t.save(f'{A}/saida/{sys.argv[2]}', quality=88)
