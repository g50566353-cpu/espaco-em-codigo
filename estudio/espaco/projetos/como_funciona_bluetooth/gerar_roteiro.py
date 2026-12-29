#!/usr/bin/env python3
"""Gera o roteiro.json de "Como funciona o Bluetooth" (fala | o que a tela tem de mostrar)."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
FALAS = {
 'A1': ['Seu fone toca música|fone', 'sem nenhum *fio*.|fone'],
 'A2': ['Então como ela|notas', '*atravessa* o ar?|notas'],
 'B1': ['Primeiro, o celular|celular', 'transforma a música|celular', 'em *zeros* e *uns*.|bits'],
 'B2': ['Aí ele grita isso|ondas', 'em ondas de *rádio*,|ondas', 'que ninguém *vê*.|ondas'],
 'B3': ['Onda *apertada* é um,|onda', 'onda *esticada* é zero.|onda'],
 'C1': ['Só que o ar tá *lotado*:|vizinhos', 'tem wi-fi,|roteador', 'tem *micro-ondas*...|microondas'],
 'C2': ['Então o Bluetooth *pula*!|pacote', 'São *setenta e nove* pistas,|pistas', 'e ele troca de pista|pacote', '*mil e seiscentas* vezes|contador', 'por segundo!|contador'],
 'C3': ['Pista ocupada?|ocupada', 'Ele *desvia*.|pacote'],
 'D1': ['E só o seu fone entende,|fone', 'porque, quando você *pareia*,|chaves', 'os dois trocam|chaves', 'uma *chave* secreta.|chaves'],
 'E1': ['Mas o sinal tem um *inimigo*:|mascote', '*você*!|mascote'],
 'E2': ['Seu corpo é cheio de *água*,|agua', 'e água *engole* essa onda.|agua'],
 'E3': ['Por isso às vezes falha|bolso', 'com o celular no *bolso*.|bolso'],
 'F1': ['E esse nome?|rei', 'É de um *rei* antigo,|rei', 'o Haroldo *Dente Azul*,|dente', 'que uniu a Dinamarca|reinos', 'e a *Noruega*.|reinos'],
 'Q1': ['E você:|mascote', 'usa fone pra *estudar*|estudar', 'ou pra *fugir* do mundo?|fugir'],
}
FONTES = [
 'Setenta e nove canais de 1 MHz e 1.600 saltos por segundo (valor nominal do Bluetooth clássico, o usado para música; o Bluetooth LE usa 40 canais). MathWorks: https://ch.mathworks.com/help/bluetooth/ug/end-to-end-bluetooth-br-edr-phy-simulation-with-wlan-interference-and-adaptive-frequency-hopping.html',
 'Desvio dos canais ocupados: salto de frequência adaptativo, na especificação desde a versão 1.2 (2003), com pelo menos vinte canais em uso. Patente US 7.773.560: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7773560',
 'Zero e um viram duas frequências vizinhas (GFSK): a do um é um pouco mais alta, então a onda é um pouco mais curta. Na vida real a diferença é minúscula; na tela ela é exagerada. A música é comprimida por um codec, como o SBC. https://www.rtings.com/headphones/learn/what-is-bluetooth ; https://gcore.com/learning/how-bluetooth-audio-works',
 'A faixa de 2,4 GHz é dividida com o wi-fi e com o vazamento dos fornos de micro-ondas. Patente US 6.704.346: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6704346',
 'Parear cria chaves secretas compartilhadas, guardadas para as próximas conexões. https://www.rtings.com/headphones/learn/what-is-bluetooth',
 'O corpo atrapalha: medidas mostram cerca de 15 dB a menos com uma pessoa na frente do aparelho, porque a água absorve em 2,4 GHz. https://arxiv.org/pdf/2006.06822',
 'O nome: Harald "Bluetooth" Gormsson, conhecido por unir a Dinamarca e a Noruega em 958. Bluetooth SIG: https://bluetooth.com/about-us/bluetooth-origin/',
 'Nada está em escala. As cores das ondas, as pistas e as chaves são desenhos para explicar.',
]
json.dump({'titulo': 'Como funciona o Bluetooth', 'pergunta_mae': 'Como a música chega no fone sem fio?', 'perfil': '@Procureiea', 'fontes': FONTES, 'voz_guia': {'mac': 'Luciana', 'taxa': 190},
 'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': [{'id': k, 'pausa': 0.12, 'pedacos': v} for k, v in FALAS.items()]}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
print(sum(len(p.split('|')[0].split()) for v in FALAS.values() for p in v), 'palavras')
