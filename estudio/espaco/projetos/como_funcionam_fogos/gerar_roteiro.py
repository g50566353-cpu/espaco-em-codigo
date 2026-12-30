#!/usr/bin/env python3
"""Gera o roteiro.json de "Como os fogos de artifício fazem cores e desenhos" (fala | o que a tela tem de mostrar)."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
FALAS = {
 'A1': ['Um fogo de artifício|capsula', 'não explode de qualquer jeito:|capsula'],
 'A2': ['tem um *desenho* escondido|capsula', 'lá *dentro*.|capsula'],
 'B1': ['Abre a cápsula e olha:|coracao', 'um monte de *bolinhas* de pólvora,|coracao', 'já arrumadas em forma de *coração*.|coracao'],
 'B2': ['O desenho que tá aqui|coracao', 'é o que abre no *céu*.|fogo'],
 'C1': ['Pra subir, ela entra num *tubo*.|tubo', 'A carga de baixo explode|carga', 'e *cospe* a cápsula lá pra cima.|capsula'],
 'C2': ['Esse mesmo fogo acende|pavio', 'um *pavio* lento.|pavio', 'Ele vai queimando enquanto ela sobe,|pavio', 'e só chega no meio lá no *alto*.|pavio'],
 'C3': ['Aí...|pavio', '*bum*!|fogo', 'As bolinhas voam todas *juntas*,|fogo', 'e o coração cresce inteiro.|fogo'],
 'D1': ['E a *cor*?|metais', 'É *metal* esquentando!|metais'],
 'D2': ['*Cobre* dá azul.|cobre', '*Estrôncio*, vermelho.|estroncio', '*Sódio*, amarelo.|sodio', 'E *bário*, verde.|bario'],
 'D3': ['E o azul é o mais *difícil* de fazer!|cobre'],
 'Q1': ['Qual cor de fogo você acha|cores', 'mais *bonita*?|cores', '*Comenta* aí!|cores'],
}
FONTES = [
 'O desenho: as bolinhas (estrelas) são arrumadas dentro da cápsula no formato que vai aparecer no céu, e a carga do meio empurra todas para fora ao mesmo tempo. AIP Inside Science: https://www.aip.org/inside-science/firework-shapes-smiley-faces-hearts-and-stars-oh-my ; Live Science: https://www.livescience.com/33369-fireworks-shapes-patterns-pyrotechnics.html',
 'O tubo (morteiro), a carga de subida e o pavio de atraso, que acende no disparo e queima enquanto a cápsula sobe. NOVA/PBS: https://www.pbs.org/wgbh/nova/fireworks/anat_nf.html ; NBC News: https://www.nbcnews.com/news/amp/wbna52374833 ; patente US 9.506.730: https://patents.google.com/patent/US9506730',
 'As cores: sais de estrôncio (vermelho), sódio (amarelo), bário (verde) e cobre (azul) emitem luz quando esquentam. NOVA/PBS: https://www.pbs.org/wgbh/nova/article/fireworks-chemistry-colors ; Science Friday: https://www.sciencefriday.com/?p=22205',
 'O azul é o mais difícil: quente demais, a cor do cobre desbota. Science Friday e NOVA (os mesmos endereços).',
 'Nada está em escala. São compostos dos metais (sais), não pedaços de metal puro; a fala simplifica. O desenho é plano: de lado, o coração vira uma linha.',
]
json.dump({'titulo': 'Como os fogos de artifício fazem cores e desenhos', 'pergunta_mae': 'Como um fogo de artifício desenha um coração no céu?', 'perfil': '@Procureiea', 'fontes': FONTES, 'voz_guia': {'mac': 'Luciana', 'taxa': 190},
 'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': [{'id': k, 'pausa': 0.08, 'pedacos': v} for k, v in FALAS.items()]}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
print(sum(len(p.split('|')[0].split()) for v in FALAS.values() for p in v), 'palavras')
