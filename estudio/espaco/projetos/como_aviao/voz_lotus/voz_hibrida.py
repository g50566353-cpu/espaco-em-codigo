"""Monta as falas do avião para o linhas.json: as que já saíram na voz Lotus (Eleven v4) entram com os tempos
de palavra do conector; as que faltam (a ElevenLabs ficou sem créditos) entram com a voz-guia, até a Lotus sair.
Grava saida/falas_voz.json no formato do montar_linhas.mjs (desta pasta). Rodar de novo quando mais falas Lotus
chegarem: basta acrescentá-las em midia.json (com os tempos de palavra) e baixar o mp3 para voz_final/bruto/<id>.mp3.
Uso (da raiz do repositório): python3 estudio/espaco/projetos/como_aviao/voz_lotus/voz_hibrida.py"""
import json, os, re, subprocess, sys

S = os.path.dirname(os.path.abspath(__file__))
P = os.path.dirname(S)  # a pasta do projeto
midia = json.load(open(os.path.join(S, "midia.json")))
rot = json.load(open(os.path.join(P, "roteiro.json")))
guia_arq = os.path.join(P, "linhas_guia.json") if os.path.exists(os.path.join(P, "linhas_guia.json")) else os.path.join(P, "linhas.json")
guia = json.load(open(guia_arq))
if guia.get("voz") == "final":
    sys.exit("o linhas.json já é o da voz final; a voz-guia está em linhas_guia.json")
texto = {f["id"]: " ".join(p.split("|")[0] for p in f["pedacos"]).replace("*", "") for f in rot["falas"]}
lotus = {f["id"]: f for f in midia["falas"]}

def dur(arq):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())

saida, fontes = [], {}
for f in rot["falas"]:
    i = f["id"]
    if i in lotus:
        bruto = os.path.join(P, "voz_final", "bruto", i + ".mp3")
        wav = os.path.join(P, "voz_final", i + ".wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", bruto, "-ar", "44100", "-ac", "1", wav], check=True)
        d = dur(wav)
        ditas = [re.sub(r"[^\wÀ-ÿ]", "", w[0]).lower() for w in lotus[i]["words"]]
        escritas = [re.sub(r"[^\wÀ-ÿ]", "", w).lower() for w in texto[i].split()]
        if ditas != escritas:
            sys.exit(f"{i}: palavras diferentes do roteiro\n  {ditas}\n  {escritas}")
        pal = [{"t0": round(a, 3), "t1": max(round(min(b, d), 3), round(a + 0.02, 3))} for _, a, b in lotus[i]["words"]]
        saida.append({"id": i, "palavras": pal, "arquivo": f"voz_final/{i}.wav"})
        fontes[i] = "lotus"
    else:
        l = next(x for x in guia["linhas"] if x["id"] == i)
        pal = [{"t0": round(w["t0"] - l["t0"], 3), "t1": round(w["t1"] - l["t0"], 3)} for p in l["pedacos"] for w in p["palavras"]]
        saida.append({"id": i, "palavras": pal, "arquivo": l["arquivo"]})
        fontes[i] = "guia"

os.makedirs(os.path.join(P, "saida"), exist_ok=True)
json.dump(saida, open(os.path.join(P, "saida", "falas_voz.json"), "w"), ensure_ascii=False, indent=1)
print(" ".join(f"{k}:{v}" for k, v in fontes.items()))
print("lotus:", sum(v == "lotus" for v in fontes.values()), "de", len(fontes))
