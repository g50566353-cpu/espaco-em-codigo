#!/usr/bin/env python3
"""Gera o roteiro.json de "E se você fosse imortal?" (a fala e o que cada pedaço mostra)."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
F = [
 ('A1', ['E se você fosse *imortal*?|mascote']),
 ('A2', ['Festa de *mil anos*,|bolo', 'e haja *vela* nesse bolo!|bolo']),
 ('J1', ['Tem um bicho que quase consegue:|medusa', 'uma *água-viva*|medusa', 'menor que a sua *unha*.|medusa']),
 ('J2', ['Quando se machuca,|medusa', 'ela volta a ser *bebê*|polipo', 'e começa tudo de novo!|polipo']),
 ('K1', ['Só que não envelhecer|mascote', 'não basta:|mascote', 'em alguns milhares de anos,|mascote', 'um *acidente* te pega.|vaso']),
 ('K2', ['Então vamos além:|mascote', '*nada* te mata. Nunca.|mascote']),
 ('B1', ['Sua melhor amiga cresce,|amiga', 'fica velhinha,|amiga', 'e você, *igual*.|mascote']),
 ('B2', ['Aí vem outra. E outra.|amiga', 'Até o banco ficar *vazio*.|banco']),
 ('C1', ['Pra quem tem dez anos,|bolo10', 'um ano é uma *fatia* da vida.|bolo10']),
 ('C2', ['Pra quem tem mil,|farelo', 'é um *farelo*!|farelo']),
 ('E1', ['Em uns duzentos e cinquenta milhões de anos,|mapa', 'os *continentes* podem se juntar,|mapa']),
 ('E2', ['e dá pra ir do Brasil|mapa', 'até a *África* a pé!|mapa']),
 ('F1', ['Em um bilhão,|sol', 'o Sol esquenta tanto|sol', 'que o *mar* começa a secar.|mar']),
 ('G1', ['Em uns cinco bilhões,|gigante', 'ele *incha*|gigante', 'e pode engolir a *Terra*.|terra']),
 ('G2', ['E você lá, vivo,|mascote', 'boiando no *escuro*.|mascote']),
 ('G3', ['O difícil não é viver pra sempre:|mascote', 'é *sobrar*.|mascote']),
 ('Q1', ['E você:|mascote', 'ia *querer* viver pra sempre?|mascote', '*Comenta* aí.|mascote']),
]
FONTES = [
 'A água-viva Turritopsis dohrnii tem uns 4,5 mm e, ferida ou estressada, volta à fase de pólipo e recomeça a vida. Ela não envelhece como nós, mas pode ser comida ou adoecer, por isso a fala diz "quase". Museu de História Natural de Londres: https://nhm.ac.uk/discover/immortal-jellyfish-secret-to-cheating-death.html ; AMNH: https://www.amnh.org/explore/news-blogs/research-posts/the-immortal-jellyfish',
 'Sem envelhecer, só acidentes: as contas vão de cerca de 1.700 anos (risco de 1 em 1.743 por ano) a cerca de 9.000 anos, conforme o risco usado; por isso a fala diz "alguns milhares de anos". Discover: https://www.discovermagazine.com/if-you-never-aged-how-long-would-you-live-16102 ; Universidade de Illinois: https://van.physics.illinois.edu/ask/listing/16331 ; Gizmodo: https://gizmodo.com/if-you-could-only-die-in-sudden-accidents-how-long-wou-1794738883',
 'Um ano é 1/10 da vida de quem tem dez anos e 1/1000 da vida de quem tem mil: é só uma conta. A ideia de que isso faz o tempo parecer mais rápido é de Paul Janet (1877), e o efeito medido é pequeno; a fala não afirma o efeito. https://www.scientificamerican.com/article/why-does-time-seem-to-speed-up-with-age/',
 'Em cerca de 250 milhões de anos o Atlântico pode se fechar e formar um supercontinente (Pangeia Última). É um cenário, não uma certeza. Universidade de Bristol, sobre Farnsworth e outros, Nature Geoscience, 2023: https://bristol.ac.uk/news/2023/september/nature-geoscience-extreme-heat.html ; Eos: https://eos.org/articles/future-supercontinent-will-be-inhospitable-for-mammals',
 'Em cerca de 1 bilhão de anos o Sol estará uns 10% mais brilhante e os oceanos começam a evaporar; há modelos que dizem até 3 bilhões. https://theconversation.com/the-sun-wont-die-for-5-billion-years-so-why-do-humans-have-only-1-billion-years-left-on-earth-37379 ; Scientific American: https://www.scientificamerican.com/article/can-life-survive-the-death-of-the-sun/',
 'Em 5 a 6 bilhões de anos o Sol vira gigante vermelha, engole Mercúrio e Vênus e talvez a Terra. NASA: https://science.nasa.gov/exoplanets/resources/life-and-death/chapter-6/',
 'Nada está em escala. Os continentes são silhuetas simplificadas. Ninguém pode ser imortal: é a premissa do vídeo.',
]
r = {'titulo': 'E se você fosse imortal?', 'pergunta_mae': 'E se você fosse imortal?', 'perfil': '@Procureiea', 'fontes': FONTES,
     'voz_guia': {'mac': 'Luciana', 'taxa': 190}, 'voz_final': {'servico': 'elevenlabs', 'id': 'bd072316-f77c-588b-b6e5-e46b9b03d008', 'modelo': 'eleven_v4', 'nome': 'Archie (Higgsfield)'},
     'falas': [{'id': i, 'pausa': 0.12, 'pedacos': p} for i, p in F]}
json.dump(r, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
txt = '\n\n'.join(' '.join(x.split('|')[0].replace('*', '') for x in p) for _, p in F)
print(len(txt.split()), 'palavras,', len(txt), 'letras'); print(txt)
