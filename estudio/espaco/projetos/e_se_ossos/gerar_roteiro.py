#!/usr/bin/env python3
"""Gera o roteiro.json de "E se os seus ossos fossem indestrutíveis?" (a fala e o que cada pedaço mostra)."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
F = [
 ('A1', ['E se os seus *ossos*|osso', 'fossem *indestrutíveis*?|osso,martelo']),
 ('A2', ['Você cai do telhado,|mascote', 'bate no chão|mascote', 'e nada quebra.|esqueleto']),
 ('A3', ['Parece um superpoder.|mascote', 'Mas é uma *armadilha*.|esqueleto']),
 ('B1', ['O crânio para na hora.|cranio', 'O *cérebro*, não.|cerebro', 'Ele continua descendo|cerebro', 'e bate lá dentro.|cerebro']),
 ('B2', ['O *coração* vai junto,|coracao', 'e o tranco pode rasgar|arteria', 'a maior *artéria* do corpo.|arteria']),
 ('C1', ['E o pior|mascote', 'nem é a queda.|mascote']),
 ('C2', ['Agora mesmo,|osso', 'tem células *comendo*|comiloes', 'o seu osso velho,|comiloes', 'e outras construindo um novo.|obreiros']),
 ('C3', ['Em uns *dez anos*,|relogio', 'o esqueleto inteiro|osso', 'já foi trocado.|osso']),
 ('D1', ['É essa *obra*|obreiros', 'que mantém ele forte.|osso', 'No indestrutível, ela para.|comiloes']),
 ('D2', ['E tem mais:|cofre', 'o osso é o *cofre*|cofre', 'que guarda o seu *cálcio*.|calcio']),
 ('D3', ['Quando falta no sangue,|sangue', 'o corpo tira de lá.|calcio']),
 ('D4', ['Com o cofre trancado,|cofre', 'o coração pode|coracao2', 'perder o *ritmo*.|coracao2']),
 ('E1', ['E tem um caso real:|medica', 'numa doença rara,|medica', 'o osso não se renova.|osso']),
 ('E2', ['Ele fica denso|marmore', 'como *mármore*...|marmore', 'e quebra *mais fácil*.|quebra']),
 ('Q1', ['E você,|mascote', 'já quebrou algum osso?|gesso', 'Comenta aí.|mascote']),
]
FONTES = [
 'O cérebro bate no crânio por dentro numa parada brusca, mesmo sem fratura. StatPearls: https://www.ncbi.nlm.nih.gov/books/NBK536965/',
 'Quedas altas e outras desacelerações bruscas podem romper a aorta, a maior artéria do corpo, num ponto em que ela é presa. StatPearls: https://www.ncbi.nlm.nih.gov/books/NBK459337/',
 'Osteoclastos desfazem o osso velho e osteoblastos fazem o novo; o esqueleto do adulto é trocado em cerca de dez anos. PubMed: https://pubmed.ncbi.nlm.nih.gov/23781526/',
 'Quase todo o cálcio do corpo fica nos ossos e dentes. NIH: https://ods.od.nih.gov/factsheets/calcium-consumer/',
 'O corpo tira cálcio do osso para manter o nível do sangue. Manual MSD: https://www.msdmanuals.com/home/hormonal-and-metabolic-disorders/electrolyte-balance/overview-of-calciums-role-in-the-body',
 'Cálcio baixo no sangue pode alterar o ritmo do coração. Cleveland Clinic: https://my.clevelandclinic.org/health/diseases/23143-hypocalcemia',
 'Osteopetrose ("ossos de mármore"): o osso velho não é reciclado, fica denso e quebra com facilidade. Manual MSD: https://www.msdmanuals.com/pt-br/casa/problemas-de-sa%C3%BAde-infantil/dist%C3%BArbios-%C3%B3sseos-nas-crian%C3%A7as/osteopetroses',
 'A maquete é ilustrativa e não está em escala: as células são microscópicas, o ossão, o cofre e a tela de raio X são figuras.',
]
r = {'titulo': 'E se os seus ossos fossem indestrutíveis?', 'pergunta_mae': 'E se os seus ossos fossem indestrutíveis?', 'perfil': '@Procureiea', 'fontes': FONTES,
     'voz_guia': {'mac': 'Luciana', 'taxa': 190}, 'voz_final': {'servico': 'elevenlabs', 'id': 'hzcQtaL2e6Qrqg03np6e', 'modelo': 'eleven_v4'},
     'falas': [{'id': i, 'pausa': 0.12, 'pedacos': p} for i, p in F]}
json.dump(r, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
txt = ' '.join(x.split('|')[0].replace('*', '') for _, p in F for x in p)
print(len(txt.split()), 'palavras,', len(txt), 'letras'); print(txt)
