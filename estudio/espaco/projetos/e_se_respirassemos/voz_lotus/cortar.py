# Corta a tomada única da voz Lotus por fala, com os tempos de palavra do Scribe.
import json, subprocess, os
aqui = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
r = json.load(open(os.path.join(aqui, 'roteiro.json')))
w = json.load(open(os.path.join(aqui, 'voz_final/bruto/palavras.json')))['words']
w = [x for x in w if x['type'] == 'word']
n = [sum(len(p.split('|')[0].replace('*', '').split()) for p in f['pedacos']) for f in r['falas']]
assert sum(n) == len(w), (sum(n), len(w))
saida, i = [], 0
for f, k in zip(r['falas'], n):
    ws = w[i:i + k]; i += k
    t0 = max(0, ws[0]['start'] - 0.04)
    t1 = ws[-1]['end'] + 0.06
    if i < len(w): t1 = min(t1, w[i]['start'] - 0.01)
    arq = f"voz_final/{f['id']}.wav"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(aqui, 'voz_final/bruto/tudo.mp3'),
                    '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-ac', '1', '-ar', '44100', os.path.join(aqui, arq)], check=True)
    saida.append({'id': f['id'], 'arquivo': arq,
                  'palavras': [{'t0': round(x['start'] - t0, 3), 't1': round(x['end'] - t0, 3)} for x in ws]})
    print(f['id'], k, round(t1 - t0, 2), ' '.join(x['text'] for x in ws)[:60])
json.dump(saida, open(os.path.join(aqui, 'voz_lotus/falas_voz.json'), 'w'), indent=1)
