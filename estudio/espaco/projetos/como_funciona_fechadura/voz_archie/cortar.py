#!/usr/bin/env python3
"""Casa as palavras ouvidas (voz_final/bruto/ouvidas.json: [início_ms, fim_ms, texto], da transcrição do OpusClip AI Producer) com o roteiro
e corta a tomada única voz_final/bruto/tudo.mp3 por fala. Saída: voz_final/<fala>.wav e voz_archie/falas_voz.json."""
import difflib, json, os, re, subprocess, unicodedata
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = os.path.join(AQUI, 'voz_final/bruto'); TUDO = os.path.join(B, 'tudo.mp3')
limpa = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum())
ouv = json.load(open(os.path.join(B, 'ouvidas.json'))); r = json.load(open(os.path.join(AQUI, 'roteiro.json')))
esc = [(f['id'], p) for f in r['falas'] for x in f['pedacos'] for p in x.split('|')[0].replace('*', '').split()]
tempos = []
for op, a, b, c, d in difflib.SequenceMatcher(None, [limpa(o[2]) for o in ouv], [limpa(p) for _, p in esc], autojunk=False).get_opcodes():
    if op == 'equal': tempos += [(ouv[a + k][0], ouv[a + k][1]) for k in range(b - a)]
    elif op == 'replace':
        print('ouvido diferente:', [o[2] for o in ouv[a:b]], '->', [p for _, p in esc[c:d]])
        ps = [len(limpa(p)) + 1 for _, p in esc[c:d]]; t = ouv[a][0]; f = (ouv[b - 1][1] - t) / sum(ps)
        for k in ps: tempos.append((t, t + k * f)); t += k * f
    else: raise SystemExit(f'{op}: ouvidas {ouv[a:b]} escritas {esc[c:d]}')
assert len(tempos) == len(esc) and all(x[0] < x[1] for x in tempos) and all(x[1] <= y[0] + 1 for x, y in zip(tempos, tempos[1:]))
m = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', TUDO, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
g = -17.5 - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); print(f'ganho {g:+.1f} dB')   # a voz sai baixa; a dos outros vídeos fica perto de -17,5
saida, i = [], 0
for f in r['falas']:
    n = sum(1 for x, _ in esc if x == f['id']); ws = [(a / 1000, b / 1000) for a, b in tempos[i:i + n]]
    t0 = 0 if i == 0 else tempos[i][0] / 1000 - 0.03   # corte colado: o fim de uma fala é o começo da outra, sem vão
    i += n
    t1 = tempos[i][0] / 1000 - 0.03 if i < len(tempos) else ws[-1][1] + 0.2
    arq = f"voz_final/{f['id']}.wav"
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', TUDO, '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:level=disabled,afade=t=in:d=0.01:st={t0:.3f},afade=t=out:d=0.012:st={t1 - 0.012:.3f}', '-ac', '1', '-ar', '44100', os.path.join(AQUI, arq)], check=True)
    saida.append({'id': f['id'], 'arquivo': arq, 'palavras': [{'t0': round(a - t0, 3), 't1': round(b - t0, 3)} for a, b in ws]}); print(f['id'], round(t1 - t0, 2))
json.dump(saida, open(os.path.join(AQUI, 'voz_archie/falas_voz.json'), 'w'), indent=1)
