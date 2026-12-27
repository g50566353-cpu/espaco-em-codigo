#!/usr/bin/env python3
"""Gera o roteiro.json de "E se você respirasse debaixo d'água?" (a fala e o que cada pedaço mostra)."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
F = [
 ('A1', ['E se você *respirasse*|mascote', "debaixo d'água?|mascote"]),
 ('A2', ['Ia morar no *mar*:|casa', 'sofá na areia|sofa', 'e *baleia* na janela!|baleia']),
 ('A3', ['Só que, no primeiro dia,|mascote', 'já começa o *problema*.|mascote']),
 ('B1', ['A água rouba|calor', 'o seu *calor*|calor', 'umas *vinte e cinco vezes*|calor,bolha', 'mais rápido que o ar.|bolha']),
 ('B2', ['Até em mar morninho,|mascote', 'você ia *tremer* de frio.|mascote']),
 ('C1', ['Aí você rala o dedo,|dedo', 'e o sangue sai...|dedo', '*verde*!|dedo']),
 ('C2', ['É que a água engole|cores', 'a luz *vermelha* primeiro.|cores', 'Lá no fundo,|cores', 'só sobra o *azul*.|cores']),
 ('D1', ['Alguém te chama,|amiga', 'e você não sabe de *onde*!|mascote']),
 ('D2', ['O som corre|som', '*quatro vezes* mais rápido,|som', 'e chega quase junto|som', 'nos dois *ouvidos*.|mascote']),
 ('E1', ['E no meio de tanta água,|mascote', 'você ia morrer de *sede*!|copo']),
 ('E2', ['Beber água *salgada*|copo', 'seca você por dentro.|gotas']),
 ('E3', ['O peixe se vira:|peixe', 'joga o *sal* fora|sal', 'pelas *guelras*.|sal']),
 ('F1', ['E tem gente de verdade|bajau', 'que chega perto:|bajau', 'os *Bajau*,|bajau', 'os nômades do mar.|barco']),
 ('F2', ['O *baço* deles|baco', 'é *cinquenta por cento* maior,|baco', 'tipo um tanque extra|baco', 'de *oxigênio*!|baco']),
 ('Q1', ['E você:|mascote', 'ia *morar* no fundo do mar?|mascote', '*Comenta* aí.|mascote']),
]
FONTES = [
 'A água conduz o calor do corpo cerca de 25 vezes mais rápido que o ar. OSHA: https://obis.osha.gov/dte/grant_materials/fy12/sh-23584-12/ColdWaterImmersion.pdf ; Divers Alert Network: https://dan.org/?p=25007 (o fator vem da condutividade térmica; a perda real depende também da circulação do sangue).',
 'O vermelho é a primeira cor que a água absorve e o azul é a que vai mais fundo. NOAA: https://oceanexplorer.noaa.gov/facts/red-color.html . Sem o vermelho, o sangue parece verde (por volta de 10 a 15 m, conforme a água). West Texas A&M: https://wtamu.edu/~cbaird/sq/2015/07/16/is-human-blood-ever-any-color-other-than-red/',
 'O som anda de 4,3 a 4,5 vezes mais rápido na água e a diferença entre os dois ouvidos quase some, por isso é difícil saber de onde ele vem. https://www.ipm.org/show/amomentofscience/2019-09-12/listening-underwater ; Scientific American: https://www.scientificamerican.com/article/what-do-you-hear-underwater/',
 'Beber água do mar desidrata: o rim gasta mais água para jogar o sal fora do que a pessoa bebeu. NOAA: https://oceanservice.noaa.gov/facts/drinksw.html',
 'O peixe ósseo do mar bebe água salgada e joga o excesso de sal fora por células das guelras (osmorregulação).',
 'O baço dos Bajau é cerca de 50% maior que o dos vizinhos Saluan, que não mergulham (Ilardo e outros, Cell, 2018); o baço solta glóbulos vermelhos com oxigênio no mergulho. Berkeley: https://news.berkeley.edu/2018/04/19/enlarged-spleen-key-to-diving-endurance-of-sea-nomads/ . Eles prendem o ar; não respiram na água.',
 'A maquete é ilustrativa e não está em escala: as bolinhas de calor, as faixas de luz, os cubos de sal e os dois baços são figuras.',
]
r = {'titulo': "E se você respirasse debaixo d'água?", 'pergunta_mae': "E se você respirasse debaixo d'água?", 'perfil': '@Procureiea', 'fontes': FONTES,
     'voz_guia': {'mac': 'Luciana', 'taxa': 190}, 'voz_final': {'servico': 'elevenlabs', 'id': '6b528d43-c056-4a2f-9d82-1591a7ba13b0', 'modelo': 'eleven_v4', 'nome': 'John (Higgsfield)'},
     'falas': [{'id': i, 'pausa': 0.12, 'pedacos': p} for i, p in F]}
json.dump(r, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
txt = ' '.join(x.split('|')[0].replace('*', '') for _, p in F for x in p)
print(len(txt.split()), 'palavras,', len(txt), 'letras'); print(txt)
