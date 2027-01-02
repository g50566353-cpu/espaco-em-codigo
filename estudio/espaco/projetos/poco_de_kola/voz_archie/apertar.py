#!/usr/bin/env python3
"""Ajusta o ritmo da tomada única (voz_final/bruto/tomada.mp3), sem mudar o tom.
RITMO é a velocidade da fala e PAUSA é o maior respiro que fica entre as frases, em segundos.
Os tempos das palavras na tomada original estão em voz_archie/ouvidas_tomada.json e são levados para o ritmo novo.
Saída: voz_final/bruto/tudo.mp3 (a voz que o resto do projeto usa) e voz_final/bruto/ouvidas.json."""
import json, os, re, subprocess, sys
B = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'voz_final/bruto'); ENT, SAI = os.path.join(B, 'tomada.mp3'), os.path.join(B, 'tudo.mp3')
RITMO, PAUSA = (float(sys.argv[1]), float(sys.argv[2])) if len(sys.argv) > 2 else (1.0, 0.08)   # a voz já saiu no ritmo pedido (3,1 palavras por segundo): só as pausas entre as frases foram cortadas
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', ENT], capture_output=True, text=True).stdout)
log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', ENT, '-af', 'silencedetect=noise=-38dB:d=0.1', '-f', 'null', '-'], capture_output=True, text=True).stderr
sil = list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)], [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]))
def cortes(pausa):
    partes, t = [], 0.0
    for a, b in sil:
        if b >= dur - 0.05: partes.append((t, min(dur, a + 0.05))); t = None; break
        p = 0.06 if a < 0.05 else min(b - a, pausa)
        partes.append((t, a + p * 0.6)); t = b - p * 0.4   # o fim da palavra guarda um pouco mais que o começo da seguinte
    if t is not None: partes.append((t, dur))
    return [x for x in partes if x[1] - x[0] > 0.02]
def leva(x, partes, ritmo):   # tempo da tomada -> tempo da voz pronta
    s = 0
    for a, b in partes:
        if x <= b: return (s + max(0, x - a)) / ritmo
        s += b - a
    return s / ritmo
partes = cortes(PAUSA)
f = ';'.join(f'[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:d=0.012:st={b - a - 0.012:.4f}[p{i}]' for i, (a, b) in enumerate(partes))
n = list(range(len(partes)))
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', ENT, '-filter_complex', f + ';' + ''.join(f'[p{i}]' for i in n) + f'concat=n={len(n)}:v=0:a=1,atempo={RITMO}[o]', '-map', '[o]', '-b:a', '192k', SAI], check=True)
print('de', round(dur, 2), 'para', subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SAI], capture_output=True, text=True).stdout.strip(), 's')
# nivela os trechos que a voz disse bem mais baixo ("a família" saiu 13 dB abaixo do resto), sem mexer no tempo
REFORCO = [(5.70, 6.36, 2.0), (30.45, 31.50, 1.28), (31.44, 32.0, 1.75)]   # trechos que ainda ficavam de 2 a 7 dB abaixo, com o vento por cima: (início, fim, ganho)
TMP = SAI.replace('tudo.mp3', 'tudo_bruto.mp3'); os.replace(SAI, TMP)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', TMP, '-af', 'dynaudnorm=f=180:g=9:p=0.7:m=5:s=4' + ''.join(f",volume='1+{g - 1:.3f}*clip((t-{i})/0.06,0,1)*clip(({f}-t)/0.06,0,1)':eval=frame" for i, f, g in REFORCO), '-b:a', '192k', SAI], check=True); os.remove(TMP)
ouv = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ouvidas_tomada.json')))
# a transcrição marca até 0,16 s atrasado o começo de uma palavra que vem depois de um silêncio: ela passa a começar onde o som volta
for k, w in enumerate(ouv):
    v = [b for a, b in sil if 0 < w[0] / 1000 - b < 0.17 and (k == 0 or b > ouv[k - 1][1] / 1000 - 0.05)]
    if v: w[0] = max(round(1000 * v[-1]), ouv[k - 1][1] if k else 0)
json.dump([[round(1000 * leva(a / 1000, partes, RITMO)), round(1000 * leva(b / 1000, partes, RITMO)), w] for a, b, w in ouv], open(os.path.join(B, 'ouvidas.json'), 'w'), ensure_ascii=False)
