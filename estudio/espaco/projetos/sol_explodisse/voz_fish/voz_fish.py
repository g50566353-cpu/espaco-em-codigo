"""Voz final do Sol explodindo na Fish Audio (voz "Narrador de Historias e Ciências", modelo s3-pro).

A Fish não devolve o tempo de cada palavra, e transcrever com tempos lá custa caro; então os tempos saem
aqui mesmo, sem serviço de fora:
  1. converte voz_final/fish/bruto/<id>.mp3 em voz_final/fish/<id>.wav (44,1 kHz mono), cortando o silêncio
     das pontas (sobram 30 ms antes da fala e 150 ms depois);
  2. acha as pausas da fala pela energia do som (quadros de 10 ms);
  3. decide, por programação dinâmica, quais pausas caem entre quais palavras (pontuação puxa a pausa);
  4. reparte cada trecho entre pausas pelas palavras, no peso de cada uma na voz-guia (fala sem as pausas
     dela) somado ao número de letras, e encosta cada divisa no vale de energia mais próximo (até 60 ms).
Grava saida/falas_voz.json no formato do voz_lotus/montar_linhas.mjs.
Uso (da raiz do repositório): python3 estudio/espaco/projetos/sol_explodisse/voz_fish/voz_fish.py
Depois: node estudio/espaco/projetos/sol_explodisse/voz_fish/montar_linhas.mjs"""
import json, math, os, re, subprocess, sys, wave
import numpy as np

S = os.path.dirname(os.path.abspath(__file__))
P = os.path.dirname(S)  # a pasta do projeto
SR = 44100
HOP = 0.01   # passo do envelope, em s
JAN = 0.025  # janela do envelope, em s

rot = json.load(open(os.path.join(P, "roteiro.json")))
guia = json.load(open(os.path.join(P, "linhas_guia.json")))
if guia.get("voz") == "final":
    sys.exit("linhas_guia.json devia ser a voz-guia")


def ler_mp3(arq):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32) / 32768.0


def ler_wav(arq):
    with wave.open(arq) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if w.getnchannels() > 1:
            x = x.reshape(-1, w.getnchannels()).mean(axis=1)
        return x, w.getframerate()


