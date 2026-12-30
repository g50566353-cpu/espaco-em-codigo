#!/usr/bin/env python3
"""Gera o roteiro.json de "Como funciona uma fechadura comum por dentro" (fala | o que a tela tem de mostrar).
A primeira e a última fala foram escritas por quem pediu o vídeo. Sem pausa entre as falas: ritmo acelerado."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
FALAS = {
 'A1': ['Por que a chave do vizinho|chave', 'entra na sua fechadura,|chave', 'mas *trava* e não gira|chave', 'de jeito nenhum?|mascote'],
 'B1': ['Olha ela por *dentro*:|fechadura', 'um cilindro que gira,|cilindro', 'preso por cinco pares de *pininhos*,|pinos', 'com molas em cima.|molas'],
 'B2': ['Essa é a *linha* de *corte*:|linha', 'se um pino atravessar ela,|linha', '*nada* gira.|cilindro'],
 'C1': ['Sem chave, os pinos de cima|pinos', 'descem e *atravessam* a linha.|linha'],
 'C2': ['A chave do vizinho cabe no buraco,|chave', 'mas os *dentes* são outros:|dentes', 'uns pinos sobem *demais*,|pinos', 'outros, de *menos*.|pinos', 'Travou! *Reprovado*!|cilindro'],
 'D1': ['Agora a chave *certa*:|chave', 'cada dentinho sobe um pino|dentes', 'na altura *exata*.|pinos'],
 'D2': ['Os cinco cortes formam|linha', 'uma linha *reta* perfeita,|linha', 'o cilindro gira *livre*|cilindro', 'e puxa o *trinco*.|trinco', '*Aprovado*!|trinco'],
 'E1': ['E o mais chocante:|dentes', 'basta *um* dente|dentes', 'com *meio* *milímetro* de diferença|dentes', 'pra um pino só|pinos', 'travar a porta *inteira*!|porta'],
 'Q1': ['Você já ficou *trancado*|porta', 'do lado de fora de casa|porta', 'sem chave?|mascote', '*Sim* ou *nunca*?|mascote'],
}
FONTES = [
 'O cilindro (tambor), a carcaça, os pares de pinos, as molas e a linha de corte; sem chave ou com a chave errada, algum pino atravessa a linha e o cilindro não gira. Wikipedia, Pin tumbler lock: https://en.wikipedia.org/wiki/Pin_tumbler_lock ; patente US 8.082.766: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8082766',
 'A chave de outra casa entra quando o perfil do buraco é igual e só os cortes (dentes) mudam. Hammer & Hand: https://hammerandhand.com/?p=3026 ; Bitting: https://en.wikipedia.org/wiki/Bitting_(key)',
 'Meio milímetro: o passo entre uma altura de corte e a seguinte é de 0,015 polegada (0,38 mm) na Schlage e 0,023 polegada (0,58 mm) na Kwikset, então meio milímetro já é outra chave. McMaster-Carr: https://www.mcmaster.com/products/lock-rekeying-kits ; Lock Picking 101: https://www.lockpicking101.com/viewtopic.php?p=280482',
 'Só vale para a chave do vizinho que tem o mesmo perfil: muitas chaves nem entram. A fechadura está ampliada e cortada ao meio; as cores são ilustrativas.',
]
json.dump({'titulo': 'Como funciona uma fechadura comum por dentro', 'pergunta_mae': 'Por que a chave do vizinho entra na sua fechadura, mas não gira?', 'inicio': 0, 'perfil': '@Procureiea', 'fontes': FONTES, 'voz_guia': {'mac': 'Luciana', 'taxa': 210},
 'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': [{'id': k, 'pausa': 0, 'pedacos': v} for k, v in FALAS.items()]}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
print(sum(len(p.split('|')[0].split()) for v in FALAS.values() for p in v), 'palavras'); print(' '.join(p.split('|')[0].replace('*', '') for v in FALAS.values() for p in v))
