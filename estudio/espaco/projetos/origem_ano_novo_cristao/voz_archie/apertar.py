#!/usr/bin/env python3
"""Tira as pausas da tomada única (voz_final/bruto/tomada.mp3) e acelera um pouco a fala, sem mudar o tom.
Cada silêncio com mais de 0,1 s vira 0,06 s. Saída: voz_final/bruto/tudo.mp3 (a voz que o resto do projeto usa)."""
import os, re, subprocess
B = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'voz_final/bruto'); ENT, SAI = os.path.join(B, 'tomada.mp3'), os.path.join(B, 'tudo.mp3')
RITMO, SOBRA = 1.10, 0.06
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', ENT], capture_output=True, text=True).stdout)
log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', ENT, '-af', 'silencedetect=noise=-38dB:d=0.1', '-f', 'null', '-'], capture_output=True, text=True).stderr
sil = list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)], [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]))
partes, t = [], 0.0
for a, b in sil:
    if b >= dur - 0.05: partes.append((t, min(dur, a + 0.05))); t = None; break
    partes.append((t, a + SOBRA * 0.6)); t = b - SOBRA * 0.4   # o fim da palavra guarda um pouco mais que o começo da seguinte
if t is not None: partes.append((t, dur))
f = ';'.join(f'[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:d=0.012:st={b - a - 0.012:.4f}[p{i}]' for i, (a, b) in enumerate(partes) if b - a > 0.02)
n = [i for i, (a, b) in enumerate(partes) if b - a > 0.02]
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', ENT, '-filter_complex', f + ';' + ''.join(f'[p{i}]' for i in n) + f'concat=n={len(n)}:v=0:a=1,atempo={RITMO}[o]', '-map', '[o]', '-b:a', '192k', SAI], check=True)
print('de', round(dur, 2), 'para', subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SAI], capture_output=True, text=True).stdout.strip(), 's')
# nivela os trechos que a voz disse bem mais baixo ("a família" saiu 13 dB abaixo do resto), sem mexer no tempo
TMP = SAI.replace('tudo.mp3', 'tudo_bruto.mp3'); os.replace(SAI, TMP)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', TMP, '-af', 'dynaudnorm=f=180:g=9:p=0.7:m=5:s=4', '-b:a', '192k', SAI], check=True); os.remove(TMP)
