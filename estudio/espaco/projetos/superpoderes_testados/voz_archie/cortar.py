#!/usr/bin/env python3
"""Casa as palavras ouvidas (voz_archie/ouvidas.json: [início_ms, fim_ms, texto] no tempo de narracao.mp4, da transcrição do OpusClip
AI Producer) com o roteiro e corta as cinco tomadas por fala. Saída: voz_final/<fala>.wav e voz_archie/falas_voz.json.
Número ouvido como uma palavra só ("250") é dividido entre as palavras do roteiro."""
import difflib, json, os, re, subprocess, unicodedata
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = os.path.join(AQUI, 'voz_final/bruto')
limpa = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum())
ouv = json.load(open(os.path.join(AQUI, 'voz_archie/ouvidas.json'))); r = json.load(open(os.path.join(AQUI, 'roteiro.json'))); INI = [[0, 89.731], [91.731, 78.289], [172.02, 70.113], [244.132, 76.931], [323.063, 115.409]]
esc = [(f['id'], p) for f in r['falas'] for x in f['pedacos'] for p in x.split('|')[0].replace('*', '').split()]
tempos = []
for op, a, b, c, d in difflib.SequenceMatcher(None, [limpa(o[2]) for o in ouv], [limpa(p) for _, p in esc], autojunk=False).get_opcodes():
    if op == 'equal': tempos += [(ouv[a + k][0], ouv[a + k][1]) for k in range(b - a)]
    elif op == 'replace':
        print('ouvido diferente:', [o[2] for o in ouv[a:b]], '->', [p for _, p in esc[c:d]])
        ps = [len(limpa(p)) + 1 for _, p in esc[c:d]]; t = ouv[a][0]; f = (ouv[b - 1][1] - t) / sum(ps)
        for k in ps: tempos.append((t, t + k * f)); t += k * f
    else: raise SystemExit(f'{op}: ouvidas {ouv[a:b]} escritas {esc[c:d]}')
assert len(tempos) == len(esc) and all(x[0] < x[1] for x in tempos) and all(x[1] <= y[0] + 1 for x, y in zip(tempos, tempos[1:])), 'tempos fora de ordem'
saida, i = [], 0
for n, letras in enumerate(['AB', 'C', 'D', 'E', 'FG'], 1):
    arq0 = os.path.join(B, f'bloco{n}.mp3'); base = INI[n - 1][0]
    m = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', arq0, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    g = -17.5 - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); print(f'bloco {n}: ganho {g:+.1f} dB')
    for f in [f for f in r['falas'] if f['id'][0] in letras]:
        q = sum(1 for x, _ in esc if x == f['id']); ws = [(a / 1000 - base, b / 1000 - base) for a, b in tempos[i:i + q]]
        t0, t1 = max(0, ws[0][0] - 0.12), ws[-1][1] + 0.22   # a cauda da última palavra não é cortada
        if i + q < len(tempos): t1 = min(t1, max(ws[-1][1] + 0.03, tempos[i + q][0] / 1000 - base - 0.1)) if tempos[i + q][0] / 1000 - base < INI[n - 1][1] else t1
        if i and tempos[i - 1][1] / 1000 >= base: t0 = max(t0, tempos[i - 1][1] / 1000 - base + 0.03)
        i += q; arq = f"voz_final/{f['id']}.wav"
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', arq0, '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:level=disabled,afade=t=in:d=0.01:st={t0:.3f},afade=t=out:d=0.04:st={t1 - 0.04:.3f}', '-ac', '1', '-ar', '44100', os.path.join(AQUI, arq)], check=True)
        saida.append({'id': f['id'], 'arquivo': arq, 'palavras': [{'t0': round(a - t0, 3), 't1': round(b - t0, 3)} for a, b in ws]})
json.dump(saida, open(os.path.join(AQUI, 'voz_archie/falas_voz.json'), 'w'), indent=1); print(len(saida), 'falas cortadas')