def gravar_wav(arq, x):
    with wave.open(arq, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def envelope(x, sr):
    """dB de cada quadro de 10 ms (janela de 25 ms centrada)."""
    h, j = int(sr * HOP), int(sr * JAN)
    n = max(1, len(x) // h)
    pad = np.pad(x, (j // 2, j))
    e = np.array([np.sqrt(np.mean(pad[i * h:i * h + j] ** 2)) for i in range(n)])
    return 20 * np.log10(e + 1e-6)


def trechos_baixos(db, limiar, t_ini, t_fim, minimo):
    """Pausas: trechos com o envelope abaixo do limiar, dentro de [t_ini, t_fim], com pelo menos `minimo` s."""
    out, ini = [], None
    for i, v in enumerate(db):
        t = i * HOP
        baixo = v < limiar and t_ini < t < t_fim
        if baixo and ini is None:
            ini = t
        elif not baixo and ini is not None:
            if t - ini >= minimo:
                out.append((ini, t))
            ini = None
    return out


def limpa(w):
    return re.sub(r"[^\wÀ-ÿ]", "", w)


def pen_divisa(palavra):
    """Quanto custa pôr uma pausa depois desta palavra: pontuação forte é de graça."""
    if palavra[-1:] in ".?!:;":
        return 0.0
    if palavra[-1:] == ",":
        return 0.05
    return 0.6


def alinhar(palavras, pesos, ini, fim, pausas, db):
    n = len(palavras)
    W = np.concatenate([[0.0], np.cumsum(pesos)])
    longas = sum(b - a for a, b in pausas if b - a >= 0.15)
    taxa = (fim - ini - longas) / W[-1]

    def seg(ta, tb, ka, kb):
        d = tb - ta
        if d <= 0.04 * (kb - ka) or kb <= ka:
            return math.inf
        return 2.0 * abs(math.log(d / (taxa * (W[kb] - W[ka]))))

    def pula(p):
        return 0.3 + 4.0 * max(0.0, (p[1] - p[0]) - 0.08)

    m = len(pausas)
    pulos = [0.0] + [pula(p) for p in pausas]
    acum = np.cumsum(pulos)  # acum[j] = soma dos pulos das pausas 1..j
    INF = math.inf
    f = [[INF] * n for _ in range(m + 1)]  # f[j][k]: pausa j é a divisa depois da palavra k
    de = [[None] * n for _ in range(m + 1)]
    f[0][0] = 0.0
    fim_p = lambda j: ini if j == 0 else pausas[j - 1][1]
    for j in range(1, m + 1):
        a = pausas[j - 1][0]
        for k in range(1, n):
            melhor, arg = INF, None
            for j2 in range(0, j):
                for k2 in range(0, k):
                    if f[j2][k2] == INF:
                        continue
                    c = f[j2][k2] + (acum[j - 1] - acum[j2]) + seg(fim_p(j2), a, k2, k)
                    if c < melhor:
                        melhor, arg = c, (j2, k2)
            if arg is not None:
                f[j][k] = melhor + pen_divisa(palavras[k - 1])
                de[j][k] = arg
    melhor, arg = INF, None
    for j in range(0, m + 1):
        for k in range(0, n):
            if f[j][k] == INF:
                continue
            c = f[j][k] + (acum[m] - acum[j]) + seg(fim_p(j), fim, k, n)
            if c < melhor:
                melhor, arg = c, (j, k)
    cortes = []  # (k, t_fim_da_palavra_k, t_ini_da_palavra_k+1)
    j, k = arg
    while j > 0:
        cortes.append((k, pausas[j - 1][0], pausas[j - 1][1]))
        j, k = de[j][k]
    cortes.reverse()

    t0, t1 = [0.0] * n, [0.0] * n
    bordas = [(0, ini)] + [(k, b) for k, _, b in cortes]
    finais = [(k, a) for k, a, _ in cortes] + [(n, fim)]
    for (ka, ta), (kb, tb) in zip(bordas, finais):
        tot = W[kb] - W[ka]
        for i in range(ka, kb):
            t0[i] = ta + (tb - ta) * (W[i] - W[ka]) / tot
            t1[i] = ta + (tb - ta) * (W[i + 1] - W[ka]) / tot
        # encosta cada divisa interna no vale de energia mais perto (até 60 ms), se o vale for fundo
        med = float(np.median(db[int(ta / HOP):max(int(ta / HOP) + 1, int(tb / HOP))]))
        for i in range(ka, kb - 1):
            t = t1[i]
            lo, hi = int((t - 0.06) / HOP), int((t + 0.06) / HOP) + 1
            lo, hi = max(lo, int(ta / HOP) + 2), min(hi, int(tb / HOP) - 2)
            if hi - lo < 2:
                continue
            q = lo + int(np.argmin(db[lo:hi]))
            if db[q] < med - 12:
                novo = q * HOP
                if t0[i] + 0.04 < novo < t1[i + 1] - 0.04:
                    t1[i] = t0[i + 1] = novo
    usadas = [palavras[k - 1] for k, _, _ in cortes]
    return t0, t1, taxa, usadas


saida, relato, total = [], [], 0.0
os.makedirs(os.path.join(P, "voz_final", "fish"), exist_ok=True)
for f in rot["falas"]:
    i = f["id"]
    texto = " ".join(p.split("|")[0] for p in f["pedacos"]).replace("*", "")
    palavras = texto.split()

    # 1. o arquivo, sem o silêncio das pontas
    x = ler_mp3(os.path.join(P, "voz_final", "fish", "bruto", i + ".mp3"))
    db = envelope(x, SR)
    ref = float(np.percentile(db, 95))
    acima = np.where(db > ref - 30)[0]
    ini, fim = acima[0] * HOP, (acima[-1] + 1) * HOP
    a, b = max(0.0, ini - 0.03), min(len(x) / SR, fim + 0.15)
    x = x[int(a * SR):int(b * SR)]
    gravar_wav(os.path.join(P, "voz_final", "fish", i + ".wav"), x)
    db = envelope(x, SR)
    ini, fim = ini - a, fim - a

    # 2. as pausas
    pausas = trechos_baixos(db, ref - 30, ini + 0.05, fim - 0.05, 0.08)

    # 3. o peso de cada palavra: fala da voz-guia sem as pausas dela, mais o número de letras
    l = next(x for x in guia["linhas"] if x["id"] == i)
    gw = [w for p in l["pedacos"] for w in p["palavras"]]
    if len(gw) != len(palavras):
        sys.exit(f"{i}: a voz-guia tem {len(gw)} palavras e o roteiro {len(palavras)}")
    gx, gsr = ler_wav(os.path.join(P, l["arquivo"]))
    gdb = envelope(gx, gsr)
    gref = float(np.percentile(gdb, 95))
    gpausas = trechos_baixos(gdb, gref - 30, 0, len(gx) / gsr, 0.05)
    gdur = []
    for w in gw:
        w0, w1 = w["t0"] - l["t0"], w["t1"] - l["t0"]
        sil = sum(max(0.0, min(w1, q1) - max(w0, q0)) for q0, q1 in gpausas)
        gdur.append(max(0.06, (w1 - w0) - sil))
    letras = [len(limpa(w)) + 1.5 for w in palavras]
    pesos = 0.5 * np.array(gdur) / sum(gdur) + 0.5 * np.array(letras) / sum(letras)

    t0, t1, taxa, usadas = alinhar(palavras, pesos, ini, fim, pausas, db)
    saida.append({"id": i, "palavras": [{"t0": round(p, 3), "t1": round(q, 3)} for p, q in zip(t0, t1)],
                  "arquivo": f"voz_final/fish/{i}.wav"})
    dur = len(x) / SR
    total += dur + f.get("pausa", 0)
    relato.append(f"{i}: {dur:.2f} s, fala {ini:.2f}-{fim:.2f}, pausas " +
                  (" ".join(f"{p:.2f}-{q:.2f}" for p, q in pausas) or "nenhuma") +
                  f" -> depois de: {' | '.join(usadas) or 'nenhuma'}")

os.makedirs(os.path.join(P, "saida"), exist_ok=True)
json.dump(saida, open(os.path.join(P, "saida", "falas_voz.json"), "w"), ensure_ascii=False, indent=1)
print("\n".join(relato))
print(f"soma das falas e pausas do roteiro: {total:.2f} s")
