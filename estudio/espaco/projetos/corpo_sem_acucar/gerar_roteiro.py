#!/usr/bin/env python3
"""Gera o roteiro.json de "30 dias sem açúcar" (fala | o que a tela tem de mostrar).
O gancho e a pergunta final foram escritos por quem pediu o vídeo. Sem pausa entre as falas: ritmo acelerado, corte seco no fim."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
FALAS = {
 'A1': ['Se você *cortar*|bolo', 'todo o *açúcar* doce|bolo,relogio', 'por *trinta* dias,|contador', 'seu *cérebro*|cerebro', 'vai tentar te *sabotar*|cerebro', 'nos *primeiros* três.|contador'],
 'B1': ['Dias um a *três*:|contador', '*abstinência*!|mascote', 'Seu *cérebro*,|cerebro', 'acostumado com *dopamina* fácil,|cerebro', 'pode te deixar *irritado*,|mascote', 'com *dor* de cabeça|mascote', 'e com vontade de *comer*|parede', 'até a *parede*.|parede', '*Reprovado*!|parede'],
 'C1': ['Dias sete a *dez*:|contador', 'a *virada*!|contador', 'Seu *paladar* muda,|lingua', 'e até uma *fruta* simples|fruta', 'começa a *parecer*|fruta', 'super *doce* e saborosa.|fruta', '*Aprovado*!|fruta'],
 'D1': ['Dia *quinze*:|contador', 'a *pele* pode começar a melhorar,|espelho', 'com menos *espinhas* e inflamação,|espelho', 'e diminui aquela *lerdeza*,|sofa', 'aquele *sono* pesado|sofa', 'logo depois de *comer*.|sofa'],
 'E1': ['Dia *trinta*:|contador', 'o *cansaço* constante pode sumir,|bateria', 'o cérebro *foca* melhor,|alvo', 'e dá até pra perder *peso*|balanca', 'sem passar *fome*.|prato'],
 'F1': ['Detalhe *chocante*:|cerebro', 'o açúcar *ativa* no cérebro|recompensa', 'a mesma área de *recompensa*|recompensa', 'que algumas *substâncias*|frasco', 'químicas *perigosas*.|frasco'],
 'Q1': ['Qual o *máximo* de dias|contador', 'que você *aguentaria* sem doce?|mascote', '*Três* dias|tres', 'ou um *mês*?|mes'],
}
FONTES = [
 'Dias 1 a 3: em 25 adolescentes que pararam com as bebidas açucaradas por 3 dias, subiram a vontade de beber e a dor de cabeça e caiu a concentração; estudo preliminar. Falbe et al., Appetite, 2019: https://pmc.ncbi.nlm.nih.gov/articles/PMC6488513',
 'Dias 7 a 10: depois de 2 semanas sem açúcar adicionado nem adoçante, 18 de 19 pessoas acharam os doces mais doces ou doces demais; grupo pequeno. Bartolotto, The Permanente Journal, 2015: https://pmc.ncbi.nlm.nih.gov/articles/PMC4500487 . Com menos açúcar por 3 meses, o doce também passou a parecer mais forte. Wise et al., 2016: https://pubmed.ncbi.nlm.nih.gov/26607941/',
 'Dia 15, pele: uma dieta de baixa carga glicêmica reduziu as lesões de acne em 12 semanas, e não em 15 dias; por isso a fala diz "pode começar". Smith et al., 2007: https://pubmed.ncbi.nlm.nih.gov/17616769/',
 'Dia 15 e dia 30, sono e cansaço: o açúcar aumentou o cansaço e baixou o estado de alerta na primeira hora depois de comer. Mantantzis et al., 2019: https://pubmed.ncbi.nlm.nih.gov/30951762/',
 'Dia 30, peso: comer menos açúcar, sem outra regra, reduziu em média 0,8 kg em adultos; por isso a fala diz "dá até pra perder", sem prometer quanto. Te Morenga et al., BMJ, 2013: https://www.bmj.com/content/346/bmj.e7492',
 'Detalhe chocante: o açúcar e algumas drogas ativam o mesmo circuito de recompensa, mas a evidência de que o açúcar vicie pessoas é fraca; por isso a fala diz "ativa", e não "vicia". Westwater et al., 2016: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5174153/ ; DiNicolantonio et al., 2017 (a favor da semelhança): https://pubmed.ncbi.nlm.nih.gov/28835408/',
]
json.dump({'titulo': '30 dias sem açúcar', 'pergunta_mae': 'O que muda no corpo em 30 dias sem açúcar?', 'inicio': 0, 'perfil': '@Procureiea', 'fontes': FONTES, 'voz_guia': {'mac': 'Luciana', 'taxa': 210},
 'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': [{'id': k, 'pausa': 0, 'pedacos': v} for k, v in FALAS.items()]}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
n = sum(len(p.split('|')[0].split()) for v in FALAS.values() for p in v); print(n, 'palavras,', round(n / 3.15, 1), 's a 3,15 palavras por segundo'); print(' '.join(p.split('|')[0].replace('*', '') for v in FALAS.values() for p in v))
