#!/usr/bin/env python3
"""Gera o roteiro.json de "Como é feito um videogame" (fala | o que a tela tem de mostrar)."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
FALAS = {
 'A1': ['Dentro de todo videogame|console', 'existe uma *cidade*.|cidade'],
 'A2': ['Bora ver|mascote', 'como ela é *construída*?|fabrica'],
 'B1': ['Tudo começa|placa', 'com uma placa cheia de *ruas de cobre*,|ruas', 'por onde passa a *energia*.|energia'],
 'B2': ['Uma máquina passa|rodo', 'uma *pasta de metal*,|pasta', 'e outra coloca as *peças*.|pecas'],
 'B3': ['Tem máquina que põe|pecas', 'mais de *trinta* por segundo!|contador'],
 'C1': ['E aqui vai|chip', 'o *chefe* da cidade:|chip', 'o *chip*.|chip'],
 'C2': ['É menor que|chip', 'uma *moeda* de um real,|moeda', 'mas tem mais de *dez bilhões*|chavinhas', 'de *chavinhas*.|chavinhas'],
 'D1': ['Aí vai tudo|placaforno', 'pro *forno*,|forno', 'a uns duzentos e quarenta *graus*.|forno'],
 'D2': ['A pasta *derrete*|solda', 'e *gruda* as peças.|solda'],
 'E1': ['Só que o chip|chipquente', '*esquenta* muito jogando.|chipquente'],
 'E2': ['Então ele ganha|metal', 'um bloco de *metal*|metal', 'e um *ventilador*.|ventilador'],
 'F1': ['E a casca?|molde', 'São *bolinhas* de plástico,|bolinhas', 'derretidas|rosca', 'e apertadas numa *forma*.|molde'],
 'G1': ['Numa fábrica do *Japão*,|robos', 'trinta e dois *robôs*|robos', 'montam um videogame|robos', 'a cada *trinta* segundos!|robos'],
 'H1': ['Aí ligam, *testam*...|teste', 'funcionou?|teste', 'Vai pra *caixa*!|caixa'],
 'Q1': ['E você:|mascote', 'joga *sozinho*|sozinho', 'ou com os *amigos*?|amigos'],
}
FONTES = [
 'A placa: chapas com trilhas de cobre levam energia e sinais; a pasta de solda é aplicada por uma máscara e as peças são postas por cima, antes do forno. JLCPCB: https://jlcpcb.com/blog/reflow-soldering',
 'Mais de trinta peças por segundo: a Yamaha YRM20 chega a 115.000 peças por hora em condições ideais (cerca de 32 por segundo), e a YSM40R, a 200.000. É o máximo do fabricante, por isso a fala diz "tem máquina que". https://global.yamaha-motor.com/business/smt/mounter/yrm20/feature/ ; https://global.yamaha-motor.com/news/2016/0421/ysm40r.html',
 'O chip: o do PlayStation 5 tem 308 mm² e 10,6 bilhões de transistores (a pastilha, sem a base). A moeda de um real tem 27 mm de diâmetro, cerca de 573 mm². https://techpowerup.com/gpu-specs/playstation-5-gpu.c3480',
 'O forno: a solda sem chumbo derrete perto de 217 a 221 graus Celsius e o pico costuma ficar entre 240 e 250. https://jlcpcb.com/blog/reflow-soldering-profile-explained',
 'Trinta e dois robôs e trinta segundos: linha da Sony em Kisarazu, no Japão, com o PlayStation 4 (31,4 metros). Os consoles que passam na inspeção vão para a embalagem. Nikkei: https://vdata.nikkei.com/en/newsgraphics/sony-playstation',
 'Nada está em escala, e o console da maquete é inventado. "Cidade" e "chefe" são comparações.',
]
json.dump({'titulo': 'Como é feito um videogame', 'pergunta_mae': 'Como é feito um videogame?', 'perfil': '@Procureiea', 'fontes': FONTES, 'voz_guia': {'mac': 'Luciana', 'taxa': 190},
 'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': [{'id': k, 'pausa': 0.12, 'pedacos': v} for k, v in FALAS.items()]}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
print(sum(len(p.split('|')[0].split()) for v in FALAS.values() for p in v), 'palavras')
