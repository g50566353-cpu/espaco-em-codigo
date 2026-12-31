#!/usr/bin/env python3
"""Gera o roteiro.json de "Como funciona a ponta da caneta esferográfica" (fala | o que a tela tem de mostrar).
A primeira e a última fala foram escritas por quem pediu o vídeo. Sem pausa entre as falas: ritmo acelerado."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
FALAS = {
 'A1': ['Tem uma peça *menor* que um *milímetro*|ponta', 'na ponta da sua caneta|ponta', 'que faz ela *não* vazar|tinta', 'no seu *bolso*.|bolso'],
 'B1': ['Olha a ponta bem de perto:|bico', 'uma *bolinha* de metal super *dura*,|bolinha', 'encaixada certinho no bico,|bolinha', 'igual um desodorante *roll-on*.|desodorante'],
 'B2': ['Parou de escrever?|papel', 'A bolinha *fecha* o bico,|bolinha', 'e a tinta, que é bem *grossa*,|tinta', '*não* escorre.|tinta'],
 'C1': ['Arrastou no papel?|papel', 'Ela *gira*, pega a tinta por trás|bolinha', 'e passa pro papel.|risco', '*Aprovado*!|risco'],
 'D1': ['Segredo *um*:|furo', 'esse furinho minúsculo|furo', 'no *meio* do tubo.|furo', 'Ele deixa o *ar* entrar|ar', 'e iguala a *pressão*.|ar'],
 'D2': ['Se *tampar* o furinho,|furo', 'forma um *vácuo*,|tinta', 'a tinta *trava*|tinta', 'e para de descer!|tinta'],
 'E1': ['Segredo *dois*:|tampa', 'o furo no *topo* da tampa|tampa', 'existe pra *salvar* vidas.|tampa'],
 'E2': ['Se uma criança *engolir* a tampa|garganta', 'sem querer,|garganta', 'o *ar* ainda passa|ar', 'por *dentro* dela.|ar'],
 'Q1': ['Você já *sabia*|mascote', 'pra que servia o *furinho*|furo', 'no meio da caneta?|furo', '*Sim* ou descobriu *agora*?|mascote'],
}
FONTES = [
 'A bolinha gira dentro de um soquete justo, funciona como tampa que segura a tinta e leva a tinta para o papel. HowStuffWorks: https://home.howstuffworks.com/pen.htm/printable',
 'A tinta a óleo da esferográfica é grossa (cerca de 10.000 a 30.000 mPa·s a 20 °C) e tinta fina demais vaza. Patente US 8.524.802: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8524802',
 'O diâmetro da bolinha dá a largura do traço: 0,7 mm nas canetas de ponta 0,7. HowStuffWorks: https://home.howstuffworks.com/pen.htm/printable . Na BIC Cristal média a ponta é de 1,0 mm, com bolinha de carboneto de tungstênio (metal muito duro): https://ie.farnell.com/bic/830864/pen-cristal-bic-black-10pk/dp/3404216 ; https://www.scientificlabs.co.uk/product/NWR1006',
 'O furo no meio do tubo iguala a pressão de dentro e de fora; sem ele se forma vácuo e a tinta para. Now I Know: https://nowiknow.com/the-hole-truth-about-ballpoint-pens/ ; Bic Cristal: https://en.wikipedia.org/wiki/Bic_Cristal',
 'O furo da tampa reduz o risco de asfixia se a tampa for aspirada (norma ISO 11540). Snopes: https://www.snopes.com/fact-check/holes-pen-caps-prevent-choking/ ; ISO: https://www.iso.org/standard/81889.html',
 'O furo da tampa reduz o risco, mas não o elimina. A caneta está ampliada e cortada ao meio; as cores são ilustrativas.',
]
json.dump({'titulo': 'Como funciona a ponta da caneta esferográfica', 'pergunta_mae': 'O que segura a tinta dentro da caneta?', 'inicio': 0, 'perfil': '@Procureiea', 'fontes': FONTES, 'voz_guia': {'mac': 'Luciana', 'taxa': 210},
 'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': [{'id': k, 'pausa': 0, 'pedacos': v} for k, v in FALAS.items()]}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
print(sum(len(p.split('|')[0].split()) for v in FALAS.values() for p in v), 'palavras'); print(' '.join(p.split('|')[0].replace('*', '') for v in FALAS.values() for p in v))
