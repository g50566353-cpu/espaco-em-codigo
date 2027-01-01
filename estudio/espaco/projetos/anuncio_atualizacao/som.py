#!/usr/bin/env python3
"""Trilha do anúncio: a música do próprio jogo (mesmos acordes, melodia e andamento de jogos/vila-coral/src/som.js), poucos efeitos tonais e a voz. Sai em -14 LUFS."""
import json, os, re, subprocess, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 44100; C = json.load(open(f'{AQUI}/cortes.json')); DUR = C['quadros'] / C['fps']; N = int(DUR * SR)
AC = [[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65],[60,64,67,71],[52,55,59,62],[53,57,60,64],[55,59,62,65]]
ME = [76,None,79,76,74,None,72,None,71,72,74,None,67,None,None,None,69,None,72,74,76,None,74,72,71,None,67,69,71,None,None,None]
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def nota(b, tipo, f, t, dur, vol):
    i = int(t * SR); n = min(int(dur * SR), len(b) - i)
    if n <= 0: return
    x = np.arange(n) / SR; o = np.sin(2 * np.pi * f * x); o = o if tipo == 'sine' else 2 / np.pi * np.arcsin(o)
    env = np.minimum(1, x / 0.008) * (1e-4 / vol) ** (np.clip(x - 0.008, 0, None) / max(0.02, dur - 0.008)); b[i:i + n] += o * env * vol
mus = np.zeros(N); T = 60 / 100 / 2
for i in range(int(DUR / T) + 1):
    a, t = AC[(i // 8) % 8], i * T
    if i % 8 == 0: [nota(mus, 'sine', hz(q - 12), t, T * 8.4, 0.055) for q in a]
    if i % 2 == 0: nota(mus, 'triangle', hz(a[(i // 2) % 4] + (0 if i % 4 else 12)), t, 0.42, 0.075)
    if i % 4 == 0: nota(mus, 'sine', hz(a[0] - 24), t, 0.5, 0.17)
    if ME[i % 32] and i >= 16: nota(mus, 'triangle', hz(ME[i % 32]), t, 0.5, 0.085)
fx = np.zeros(N); seq = lambda t, l, v=0.12, p=0.07: [nota(fx, 'triangle', hz(n), t + k * p, 0.24, v) for k, n in enumerate(l)]
K = C['marcos']; seq(K['logo'] + 0.02, [72, 79, 84]); seq(K['selo'] + 0.02, [76, 83, 88]); seq(K['apaga'], [79, 84, 88], 0.09); seq(K['cartao'] + 0.02, [76, 83, 88])
# A voz passa por um compressor leve, para o limitador final só aparar poucos dB.
def ler(a): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',a,'-af','acompressor=threshold=0.09:ratio=3.5:attack=4:release=90:knee=4,alimiter=limit=0.5:level=disabled:attack=2:release=50','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout, np.float32).astype(float)
voz = np.zeros(N); v = ler(f'{AQUI}/voz_final/bruto/tudo.mp3')[:N]; voz[:len(v)] = v
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); ativa = np.abs(voz) > 0.01
media = lambda x, k: (lambda c: (c[np.minimum(np.arange(len(x)) + k // 2, len(x))] - c[np.maximum(np.arange(len(x)) - k // 2, 0)]) / k)(np.concatenate([[0], np.cumsum(x)]))
env = media(np.abs(voz), int(.12 * SR)); alvo = np.where(env > 0.012, 1.0, 0.0); k = int(.35 * SR); duck = media(alvo, k)
mus *= 10 ** ((rms(voz[ativa]) - 15 - rms(mus)) / 20) * (1 - 0.42 * duck); mus *= np.minimum(1, np.arange(N) / (0.25 * SR)); fx *= 10 ** ((rms(voz[ativa]) - 7 - rms(fx[np.abs(fx) > 0.005])) / 20)
mix = voz + mus + fx; mix /= np.max(np.abs(mix)) * 1.02; raw = f'{AQUI}/saida/mix.f32'; mix.astype(np.float32).tofile(raw)
med = lambda f, extra=[]: subprocess.run(['ffmpeg','-nostdin','-hide_banner','-f','f32le','-ar',str(SR),'-ac','1','-i',raw,'-af',f,*extra],capture_output=True,text=True).stderr
g = 0.0
for _ in range(5):
    e = med(f'volume={g:.2f}dB,alimiter=limit=0.72:level=disabled:attack=3:release=60,ebur128', ['-f','null','-']); I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); g += -14 - I
    if abs(-14 - I) < 0.15: break
med(f'volume={g:.2f}dB,alimiter=limit=0.72:level=disabled:attack=3:release=60', ['-y', f'{AQUI}/saida/som.wav']); os.remove(raw); print(f'LUFS {I:.1f}, ganho {g:+.1f} dB, duração {DUR:.2f} s, música {rms(mus)-rms(voz[ativa]):.0f} dB da voz')
