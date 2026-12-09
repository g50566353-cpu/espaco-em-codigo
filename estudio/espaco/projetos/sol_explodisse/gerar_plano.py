"""Gera o plano.json do vídeo 'E se o Sol explodisse?' (um palco só: o Sol embaixo, a Terra em cima).
Uso: python3 estudio/espaco/projetos/sol_explodisse/gerar_plano.py"""
import json, os
P = os.path.dirname(os.path.abspath(__file__))
TERRA = [12, 0, 0]
def cam(ocupa=0.66, az=0, el=6, mm=35, enq=("sol", "terra"), **k):
    c = {"enquadrar": list(enq), "ocupa": ocupa, "az": az, "el": el, "mm": mm, "roll": 90, "so_altura": True}
    c.update(k); return c
objetos = {
 "sol": {"corpo": "estrelaG", "pos": [0, 0, 0], "raio": 2.5, "halo": 3, "entra": "cresce", "sai": "direto",
         "mostrar": [["inicio", "A1:explodisse+0.3"], ["C1+0.15", "D1.3"]], "fundo": True},
 "terra": {"corpo": "terra", "pos": TERRA, "raio": 0.9, "girar": 0.3, "sai": "direto",
           "mostrar": [["inicio", "B2.3:arrancando+0.25"], ["C1+0.15", "fim+3"]]},
 "linha": {"tipo": "linha", "de": "sol", "para": "terra", "cor": "#FFC94D", "largura": 2, "tracejada": True,
           "desenha": ["A2", "A2.1.fim"], "mostrar": [["A2", "B2.3"]]},
 "explosao": {"tipo": "brilho", "pos": [0, 0, 0], "raio": 3.2, "cor": "#FF8A3D", "opacidade": 0.85,
              "mostrar": [["A1:explodisse+0.2", "C1+0.4"]]},
 "luz": {"tipo": "brilho", "pos": [0, 0, 0], "raio": 1.1, "cor": "#FFF3B0", "opacidade": 1,
         "mostrar": [["A3.2", "B1.3"]], "movimentos": [{"de": "A3.2", "ate": "B1", "para": [11.2, 0, 0], "curva": "meio"}]},
 "calor": {"tipo": "casca", "em": "terra", "raio": 1.1, "cor": "#FF2A1A", "opacidade": 0.75, "aponta": "sol",
           "esticar": 1.0, "mostrar": [["B1.3:ferver", "B2.3:arrancando+0.25"]]},
 "calorDia": {"tipo": "brilho", "pos": [11.25, 0, 0], "raio": 0.9, "cor": "#FF3B1F", "opacidade": 0.9,
              "mostrar": [["B1.3:ferver", "B2.3:arrancando+0.25"]]},
 "gas": {"tipo": "casca", "em": [0, 0, 0], "raio": 3.4, "cor": "#FF8A3D", "opacidade": 0.5, "borda": 1.0,
         "mostrar": [["B2-0.15", "C1+0.4"]], "escala": [{"de": "B2-0.15", "ate": "B2.3:arrancando", "para": 3.8, "curva": "meio"}]},
 "estrela": {"corpo": "estrelaB", "pos": [0, 7.2, 0], "raio": 3.6, "halo": 2.5, "entra": "cresce", "sai": "direto",
             "mostrar": [["C2.1", "D1"]], "fundo": True},
 "mercurio": {"corpo": "mercurio", "pos": [4.6, 0, 0], "raio": 0.35, "entra": "cresce", "sai": "direto",
              "mostrar": [["D1.2", "D2.2.fim-0.05"]]},
 "venus": {"corpo": "venus", "pos": [7.4, 0, 0], "raio": 0.6, "entra": "cresce", "sai": "direto",
           "mostrar": [["D1.2", "D2.3.fim"]]},
 "gigante": {"corpo": "gigante", "pos": [0, 0, 0], "raio": 2.5, "halo": 2, "entra": "direto",
             "mostrar": [["D1.3", "fim+3"]], "fundo": True,
             "escala": [{"de": "D1.3", "ate": "D1.fim", "para": 1.5, "curva": "suave"},
                        {"de": "D2.2", "ate": "D2.2.fim", "para": 1.95, "curva": "meio"},
                        {"de": "D2.3", "ate": "D2.3.fim", "para": 3.25, "curva": "meio"},
                        {"de": "Q1", "ate": "fim", "para": 4.15, "curva": "suave"}]},
 "orbitaTerra": {"tipo": "orbita", "em": [0, 0, 0], "raio": 12, "destaque": True, "mostrar": [["Q1.3", "fim+3"]]},
}
planos = [
 {"de": "inicio", "novo": "o Sol embaixo e a Terra em cima; o Sol explode", "longo": True, "continuo": False,
  "camera": {"de": cam(0.70, az=0), "para": cam(0.72, az=6), "curva": "suave"}},
 {"de": "A2", "novo": "a linha da distância entre o lugar do Sol e a Terra, que segue calma", "longo": True, "continuo": True,
  "camera": {"de": cam(0.72, az=6), "para": cam(0.70, az=10, el=8), "curva": "suave"}},
 {"de": "A3", "novo": "a luz sai do lugar do Sol e anda pela linha", "longo": True, "continuo": True,
  "camera": {"de": cam(0.70, az=10, el=8), "para": cam(0.70, az=12, el=8), "curva": "suave"}},
 {"de": "B1", "novo": "a luz chega e o lado de dia da Terra fica vermelho (chegando perto da Terra)", "heroi": "terra", "longo": True, "continuo": True,
  "camera": {"de": cam(0.70, az=12, el=8), "para": cam(0.30, az=20, el=10, enq=("terra",)), "curva": "suave"}},
 {"de": "B2", "novo": "a casca de gás cresce desde o Sol até a Terra e ela se desfaz", "longo": True, "continuo": True,
  "camera": {"de": cam(0.30, az=20, el=10, enq=("terra",)), "para": cam(0.80, az=14, el=8), "curva": "suave"}},
 {"de": "C1", "novo": "rebobina: o Sol volta inteiro e a Terra também", "heroi": "sol", "longo": True, "continuo": True,
  "camera": {"de": cam(0.80, az=14, el=8), "para": cam(0.72, az=6, el=6), "curva": "suave"}},
 {"de": "C2", "novo": "ao lado do Sol, uma estrela bem maior e azulada", "longo": True, "continuo": True,
  "camera": {"de": cam(0.5, az=4, enq=("sol", "estrela"), so_altura=False), "para": cam(0.5, az=6, enq=("sol", "estrela"), so_altura=False), "curva": "suave"}},
 {"de": "D1", "novo": "o Sol incha e fica vermelho; Mercúrio e Vênus aparecem", "longo": True, "continuo": True,
  "camera": {"de": cam(0.5, az=4, enq=("sol", "estrela"), so_altura=False), "para": cam(0.62, az=8, el=8), "curva": "suave"}},
 {"de": "D2", "novo": "a gigante engole Mercúrio e depois Vênus", "longo": True, "continuo": True,
  "veu": True, "camera": {"de": cam(0.62, az=8, el=8), "para": cam(0.64, az=12, el=10), "curva": "suave"}},
 {"de": "Q1", "novo": "a borda da gigante chega perto da órbita da Terra", "longo": True, "continuo": True,
  "veu": True, "camera": {"de": cam(0.64, az=12, el=10), "para": cam(0.62, az=18, el=12), "curva": "suave"}},
]
eventos = [
 {"tipo": "explosao", "em": "A1:explodisse", "alvo": "sol", "raio": 4, "cor": "fogo", "dur": 1.4, "esconde": False},
 {"tipo": "pulso", "em": "A3.2", "ate": "B1", "de": "sol", "para": "terra", "cor": "#FFE48A", "tamanho": 0.6},
 {"tipo": "clarao", "em": "B1", "alvo": "terra", "forca": 0.9, "dur": 0.6, "cor": "fogo"},
 {"tipo": "explosao", "em": "B2.3:arrancando", "alvo": "terra", "raio": 1.6, "cor": "fogo", "dur": 1.0, "esconde": False},
 {"tipo": "rebobinar", "em": "C1+0.05", "ate": "C1+0.9"},
 {"tipo": "som", "em": "A1:explodisse", "nota": "impacto"},
 {"tipo": "som", "em": "B1", "nota": "grave"},
 {"tipo": "som", "em": "C1+0.05", "nota": "plim"},
 {"tipo": "som", "em": "D1.4", "nota": "grave"},
 {"tipo": "som", "em": "Q1", "nota": "plim"},
]
for p in planos:
    p["leg"] = 0.8
plano = {"titulo": "E se o Sol explodisse?", "estilo": "vivo", "cauda": 1.7, "luz": {"de": "sol"},
         "objetos": objetos, "planos": planos, "eventos": eventos}
json.dump(plano, open(os.path.join(P, "plano.json"), "w"), ensure_ascii=False, indent=1)
print("plano.json:", len(planos), "planos,", len(objetos), "objetos")
