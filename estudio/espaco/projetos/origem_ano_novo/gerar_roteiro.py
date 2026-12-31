#!/usr/bin/env python3
"""Gera o roteiro.json de "De onde vem o Ano Novo" (fala | o que a tela tem de mostrar).
A primeira e a última fala foram escritas por quem pediu o vídeo. Sem pausa entre as falas: ritmo acelerado."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
FALAS = {
 'A1': ['O Ano Novo *não* começava em *janeiro*,|calendario', 'e a *prova* ainda tá escondida|meses', 'no nome dos *meses*.|meses'],
 'B1': ['Há quatro *mil* anos, na *Babilônia*,|babilonia', 'o ano começava em *março*,|roda', 'junto com a *primavera*.|flores', 'Em *Roma* também!|roma'],
 'B2': ['Por isso *setembro* era o mês *sete*,|setembro', '*outubro* o *oito*,|outubro', '*novembro* o *nove*|novembro', 'e *dezembro* o *dez*!|dezembro'],
 'C1': ['Aí, em quarenta e seis antes de *Cristo*,|cesar', 'Júlio *César* mudou o início|roda', 'pra primeiro de *janeiro*,|roda'],
 'C2': ['em homenagem a *Jano*,|jano', 'o deus romano de *duas* caras:|jano', 'uma olha pro ano que *passou*,|passou', 'a outra, pro que vai *chegar*.|chegar'],
 'D1': ['E a virada *não* é junta!|globo', 'Por causa dos *fusos*,|globo', 'o *Kiribati*, no Pacífico,|kiribati', 'entra no Ano Novo|kiribati', '*mais* de um dia inteiro|samoa', 'antes dos *últimos* lugares da Terra.|samoa'],
 'E1': ['Usar *branco* na virada|branco', 'é coisa quase só do *Brasil*:|branco', 'pegou nas praias do *Rio*,|praia', 'nos anos *setenta*,|praia', 'vindo da *umbanda* e do *candomblé*,|barquinho', 'pra trazer *paz* e renovação.|barquinho'],
 'F1': ['E o *barulho* da meia-noite|bambu', 'vem da *China* antiga:|fogueira', 'estouravam *bambu* no fogo|bambu', 'pra *espantar* energias ruins.|sombra'],
 'Q1': ['Você vai passar a virada|mascote', 'de *branco* na festa|mascote', 'ou de *pijama* no sofá?|pijama', '*Comenta* aí!|mascote'],
}
FONTES = [
 'As festas de ano novo mais antigas registradas têm cerca de 4.000 anos, na Babilônia, perto do equinócio da primavera (fim de março). History.com: https://www.history.com/articles/new-years',
 'O calendário romano começava em março; por isso setembro (7), outubro (8), novembro (9) e dezembro (10) têm nome de número. National Geographic: https://www.nationalgeographic.com/history/article/the-new-year-once-started-in-march-heres-why ; Encyclopaedia Romana: https://penelope.uchicago.edu/encyclopaedia_Romana/calendar/romancalendar.html',
 'Júlio César (ditador, não imperador) reformou o calendário em 46 a.C. e ele passou a valer em 1º de janeiro de 45 a.C. Os cônsules já tomavam posse em 1º de janeiro desde 153 a.C.; César tornou a data oficial. Snopes: https://www.snopes.com/articles/387886/julius-caesar-new-years-day/',
 'Janeiro tem o nome de Jano, deus dos começos, com uma cara para o passado e outra para o futuro. History.com: https://www.history.com/articles/new-years',
 'As Ilhas da Linha, no Kiribati, usam UTC+14; Samoa Americana usa UTC-11 (25 h depois) e as ilhas Baker e Howland, sem moradores, UTC-12 (26 h depois). UTC+14: https://en.wikipedia.org/wiki/UTC%2B14 ; WorldAtlas: https://www.worldatlas.com/time-zones/what-is-the-biggest-time-difference-between-two-places-on-earth.html',
 'O branco na virada vem da umbanda e do candomblé, nas oferendas a Iemanjá em Copacabana (os primeiros grupos são de antes) e se popularizou nos anos 1970. Correio Braziliense: https://www.correiobraziliense.com.br/mundo/2024/12/7023509-a-origem-dos-rituais-de-reveillon-do-brasil.html ; Jornal do Brasil: https://www.jb.com.br/editorias/2026/12/24/roupa-branca-reveillon-origem-umbanda-iemanja-copacabana.html',
 'Na China antiga, por volta de 200 a.C., bambu jogado no fogo estourava e o barulho servia para espantar maus espíritos. É a história mais contada, não um fato com data certa. History.com: https://www.history.com/articles/fireworks-vibrant-history ; Time: https://time.com/4828701/first-fireworks-history-july-4th',
]
json.dump({'titulo': 'De onde vem o Ano Novo', 'pergunta_mae': 'Por que o ano começa em 1º de janeiro?', 'inicio': 0, 'perfil': '@Procureiea', 'fontes': FONTES, 'voz_guia': {'mac': 'Luciana', 'taxa': 210},
 'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': [{'id': k, 'pausa': 0, 'pedacos': v} for k, v in FALAS.items()]}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
print(sum(len(p.split('|')[0].split()) for v in FALAS.values() for p in v), 'palavras'); print(' '.join(p.split('|')[0].replace('*', '') for v in FALAS.values() for p in v))
