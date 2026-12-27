#!/usr/bin/env python3
"""Corta os cinco blocos da voz final por fala, com os tempos de palavra escritos pelo alinhar.py.
Entrada: voz_final/bruto/bloco<n>.mp3 e voz_final/bruto/palavras<n>.json (n = 1 a 5). Saída: voz_final/<fala>.wav e voz_lotus/falas_voz.json."""
import json, os, re, subprocess, unicodedata
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
r = json.load(open(os.path.join(AQUI, 'roteiro.json')))
limpa = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum())
saida = []
# A Elodie saiu em -24 LUFS e a voz dos outros vídeos fica em -17 a -19: sem subir a voz, o fundo do mixar.mjs, que tem volume fixo, aparece demais nas pausas.
def ganho(arq):
    m = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', arq, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return -17.5 - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
for n, letras in enumerate(['AB', 'CD', 'EF', 'GH', 'IJQ'], 1):
    w = [x for x in json.load(open(os.path.join(AQUI, f'voz_final/bruto/palavras{n}.json')))['words'] if x['type'] == 'word']
    falas = [f for f in r['falas'] if f['id'][0] in letras]
    pal = [' '.join(p.split('|')[0].replace('*', '') for p in f['pedacos']).split() for f in falas]
    dito, escrito = [limpa(x['text']) for x in w], [limpa(p) for ps in pal for p in ps]
    if dito != escrito:
        dif = [(i, a, b) for i, (a, b) in enumerate(zip(dito, escrito)) if a != b][:6]
        print(f'bloco {n}: {len(dito)} palavras ouvidas, {len(escrito)} escritas; primeiras diferenças: {dif}')
    assert len(dito) == len(escrito), f'bloco {n}: a contagem de palavras não bate; acerte palavras{n}.json antes de cortar'
    i, g = 0, ganho(os.path.join(AQUI, f'voz_final/bruto/bloco{n}.mp3'))
    print(f'bloco {n}: {g:+.1f} dB')
    for f, ps in zip(falas, pal):
        ws = w[i:i + len(ps)]; i += len(ps)
        t0, t1 = max(0, ws[0]['start'] - 0.16), ws[-1]['end'] + 0.22   # a cauda da última palavra não é cortada
        if i < len(w): t1 = min(t1, w[i]['start'] - 0.17)
        if i > len(ps): t0 = max(t0, w[i - len(ps) - 1]['end'] + 0.06)
        arq = f"voz_final/{f['id']}.wav"
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', os.path.join(AQUI, f'voz_final/bruto/bloco{n}.mp3'), '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:level=disabled,afade=t=in:d=0.01:st={t0:.3f},afade=t=out:d=0.04:st={t1 - 0.04:.3f}', '-ac', '1', '-ar', '44100', os.path.join(AQUI, arq)], check=True)
        saida.append({'id': f['id'], 'arquivo': arq, 'palavras': [{'t0': round(x['start'] - t0, 3), 't1': round(x['end'] - t0, 3)} for x in ws]})
json.dump(saida, open(os.path.join(AQUI, 'voz_lotus/falas_voz.json'), 'w'), indent=1)
print(len(saida), 'falas cortadas')
