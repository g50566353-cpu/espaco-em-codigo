#!/usr/bin/env python3
"""Gera os arquivos de fase (fases/*.json) do Sete Sóis do Brasil.

Os JSON são a fonte que o jogo lê e podem ser editados à mão. Este script só
ajuda a posicionar muitas peças e a contar as moedas. Rodar da pasta do jogo:
    python3 ferramentas/gerar_fases.py
"""
import json, math, os

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, '..', 'fases')
PI = math.pi


def r2(v):
    return [round(x, 2) for x in v] if isinstance(v, (list, tuple)) else round(v, 2)


class Fase:
    def __init__(self, **meta):
        self.meta = meta
        self.o = []

    def add(self, t, **kw):
        d = {'t': t}
        for k, v in kw.items():
            d[k] = r2(v) if k in ('p', 's', 'a', 'b') else v
        self.o.append(d)
        return d

    def box(self, p, s, c, **kw): return self.add('box', p=p, s=s, c=c, **kw)

    # caixa pelo canto de baixo: x0..x1, y0..y1, z0..z1
    def blk(self, x0, x1, y0, y1, z0, z1, c, **kw):
        return self.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, **kw)

    def coins_value(self):
        v = 0
        for d in self.o:
            if d['t'] == 'moeda': v += d.get('v', 1)
            elif d['t'] in ('anelMoedas', 'linhaMoedas'): v += d['n'] * d.get('v', 1)
            elif d['t'] == 'crate': v += 5 if d.get('marca') else 1
            elif d['t'] == 'inimigo': v += {'sapo': 1, 'marimbondo': 1, 'assombracao': 2, 'saci': 5, 'quati': 2, 'jacare': 3, 'calango': 1}.get(d['kind'], 0)
        return v

    def save(self, nome):
        data = dict(self.meta)
        data['objetos'] = self.o
        os.makedirs(SAIDA, exist_ok=True)
        with open(os.path.join(SAIDA, nome + '.json'), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        print(f'{nome}: {len(self.o)} objetos, moedas (valor) = {self.coins_value()}')


# ======================================================================
# HUB — casarão colonial (Ouro Preto / Pelourinho)
# ======================================================================
CASTELO_PRECISA = 35


def hub():
    f = Fase(nome='Casarão dos Sete Sóis', musica='hub', ceu='#9fd8ff', neblina='#cfe9ff', fogNear=50, fogFar=160,
             inicio=[0, 0.1, 12], inicioYaw=PI, killY=-20,
             dicaInicial='Esse é o casarão! Pula dentro dos painéis de azulejo pra entrar nas fases.',
             saidas={'treino': {'p': [-4, 0.1, -16.5], 'yaw': 0}, 'amazonia': {'p': [4, 0.1, -16.5], 'yaw': 0}, 'rio': {'p': [26, 0.1, -1.5], 'yaw': 0}, 'carnaval': {'p': [30.5, 0.1, -1.5], 'yaw': 0}, 'lencois': {'p': [35, 0.1, -1.5], 'yaw': 0}, 'cataratas': {'p': [39.5, 0.1, -1.5], 'yaw': 0}, 'sertao': {'p': [30.5, 0.1, 1.5], 'yaw': PI}, 'pantanal': {'p': [26, 0.1, 1.5], 'yaw': PI}, 'castelo': {'p': [40.5, 0.1, 0], 'yaw': -PI / 2}},
             dicasLugar=[
                 {'p': [-4, 0, -17], 'r': 5, 'txt': 'A Sala de Treino é ótima pra praticar os pulos do Tico!'},
                 {'p': [17, 0, 0], 'r': 5, 'txt': 'Esse portão abre com 1 Raio de Sol. Tem mais fases do outro lado!'},
                 {'p': [-17, 4, -14], 'r': 4, 'txt': 'Daqui de cima dá pra ver o telhado. Será que tem algo lá?'},
             ])
    pedra, cal, ocre, azul, telha = '#c9b79c', '#f3ead7', '#e8b04a', '#2a5fd6', '#b5532c'
    # pátio de pedra (pé de moleque)
    f.blk(-24, 24, -4, 0, -24, 24, pedra, tex='pedra', tile=3)
    # muros/casarões ao redor (com faixa de azulejo)
    def casarao(x0, x1, z0, z1, h, cor):
        f.blk(x0, x1, 0, h, z0, z1, cor, tex='madeira' if cor == ocre else None)
        f.blk(x0 - 0.05, x1 + 0.05, 0, 1.4, z0 - 0.05, z1 + 0.05, '#f4f1e8', tex='azulejo', tile=1.2, semColisao=True, noShadow=True)
        f.blk(x0 - 0.4, x1 + 0.4, h, h + 0.6, z0 - 0.4, z1 + 0.4, telha, noCam=True)
    casarao(-24, -6, -26, -22, 9, cal)      # norte esquerda
    casarao(6, 24, -26, -22, 9, ocre)       # norte direita
    casarao(-26, -22, -22, 26, 8, '#f2c6c2')  # oeste
    casarao(22, 26, 5, 26, 8, '#bfe3c0')    # leste sul
    casarao(22, 26, -22, -5, 8, '#c8d7f5')  # leste norte
    casarao(-22, 22, 22, 26, 7, cal)        # sul
    # igreja barroca no fundo (norte, centro)
    f.blk(-6, 6, 0, 12, -30, -22, '#fbf6ea')
    f.blk(-2, 2, 0, 3.6, -22.2, -21.9, '#5b3a1a', semColisao=True)  # porta
    f.add('cyl', p=[0, 12, -26], r=3.5, h=3, c='#fbf6ea', lados=8)  # frontão
    for sx in (-8.5, 8.5):  # torres do sino
        f.blk(sx - 2.5, sx + 2.5, 0, 16, -30, -25, '#fbf6ea')
        f.add('cyl', p=[sx, 16, -27.5], r=1.6, h=2.5, c=azul, lados=8, rTop=0.2)
    # degraus para escalar a torre do sino (área secreta)
    # antes: 3 degraus ficavam dentro do casarão e os 3 últimos empilhados um em cima do outro
    # (o Tico batia a cabeça no de cima). Agora: 6 degraus na frente do casarão até o telhado (9,6 m)
    # e 4 no telhado até a plataforma da torre; cada um 1,4 m acima do anterior, largos (2 m) para o pouso.
    for i in range(6):
        f.box([7.5 + i * 2.6, 1.2 + i * 1.4, -20.4], [2, 0.4, 2], '#8b5e34', tex='madeira')
    for i in range(4):
        f.box([18.9 - i * 2.3, 10.8 + i * 1.4, -23.6], [2, 0.4, 2], '#8b5e34', tex='madeira')
    f.box([8.5, 16.2, -24.4], [5, 0.4, 1.6], '#8b5e34', tex='madeira')
    f.add('linhaMoedas', a=[6.5, 17, -24.4], b=[10.5, 17, -24.4], n=6)   # em fila: o piso tem só 1,6 m de fundo
    f.add('placa', p=[8.5, 16.4, -24], texto='Torre do Sino\nOlha o Brasil!', yaw=0)
    # ladeira de pedra até o terraço oeste
    f.add('ramp', p=[-17, 0, -2], s=[5, 4, 10], c=pedra, tex='pedra', yaw=PI)
    f.blk(-22, -12, 0, 4, -22, -7, pedra, tex='pedra')
    f.blk(-22, -12, 4, 4.6, -22, -21.6, '#7a5230', semColisao=True)  # gradil
    f.add('linhaMoedas', a=[-17, 1.4, 1], b=[-17, 5, -6], n=5)
    # telhado secreto: telhas (do terraço dá pra pular)
    f.add('anelMoedas', p=[-15, 10.4, -24], r=1.5, n=8)
    # fonte (chafariz) no meio
    f.add('cyl', p=[0, 0, -4], r=3, h=0.8, c='#d8cbb0', lados=10)
    f.add('cyl', p=[0, 0.8, -4], r=0.5, h=1.6, c='#d8cbb0', lados=8)
    f.add('cyl', p=[0, 2.4, -4], r=1.2, h=0.3, c='#d8cbb0', lados=10)
    f.add('agua', a=[-2.1, -6.1], b=[2.1, -1.9], y=0.86, fundo=0.1, c='#3aa0e0')
    # palmeiras, bancos, postes (mastros escaláveis)
    for x, z in [(-14, 14), (14, 14), (-14, -12), (14, -12)]:
        f.add('arvore', p=[x, 0, z], h=7, tipo='palmeira', folha='#2f9e44')
    for x, z in [(-8, 16), (8, 16), (-10, 2), (10, 2)]:
        f.box([x, 0.25, z], [2.2, 0.5, 0.7], '#7a5230', tex='madeira')
    f.add('poste', p=[6, 0, 8], h=5)
    f.box([6, 5.1, 8], [1.2, 0.2, 1.2], '#2a2a2a')
    f.add('moeda', p=[6, 5.8, 8], v=5)
    for x, z, c in [(-6, -10, '#ff4fa3'), (6, -10, '#ffd23f'), (-4, 18, '#ef4444'), (4, 18, '#a855f7')]:
        f.add('flor', p=[x, 0.3, z], c=c)
    # PAINÉIS DE AZULEJO (portas das fases)
    # os dois primeiros ficam juntos, um de cada lado da porta da igreja, de frente para o início
    # (antes ficavam um na parede oeste e outro meio enterrado no terraço de pedra)
    f.add('painel', p=[-4, 0, -21.8], yaw=0, fase='treino', titulo='Sala de Treino', precisa=0, icone='🤸', cores=['#1d4ed8', '#93c5fd'])
    f.add('painel', p=[4, 0, -21.8], yaw=0, fase='amazonia', titulo='Floresta Amazônica', precisa=0, icone='🌳', cores=['#15803d', '#1d4ed8', '#4ade80'])
    # portão leste (precisa de 1 Raio)
    f.box([23.5, 3, 0], [1, 6, 10], '#5b3a1a', porta=1, tex='madeira')
    f.add('placa', p=[20.5, 0, 6], texto='Portão Leste\nRio de Janeiro\nPrecisa de 1 ☀', yaw=-PI / 2)
    # ala leste: corredor com os painéis das próximas fases
    f.blk(22, 44, -4, 0, -5, 5, pedra, tex='pedra')
    f.blk(22, 44, 0, 7, 5, 7, '#c8d7f5'); f.blk(22, 44, 0, 7, -7, -5, '#c8d7f5'); f.blk(44, 46, 0, 7, -7, 7, '#c8d7f5')
    proximas = [('Rio de Janeiro', 3, '🏖️'), ('Carnaval', 8, '🎭'), ('Lençóis Maranhenses', 12, '🏜️'), ('Cataratas do Iguaçu', 20, '💧'),
                ('Pantanal', 25, '🐊'), ('Sertão e Caatinga', 30, '🌵')]
    for i, (nome, need, ic) in enumerate(proximas[:4]):
        x = 26 + i * 4.5
        pronta = {'Rio de Janeiro': 'rio', 'Carnaval': 'carnaval', 'Lençóis Maranhenses': 'lencois', 'Cataratas do Iguaçu': 'cataratas'}.get(nome)
        f.add('painel', p=[x, 0, -4.8], yaw=0, fase=pronta or '', titulo=nome, precisa=need, icone=ic, emBreve=not pronta, w=2.8, h=3.5,
              cores={'rio': ['#1d4ed8', '#facc15', '#16a34a'], 'carnaval': ['#a855f7', '#facc15', '#ec4899', '#22c55e'], 'lencois': ['#38bdf8', '#f5f5f4', '#22d3ee'], 'cataratas': ['#16a34a', '#f8fafc', '#0ea5e9', '#f0a7b8']}.get(pronta))
    for i, (nome, need, ic) in enumerate(proximas[4:6]):
        x = 26 + i * 4.5
        pronta = {'Pantanal': 'pantanal', 'Sertão e Caatinga': 'sertao'}.get(nome)
        f.add('painel', p=[x, 0, 4.8], yaw=PI, fase=pronta or '', titulo=nome, precisa=need, icone=ic, emBreve=not pronta, w=2.8, h=3.5,
              **({'cores': {'pantanal': ['#65a30d', '#0e7490', '#ec4899', '#a16207'], 'sertao': ['#c2410c', '#ca8a04', '#4d7c3a', '#78350f']}[pronta]} if pronta else {}))
    # a última porta, no fim do corredor: o Castelo da Cuca (antes ficavam ali três painéis 'em construção')
    f.add('painel', p=[43.8, 0, 0], yaw=-PI / 2, fase='castelo', titulo='Castelo da Cuca', precisa=CASTELO_PRECISA, icone='🏰', w=2.8, h=3.5,
          cores=['#581c87', '#1f2937', '#a3e635', '#7c3aed'])
    f.add('placa', p=[41.5, 0, 3.6], texto='Castelo da Cuca\nPrecisa de %d ☀' % CASTELO_PRECISA, yaw=-PI / 2)
    # festa do final: bandeirinhas e fogueira só aparecem depois de vencer a Cuca ('soZerou')
    cores_band = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#f97316']
    for (ax, az), (bx, bz) in [((-21, -20), (21, 20)), ((-21, 20), (21, -20)), ((-21, 0), (21, 0)), ((0, -21), (0, 21))]:
        f.add('bandeirinhas', a=[ax, 6.5, az], b=[bx, 6.5, bz], cores=cores_band, soZerou=True)
    f.add('fogueira', p=[0, 0, 8], soZerou=True)
    # moradores
    f.add('npc', kind='baiana', nome='Dona Benedita', p=[4, 0, 6], yaw=PI, roupa='#ffffff', lenco='#ffffff', pele='#6b4226',
          fala=['Ô, meu filho! A Cuca levou os Sete Sóis e o casarão ficou cinzento.', 'Cada Raio de Sol que você trouxer devolve um pouco de cor pra cá.',
                'Os painéis de azulejo na frente da igreja são as portas: à esquerda a Sala de Treino, à direita a Floresta Amazônica!'],
          falaZerou=['Ô, meu filho, que festa! Os Sete Sóis voltaram e o casarão nunca foi tão colorido.', 'Pega uma cocada e vai dançar perto da fogueira. Hoje a festa é sua!'])
    f.add('npc', kind='sineiro', nome='Seu Tonho, o sineiro', p=[10, 0, -18], yaw=PI, roupa='#3b5bdb', chapeu='#5b3a1a',
          fala=['Faz tempo que o sino não toca... a torre ficou alta demais pra mim.', 'Dizem que quem sobe na torre vê umas moedas brilhando lá no alto.', 'Usa os degraus de madeira na frente do casarão amarelo, menino: sobem até o telhado e de lá até a torre.'],
          falaZerou=['Escuta o sino! Voltei a tocar desde que os Sete Sóis voltaram.', 'Pode subir na torre quando quiser: lá de cima dá pra ver as bandeirinhas todas.'])
    f.add('npc', kind='menina', nome='Luana', p=[-6, 0, 10], yaw=PI / 2, roupa='#22c55e', pele='#a5673f',
          fala=['Sabia que dá pra pular três vezes seguidas? Pula de novo logo que encostar no chão!', 'E agachando parado e pulando sai um mortal pra trás!'],
          falaZerou=['Tico, você venceu a Cuca! Eu vi tudo lá do Castelo, quer dizer, me contaram!', 'Agora vamos dançar quadrilha em volta da fogueira?'])
    f.add('npc', kind='guarda', nome='Guarda do Portão', p=[19.5, 0, -3], yaw=-PI / 2, roupa='#7a5230', chapeu='#1f2937',
          fala=['Esse portão só abre pra quem trouxer um Raio de Sol.', 'Do outro lado ficam os painéis das regiões do Brasil: a Amazônia, o Rio de Janeiro, o Carnaval, os Lençóis Maranhenses, as Cataratas do Iguaçu, o Pantanal e o Sertão já estão abertos.', 'Lá no fim do corredor fica a porta do Castelo da Cuca. Só entra quem tiver %d Raios de Sol. É lá que ela guarda os Sete Sóis!' % CASTELO_PRECISA],
          falaZerou=['Nunca vi o casarão tão bonito! Obrigado, Tico.', 'Ainda tem Raio de Sol escondido nas fases. Quem quiser juntar todos, os portões continuam abertos.'])
    # limites invisíveis
    for p, s in [([0, 10, 27], [60, 30, 1]), ([0, 10, -31], [60, 30, 1]), ([-27, 10, 0], [1, 30, 60]), ([47, 10, 0], [1, 30, 20])]:
        f.box(p, s, '#000', invis=True, noCam=True)
    f.save('hub')


# ======================================================================
# SALA DE TREINO — todos os tipos de plataforma
# ======================================================================
def treino():
    f = Fase(nome='Sala de Treino', musica='treino', ceu='#ffd9a8', neblina='#ffe8c8', fogNear=60, fogFar=170,
             inicio=[0, 0.1, 22], inicioYaw=PI, killY=-15,
             missoes=[{'nome': 'Topo da Torre de Treino', 'tipo': 'topo', 'dica': 'Pratique cada estação e suba a torre do centro. O Raio de Sol está lá em cima!'}],
             dicasLugar=[
                 {'p': [-14, 0, 14], 'r': 4, 'txt': 'Corre na pista e pula três vezes seguidas pra subir no bloco alto!'},
                 {'p': [14, 0, 14], 'r': 4, 'txt': 'Pulo longo: corre, segura o agachar e pula!'},
                 {'p': [-18, 0, -4], 'r': 4, 'txt': 'Chute na parede: pula contra uma parede e pula de novo, de lá pra cá.'},
                 {'p': [18, 0, -4], 'r': 4, 'txt': 'Pula no mastro e no cipó. Pra cima e pra baixo com o direcional!'},
                 {'p': [0, 0, -18], 'r': 4, 'txt': 'Na piscina: Espaço sobe, agachar mergulha. Cuidado com o fôlego!'},
                 {'p': [-6, 0, 6], 'r': 3, 'txt': 'Quebre os caixotes com uma pancada no chão: no ar, aperte agachar.'},
             ])
    chao, mad, laranja, azul, verde = '#e9dcc4', '#c08a52', '#f28c28', '#2a7de1', '#43a047'
    # chão em quatro peças, deixando o buraco da piscina (x -8..8, z -26..-14)
    f.blk(-30, 30, -2, 0, -14, 30, chao, tex='quadriculado', tile=4)
    f.blk(-30, 30, -9, 0, -30, -26, chao, tex='quadriculado', tile=4)
    f.blk(-30, -8, -9, 0, -26, -14, chao, tex='quadriculado', tile=4)
    f.blk(8, 30, -9, 0, -26, -14, chao, tex='quadriculado', tile=4)
    # paredes da sala
    for p, s in [([0, 6, 31], [62, 16, 2]), ([0, 6, -31], [62, 16, 2]), ([31, 6, 0], [2, 16, 62]), ([-31, 6, 0], [2, 16, 62])]:
        f.box(p, s, '#f6e7cf', noCam=True)
    # 1. degraus (canto sudoeste)
    for i in range(5):
        f.box([-24 + i * 0, 0.4 + i * 0.4, 24 - i * 1.2], [3, 0.8 + i * 0.8, 1.2], laranja)
    f.add('placa', p=[-20, 0, 26], texto='Escada e pulos\nsimples', yaw=PI)
    # 2. pulo triplo: pista + bloco alto (3,4 m)
    f.blk(-20, -8, 0, 0.1, 12, 16, '#d6c4a2', semColisao=True)
    f.blk(-24, -21, 0, 3.4, 11, 17, azul)
    f.add('anelMoedas', p=[-22.5, 4.2, 14], r=1, n=5)
    f.add('placa', p=[-10, 0, 17.5], texto='Pulo triplo\nou mortal', yaw=PI)
    # 3. pulo longo sobre o fosso com água
    f.blk(6, 12, 0, 1, 10, 18, laranja)
    f.blk(19, 25, 0, 1, 10, 18, laranja)
    f.add('linhaMoedas', a=[13, 2.2, 14], b=[18, 2.2, 14], n=5)
    f.add('placa', p=[9, 1, 18.3], texto='Pulo longo', yaw=PI)
    # 4. chaminé do chute na parede
    f.blk(-23, -21, 0, 11, -10, 2, '#b07bd6')
    f.blk(-17.6, -15.6, 0, 11, -10, 2, '#b07bd6')
    f.blk(-23, -15.6, 11, 11.5, -12, -10, '#b07bd6')
    f.add('linhaMoedas', a=[-19.3, 2, -4], b=[-19.3, 10, -4], n=5)
    f.add('moeda', p=[-19.3, 12.5, -11], v=10)
    # 5. bordas para pendurar
    for i, h in enumerate([1.5, 2.6, 3.7]):
        f.box([-10 + i * 0, h / 2, -8 - i * 3], [3, h, 3], verde)
    f.add('placa', p=[-6, 0, -3], texto='Agarre a borda\nEspaço sobe', yaw=PI)
    # 6. mastro e cipó
    f.add('poste', p=[18, 0, -4], h=7)
    f.box([18, 7.2, -6.2], [2.2, 0.4, 2.2], mad, tex='madeira')
    f.add('cipo', p=[22, 2, -9], h=7)
    f.box([24.5, 8.4, -9], [2.2, 0.4, 2.2], mad, tex='madeira')
    f.add('moeda', p=[24.5, 9.2, -9], v=5)
    # 7. plataformas móveis
    f.add('mover', p=[6, 2, -8], s=[2.4, 0.5, 2.4], c='#ffd23f', path=[[6, 2, -8], [12, 4, -8], [12, 4, -14]], vel=2.2)
    f.box([14, 4, -16], [3, 0.5, 3], laranja)
    # 8. rampa do deslize de barriga
    f.blk(20, 28, 0, 6, 18, 28, '#b9925a')
    f.add('ramp', p=[24, 0, 13], s=[6, 6, 10], c='#d9b37a', yaw=0)
    f.add('linhaMoedas', a=[24, 5.6, 16.5], b=[24, 1.2, 9], n=6)
    f.add('placa', p=[20, 6, 26], texto='Deslize de barriga:\nagache na ladeira', yaw=PI)
    # escada até o topo da rampa
    for i in range(6):
        f.box([18.5, 0.5 + i * 1.0, 26 - i * 1.5], [2, 1, 1.4], mad, tex='madeira')
    # 9. piscina funda
    f.blk(-8, 8, -9, -8, -26, -14, '#8fb')
    f.add('agua', a=[-8, -26], b=[8, -14], y=-0.3, fundo=-8, c='#2b8fd6')
    f.add('anelMoedas', p=[0, -7, -20], r=2, n=8)
    for x, z in [(-4, -18), (0, -22), (4, -18)]:
        f.add('cyl', p=[x, -0.5, z], r=1.1, h=0.3, c='#2f9e44', lily=True, lados=10)
    # removo o chão em cima da piscina (o chão da sala é inteiro): tampa invisível desligada
    # 10. caixotes e inimigos de treino
    for x, z in [(-6, 6), (-4, 4), (-2, 6)]:
        f.add('crate', p=[x, 0.45, z], s=[0.9, 0.9, 0.9], c='#b08850', tex='madeira')
    f.add('inimigo', kind='sapo', p=[6, 0, 4], range=5)
    f.add('inimigo', kind='sapo', p=[-12, 0, 2], range=5)
    # TORRE CENTRAL com o Raio de Sol
    f.blk(-2, 2, 0, 2, -2, 2, '#ef4444')
    # degraus de subida (antes só havia o de 4 m, que não dava para alcançar do chão)
    f.blk(-1.5, 1.5, 0, 1.4, 7, 9, '#ef4444')
    f.blk(-1.5, 1.5, 0, 2.7, 5, 7, '#ef4444')
    f.blk(-1.5, 1.5, 0, 4, 3, 5, '#ef4444')  # degrau alto
    f.blk(-2, 2, 2, 6, -2, 2, '#f97316')
    f.add('poste', p=[3, 0, 0], h=8.5)
    f.blk(-2, 2, 6, 9, -2, 2, '#facc15')
    f.blk(-1.2, 1.2, 9, 9.4, -1.2, 1.2, '#fff')
    f.add('raio', p=[0, 10.6, 0], missao=1)
    f.add('placa', p=[2.4, 0, 10.2], texto='Torre de Treino\nSuba até o topo!', yaw=0)
    f.save('treino')


# ======================================================================
# FLORESTA AMAZÔNICA — 7 missões
# ======================================================================
def amazonia():
    f = Fase(nome='Floresta Amazônica', musica='amazonia', ceu='#a8e6cf', neblina='#c7efd8', fogNear=35, fogFar=120, sol='#fff1c9', chaoLuz='#3d5a2a',
             inicio=[0, 0.1, -42], inicioYaw=0, killY=-20,
             missoes=[
                 {'nome': 'O Mapinguari da Clareira', 'tipo': 'chefe', 'dica': 'O Mapinguari está na clareira do nordeste. Pule a onda de choque e bata nele quando ficar preso!'},
                 {'nome': 'Oito Fitinhas no Rio', 'tipo': 'fitas', 'dica': 'Ache as 8 fitinhas vermelhas espalhadas pela mata e pelo rio.'},
                 {'nome': 'Cem Moedas da Mata', 'tipo': 'moedas', 'dica': 'Junte 100 moedas. Caixotes e bichos também dão moedas!'},
                 {'nome': 'Topo da Sumaúma', 'tipo': 'topo', 'dica': 'A Sumaúma gigante fica a noroeste. Suba pelos galhos e pelos cipós!'},
                 {'nome': 'Corrida com o Curupira', 'tipo': 'corrida', 'dica': 'Fale com o Curupira perto do início e chegue primeiro na marca dourada do outro lado do rio.'},
                 {'nome': 'Segredo atrás da Cachoeira', 'tipo': 'segredo', 'dica': 'Dizem que a cachoeira do oeste esconde alguma coisa. A fitinha no pulso brilha perto de segredos.'},
                 {'nome': 'Caixotes do Ribeirinho', 'tipo': 'puzzle', 'dica': 'Na aldeia de palafitas, quebre os 5 caixotes marcados com pancada no chão.'},
             ],
             dicasLugar=[
                 {'p': [0, 0, -12], 'r': 5, 'txt': 'Rio largo! Atravesse pela ponte, nadando ou pulando nas vitórias-régias.'},
                 {'p': [-30, 0, 24], 'r': 7, 'txt': 'Que árvore enorme! Os galhos fazem uma escada em espiral.'},
                 {'p': [30, 0, 30], 'r': 8, 'txt': 'Ouvi um rugido pra lá... cuidado, Tico!'},
                 {'p': [22, 0.6, -3], 'r': 5, 'txt': 'Os caixotes com argola dourada só quebram com pancada no chão!'},
             ])
    grama, terra, mad, rio = '#4caf50', '#7b5a3a', '#8b5e34', '#2b7fb8'
    # margens (sul e norte) e leito do rio (x de -52 a 60, z de -8 a 8)
    f.blk(-52, 62, -6, 0, -62, -8, grama, tex='grama', tile=3)
    f.blk(-52, 62, -6, 0, 8, 62, grama, tex='grama', tile=3)
    f.blk(-52, 62, -8, -6, -8, 8, '#5d4a33', tex='areia')
    f.add('agua', a=[-52, -8], b=[62, 8], y=-0.4, fundo=-6, c=rio)
    # barrancos de terra nas margens
    f.blk(-52, 62, -6, 0, -8.6, -8, terra, semColisao=True, noShadow=True)
    f.blk(-52, 62, -6, 0, 8, 8.6, terra, semColisao=True, noShadow=True)
    # penhasco oeste com cachoeira e caverna escondida
    f.blk(-66, -52, -8, 14, -62, -4, '#6d6150')
    f.blk(-66, -52, -8, 14, 4, 62, '#6d6150')
    f.blk(-66, -52, -8, 0, -4, 4, '#5a5040')      # chão da caverna (topo y=0)
    f.blk(-66, -52, 4.2, 14, -4, 4, '#6d6150')    # teto
    f.blk(-66, -60, 0, 4.2, -4, 4, '#4a4236')     # fundo
    f.add('cachoeira', p=[-51.8, -0.4, 0], w=8, h=14.4, yaw=PI / 2)
    f.add('raio', p=[-57, 1.6, 0], missao=6, secreto=True)
    f.add('anelMoedas', p=[-56, 0.8, 0], r=1.6, n=6)
    f.add('gatilho', p=[-56, 2, 0], s=[8, 4, 8], juba='Uma caverna atrás da cachoeira! Olha o brilho!')
    # limites invisíveis
    for p, s in [([5, 10, 62.5], [120, 40, 1]), ([5, 10, -62.5], [120, 40, 1]), ([62.5, 10, 0], [1, 40, 130])]:   # encostadas no chão (±62)
        f.box(p, s, '#000', invis=True, noCam=True)
    # ponte de madeira (x de -2 a 2)
    f.blk(-2, 2, -0.1, 0.25, -10, 10, mad, tex='madeira')
    for z in (-6, -2, 2, 6):
        for x in (-2.1, 2.1):
            f.add('cyl', p=[x, -6, z], r=0.15, h=7.4, c=mad, semColisao=True)
    f.blk(-2.2, -2.0, 0.25, 1.2, -9, 9, mad, semColisao=True); f.blk(2.0, 2.2, 0.25, 1.2, -9, 9, mad, semColisao=True)
    # vitórias-régias (x = -20)
    for i, z in enumerate([-6, -3, 0, 3, 6]):
        f.add('cyl', p=[-20 + (i % 2) * 1.5, -0.5, z], r=1.3, h=0.3, c='#2f9e44', lily=True, lados=12)
        f.add('flor', p=[-20 + (i % 2) * 1.5 + 0.6, 0, z + 0.4], c='#ff8fc7', r=0.18)
    f.add('linhaMoedas', a=[-19.3, 0.6, -6], b=[-19.3, 0.6, 6], n=5)
    # ALDEIA RIBEIRINHA em palafitas (x de 14 a 32, sobre o rio)
    f.add('casa', p=[18, 0.6, -3], w=4, d=3.5, h=2.6, palafita=7, yaw=0, parede='#c79a63', telhado='#d9b45a')
    f.add('casa', p=[28, 0.6, 3], w=4, d=3.5, h=2.6, palafita=7, yaw=PI, parede='#b5835a', telhado='#cfa24a')
    f.blk(13, 33, 0.0, 0.3, -1, 1, mad, tex='madeira')       # passarela
    f.blk(12, 14, 0.0, 0.3, -10, 1, mad, tex='madeira')        # ligação com a margem sul
    f.blk(32, 34, 0.0, 0.3, -1, 10, mad, tex='madeira')        # ligação com a margem norte
    f.add('casa', p=[23, 0.6, 0], w=3, d=3, h=2.4, palafita=7, yaw=PI / 2, parede='#d1a270', telhado='#e3c26a')
    # caixotes marcados (missão 7) e comuns
    for x, y, z in [(15.6, 1.05, -5.2), (24.8, 1.05, -2.0), (30.4, 1.05, 5.2), (14.2, 0.75, 0), (33, 0.75, 7)]:
        f.add('crate', p=[x, y, z], s=[0.9, 0.9, 0.9], c='#a0703c', tex='madeira', marca=True)
    for x, y, z in [(13, 0.75, -6), (13, 0.75, -4), (21, 1.05, 0), (31, 0.75, 0)]:
        f.add('crate', p=[x, y, z], s=[0.9, 0.9, 0.9], c='#b08850', tex='madeira')
    f.add('raio', p=[23, 4.7, 0], missao=7, aparece='caixotes')
    f.add('npc', kind='ribeirinho', nome='Seu Raimundo', p=[22, 0.6, -2.1], yaw=PI, roupa='#2563eb', chapeu='#d9b45a',
          fala=['Eita, que a Cuca deixou tudo cinzento até aqui no rio!', 'Tem uns caixotes com argola dourada que ninguém consegue abrir.', 'Dizem que só uma pancada forte de cima pra baixo resolve. Pula e aperta agachar, menino!'])
    # SUMAÚMA gigante (missão 4), noroeste
    sx, sz = -30, 30
    f.add('arvore', p=[sx, 0, sz], h=22, tipo='sumauma', folha='#2e7d32')
    n = 15
    for i in range(n):
        a = i / n * PI * 3.2
        y = 1.2 + i * 1.45
        r = 2.4
        f.box([sx + math.cos(a) * r, y, sz + math.sin(a) * r], [2.0, 0.35, 1.4], mad, tex='madeira', yaw=-a)
        if i % 3 == 1:
            f.add('moeda', p=[sx + math.cos(a) * r, y + 0.8, sz + math.sin(a) * r])
    f.add('cipo', p=[sx + 5, 3, sz - 2], h=10)
    f.add('cipo', p=[sx - 4, 8, sz + 4], h=10)
    f.add('raio', p=[sx, 23.6, sz], missao=4)
    f.add('poder', tipo='pipa', p=[sx + 0.6, 22.8, sz + 0.6])
    # árvores comuns e palmeiras (açaí)
    import random
    rnd = random.Random(7)
    for i in range(46):
        side = 1 if i % 2 else -1
        x = rnd.uniform(-48, 58); z = side * rnd.uniform(12, 58)
        if math.hypot(x - sx, z - sz) < 9 or math.hypot(x - 30, z - 34) < 11 or (abs(x) < 4 and z < -36) or math.hypot(x - 10, z - 22) < 4:
            continue
        kind = 'palmeira' if rnd.random() < 0.35 else 'arvore'
        f.add('arvore', p=[round(x, 1), 0, round(z, 1)], h=round(rnd.uniform(5, 9), 1), tipo=kind, folha=rnd.choice(['#2f9e44', '#388e3c', '#43a047', '#2e7d32']))
    for i in range(14):
        x = rnd.uniform(-45, 55); z = rnd.choice([-1, 1]) * rnd.uniform(11, 55)
        f.add('pedra', p=[round(x, 1), 0.3, round(z, 1)], r=round(rnd.uniform(0.6, 1.4), 1), c='#7d7568')
    for i in range(30):
        x = rnd.uniform(-45, 55); z = rnd.choice([-1, 1]) * rnd.uniform(10, 55)
        f.add('flor', p=[round(x, 1), 0.2, round(z, 1)], c=rnd.choice(['#ff4fa3', '#ffd23f', '#ef4444', '#a855f7', '#fb923c']), r=0.22)
    # CLAREIRA do Mapinguari (nordeste)
    f.blk(22, 38, 0, 0.05, 26, 42, '#8d7b4a', semColisao=True, noShadow=True)
    f.add('inimigo', kind='mapinguari', p=[30, 0, 36], range=9)
    f.add('raio', p=[30, 1.6, 34], missao=1, aparece='chefe')
    f.add('poder', tipo='berimbau', p=[20, 1, 24])
    for a in range(10):
        ang = a / 10 * PI * 2
        f.add('arvore', p=[round(30 + math.cos(ang) * 11, 1), 0, round(34 + math.sin(ang) * 11, 1)], h=8, tipo='arvore', folha='#1b5e20')
    # CORRIDA com o Curupira (missão 5)
    f.add('npc', kind='curupira', nome='Curupira', p=[-6, 0, -40], yaw=0,
          fala=['Eu sou o Curupira, guardião da mata. Meus pés são virados pra trás, pra enganar caçador!', 'Quer apostar corrida? Até a marca dourada lá do outro lado do rio, perto do tronco caído.', 'Valendo!'],
          corrida={'vel': 6.0, 'caminho': [[-6, 0, -20], [-1, 0.25, -9], [-1, 0.25, 9], [6, 0, 16], [10, 0, 22]], 'chegada': [10, 0, 22]})
    f.add('raio', p=[10, 1.6, 24], missao=5, aparece='corrida')
    f.blk(7, 13, 0, 0.8, 24.5, 25.5, mad, yaw=0.3)  # tronco caído (referência)
    # FITINHAS (missão 2)
    a7 = 7 / n * PI * 3.2
    fitas = [[-20, 1.2, 0], [0, 1.4, 9], [23, 4.4, 0], [sx + math.cos(a7) * 2.4, 1.2 + 7 * 1.45 + 1.1, sz + math.sin(a7) * 2.4], [30, 1.2, 46], [45, 1.2, -30], [-40, 1.2, -45], [8, -4.5, -2]]
    for p in fitas:
        f.add('fita', p=p)
    f.add('raio', p=[4, 1.6, -36], missao=2, aparece='fitas')
    # CEM MOEDAS (missão 3)
    f.add('raio', p=[-4, 1.6, -36], missao=3, aparece='cem')
    f.add('linhaMoedas', a=[0, 0.8, -36], b=[0, 0.8, -14], n=8)
    f.add('anelMoedas', p=[-35, 0.8, -30], r=3, n=8)
    f.add('anelMoedas', p=[40, 0.8, -40], r=3, n=8)
    f.add('anelMoedas', p=[45, 0.8, 20], r=3, n=8)
    f.add('linhaMoedas', a=[20, 0.8, -20], b=[45, 0.8, -20], n=8)
    f.add('linhaMoedas', a=[-10, 0.8, 30], b=[-10, 0.8, 50], n=6)
    f.add('anelMoedas', p=[0, -4, 0], r=3, n=6)     # no fundo do rio
    f.add('linhaMoedas', a=[40, -0.1, -4], b=[55, -0.1, 4], n=6)  # na água
    f.add('moeda', p=[-45, 0.8, 50], v=5); f.add('moeda', p=[55, 0.8, 55], v=5); f.add('moeda', p=[55, 0.8, -55], v=5)
    f.add('moeda', p=[-45, 0.8, -55], v=5); f.add('moeda', p=[30, 0.8, 50], v=10)
    # INIMIGOS
    for p in [[-15, 0, -30], [12, 0, -28], [25, 0, -45], [-30, 0, -50], [40, 0, -15]]:
        f.add('inimigo', kind='sapo', p=p, range=7)
    for p in [[-30, 0, 20], [-20, 0, 40], [10, 0, 40]]:
        f.add('inimigo', kind='marimbondo', p=p, range=8)
    f.add('inimigo', kind='saci', p=[40, 0, 14], range=12)
    f.add('inimigo', kind='saci', p=[-40, 0, -20], range=12)
    for p in [[20, 0, 46], [42, 0, 34]]:
        f.add('inimigo', kind='assombracao', p=p, range=8)
    # vida extra (cocar dourado) num lugar escondido: em cima da casa da aldeia
    f.add('cocar', p=[28, 4.4, 3])
    f.add('placa', p=[3, 0, -44], texto='Floresta\nAmazônica', yaw=PI)
    f.add('npc', kind='ribeirinha', nome='Dona Iracema', p=[-6, 0, 14], yaw=PI, roupa='#f97316', pele='#8d5a3b', lenco='#ef4444',
          fala=['Olá, Tico! Aqui na margem norte fica a Sumaúma, a rainha da floresta.', 'Respeite a mata e os bichos. A Iara canta bonito no rio, mas não chegue muito perto!'])
    f.save('amazonia')


# ======================================================================
# RIO DE JANEIRO — praia, calçadão, escadaria colorida, morros e bondinho
# ======================================================================
def rio():
    f = Fase(nome='Rio de Janeiro', musica='rio', ceu='#7cc8ff', neblina='#bfe4ff', fogNear=60, fogFar=230, sol='#fff3d1', chaoLuz='#c9a96b',
             inicio=[0, 0.15, 5], inicioYaw=PI, killY=-20,
             missoes=[
                 {'nome': 'Topo do Pão de Açúcar', 'tipo': 'topo', 'dica': 'Suba o morro da Urca pelas pedras e pegue o bondinho até o pico grande no mar.', 'inicio': [16, 0.1, 22], 'inicioYaw': PI * 0.75},
                 {'nome': 'Corrida com o Surfista', 'tipo': 'corrida', 'dica': 'Fale com o surfista no posto de salva-vidas e chegue primeiro no quiosque do outro lado da praia.', 'inicio': [38.5, 0.1, -5.5], 'inicioYaw': PI},
                 {'nome': 'Escadaria Contra o Relógio', 'tipo': 'cronometro', 'dica': 'Pise no tapete dourado no pé da escadaria colorida e chegue ao mirante antes do tempo acabar.'},
                 {'nome': 'O Caranguejo-Rei', 'tipo': 'chefe', 'dica': 'O Caranguejo-Rei vive na ponta leste da praia. Faça ele bater nas pedras!'},
                 {'nome': 'Oito Fitinhas na Orla', 'tipo': 'fitas', 'dica': 'Ache as 8 fitinhas: na areia, no mar, nos quiosques e na escadaria.'},
                 {'nome': 'Cem Moedas do Calçadão', 'tipo': 'moedas', 'dica': 'Junte 100 moedas. Os guarda-sóis jogam o Tico lá pra cima!'},
                 {'nome': 'Pedra no Meio do Caminho', 'tipo': 'segredo', 'dica': 'Do bondinho dá pra ver uma pedra no meio do caminho... a fitinha no pulso brilha perto de segredos.', 'inicio': [16, 0.1, 22], 'inicioYaw': PI * 0.75},
             ],
             dicasLugar=[
                 {'p': [0, 0, -8], 'r': 5, 'txt': 'Pula em cima do guarda-sol! Ele joga a gente lá pra cima.'},
                 {'p': [-22, 0, 10], 'r': 4, 'txt': 'A escadaria colorida sobe até o mirante do morro.'},
                 {'p': [25, 10, 35], 'r': 5, 'txt': 'O bondinho! Entra nele e espera ele sair.'},
                 {'p': [25, 0, -10], 'r': 9, 'txt': 'Que caranguejo enorme! Fica na frente das pedras pra ele bater nelas.'},
             ])
    areia, calc, rua, mar = '#f2dca4', '#f5f5f5', '#8a8f98', '#1f8fd6'
    # mar (sul), praia, calçadão, rua e terreno da cidade
    f.blk(-62, 62, -7, -5, -62, -20, '#d9c58f', tex='areia', tile=4)
    f.add('agua', a=[-62, -62], b=[62, -20], y=-0.4, fundo=-5, c=mar)
    f.add('ramp', p=[0, -5, -24], s=[124, 5, 8], c='#e6cf94', tex='areia', tile=3, yaw=0)   # a areia desce mar adentro
    f.blk(-62, 62, -5, 0, -20, 2, areia, tex='areia', tile=3)
    f.blk(-62, 62, -5, 0.05, 2, 8, calc, tex='calcadao', tile=3)
    f.blk(-62, 62, -5, 0, 8, 62, '#9bbf6a', tex='grama', tile=3)
    f.blk(-62, 62, 0, 0.02, 9, 13, rua, semColisao=True, noShadow=True)
    # paredes encostadas na borda do chão (x, z = ±62): antes ficavam em ±63 e sobrava uma fresta de 0,5 m por onde o Tico caía
    for p, s in [([0, 10, 62.5], [130, 40, 1]), ([0, 10, -62.5], [130, 40, 1]), ([62.5, 10, 0], [1, 40, 130]), ([-62.5, 10, 0], [1, 40, 130])]:
        f.box(p, s, '#000', invis=True, noCam=True)
    # quiosques no calçadão (o telhado é plataforma)
    for x in (-45, -15, 15, 45):
        f.blk(x - 1.5, x + 1.5, 0.05, 2.4, 3.5, 6.5, '#2e8b57')
        f.blk(x - 2.2, x + 2.2, 2.4, 2.7, 2.8, 7.2, '#f8fafc')
        f.add('placa', p=[x + 2.6, 0.05, 3.2], texto='Água de coco\nMate gelado', yaw=PI)
    # coqueiros na orla
    for i, x in enumerate(range(-58, 62, 12)):
        f.add('arvore', p=[x + 4, 0.05, 7.6], h=7 + (i % 3), tipo='palmeira', folha='#2f9e44')
    # guarda-sóis (camas elásticas) na areia
    cores = [['#ef4444', '#ffffff'], ['#facc15', '#16a34a'], ['#2563eb', '#ffffff'], ['#f97316', '#fde047'], ['#ec4899', '#ffffff']]
    for i, (x, z) in enumerate([(-50, -8), (-36, -13), (-28, -6), (-8, -12), (0, -7), (8, -14), (-55, -15), (52, -14), (40, -3)]):
        f.add('guardasol', p=[x, 0, z], h=2.4, r=1.5, cores=cores[i % len(cores)])
        f.add('linhaMoedas', a=[x, 4.5, z], b=[x, 7.5, z], n=3) if i % 2 == 0 else None
    # posto de salva-vidas (início da corrida)
    f.blk(34, 38, 0, 3.0, -11, -8, '#f8fafc')
    f.blk(33.6, 38.4, 3.0, 3.3, -11.4, -7.6, '#ef4444')
    f.add('npc', kind='surfista', nome='Kaique, o surfista', curto='o Kaique', p=[36, 0, -6.5], yaw=PI, roupa='#0ea5e9', pele='#8d5a3b',
          fala=['E aí, parceiro! Tá vendo aquele quiosque lá no fim da praia, depois do último guarda-sol?', 'Aposto que chego lá primeiro, correndo na areia mesmo!', 'Valeu! Já!'],
          corrida={'vel': 6.6, 'caminho': [[30, 0, -9], [0, 0, -10], [-30, 0, -10], [-45, 0, -3], [-45, 0.05, 1.5]], 'chegada': [-45, 0.05, 1.5]})
    f.add('raio', p=[-45, 4.0, 5], missao=2, aparece='corrida')
    # ARENA do Caranguejo-Rei (leste da praia) com pedras
    for x, z, r in [(18, -6, 1.3), (30, -16, 1.4), (26, -4, 1.1), (16, -16, 1.2), (32, -8, 1.2)]:
        f.add('pedra', p=[x, 0.6, z], r=r, c='#5b5b5b')
    f.add('inimigo', kind='caranguejoRei', p=[24, 0, -11], range=11)
    f.add('raio', p=[24, 1.6, -11], missao=4, aparece='chefe')
    # ESCADARIA COLORIDA (3 lances) até o mirante
    cor_degrau = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899']
    n = 13
    for i in range(n):           # lance 1: sobe para +z em x -24..-20
        top = 0.3 * (i + 1); z0 = 14 + 0.8 * i
        f.blk(-24, -20, 0, top, z0, z0 + 0.8, cor_degrau[i % 8], tex='azulejo' if i % 4 == 3 else None, tile=0.8)
    f.blk(-24, -14, 0, 3.9, 24.4, 27.4, '#f5d0a9')                      # patamar 1
    for i in range(n):           # lance 2: sobe para -z em x -18..-14
        top = 3.9 + 0.3 * (i + 1); z1 = 24.4 - 0.8 * i
        f.blk(-18, -14, 0, top, z1 - 0.8, z1, cor_degrau[(i + 3) % 8], tex='azulejo' if i % 4 == 1 else None, tile=0.8)
    f.blk(-18, -8, 0, 7.8, 11, 14, '#f5d0a9')                           # patamar 2
    for i in range(n):           # lance 3: sobe para +z em x -12..-8
        top = 7.8 + 0.3 * (i + 1); z0 = 14 + 0.8 * i
        f.blk(-12, -8, 0, top, z0, z0 + 0.8, cor_degrau[(i + 5) % 8], tex='azulejo' if i % 4 == 2 else None, tile=0.8)
    f.blk(-14, -2, 0, 11.7, 24.4, 31, '#e8c27a', tex='pedra', tile=1.5)   # mirante
    f.blk(-14, -2, 11.7, 12.5, 30.6, 31, '#7a5230', semColisao=True)
    f.add('placa', p=[-8, 11.7, 29.5], texto='Mirante do Morro', yaw=PI)
    f.box([-22, 0.06, 12.4], [4, 0.04, 2.4], '#ffd23f', semColisao=True, noShadow=True)
    f.add('gatilho', p=[-22, 1, 12.4], s=[4, 2, 2.4], repete=True,
          cronometro={'seg': 22, 'flag': 'escadaria', 'alvo': {'p': [-8, 13, 27.5], 's': [12, 3, 7]}})
    f.add('raio', p=[-5, 13.4, 28], missao=3, aparece='escadaria')
    f.add('linhaMoedas', a=[-22, 1, 15], b=[-22, 4.4, 24], n=5)
    f.add('linhaMoedas', a=[-16, 5.2, 23], b=[-16, 8.8, 15], n=5)
    f.add('linhaMoedas', a=[-10, 9.2, 15], b=[-10, 12.8, 24], n=5)
    # morro atrás do mirante: casinhas coloridas em terraços (as lajes são plataformas)
    f.blk(-44, 0, 0, 6, 31, 62, '#a3b86b', tex='grama')
    f.blk(-44, -16, 6, 11, 44, 62, '#95ab5f', tex='grama')
    f.add('ramp', p=[-22, 6, 39], s=[4, 5, 10], c='#c08457', tex='pedra', yaw=0)   # ladeira até o terraço de cima
    casas = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#c084fc', '#f472b6', '#fb923c', '#a3e635']
    import random
    rnd = random.Random(21)
    for i in range(16):
        x = rnd.uniform(-41, -4); z = rnd.uniform(33, 59)
        base = 11 if (x < -16 and z > 44) else 6
        if (base == 6 and x < -15 and z > 42) or (-28 < x < -16 and z < 47):
            continue
        w, d, h = rnd.choice([3, 3.5, 4]), rnd.choice([3, 3.5]), rnd.choice([2.6, 3.0, 3.4])
        f.blk(x - w / 2, x + w / 2, base, base + h, z - d / 2, z + d / 2, casas[i % len(casas)])
        f.blk(x - w / 2 + 0.6, x - w / 2 + 1.5, base, base + 1.8, z - d / 2 - 0.05, z - d / 2, '#3b2414', semColisao=True)
    f.add('inimigo', kind='saci', p=[-29, 6, 39], range=8)
    f.add('npc', kind='moradora', nome='Dona Glória', p=[-6, 11.7, 26], yaw=PI, roupa='#f472b6', pele='#6b4226', lenco='#facc15',
          fala=['Ô, meu anjo, que vista bonita daqui do mirante, né?', 'Lá no mar é o Pão de Açúcar. O bondinho sai do morro da Urca, à direita.', 'Dizem que tem uma pedra no meio do caminho do bondinho, com um brilho esquisito...'])
    # MORRO DA URCA: degraus de pedra até a estação do bondinho (topo y = 10)
    ux, uz = 26, 36
    f.add('cyl', p=[ux, 0, uz], r=10, h=3.3, c='#a89c88', lados=16)
    f.add('cyl', p=[ux, 3.3, uz], r=8, h=3.3, c='#b0a48f', lados=16)
    f.add('cyl', p=[ux, 6.6, uz], r=6, h=3.4, c='#b8ac97', lados=16)
    for x, y, z in [(14.5, 1.2, 31), (14.6, 2.4, 33.4), (17.6, 4.9, 33.2), (19.6, 8.3, 33.4)]:   # pedras-degrau (cada uma ~1,5 m acima)
        f.box([x, y / 2, z], [1.8, y, 1.8], '#6d6150')
    for a in range(0, 360, 45):
        f.add('arvore', p=[round(ux + math.cos(math.radians(a)) * 9, 1), 3.3, round(uz + math.sin(math.radians(a)) * 9, 1)], h=3, tipo='arvore', folha='#3f7d20')
    f.blk(ux - 3, ux + 3, 10, 10.3, uz - 3, uz + 3, '#d6d3d1')          # estação da Urca
    f.add('placa', p=[ux + 2, 10.3, uz + 2], texto='Bondinho\nUrca ↔ Pão', yaw=PI)
    # PÃO DE AÇÚCAR no mar (topo y = 28)
    px, pz = 44, -42
    for r, y0, h in [(10, -5, 9), (8, 4, 8), (6, 12, 8), (4.0, 20, 8)]:   # colisão em degraus, invisível
        f.add('cyl', p=[px, y0, pz], r=r, h=h, c='#8c8478', lados=14, invis=True)
    f.add('morro', p=[px, -5, pz], c='#8a8174', mata='#3f7d20', nMata=34,
          perfil=[[12, 0], [11, 5], [10, 9], [9, 12.5], [8, 17], [6.9, 20.5], [5.6, 25], [4.6, 29], [3.9, 32.4], [3.0, 33], [0, 33.05]])
    f.blk(px - 2.5, px + 2.5, 28, 28.3, pz - 2.5, pz + 2.5, '#d6d3d1')   # estação do Pão
    f.add('raio', p=[px, 29.9, pz], missao=1)
    f.add('anelMoedas', p=[px, 29, pz], r=2, n=6)
    # bondinho: vai da Urca ao Pão, para 3 s em cada estação
    sa, sb = [ux, 10.15, uz - 4.2], [px, 28.15, pz + 4.2]
    f.add('mover', p=sa, s=[3, 0.3, 2.4], c='#d62828', path=[sa, sb], vel=4.2, espera=3, cabine='#d62828')
    f.add('cabo', a=[ux, 13.6, uz - 4.2], b=[px, 31.6, pz + 4.2])
    # pedra no meio do caminho (missão 7): fica 4 m abaixo do cabo
    mx, my, mz = ux + (px - ux) * 0.5, 10.15 + 18 * 0.5 - 4, (uz - 4.2) + ((pz + 4.2) - (uz - 4.2)) * 0.5
    f.add('cyl', p=[mx, 0, mz], r=2.3, rTop=2.1, h=my, c='#6d6150', lados=9, invis=True)   # coluna de pedra que sobe da areia
    f.add('morro', p=[mx, 0, mz], c='#9a8f80', lados=11, mata='#4d8a2a', nMata=7,
          perfil=[[3.0, 0], [2.7, 3], [2.5, 7], [2.35, 11], [2.25, my - 0.4], [2.0, my], [0, my + 0.02]])
    f.add('raio', p=[mx, my + 1.4, mz], missao=7, secreto=True)
    f.add('cocar', p=[mx + 1.2, my + 0.6, mz + 1.2])
    # prédios ao fundo (leste da cidade)
    for i, x in enumerate(range(0, 60, 9)):
        h = 8 + (i * 5) % 11
        if abs(x - ux) < 13: continue
        f.blk(x, x + 6, 0, h, 52, 60, ['#e5e7eb', '#fde68a', '#bfdbfe', '#fecaca'][i % 4])
    # nuvens
    for x, y, z in [(-40, 34, -50), (10, 40, -55), (50, 38, 20), (-20, 36, 50)]:
        f.add('nuvem', p=[x, y, z], r=5)
    # FITINHAS (missão 5)
    for p in [[-15, 3.4, 5], [0, 5.5, -7], [-19, 4.6, 25.9], [-13, 8.6, 12.5], [10, -3.5, -30], [36, 4.0, -9.5], [ux, 11.2, uz], [-30, 12.5, 52]]:
        f.add('fita', p=p)
    f.add('raio', p=[0, 1.6, -2], missao=5, aparece='fitas')
    # CEM MOEDAS (missão 6)
    f.add('raio', p=[6, 1.6, -2], missao=6, aparece='cem')
    f.add('linhaMoedas', a=[-55, 0.8, 1.2], b=[55, 0.8, 1.2], n=20)   # na frente dos quiosques
    f.add('anelMoedas', p=[-20, 0.8, -12], r=3, n=8)
    f.add('anelMoedas', p=[12, 0.8, -6], r=2.5, n=6)
    f.add('linhaMoedas', a=[-40, -3.5, -26], b=[20, -3.5, -26], n=8)
    f.add('anelMoedas', p=[-31, 6.8, 37], r=2, n=6)   # no terraço de baixo
    for k in range(3):   # arco no primeiro degrau do morro (entre r 8 e r 10), longe das árvores (a cada 45°)
        a = math.radians((237, 247, 258)[k]); f.add('moeda', p=[round(ux + math.cos(a) * 9, 2), 3.9, round(uz + math.sin(a) * 9, 2)])
    for x in (-45, -15, 15, 45):
        f.add('moeda', p=[x, 3.4, 5], v=5)
    f.add('moeda', p=[-58, 0.8, -18], v=10)
    # INIMIGOS da orla
    for p in [[-40, 0, -16], [-12, 0, -16], [6, 0, -18], [48, 0, -6], [-52, 0, -4]]:
        f.add('inimigo', kind='caranguejo', p=p, range=7)
    for p in [[-30, 6, 36], [36, 0, 30]]:
        f.add('inimigo', kind='marimbondo', p=p, range=7)
    f.add('inimigo', kind='assombracao', p=[30, 0, 20], range=8)
    f.add('npc', kind='vendedor', nome='Seu Bené do mate', p=[-18, 0.05, 6.6], yaw=PI, roupa='#facc15', chapeu='#1f2937',
          fala=['Ó o mate! Ó o biscoito! Hoje é por conta da casa, que a cor voltou pra praia!', 'Pula nos guarda-sóis, menino. Lá de cima dá pra pegar as moedas que o vento levou.'])
    f.save('rio')


# ======================================================================
# CARNAVAL — carnaval de rua: praça do coreto, avenida com trio elétrico,
# casario colorido, ladeira até o Alto da Sé e o Largo do Boneco Gigante
# ======================================================================
def carnaval():
    f = Fase(nome='Carnaval', musica='carnaval', ceu='#8fc9ff', neblina='#ffe4cc', fogNear=60, fogFar=220, sol='#ffe2b8', chaoLuz='#c9a27a',
             inicio=[0, 0.1, 55], inicioYaw=PI, killY=-20,
             dicaInicial='Chegamos no Carnaval! A Cuca levou a cor da folia. Sobe a ladeira, pega o trio e acha os Raios!',
             missoes=[
                 {'nome': 'Topo do Alto da Sé', 'tipo': 'topo', 'dica': 'Suba a ladeira até o Alto da Sé e escale a torre do sino pelos degraus de madeira.'},
                 {'nome': 'Corrida do Passista', 'tipo': 'corrida', 'dica': 'Fale com o Zé do Frevo no pé da ladeira e chegue antes dele na porta da igreja lá no alto.', 'inicio': [-2, 0.1, 6], 'inicioYaw': PI},
                 {'nome': 'Sombrinhas Contra o Relógio', 'tipo': 'cronometro', 'dica': 'Pise no tapete dourado da praça, quique no tambor e nas sombrinhas e chegue no alto da Torre do Som antes do tempo acabar.'},
                 {'nome': 'O Boneco Gigante', 'tipo': 'chefe', 'dica': 'A Cuca enfeitiçou o boneco gigante do Largo. Quando ele rodopiar, corre! Quando ficar tonto e sentar, pula na cabeça dele.', 'inicio': [-44, 0.1, 4], 'inicioYaw': PI},
                 {'nome': 'Oito Fitinhas da Folia', 'tipo': 'fitas', 'dica': 'Ache as 8 fitinhas: no coreto, no tambor, na arquibancada, no camarote, no Largo, nos telhados e no Alto.'},
                 {'nome': 'Cem Moedas da Folia', 'tipo': 'moedas', 'dica': 'Junte 100 moedas. Sobe no trio elétrico: tem moeda no caminho dele!'},
                 {'nome': 'Pelos Telhados', 'tipo': 'segredo', 'dica': 'Dizem que dá pra atravessar o casario pelos telhados até um mirante escondido... a fitinha no pulso brilha perto de segredos.'},
             ],
             dicasLugar=[
                 {'p': [-30, 0, 11], 'r': 5, 'txt': 'O trio elétrico! Sobe no palanque e pula no palco quando ele parar aqui.'},
                 {'p': [10, 0, 47], 'r': 4, 'txt': 'Tambor e sombrinha de frevo são camas elásticas! Segura o pulo pra subir mais.'},
                 {'p': [-40, 0, 0], 'r': 6, 'txt': 'Aquele boneco gigante tá enfeitiçado! Quando ele rodopiar, corre pra longe.'},
                 {'p': [12, 9, -50], 'r': 5, 'txt': 'Os degraus de madeira dão a volta na torre do sino.'},
             ])
    folia = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#f97316']
    casas = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#c084fc', '#f472b6', '#fb923c', '#a3e635', '#2dd4bf']
    rua, branco = '#4b5563', '#f8fafc'

    def bandeirola(a, b, n=8):
        # cordão de bandeirinhas: um cabo e n bandeirinhas penduradas, alinhadas com o cabo
        f.add('cabo', a=a, b=b)
        ang = math.atan2(-(b[2] - a[2]), b[0] - a[0])
        for i in range(n):
            k = (i + 0.5) / n
            p = [a[j] + (b[j] - a[j]) * k for j in range(3)]
            p[1] -= 0.25 + 0.35 * math.sin(k * PI)   # o cordão faz barriga no meio
            f.box(p, [0.34, 0.42, 0.03], folia[i % len(folia)], yaw=round(ang, 3), semColisao=True, noShadow=True)

    def boneco_estatua(x, z, roupa, pele='#e0a878', chapeu='#ef4444'):
        # boneco gigante parado (enfeite): saia, tronco, cabeção e chapéu
        f.add('cyl', p=[x, 0, z], r=1.1, rTop=0.6, h=2.8, c=roupa, lados=10)
        f.add('cyl', p=[x, 2.8, z], r=0.6, rTop=0.5, h=0.6, c=roupa, lados=10, semColisao=True)
        f.add('flor', p=[x, 4.0, z], r=0.8, c=pele)
        f.add('cyl', p=[x, 4.55, z], r=0.95, h=0.12, c=chapeu, lados=12, semColisao=True)
        f.add('cyl', p=[x, 4.67, z], r=0.5, rTop=0.42, h=0.45, c=chapeu, lados=10, semColisao=True)
        for s in (-1, 1):
            f.add('flor', p=[x + s * 0.28, 4.15, z + 0.68], r=0.12, c='#111111')

    # chão, limites
    f.blk(-62, 62, -5, 0, -62, 62, '#cbb994', tex='pedra', tile=2)
    # paredes encostadas na borda do chão (x, z = ±62): antes ficavam em ±63 e sobrava uma fresta de 0,5 m por onde o Tico caía
    for p, s in [([0, 10, 62.5], [130, 40, 1]), ([0, 10, -62.5], [130, 40, 1]), ([62.5, 10, 0], [1, 40, 130]), ([-62.5, 10, 0], [1, 40, 130])]:
        f.box(p, s, '#000', invis=True, noCam=True)
    f.blk(-62, 62, 0, 0.02, 9.5, 22.5, rua, semColisao=True, noShadow=True)                       # avenida
    f.blk(-40, 40, 0, 0.02, 30, 62, '#efe3c8', tex='calcadao', tile=3, semColisao=True, noShadow=True)   # praça
    f.blk(-60, -28, 0, 0.02, -36, 6, '#e2d3b0', tex='pedra', tile=1.5, semColisao=True, noShadow=True)  # Largo

    # ---------------- PRAÇA DO CORETO (início) ----------------
    f.add('cyl', p=[0, 0, 42], r=4.5, h=1.0, c=branco, lados=8)
    for k in range(8):
        a = k * PI / 4 + PI / 8
        f.add('cyl', p=[round(math.cos(a) * 4.0, 2), 1.0, round(42 + math.sin(a) * 4.0, 2)], r=0.12, h=3.2, c='#ffffff', lados=6, semColisao=True)
    f.add('cyl', p=[0, 4.2, 42], r=5.0, rTop=0.4, h=1.6, c='#dc2626', lados=8)
    f.add('flor', p=[0, 6.0, 42], r=0.35, c='#facc15')
    for k in range(8):   # bandeirinhas do topo do coreto até os postes em volta da praça
        a = k * PI / 4 + PI / 8   # fora do eixo do início, para nenhum poste ficar na frente da câmera
        px, pz = round(math.cos(a) * 15, 2), round(42 + math.sin(a) * 15, 2)
        f.add('cyl', p=[px, 0, pz], r=0.1, h=4.6, c='#78350f', lados=6, semColisao=True)
        bandeirola([0, 5.6, 42], [px, 4.5, pz], 9)
    f.add('fita', p=[0, 1.8, 42])
    f.add('anelMoedas', p=[0, 1.6, 42], r=2.5, n=6)
    f.add('anelMoedas', p=[0, 0.8, 42], r=6.2, n=10)
    boneco_estatua(-14, 36, '#2563eb')
    boneco_estatua(-22, 46, '#16a34a', pele='#8d5a3b', chapeu='#facc15')
    boneco_estatua(-12, 56, '#db2777', chapeu='#7c3aed')
    for x, z in [(-36, 34), (-36, 58), (36, 58), (24, 34)]:
        f.add('arvore', p=[x, 0, z], h=7, tipo='palmeira', folha='#2f9e44')
    f.add('npc', kind='baiana', nome='Dona Lourdes', p=[-4, 0, 52], yaw=PI, roupa='#ffffff', lenco='#ec4899', pele='#6b4226',
          fala=['Ô, menino! A Cuca passou por aqui e levou a cor do Carnaval. Até os bonecos gigantes ficaram tristes.',
                'Pra lá da avenida tem a ladeira que sobe até o Alto da Sé. No Largo, à esquerda, um boneco gigante ficou enfeitiçado!',
                'E quando o trio elétrico parar no palanque, sobe nele. Ele leva a gente pela avenida inteira!'])
    # tambor e sombrinhas de frevo até a Torre do Som (missão 3, contra o relógio)
    f.box([8, 0.06, 46], [3, 0.04, 3], '#ffd23f', semColisao=True, noShadow=True)
    # o gatilho e o alvo começam abaixo do piso: o teste de dentro é estrito, então um piso em y 0 não contaria
    f.add('gatilho', p=[8, 0.8, 46], s=[3, 2, 3], repete=True,
          cronometro={'seg': 10, 'flag': 'sombrinhas', 'alvo': {'p': [31.3, 10.2, 46], 's': [5, 3, 5]}})
    f.add('cyl', p=[13, 0, 46], r=1.2, h=1.0, c='#dc2626', lados=14, mola=15)                       # surdo gigante
    f.add('cyl', p=[13, 1.0, 46], r=1.15, h=0.04, c='#f5f5f4', lados=14, semColisao=True)
    f.add('linhaMoedas', a=[13, 2.4, 46], b=[13, 3.4, 46], n=2)
    f.add('fita', p=[13, 4.3, 46])
    sombrinha = ['#ef4444', '#facc15', '#22c55e', '#3b82f6']
    for i, (x, top) in enumerate([(17.4, 3.0), (21.8, 5.0), (26.2, 7.0)]):
        f.add('guardasol', p=[x, 0, 46], h=round(top - 0.15, 2), r=1.5, cores=sombrinha[i:] + sombrinha[:i])
        f.add('moeda', p=[x, top + 2.2, 46])
    f.blk(28.8, 33.8, 0, 9.0, 43.5, 48.5, '#374151')                                                # Torre do Som
    for y in (2.0, 4.5, 7.0):
        for zz in (44.6, 47.4):
            f.blk(28.7, 28.76, y - 0.9, y + 0.9, zz - 0.9, zz + 0.9, '#111111', semColisao=True, noShadow=True)
    f.blk(28.8, 33.8, 8.7, 9.0, 43.4, 48.6, '#facc15', semColisao=True, noShadow=True)
    f.add('placa', p=[27.6, 0, 50.2], texto='Torre do Som\nsó pelas\nsombrinhas!', yaw=-PI / 2)
    f.add('raio', p=[31.3, 10.6, 46], missao=3, aparece='sombrinhas')
    f.add('npc', kind='maestro', nome='Mestre Biu', p=[5, 0, 50], yaw=PI, roupa='#1d4ed8', chapeu='#facc15',
          fala=['Sou o maestro da orquestra de frevo! O tambor e as sombrinhas são camas elásticas.',
                'Pisa no tapete dourado e o tempo começa: tambor, três sombrinhas e o alto da Torre do Som.',
                'Segura o pulo quando quicar, senão não sobe o bastante!'])
    for p in [[-24, 0, 40], [22, 0, 56]]:
        f.add('inimigo', kind='sapo', p=p, range=6)

    # ---------------- AVENIDA, ARQUIBANCADA, TRIO ELÉTRICO ----------------
    for i, y in enumerate([0.6, 1.2, 1.8, 2.4, 3.0]):
        f.blk(-20, 20, 0, y, 23 + 1.2 * i, 29, ['#e5e7eb', '#3b82f6', '#e5e7eb', '#facc15', '#e5e7eb'][i])
    f.add('linhaMoedas', a=[-16, 3.6, 28.4], b=[16, 3.6, 28.4], n=8)
    f.add('fita', p=[-18.5, 3.9, 28.4])
    f.blk(-35.5, -34, 0, 0.65, 10.2, 13.8, '#a16207', tex='madeira')                                  # palanque (embarque)
    f.blk(-34, -26, 0, 1.3, 10.2, 13.8, '#a16207', tex='madeira')
    f.add('placa', p=[-36.4, 0, 12], texto='Palanque\ndo Trio', yaw=-PI / 2)
    sa, sb = [-30, 1.22, 16], [30, 1.22, 16]
    f.add('mover', p=sa, s=[8, 2.4, 3.6], c='#ec4899', path=[sa, sb], vel=4, espera=4, trio=folia)
    f.add('linhaMoedas', a=[-24, 3.3, 16], b=[24, 3.3, 16], n=12)
    f.blk(26, 34, 0, 4.0, 18.6, 23.0, branco)                                                        # camarote
    f.blk(26, 34, 4.0, 4.6, 22.8, 23.0, '#ec4899', semColisao=True)
    f.add('fita', p=[30, 4.9, 20.6])
    f.add('moeda', p=[32, 4.8, 21], v=5)
    for x in (-45, -36, 40, 50):   # bandeirinhas atravessando a avenida
        f.add('cyl', p=[x, 0, 23.2], r=0.1, h=6.2, c='#78350f', lados=6, semColisao=True)
        bandeirola([x, 5.0, 7.0], [x, 6.0, 23.2], 10)
    f.add('npc', kind='vendedor', nome='Seu Juca da pipoca', p=[-24, 0, 25], yaw=PI, roupa='#facc15', chapeu='#ef4444',
          fala=['Olha a pipoca! Hoje é de graça, que a folia tá voltando!', 'Lá no fim da avenida tem o camarote. Do chão é alto demais... mas de cima do trio é um pulinho.'])

    # ---------------- CASARIO (frente para a avenida) ----------------
    def casa(x0, x1, z0, z1, h, cor, frente=True):
        f.blk(x0, x1, 0, h, z0, z1, cor)
        f.blk(x0 - 0.05, x1 + 0.05, h - 0.35, h, z1, z1 + 0.15, branco, semColisao=True, noShadow=True)   # cornija
        if frente:
            xc = (x0 + x1) / 2
            f.blk(xc - 0.6, xc + 0.6, 0, 2.2, z1, z1 + 0.06, '#5b3a1a', semColisao=True, noShadow=True)
            for dx in (-1.4, 1.4):
                f.blk(xc + dx - 0.45, xc + dx + 0.45, 3.4, 4.6, z1, z1 + 0.06, '#1e3a8a', semColisao=True, noShadow=True)
            f.blk(xc - 2.0, xc + 2.0, 3.0, 3.15, z1, z1 + 0.7, branco, semColisao=True)                  # sacada
            f.blk(xc - 2.0, xc + 2.0, 3.15, 3.9, z1 + 0.66, z1 + 0.7, '#111827', semColisao=True, noShadow=True)
    oeste = [(-26, -21, 6.0), (-21, -15.5, 7.2), (-15.5, -10, 5.4), (-10, -5, 6.6)]
    for i, (x0, x1, h) in enumerate(oeste):
        casa(x0, x1, 0, 7, h, casas[i % len(casas)])
    leste_h = [5.6, 7.0, 6.2, 7.6, 5.4, 6.8, 7.2, 5.8, 6.6, 7.4]
    for i in range(10):
        x0 = 5 + i * 5.5
        casa(x0, x0 + 5.5, 0, 7, leste_h[i], casas[(i + 4) % len(casas)])
    for i in (1, 4, 8):   # na frente da fachada, ao alcance de um pulo (os telhados da frente não têm caminho)
        f.add('moeda', p=[5 + i * 5.5 + 2.75, 2.4, 8.3], v=5)

    # ---------------- LADEIRA até o ALTO DA SÉ ----------------
    f.add('ramp', p=[0, 0, -6], s=[10, 3, 8], c='#b8a07a', tex='pedra', tile=1.5, yaw=PI)
    f.blk(-5, 5, 0, 3, -14, -10, '#c4ad85', tex='pedra', tile=1.5)
    f.blk(-5, 5, 0, 3, -22, -14, '#a08a66')                     # enchimento embaixo da rampa
    f.add('ramp', p=[0, 3, -18], s=[10, 3, 8], c='#b8a07a', tex='pedra', tile=1.5, yaw=PI)
    f.blk(-5, 5, 0, 6, -26, -22, '#c4ad85', tex='pedra', tile=1.5)
    f.blk(-5, 5, 0, 6, -34, -26, '#a08a66')
    f.add('ramp', p=[0, 6, -30], s=[10, 3, 8], c='#b8a07a', tex='pedra', tile=1.5, yaw=PI)
    f.add('linhaMoedas', a=[-3, 1.4, -3.5], b=[-3, 3.8, -9], n=5)
    f.add('linhaMoedas', a=[3, 4.4, -15.5], b=[3, 6.8, -21], n=5)
    f.add('linhaMoedas', a=[-3, 7.4, -27.5], b=[-3, 9.8, -33], n=5)
    # casas dos dois lados da ladeira (oeste: enfeite e uma fitinha; leste: o caminho secreto pelos telhados)
    casa(-12, -5.5, -12, -4, 4.3, '#fb923c', frente=False)
    f.add('fita', p=[-9, 5.1, -8])
    casa(-14, -5.5, -24, -16, 7.0, '#60a5fa', frente=False)
    f.add('linhaMoedas', a=[-12, 7.8, -20], b=[-7.5, 7.8, -20], n=3)
    casa(-14, -5.5, -33, -26, 10.0, '#f472b6', frente=False)
    for i, z in enumerate((-6, -16, -26)):
        bandeirola([-5.5, 4.0 + 3 * i, z], [5.5, 4.0 + 3 * i, z], 9)
    telhados = [(5.5, 10.5, 4.3), (11.5, 16.5, 5.6), (17.5, 22.5, 6.9), (24, 29, 8.2), (30, 35, 9.5), (36.5, 41.5, 10.8), (43, 48, 12.1)]
    for i, (x0, x1, h) in enumerate(telhados):
        casa(x0, x1, -16, -8, h, casas[(i + 2) % len(casas)], frente=False)
        f.add('moeda', p=[(x0 + x1) / 2, h + 0.8, -12], v=5 if i == 4 else 1)
    f.blk(49.5, 53.5, 0, 13.4, -14, -10, '#fde68a')                                                  # mirante escondido
    f.blk(49.4, 53.6, 13.4, 13.7, -14.1, -9.9, '#ef4444', semColisao=True, noShadow=True)
    f.add('raio', p=[51.5, 14.9, -12], missao=7, secreto=True)
    f.add('fita', p=[20, 7.9, -12])
    f.add('cocar', p=[45.5, 12.8, -12])
    f.add('inimigo', kind='saci', p=[26.5, 8.2, -12], range=2)
    for p in [[-10, 6, -20], [10, 6, -30]]:
        f.add('inimigo', kind='marimbondo', p=p, range=6)
    f.add('npc', kind='passista', nome='Zé do Frevo', curto='o Zé', p=[2, 0, 4], yaw=PI, roupa='#facc15', chapeu='#ef4444', pele='#8d5a3b',
          fala=['Ê, tá vendo a igreja lá no Alto da Sé? Duvido você chegar lá antes de mim!', 'Eu subo essa ladeira dançando frevo todo ano!', 'Valendo!'],
          corrida={'vel': 6.3, 'caminho': [[0, 0, -2], [0, 3, -10], [0, 3, -14], [0, 6, -22], [0, 6, -26], [0, 9, -34], [0, 9, -45]], 'chegada': [0, 9, -45]})
    f.add('raio', p=[0, 10.6, -44], missao=2, aparece='corrida')

    # ---------------- ALTO DA SÉ ----------------
    f.blk(-24, 30, 0, 9, -62, -34, '#b9a27a', tex='pedra', tile=1.5)
    f.blk(-7, 7, 9, 16, -60, -48, branco)                                                            # igreja
    f.blk(-1.2, 1.2, 9, 12, -48, -47.94, '#5b3a1a', semColisao=True, noShadow=True)
    for dx in (-4.5, 4.5):
        f.blk(dx - 0.6, dx + 0.6, 12, 14, -48, -47.94, '#1e3a8a', semColisao=True, noShadow=True)
    f.blk(-7.05, 7.05, 15.6, 16, -60.05, -47.9, '#facc15', semColisao=True, noShadow=True)
    f.blk(-0.15, 0.15, 16, 18, -49, -48.7, '#facc15', semColisao=True)
    f.blk(-0.8, 0.8, 17.1, 17.4, -49, -48.7, '#facc15', semColisao=True)
    f.blk(10, 14, 9, 19.8, -58, -54, '#f5f5f4')                                                      # torre do sino
    f.add('cyl', p=[12, 18.1, -53.9], r=0.5, rTop=0.2, h=0.8, c='#d4a017', lados=10, semColisao=True)
    for k in range(8):   # degraus de madeira de 2,2 m em volta da torre (sobem 1,2 m cada; nenhum fica embaixo de outro)
        a = math.radians(90 - 45 * k)
        x, z, top = 12 + math.cos(a) * 3.5, -56 + math.sin(a) * 3.5, 10.2 + 1.2 * k
        f.box([round(x, 2), round(top - 0.2, 2), round(z, 2)], [2.2, 0.4, 2.2], '#8b5e34', tex='madeira')
    f.add('raio', p=[12, 21.3, -56], missao=1)
    f.add('anelMoedas', p=[12, 20.6, -56], r=1.3, n=6)
    f.add('anelMoedas', p=[-14, 9.8, -44], r=3, n=8)
    f.add('fita', p=[0, 10.0, -61])
    f.add('inimigo', kind='assombracao', p=[-12, 9, -54], range=7)
    for x, z in [(-22, -60), (-22, -38), (26, -60), (26, -38)]:
        f.add('arvore', p=[x, 9, z], h=6, tipo='palmeira', folha='#2f9e44')
    f.add('npc', kind='moradora', nome='Rita do bloco', p=[-6, 9, -42], yaw=PI, roupa='#a855f7', lenco='#facc15', pele='#a5673f',
          fala=['Daqui do Alto da Sé dá pra ver o Carnaval inteiro!', 'Sabia que dá pra andar pelos telhados do casario? Começa ali do lado da ladeira, na primeira volta.',
                'Lá no fim dos telhados tem um mirante amarelo que ninguém visita...'])

    # ---------------- LARGO DO BONECO (chefe) ----------------
    f.add('inimigo', kind='bonecoGigante', p=[-44, 0, -16], range=9)
    f.add('raio', p=[-44, 1.6, -16], missao=4, aparece='chefe')
    boneco_estatua(-58, -32, '#0ea5e9', chapeu='#22c55e')
    boneco_estatua(-58, 0, '#f97316', pele='#8d5a3b')
    f.add('anelMoedas', p=[-44, 0.8, -30], r=3.5, n=8)
    f.add('fita', p=[-55, 1.0, -34])
    f.add('npc', kind='bonequeiro', nome='Seu Chico, o bonequeiro', p=[-30, 0, 3], yaw=PI, roupa='#0f766e', chapeu='#78350f',
          fala=['Eu que fiz aquele boneco gigante! A Cuca enfeitiçou ele e agora ninguém chega perto.', 'Ele rodopia com os braços abertos até ficar tonto. Aí senta no chão, coitado.',
                'Quando ele sentar, pula na cabeça dele, que o feitiço sai!'])
    for x, z in [(-60, -36), (-60, 6), (-30, -36)]:
        f.add('arvore', p=[x, 0, z], h=7, tipo='palmeira', folha='#2f9e44')

    # FITINHAS (missão 5) e CEM MOEDAS (missão 6): os Raios aparecem na praça
    f.add('raio', p=[-6, 1.6, 50], missao=5, aparece='fitas')
    f.add('raio', p=[6, 1.6, 54], missao=6, aparece='cem')
    for x, y, z in [(-40, 34, -50), (10, 40, -55), (50, 38, 30), (-30, 36, 50)]:
        f.add('nuvem', p=[x, y, z], r=5)
    f.save('carnaval')


# ======================================================================
# LENÇÓIS MARANHENSES — dunas brancas com lagoas de chuva entre elas,
# vila de pescadores ao sul, praia, mar e farol ao norte
# ======================================================================
def lencois():
    f = Fase(nome='Lençóis Maranhenses', musica='lencois', ceu='#7fd0ff', neblina='#dff4ff', fogNear=70, fogFar=240, sol='#fffbe8', chaoLuz='#e8dcc0',
             inicio=[0, 0.1, 52], inicioYaw=PI, killY=-20,
             dicaInicial='Os Lençóis Maranhenses! Dunas brancas e lagoas de água da chuva. Sobe nas dunas e escorrega do outro lado!',
             missoes=[
                 {'nome': 'Topo da Grande Duna', 'tipo': 'topo', 'dica': 'Suba a Grande Duna pelo lado mais suave, o que fica de frente pra vila. O outro lado é um escorregador!'},
                 {'nome': 'Corrida até o Farol', 'tipo': 'corrida', 'dica': 'Fale com o Cauã na vila e chegue antes dele no farol, lá na praia do norte.', 'inicio': [3, 0.1, 43], 'inicioYaw': PI},
                 {'nome': 'Pipa sobre a Lagoa Grande', 'tipo': 'topo', 'dica': 'Pegue a pipa no alto da Duna do Vento e plane até a ilhota no meio da Lagoa Grande. Segure o pulo caindo!'},
                 {'nome': 'A Serpente das Dunas', 'tipo': 'chefe', 'dica': 'Lá no oeste, perto do Seu Raimundo, tem um monte de areia que anda sozinho. Quando ele tremer, sai de perto; quando a serpente botar a cabeça pra fora, pula nela!', 'inicio': [-44, 0.1, 30], 'inicioYaw': PI},
                 {'nome': 'Oito Fitinhas nas Dunas', 'tipo': 'fitas', 'dica': 'Ache as 8 fitinhas: nas dunas, no fundo das lagoas, na praia e perto do farol.'},
                 {'nome': 'Cem Moedas de Areia', 'tipo': 'moedas', 'dica': 'Junte 100 moedas. Tem muita moeda boiando nas lagoas!'},
                 {'nome': 'A Lagoa Escondida', 'tipo': 'segredo', 'dica': 'Atrás da duna do oeste tem uma lagoa funda que ninguém vê... a fitinha no pulso brilha perto de segredos.'},
             ],
             dicasLugar=[
                 {'p': [0, 0, 38], 'r': 5, 'txt': 'Dá pra mergulhar nas lagoas! Segura agachar ou a ginga pra descer.'},
                 {'p': [34, 12, -6], 'r': 4, 'txt': 'Pega a pipa e pula daqui! Segurando o pulo caindo, a gente plana até a ilhota.'},
                 {'p': [0, 16, -21], 'r': 4, 'txt': 'Do outro lado a duna é tão em pé que a gente escorrega até lá embaixo!'},
                 {'p': [-40, 0, 16], 'r': 6, 'txt': 'Esse monte de areia andando sozinho... é a Serpente das Dunas!'},
             ])
    areia, fundo_c, agua_c = '#f3eee2', '#d9cfae', '#2ec4d6'

    # LAGOAS (cavadas no chão): x0, x1, z0, z1, piso, lado da prainha, centro x da prainha.
    # A prainha fica do lado que dá para chão livre (nunca no pé de um lado íngreme de duna).
    lagoas = {
        'azul': (-10, 10, 22, 34, -3, 'sul', 0),
        'oeste': (-28, -14, 8, 18, -3, 'sul', -21),
        'norte': (-12, 12, -42, -34, -3, 'norte', 0),
        'grande': (18, 46, -40, -14, -3, 'sul', 21),
        'escondida': (-32, -18, -40, -28, -9, 'norte', -25),
    }
    # chão de areia em blocos, deixando os buracos das lagoas (e indo de -10 a 0, para a lagoa funda ter parede)
    xs = sorted({-62, 62} | {v for l in lagoas.values() for v in l[:2]})
    zs = sorted({-47, 62} | {v for l in lagoas.values() for v in l[2:4]})
    def buraco(x, z): return any(l[0] < x < l[1] and l[2] < z < l[3] for l in lagoas.values())
    for j in range(len(zs) - 1):
        za, zb = zs[j], zs[j + 1]; zm = (za + zb) / 2
        i = 0
        while i < len(xs) - 1:
            if buraco((xs[i] + xs[i + 1]) / 2, zm): i += 1; continue
            k = i
            while k + 1 < len(xs) - 1 and not buraco((xs[k + 1] + xs[k + 2]) / 2, zm): k += 1
            f.blk(xs[i], xs[k + 1], -10, 0, za, zb, areia, tex='areia', tile=3)
            i = k + 1
    for nome, (x0, x1, z0, z1, piso, lado, cx) in lagoas.items():
        f.blk(x0, x1, piso - 2, piso, z0, z1, fundo_c, tex='areia', tile=2)
        f.add('agua', a=[x0, z0], b=[x1, z1], y=-0.3, fundo=piso, c=agua_c)
        # prainha: rampa do fundo até a borda, para sair andando (na funda, só de -3 até a borda, com apoio embaixo).
        # Em qualquer outra borda o Tico também sai, agarrando a beirada.
        w, base = 6, max(piso, -3)
        zr = (z1 - 6, z1) if lado == 'sul' else (z0, z0 + 6)
        f.add('ramp', p=[cx, base, (zr[0] + zr[1]) / 2], s=[w, -base, 6], c=fundo_c, tex='areia', tile=2, yaw=0 if lado == 'sul' else PI)
        if piso < -3:
            f.blk(cx - w / 2, cx + w / 2, piso, -3, zr[0], zr[1], fundo_c)
    # mar ao norte (praia descendo para dentro d'água)
    f.add('ramp', p=[0, -5, -52], s=[124, 5, 10], c='#e6dcc0', tex='areia', tile=3, yaw=0)   # inclinação 0,5: dá para subir andando
    f.blk(-62, 62, -12, -5, -57, -47, fundo_c)
    f.blk(-62, 62, -12, -5, -62, -57, '#c9bd98', tex='areia', tile=4)
    f.add('agua', a=[-62, -62], b=[62, -47], y=-0.4, fundo=-5, c='#1f8fd6')
    for p, s in [([0, 10, 62.5], [130, 40, 1]), ([0, 10, -62.5], [130, 40, 1]), ([62.5, 10, 0], [1, 40, 130]), ([-62.5, 10, 0], [1, 40, 130])]:
        f.box(p, s, '#000', invis=True, noCam=True)

    # DUNAS: lado suave ao sul (sobe andando), crista plana, lado íngreme ao norte (escorrega)
    def duna(x0, x1, zs_, zc0, zc1, zn, h):
        f.add('ramp', p=[(x0 + x1) / 2, 0, (zs_ + zc0) / 2], s=[x1 - x0, h, zs_ - zc0], c=areia, tex='areia', tile=3, yaw=PI)
        f.blk(x0, x1, 0, h, zc1, zc0, areia, tex='areia', tile=3)
        f.add('ramp', p=[(x0 + x1) / 2, 0, (zc1 + zn) / 2], s=[x1 - x0, h, zc1 - zn], c=areia, tex='areia', tile=3, yaw=0)
    duna(-12, 12, 16, -18, -22, -32, 16)      # Grande Duna (subida 0,47; descida 1,6)
    duna(24, 44, 18, -4, -8, -13, 12)         # Duna do Vento (subida 0,55)
    duna(-34, -18, -8, -20, -22, -26, 6)      # duna do oeste, esconde a lagoa funda
    duna(-56, -40, -26, -34, -36, -40, 4)     # dunazinha do canto

    # ---------------- VILA (início) ----------------
    for x, z, par, tel, yaw in [(-24, 50, '#d9a066', '#c9a24a', 0), (-14, 57, '#e8c48a', '#b98d3a', 0.3), (16, 52, '#d9a066', '#c9a24a', -0.2),
                                (26, 58, '#e3b77a', '#c9a24a', 0), (-34, 58, '#d9a066', '#b98d3a', 0.2), (36, 50, '#e8c48a', '#c9a24a', 0)]:
        f.add('casa', p=[x, 0, z], w=4, d=4, h=2.6, parede=par, telhado=tel, yaw=yaw)
    for x, z in [(-40, 46), (-6, 60), (8, 60), (30, 44), (44, 56), (-18, 42)]:
        f.add('arvore', p=[x, 0, z], h=7, tipo='palmeira', folha='#3f8f3a')
    # boi-bumbá (enfeite com colisão simples): de lado para quem chega, cabeça virada para o leste,
    # corpo de veludo preto bordado de lantejoulas e saia vermelha com fitas coloridas
    bx, bz = -6, 46
    f.add('cyl', p=[bx, 0, bz], r=1.2, h=2.0, c='#000', lados=8, invis=True)
    f.add('cyl', p=[bx, 0.15, bz], r=1.35, rTop=1.05, h=1.05, c='#b91c1c', lados=12, semColisao=True)
    fitas_boi = ['#facc15', '#22c55e', '#3b82f6', '#f5f5f4']
    for k in range(10):
        a = k * PI / 5
        f.box([bx + math.cos(a) * 1.25, 0.62, bz + math.sin(a) * 1.25], [0.12, 0.95, 0.12], fitas_boi[k % 4], semColisao=True, noShadow=True)
    f.box([bx, 1.5, bz], [2.5, 0.85, 1.45], '#111827', semColisao=True)
    lantejoulas = ['#facc15', '#ef4444', '#22c55e', '#38bdf8', '#f5f5f4']
    for k, (dx, dy) in enumerate([(-0.85, 1.55), (-0.3, 1.35), (0.25, 1.62), (0.8, 1.4), (-0.55, 1.78), (0.55, 1.8)]):
        for sz in (-1, 1):
            f.add('flor', p=[bx + dx, dy, bz + sz * 0.74], r=0.16, c=lantejoulas[(k + (sz > 0)) % 5])
    f.add('flor', p=[bx, 1.98, bz], r=0.3, c='#facc15')
    f.box([bx + 1.4, 1.85, bz], [0.5, 0.5, 0.6], '#111827', semColisao=True)          # pescoço
    f.box([bx + 1.85, 2.05, bz], [0.75, 0.6, 0.7], '#111827', semColisao=True)        # cabeça
    f.box([bx + 2.24, 1.98, bz], [0.06, 0.34, 0.36], '#f5f5f4', semColisao=True)      # estrela branca na testa
    for sz in (-1, 1):
        f.box([bx + 1.8, 2.5, bz + sz * 0.28], [0.12, 0.45, 0.12], '#f5f5f4', semColisao=True)   # chifres
        f.add('flor', p=[bx + 2.05, 2.15, bz + sz * 0.36], r=0.09, c='#facc15')                 # olhos
    f.box([bx - 1.45, 1.55, bz], [0.45, 0.1, 0.1], '#111827', semColisao=True)        # rabo
    f.add('flor', p=[bx - 1.75, 1.5, bz], r=0.18, c='#ef4444')
    f.add('anelMoedas', p=[bx, 0.8, bz], r=3, n=8)
    f.add('npc', kind='rendeira', nome='Dona Socorro', p=[-2, 0, 50], yaw=PI, roupa='#f97316', lenco='#fde68a', pele='#8d5a3b',
          fala=['Bem-vindo aos Lençóis, menino! A Cuca levou a cor daqui também: as lagoas ficaram cinzentas.',
                'Lá na frente é a Grande Duna. Sobe pelo lado de cá, que é suave. Do outro lado a gente escorrega até a lagoa!',
                'E cuidado no oeste: tem um monte de areia que anda sozinho. Dizem que é a serpente da lenda.'])
    f.add('npc', kind='menino', nome='Cauã', curto='o Cauã', p=[6, 0, 41], yaw=PI, roupa='#0ea5e9', pele='#6b4226',
          fala=['Ê, tá vendo o farol lá longe, na praia do norte?', 'Aposto que chego lá primeiro! Eu dou a volta pela areia do leste, que é mais rápido.', 'Valendo!'],
          corrida={'vel': 6.6, 'caminho': [[52, 0, 30], [54, 0, -35]], 'chegada': [54, 0, -35]})
    f.add('npc', kind='rendeira', nome='Dona Lia, a rendeira', p=[20, 0, 24], yaw=PI, roupa='#a855f7', lenco='#ffffff', pele='#a5673f',
          fala=['O vento aqui não para, né? Lá em cima da Duna do Vento ele é tão forte que leva pipa longe.',
                'Tem uma pipa presa lá no alto. Pega ela, pula e segura o pulo caindo: dá pra planar até a ilhota da Lagoa Grande!'])

    # moitas de restinga na beira das lagoas e perto da vila (enfeite sem colisão)
    verdes = ['#4d7c0f', '#3f8f3a', '#65a30d', '#3f6212']
    k = 0
    for nome, (x0, x1, z0, z1, piso, lado, cx) in lagoas.items():
        zp = z1 if lado == 'sul' else z0
        for t in range(9):
            k += 1
            lado_m = t % 4
            u = ((k * 37) % 100) / 100
            if lado_m == 0: x, z = x0 + (x1 - x0) * u, z0 - 0.9
            elif lado_m == 1: x, z = x0 + (x1 - x0) * u, z1 + 0.9
            elif lado_m == 2: x, z = x0 - 0.9, z0 + (z1 - z0) * u
            else: x, z = x1 + 0.9, z0 + (z1 - z0) * u
            if abs(z - zp) < 1.5 and abs(x - cx) < 4.5:
                continue   # deixa a saída da prainha livre
            rr = 0.4 + ((k * 53) % 30) / 100
            f.add('flor', p=[round(x, 2), round(rr * 0.45, 2), round(z, 2)], r=rr, c=verdes[k % 4])
    for x, z in [(-20, 44), (-28, 40), (12, 46), (22, 46), (30, 54), (-12, 50), (40, 44), (-38, 52)]:
        f.add('flor', p=[x, 0.25, z], r=0.55, c=verdes[(x + z) % 4])

    # ---------------- LAGOA AZUL (na frente da vila) ----------------
    f.add('linhaMoedas', a=[-8, -0.55, 28], b=[8, -0.55, 28], n=6)
    f.add('fita', p=[0, -2.2, 27])
    f.add('moeda', p=[-6, -2.3, 30], v=5)
    for p in [[-14, 0, 30], [14, 0, 28]]:
        f.add('inimigo', kind='sapo', p=p, range=3)

    # ---------------- GRANDE DUNA (missão 1) ----------------
    for x in (-6, 6):   # o lado suave sobe 16 m em 34 m: y = 16 * (16 - z) / 34
        f.add('linhaMoedas', a=[x, round(16 * (16 - 12) / 34 + 0.8, 2), 12], b=[x, round(16 * (16 + 14) / 34 + 0.8, 2), -14], n=8)
    f.add('raio', p=[0, 17.6, -20], missao=1)
    f.add('anelMoedas', p=[0, 16.8, -20], r=1.5, n=6)
    f.add('fita', p=[-10, 17.2, -20])
    f.add('moeda', p=[10, 16.9, -20], v=5)
    f.add('inimigo', kind='saci', p=[4, 16, -20], range=3)
    # lagoa do norte, ao pé do escorregador
    f.add('linhaMoedas', a=[-9, -0.55, -38], b=[9, -0.55, -38], n=6)
    f.add('fita', p=[-8, -2.2, -38])

    # ---------------- DUNA DO VENTO, LAGOA GRANDE E ILHOTA (missão 3) ----------------
    f.add('linhaMoedas', a=[30, round(12 * (18 - 14) / 22 + 0.8, 2), 14], b=[30, round(12 * (18 + 2) / 22 + 0.8, 2), -2], n=7)
    f.add('linhaMoedas', a=[26, 12.8, -6], b=[32, 12.8, -6], n=4)
    f.add('linhaMoedas', a=[36, 12.8, -6], b=[40, 12.8, -6], n=2)
    f.add('poder', p=[34, 13.2, -6], tipo='pipa')
    f.add('fita', p=[42.5, 13.2, -6])
    f.add('moeda', p=[25, 12.9, -6], v=5)
    f.blk(36, 42, -3, 5.5, -30, -24, '#e9dcb8', tex='areia', tile=2)        # ilhota alta: nadando não dá pra subir
    f.add('arvore', p=[40.5, 5.5, -25.5], h=4, tipo='palmeira', folha='#3f8f3a')
    f.add('raio', p=[39, 7.0, -27], missao=3)
    f.add('anelMoedas', p=[39, 6.3, -27], r=1.8, n=6)
    f.add('linhaMoedas', a=[22, -0.55, -20], b=[32, -0.55, -36], n=6)
    f.add('inimigo', kind='saci', p=[34, 6, 8], range=4)

    # ---------------- OESTE: lagoa pequena, Serpente (missão 4), duna e lagoa escondida (missão 7) ----------------
    f.add('anelMoedas', p=[-21, -0.55, 13], r=2.5, n=6)
    f.add('fita', p=[-21, -0.5, 13])
    f.add('inimigo', kind='serpente', p=[-44, 0, 6], range=10)
    f.add('raio', p=[-44, 1.6, 6], missao=4, aparece='chefe')
    f.add('anelMoedas', p=[-48, 0.8, 20], r=3, n=8)
    f.add('fita', p=[-57, 1.0, 22])
    f.add('npc', kind='pescador', nome='Seu Raimundo, o pescador', p=[-30, 0, 32], yaw=PI, roupa='#1e3a8a', chapeu='#d9b45a', pele='#6b4226',
          fala=['Meu avô contava da serpente que dorme debaixo da areia. A Cuca acordou ela!',
                'Ela vem por baixo da areia, como um monte que anda. Quando o monte parar e tremer, corre que ela dá o bote.',
                'Depois do bote ela fica com a cabeça pra fora, cansada. Aí é pular na cabeça dela!'])
    f.add('linhaMoedas', a=[-26, round(6 * (-8 + 10) / 12 + 0.8, 2), -10], b=[-26, round(6 * (-8 + 18) / 12 + 0.8, 2), -18], n=6)
    f.add('fita', p=[-32, 7.2, -21])
    f.add('raio', p=[-25, -8.2, -31], missao=7, secreto=True)
    f.add('cocar', p=[-48, 4.8, -35])

    # ---------------- PRAIA E FAROL (missão 2) ----------------
    fx, fz = 54, -40
    f.add('cyl', p=[fx, 0, fz], r=2.4, rTop=1.8, h=16, c='#f8fafc', lados=14)
    for y in (3, 8, 13):
        f.add('cyl', p=[fx, y, fz], r=2.42 - y * 0.037, rTop=2.42 - (y + 2) * 0.037, h=2, c='#dc2626', lados=14, semColisao=True)
    f.add('cyl', p=[fx, 16, fz], r=1.4, h=1.6, c='#fde68a', lados=10, semColisao=True)
    f.add('cyl', p=[fx, 17.6, fz], r=1.7, rTop=0.3, h=1.2, c='#dc2626', lados=10, semColisao=True)
    f.blk(fx - 0.6, fx + 0.6, 0, 2.0, fz + 2.3, fz + 2.36, '#5b3a1a', semColisao=True, noShadow=True)
    f.add('placa', p=[fx - 3.5, 0, fz + 4], texto='Farol', yaw=PI)
    f.add('raio', p=[54, 1.6, -33], missao=2, aparece='corrida')
    f.add('anelMoedas', p=[fx, 0.8, fz], r=3.6, n=8)
    f.add('fita', p=[58, 1.0, -44])
    f.add('npc', kind='faroleiro', nome='Seu Zé, o faroleiro', p=[59, 0, -35], yaw=PI, roupa='#f5f5f4', chapeu='#1f2937',
          fala=['Daqui do farol eu vejo as lagoas todas. Tem uma lá no oeste, atrás de uma duna, bem funda e escondida.', 'Quem mergulha até o fundo dela encontra um brilho...'])
    f.add('linhaMoedas', a=[-40, 0.8, -45], b=[40, 0.8, -45], n=10)
    for p in [[-22, 0, -45], [32, 0, -45]]:   # só dois: cada caranguejo custa 13 malhas, e a praia aparece inteira da vila
        f.add('inimigo', kind='caranguejo', p=p, range=2.5)
    # trilha de moedas mostrando o caminho da corrida pela areia do leste
    f.add('linhaMoedas', a=[46, 0.8, 18], b=[50, 0.8, -12], n=6)

    # Raios das fitinhas e das cem moedas aparecem na vila
    f.add('raio', p=[4, 1.6, 55], missao=5, aparece='fitas')
    f.add('raio', p=[9, 1.6, 55], missao=6, aparece='cem')
    for x, y, z in [(-40, 36, -55), (10, 42, -58), (50, 38, 30), (-30, 36, 50)]:
        f.add('nuvem', p=[x, y, z], r=5)
    f.save('lencois')



# ======================================================================
# CATARATAS DO IGUAÇU — rio de cima com correnteza, quedas, cânion e a Garganta do Diabo
# ======================================================================
def cataratas():
    f = Fase(nome='Cataratas do Iguaçu', musica='cataratas', ceu='#8fd3ff', neblina='#e6f4fb', fogNear=60, fogFar=210, sol='#fff7e0', chaoLuz='#5b7f3a',
             inicio=[-4, 0.1, 26], inicioYaw=PI, killY=-28,
             dicaInicial='As Cataratas do Iguaçu! Lá na frente o rio despenca em mais de duzentas quedas. Desce a trilha até o cânion, e cuidado com os quatis: eles roubam moedas!',
             missoes=[
                 {'nome': 'Passarela da Garganta', 'tipo': 'topo', 'dica': 'Desça até o fundo do cânion (pela trilha ou pelo elevador) e siga a passarela por cima da água até o mirante da Garganta do Diabo.'},
                 {'nome': 'Corrida na Trilha', 'tipo': 'corrida', 'dica': 'A Potira está lá embaixo, no começo da trilha. Fale com ela e chegue antes dela lá em cima!', 'inicio': [-20.5, -11.4, -15.5], 'inicioYaw': -PI / 2},
                 {'nome': 'A Ilha do Cânion', 'tipo': 'topo', 'dica': 'Nade até o cais da ilha no meio do cânion e suba pelas pedras até o topo. Segura o pulo para agarrar a beirada!', 'inicio': [-38, -11.4, -15.5], 'inicioYaw': PI},
                 {'nome': "O Deus-Serpente M'Boi", 'tipo': 'chefe', 'dica': "Vá pela passarela de cima até o mirante da Garganta. O M'Boi cospe água: sai de baixo do anel azul. Deixa ele errar o bote e pula na cabeça dele!", 'inicio': [60.5, 0.1, -4], 'inicioYaw': PI},
                 {'nome': 'Oito Fitinhas nas Cataratas', 'tipo': 'fitas', 'dica': 'Ache as 8 fitinhas: na mata do outro lado do rio, nas ilhotas, atrás de uma cachoeira, na ilha do cânion, no fundo do rio, no telhado do hotel, na trilha e na Garganta.'},
                 {'nome': 'Cem Moedas Molhadas', 'tipo': 'moedas', 'dica': 'Junte 100 moedas. Se um quati roubar, corre atrás dele que as moedas voltam!'},
                 {'nome': 'A Pedra de Naipi', 'tipo': 'segredo', 'dica': 'A Vovó Jaci conta que a Naipi virou pedra no fundo da Garganta e o Tarobá virou palmeira lá em cima, na beira da queda... a fitinha no pulso brilha perto de segredos.'},
             ],
             dicasLugar=[
                 {'p': [-26, 0, 11], 'r': 4, 'txt': 'A trilha desce até o fundo do cânion. Lá embaixo dá pra pegar o barco e ir até atrás de uma cachoeira!'},
                 {'p': [10, 0, -15.5], 'r': 3, 'txt': 'O elevador sobe e desce sozinho. É só esperar ele chegar!'},
                 {'p': [-20, -0.5, -40], 'r': 7, 'txt': 'A correnteza puxa pra queda! Nada pro lado das ilhotas se não quiser cair lá embaixo.'},
                 {'p': [39, 0, -43.5], 'r': 3.5, 'txt': 'Essa palmeira sozinha, olhando lá pra baixo da Garganta... dizem que é o Tarobá.'},
                 {'p': [60.5, 0, -12], 'r': 3, 'txt': 'Lá no mirante da Garganta mora o M\'Boi, o deus-serpente. Ele acordou com a Cuca!'},
             ])
    S_UP, B_UP = -0.4, -3                  # rio de cima: superfície e fundo
    S_CA, B_CA, B_GA = -12, -15, -16       # cânion e Garganta: superfície, fundo do cânion, fundo da Garganta
    BANCO = -11.5                          # margem de pedra no fundo do cânion
    rocha, rocha2, grama, barro = '#6b5f50', '#5a4f43', '#4f8a3a', '#a8805a'   # basalto escuro dos paredões
    agua_c, rio_c = '#2f9fd8', '#3aa6c9'

    def corrimao(x0, x1, z0, z1, y=0.0, h=1.0, c='#e7e5e4'):
        # guarda-corpo ao longo de uma borda: colisor invisível (não segura a câmera) + corrimão e postes de enfeite
        f.box([(x0 + x1) / 2, y + h / 2, (z0 + z1) / 2], [x1 - x0, h, z1 - z0], '#000', invis=True, noCam=True)
        f.blk(x0, x1, y + h - 0.12, y + h, z0, z1, c, semColisao=True, noShadow=True)
        f.blk(x0, x1, y + 0.45, y + 0.55, z0, z1, c, semColisao=True, noShadow=True)
        ao_x = (x1 - x0) >= (z1 - z0)
        comp = (x1 - x0) if ao_x else (z1 - z0)
        n = max(2, int(comp / 2) + 1)
        for i in range(n):
            k = i / (n - 1)
            px = x0 + 0.07 + (x1 - x0 - 0.14) * k if ao_x else (x0 + x1) / 2
            pz = (z0 + z1) / 2 if ao_x else z0 + 0.07 + (z1 - z0 - 0.14) * k
            f.box([px, y + h / 2, pz], [0.14, h, 0.14], c, semColisao=True, noShadow=True)

    def arvore(x, z, h=6.0, copa='#2f7d32', y=0.0):
        # árvore barata da mata atlântica: tronco e copa vão para a malha juntada; o colisor é um cilindro invisível
        f.add('cyl', p=[x, y, z], r=0.32, rTop=0.22, h=h, c='#6b4226', lados=6, semColisao=True)
        f.add('cyl', p=[x, y + h - 1.6, z], r=2.0, rTop=1.1, h=1.8, c=copa, lados=7, semColisao=True)
        f.add('flor', p=[x + 0.4, y + h + 0.5, z - 0.3], r=1.5, c=copa)
        f.add('flor', p=[x - 0.7, y + h - 0.1, z + 0.6], r=1.2, c=copa)
        f.add('cyl', p=[x, y, z], r=0.4, h=h, c='#000', invis=True)

    # ---------------- CHÃO ----------------
    # beira de cima ao sul (y 0): grama por cima, rocha no paredão. A trilha corta um vale em x -30..-22.
    for x0, x1, z0, z1 in [(-62, -30, -14, 62), (-30, -22, 9, 62), (-22, 28, -14, 62), (28, 62, -8, 62)]:
        # um colisor só até y 0 (com duas caixas empilhadas a beirada não dava para agarrar saindo da água)
        # e a grama por cima como capa sem colisão, 2 cm acima
        f.blk(x0, x1, -28, 0, z0, z1, rocha)
        f.blk(x0, x1, 0, 0.02, z0, z1, grama, tex='grama', tile=3, semColisao=True, noShadow=True)
    f.blk(-62, 62, -28, 0, -62, -56, rocha)                                   # margem de lá (norte)
    f.blk(-62, 62, 0, 0.02, -62, -56, grama, tex='grama', tile=3, semColisao=True, noShadow=True)
    # fundo do rio de cima; a beira sul dele é o alto da queda para o cânion (z -36) e para a Garganta (z -42 e x 50)
    f.blk(-62, 28, -28, B_UP, -56, -36, rocha2)
    f.blk(28, 50, -28, B_UP, -56, -42, rocha2)
    f.blk(50, 62, -28, B_UP, -56, -8, rocha2)
    # cânion: fundo, margem de pedra ao pé do paredão sul; Garganta: poço mais fundo
    f.blk(-62, 28, -28, B_CA, -36, -14, rocha2)
    f.blk(-62, 28, B_CA, BANCO, -17, -14, '#8d7a62')
    f.blk(28, 50, -28, B_GA, -42, -8, rocha2)
    # trilha: rampa no vale, do fundo do cânion (z -14) até a beira de cima (z 9); inclinação 0,5 dá para subir andando
    f.blk(-30, -22, -28, BANCO, -14, 9, rocha2)
    f.add('ramp', p=[-26, BANCO, -2.5], s=[8, -BANCO, 23], c=barro, tex='pedra', tile=2, yaw=0)
    f.blk(-30, -29, -3.6, -3.0, -4, -1, rocha, noShadow=True)                   # degrau na parede do vale, 2 a 3,5 m acima da rampa (fitinha)
    for p, sz in [([0, 6, 62.5], [130, 70, 1]), ([0, 6, -62.5], [130, 70, 1]), ([62.5, 6, 0], [1, 70, 130]), ([-62.5, 6, 0], [1, 70, 130])]:
        f.box(p, sz, '#000', invis=True, noCam=True)

    # ---------------- ÁGUA ----------------
    # desenho: poucos planos grandes; física: zonas invisíveis com a correnteza de cada trecho (m/s)
    for a, b, y, c in [((-62, -56), (28, -36), S_UP, rio_c), ((28, -56), (59, -42), S_UP, rio_c), ((50, -42), (59, -8), S_UP, rio_c),
                       ((-62, -36), (28, -17), S_CA, agua_c), ((28, -42), (50, -8), S_CA, agua_c)]:
        f.add('agua', a=list(a), b=list(b), y=y, c=c, semFisica=True)
    zonas = [
        # rio de cima, a oeste da Garganta: corre para o sul e acelera perto da queda
        ((-62, -56), (28, -46), S_UP, B_UP, [0, 0.7]), ((-62, -46), (28, -40), S_UP, B_UP, [0, 1.2]), ((-62, -40), (28, -36), S_UP, B_UP, [0, 1.9]),
        # rio de cima, por cima da Garganta
        ((28, -56), (50, -49), S_UP, B_UP, [0, 0.7]), ((28, -49), (50, -45), S_UP, B_UP, [0, 1.2]), ((28, -45), (50, -42), S_UP, B_UP, [0, 1.9]),
        # braço leste: corre para oeste, para a beira da Garganta (x 50)
        ((50, -56), (59, -42), S_UP, B_UP, [-0.5, 0.4]), ((53, -42), (59, -8), S_UP, B_UP, [-1.0, 0]), ((50, -42), (53, -8), S_UP, B_UP, [-1.9, 0]),
        # cânion: perto das quedas a água empurra para longe delas; no resto corre de leve para oeste
        ((-62, -36), (28, -31), S_CA, B_CA, [0, 1.0]), ((-62, -31), (28, -17), S_CA, B_CA, [-0.6, 0]),
        # Garganta: a água sai para oeste, para o cânion
        ((28, -42), (50, -8), S_CA, B_GA, [-1.4, 0]),
    ]
    for a, b, y, fundo, cor in zonas:
        f.add('agua', a=list(a), b=list(b), y=y, fundo=fundo, corrente=cor, invis=True)

    # ---------------- QUEDAS ----------------
    # pedras na beira da queda do cânion (entre uma cachoeira e outra); dá para subir nelas saindo da água
    for x0, x1 in [(-62, -54), (-44, -38), (-26, -20), (-8, -3), (9, 13), (23, 28)]:
        f.blk(x0, x1, B_UP, 0.3, -38.5, -36, rocha)
    for x0, x1 in [(-54, -44), (-38, -26), (-20, -8), (-3, 9), (13, 23)]:
        z = -34.25 if x0 == -20 else -35.85     # a do barco cai na frente da laje: dá para passar por trás dela
        f.add('cachoeira', p=[(x0 + x1) / 2, S_CA, z], w=x1 - x0, h=S_UP - S_CA, yaw=0, c='#f1f9ff', op=0.92)
        if x0 != -20:   # na do barco o cais fica bem no pé da queda
            f.blk(x0 + 0.3, x1 - 0.3, S_CA - 0.05, S_CA + 0.08, z + 0.1, z + 2.6, '#f8fafc', semColisao=True, noShadow=True)   # espuma
        f.blk(x0, x1, S_UP - 0.02, S_UP + 0.1, -37.2, -36.05, '#f8fafc', semColisao=True, noShadow=True)                     # água branca na beira
    f.add('cachoeira', p=[39, S_CA, -41.85], w=22, h=S_UP - S_CA, yaw=0, c='#f1f9ff', op=0.92)          # Garganta: parede norte
    f.add('cachoeira', p=[49.85, S_CA, -25], w=34, h=S_UP - S_CA, yaw=PI / 2, c='#f1f9ff', op=0.92)     # Garganta: parede leste
    f.blk(28.3, 35.8, S_CA - 0.05, S_CA + 0.08, -41.8, -39, '#f8fafc', semColisao=True, noShadow=True)   # espuma (a Pedra de Naipi fica no meio)
    f.blk(42.2, 49.7, S_CA - 0.05, S_CA + 0.08, -41.8, -39, '#f8fafc', semColisao=True, noShadow=True)
    f.blk(47, 49.8, S_CA - 0.05, S_CA + 0.08, -39, -8.3, '#f8fafc', semColisao=True, noShadow=True)
    f.blk(28, 50, S_UP - 0.02, S_UP + 0.1, -43.2, -42.05, '#f8fafc', semColisao=True, noShadow=True)
    f.blk(50.05, 51.2, S_UP - 0.02, S_UP + 0.1, -42, -8, '#f8fafc', semColisao=True, noShadow=True)
    # plantas penduradas nos paredões (enfeite juntado)
    verdes = ['#2f7d32', '#3f8f3a', '#4d7c0f', '#356b2d']
    for i in range(26):
        x = -60 + i * 3.4
        if -30.5 < x < -21.5: continue   # vale da trilha
        f.add('flor', p=[x, -0.4 - (i % 3) * 2.6, -14.35], r=0.7 + (i % 4) * 0.2, c=verdes[i % 4])
        f.add('flor', p=[x + 1.3, -3.2 - (i % 4) * 0.9, -35.65], r=0.6 + (i % 3) * 0.2, c=verdes[(i + 1) % 4])
    for i in range(7):
        f.add('flor', p=[29 + i * 3.1, -0.5 - (i % 3) * 3, -8.35], r=0.8, c=verdes[i % 4])

    # ---------------- BEIRA DE CIMA AO SUL: entrada, hotel, mirante, trilha ----------------
    # hotel cor-de-rosa (caixas lisas: tudo na malha juntada), com varanda, ala baixa e um caixote para subir no telhado
    rosa, branco, telha = '#ff9fbc', '#fafaf9', '#b4553c'   # rosa mais forte (a fachada fica na sombra e ainda puxa para o lilás)
    f.blk(-18, 6, 0, 6.5, 44, 52, rosa)
    f.blk(-18.3, 6, 6.5, 7.5, 44, 52.3, telha)        # sem beiral do lado da ala e da varanda: o beiral batia na cabeça de quem sobe
    f.blk(-9, -3, 0, 9.5, 42, 52, rosa)                                        # torre do meio
    f.blk(-9.3, -3, 9.5, 10.4, 42, 52.3, telha)
    f.blk(6, 12, 0, 3.0, 45, 51, rosa)                                         # ala baixa (telhado a 3,5 m)
    f.blk(5.8, 12.2, 3.0, 3.5, 44.8, 51.2, telha)
    f.box([13.2, 0.6, 46.5], [1.2, 1.2, 1.2], '#a16207')                     # caixote: chão -> caixote -> ala -> caixa d'água -> telhado -> torre
    f.blk(6.6, 8.2, 3.5, 5.8, 46.8, 49.2, '#94a3b8')                          # caixa d'água na ala (cada degrau sobe até 2,3 m)
    f.blk(-18, 6, 3.2, 3.5, 42, 44, branco)                                    # varanda
    f.add('ramp', p=[-14, 0, 38.5], s=[3, 3.5, 7], c=branco, yaw=0)
    for x in range(-17, 7, 3):
        f.box([x, 1.6, 42.15], [0.2, 3.2, 0.2], branco, semColisao=True)          # colunas da varanda
        for yy in (1.2, 4.6):
            f.box([x + 1.5, yy + 0.7, 43.94], [1.0, 1.4, 0.1], '#7c2d12', semColisao=True, noShadow=True)   # janelas
    corrimao(-12.3, -9, 42, 42.15, y=3.5); corrimao(-3, 6, 42, 42.15, y=3.5)   # a rampa chega em x -15,5..-12,5
    f.add('arvore', p=[-22, 0, 40], h=8, tipo='palmeira', folha='#3f8f3a')
    f.add('arvore', p=[10, 0, 40], h=7, tipo='palmeira', folha='#3f8f3a')
    # mirante principal na beira do cânion, com quiosque
    corrimao(-10, 4, -14, -13.85)
    for x in (-9.5, 3.5):
        f.box([x, 1.6, -12.5], [0.25, 3.2, 0.25], '#8b5e34', semColisao=True)
    f.blk(-10.2, 4.2, 3.2, 3.5, -14.2, -10.8, telha, semColisao=True)
    # elevador: cabine que sobe e desce pelo lado de fora do paredão; varanda lá em cima
    f.blk(8.5, 11.5, -0.3, 0, -17, -14, branco)
    corrimao(8.35, 8.5, -17, -14); corrimao(11.5, 11.65, -17, -14)
    f.add('mover', p=[10, BANCO - 0.15, -18.5], s=[3, 0.3, 3], c='#9ca3af', cabine='#b91c1c', path=[[10, BANCO - 0.15, -18.5], [10, -0.15, -18.5]], vel=2.6, espera=1.8)
    for x, z in [(8.25, -20.25), (11.75, -20.25), (8.25, -16.75), (11.75, -16.75)]:
        f.add('cyl', p=[x, S_CA - 0.5, z], r=0.14, h=16.5, c='#57534e', lados=6, semColisao=True)
    f.blk(8.1, 11.9, 4.0, 4.3, -20.4, -16.6, '#57534e', semColisao=True)
    f.add('placa', p=[13, 0, -12.5], texto='Elevador', yaw=PI)
    # cabeça da trilha
    f.add('placa', p=[-20.5, 0, 12], texto='Trilha das\nCataratas', yaw=PI, leitura='Trilha das Cataratas: desce até o fundo do cânion. Lá embaixo tem barco e a passarela da Garganta.')
    f.add('linhaMoedas', a=[-28, round(BANCO + 11.5 * 2 / 23 + 0.8, 2), -12], b=[-28, round(BANCO + 11.5 * 21 / 23 + 0.8, 2), 7], n=8)   # altura da rampa: BANCO + 11,5 * (z + 14) / 23
    f.add('linhaMoedas', a=[-24, round(BANCO + 11.5 * 4 / 23 + 0.8, 2), -10], b=[-24, round(BANCO + 11.5 * 19 / 23 + 0.8, 2), 5], n=6)
    f.add('fita', p=[-29.5, -2.3, -2.5])
    # mirante da Garganta (beira sul dela) e o começo da passarela de cima
    corrimao(28, 50, -8, -7.85)
    f.add('placa', p=[57.5, 0, -5], texto='Garganta\ndo Diabo', yaw=PI)
    # mata e caminho na beira de cima
    for x, z in [(-50, 30), (-44, 12), (-56, 0), (-40, -4), (-48, 46), (-36, 30), (-14, 6), (-6, 14), (20, 22), (28, 8), (36, 22), (44, 34),
                 (52, 14), (24, 36), (-56, 52), (36, 50), (50, 50), (-32, 50), (16, 4), (40, 6)]:
        arvore(x, z, 5.5 + ((x * 7 + z * 3) % 5) * 0.5, ['#2f7d32', '#3f8f3a', '#356b2d'][(x + z) % 3])
    for x, z in [(-12, 20), (2, 18), (8, 28), (-20, 28), (30, 30), (46, 26), (-46, 22), (40, 42)]:
        f.add('flor', p=[x, 0.3, z], r=0.6, c=['#4d7c0f', '#65a30d', '#3f6212'][(x + z) % 3])
        f.add('flor', p=[x + 0.5, 0.65, z + 0.2], r=0.2, c=['#f472b6', '#facc15', '#f97316'][(x * 3 + z) % 3])
    f.add('linhaMoedas', a=[-4, 0.8, 20], b=[-4, 0.8, -8], n=8)
    f.add('linhaMoedas', a=[14, 0.8, 0], b=[52, 0.8, 0], n=10)
    f.add('anelMoedas', p=[-6, 0.8, 34], r=3.5, n=8)
    f.add('moeda', p=[9, 4.3, 48], v=5)
    f.add('fita', p=[-6, 11.2, 47])
    for p, r in [([-20, 0, 20], 4), ([20, 0, 12], 4), ([44, 0, 4], 4)]:
        f.add('inimigo', kind='quati', p=p, range=r)
    f.add('inimigo', kind='marimbondo', p=[34, 0, 26], range=6)
    f.add('npc', kind='ancia', nome='Vovó Jaci', p=[-2, 0, -11], yaw=PI, roupa='#c2410c', lenco='#fde68a', pele='#8d5a3b',
          fala=['Bem-vindo às Cataratas, menino. Meu povo guarani conta uma história deste rio.',
                "O M'Boi, o deus-serpente, ia se casar com a Naipi. Mas ela fugiu de canoa com o Tarobá.",
                "Com raiva, o M'Boi rachou o rio e fez as quedas. A Naipi virou pedra lá no fundo, e o Tarobá virou palmeira lá em cima, olhando pra ela pra sempre.",
                "A Cuca acordou o M'Boi. Ele está lá na Garganta do Diabo, no fim da passarela de cima."])
    f.add('npc', kind='guarda', nome='Lúcia, a guarda-parque', p=[-20, 0, 15], yaw=PI, roupa='#3f6212', chapeu='#a16207', pele='#e0a878',
          fala=['Oi! Essa é a trilha que desce até o fundo do cânion. Lá embaixo tem a passarela e o barco.',
                'Quem não quiser descer a pé, pega o elevador lá no leste.',
                'E não dá comida pros quatis, viu? Eles ficam espertos e roubam tudo!'])

    # ---------------- FUNDO DO CÂNION: margem, barco, cachoeira, ilha, passarela de baixo ----------------
    f.add('linhaMoedas', a=[-58, BANCO + 0.8, -15.5], b=[-32, BANCO + 0.8, -15.5], n=6)
    f.add('linhaMoedas', a=[-6, BANCO + 0.8, -15.5], b=[18, BANCO + 0.8, -15.5], n=6)
    f.add('npc', kind='menina', nome='Potira', curto='a Potira', fem=True, p=[-24, BANCO, -15.5], yaw=PI / 2, roupa='#db2777', pele='#8d5a3b',
          fala=['Oi! Eu subo essa trilha todo dia.', 'Aposto que chego lá em cima antes de você!', 'Valendo!'],
          corrida={'vel': 6.0, 'caminho': [[-26, BANCO, -14.5], [-26, 0, 9], [-26, 0, 16]], 'chegada': [-26, 0, 16]})
    f.add('placa', p=[-26, 0, 17.5], texto='Chegada', yaw=PI)
    f.add('raio', p=[-23, 1.6, 16], missao=2, aparece='corrida')
    # barco: do cais na margem até a laje atrás da cachoeira, no pé do paredão norte
    # casco de 0,6 m: entra na água, então quem nada bate nele e sobe pela borda (fino, o nadador passava por baixo)
    f.add('mover', p=[-13, BANCO - 0.3, -18.5], s=[3, 0.6, 3], c='#7c4a2a', tex='madeira', cabine='#f59e0b',
          path=[[-13, BANCO - 0.3, -18.5], [-13, BANCO - 0.3, -32.9]], vel=2.4, espera=2.0)
    f.blk(-16, -10, B_CA, BANCO, -36, -34.4, rocha)
    f.add('fita', p=[-11, BANCO + 0.7, -35.2])
    f.add('linhaMoedas', a=[-15.2, BANCO + 0.8, -35.2], b=[-13, BANCO + 0.8, -35.2], n=2)
    f.add('linhaMoedas', a=[-13, BANCO + 1.6, -21], b=[-13, BANCO + 1.6, -31], n=5)
    f.add('npc', kind='barqueiro', nome='Seu Bento, o barqueiro', p=[-16.5, BANCO, -15.5], yaw=PI, roupa='#1e40af', chapeu='#fde68a', pele='#a5673f',
          fala=['O barco vai sozinho até atrás da cachoeira! É só subir e esperar.', 'Atrás da água tem uma laje de pedra. Dizem que tem uma fitinha lá.'])
    # ilha alta no meio do cânion: paredões lisos, só sobe pelas pedras do lado sul e oeste
    f.blk(-50, -42, B_CA, -2, -31, -25, rocha)
    f.blk(-46, -42, B_CA, BANCO, -25, -23.5, barro)                            # cais
    f.blk(-49.5, -47, B_CA, -9, -25, -23.5, rocha)                             # pedra 1
    f.blk(-51.5, -50, B_CA, -6.5, -27.5, -24.5, rocha)                         # pedra 2
    f.blk(-51.5, -50, B_CA, -4.2, -31, -28.5, rocha)                           # pedra 3
    f.add('linhaMoedas', a=[-49, -8.2, -24.2], b=[-47.5, -8.2, -24.2], n=2)
    f.add('linhaMoedas', a=[-50.75, -5.7, -25.2], b=[-50.75, -5.7, -26.8], n=2)
    f.add('linhaMoedas', a=[-50.75, -3.4, -29.2], b=[-50.75, -3.4, -30.4], n=2)
    f.add('fita', p=[-50.75, -5.6, -26])
    arvore(-44, -29.5, 4.5, '#3f8f3a', y=-2)
    f.add('raio', p=[-46.5, -0.4, -27], missao=3)
    f.add('anelMoedas', p=[-46.5, -1.2, -27], r=2.2, n=6)
    f.add('moeda', p=[-49, -1.1, -30], v=5)
    f.add('fita', p=[-36, -14.2, -28])                                         # no fundo do cânion, perto da ilha (mergulho)
    f.add('linhaMoedas', a=[-40, -14.2, -21], b=[-30, -14.2, -21], n=4)
    # passarela de baixo: sai da margem, tem um trecho quebrado e termina no mirante da boca da Garganta
    PB = BANCO
    f.blk(20, 23, PB - 0.3, PB, -20.5, -17, '#a16207', tex='madeira', tile=2)
    f.blk(20, 23, PB - 0.3, PB, -27, -22.6, '#a16207', tex='madeira', tile=2)
    f.blk(23, 31, PB - 0.3, PB, -27, -24.5, '#a16207', tex='madeira', tile=2)
    f.blk(31, 36, PB - 0.3, PB, -29, -22.5, '#a16207', tex='madeira', tile=2)
    for x, z in [(20.2, -18), (22.8, -18), (20.2, -26.8), (22.8, -24.7), (27, -26.8), (27, -24.7), (31.2, -28.8), (35.8, -28.8), (31.2, -22.7), (35.8, -22.7)]:
        f.add('cyl', p=[x, B_CA, z], r=0.15, h=PB - 0.3 - B_CA, c='#78350f', lados=5, semColisao=True)
    corrimao(19.85, 20, -20.5, -17, y=PB); corrimao(23, 23.15, -20.5, -17, y=PB)
    corrimao(19.85, 20, -27, -22.6, y=PB); corrimao(23, 23.15, -24.5, -22.6, y=PB)
    corrimao(20, 31, -27.15, -27, y=PB); corrimao(23, 31, -24.5, -24.35, y=PB)
    corrimao(31, 36, -29.15, -29, y=PB); corrimao(36, 36.15, -29, -22.5, y=PB); corrimao(31, 36, -22.5, -22.35, y=PB)
    corrimao(30.85, 31, -29, -27, y=PB); corrimao(30.85, 31, -24.5, -22.5, y=PB)
    f.add('linhaMoedas', a=[21.5, PB + 0.8, -18], b=[21.5, PB + 0.8, -26], n=5)
    f.add('linhaMoedas', a=[24, PB + 0.8, -25.75], b=[30, PB + 0.8, -25.75], n=4)
    f.add('raio', p=[34.5, PB + 1.6, -25.75], missao=1)
    f.add('inimigo', kind='marimbondo', p=[26, PB, -25.75], range=4)
    f.add('linhaMoedas', a=[32, S_CA - 0.25, -12], b=[46, S_CA - 0.25, -12], n=5)   # moedas boiando no canto sul da Garganta
    f.add('fita', p=[47, S_CA + 0.4, -10.5])

    # ---------------- RIO DE CIMA: ilhotas, palmeira do Tarobá e a margem de lá ----------------
    for x0, x1, z0, z1 in [(-46, -40, -52, -47), (-14, -9, -50, -46), (6, 12, -53, -48)]:
        f.blk(x0, x1, B_UP, 0, z0, z1, rocha)
    arvore(-43, -49.5, 4.5, '#3f8f3a')
    f.add('fita', p=[9, 0.9, -50.5])
    f.add('anelMoedas', p=[-11.5, 0.8, -48], r=1.4, n=5)
    f.add('linhaMoedas', a=[-38, S_UP - 0.25, -50], b=[-17, S_UP - 0.25, -49], n=6)
    f.add('linhaMoedas', a=[-6, S_UP - 0.25, -49], b=[3, S_UP - 0.25, -51], n=4)
    f.add('linhaMoedas', a=[15, S_UP - 0.25, -52], b=[48, S_UP - 0.25, -53], n=8)
    f.blk(37, 41, B_UP, 0, -45, -42, rocha)                                   # ilhota do Tarobá, na beira da Garganta
    f.add('arvore', p=[40.3, 0, -44.3], h=7, tipo='palmeira', folha='#3f8f3a')   # de lado: o caminho até a beira fica livre
    f.add('moeda', p=[38, 0.9, -42.8], v=5)
    # Pedra de Naipi: no poço da Garganta, embaixo da palmeira. Da água não dá para subir: só caindo lá de cima.
    f.blk(36, 42, B_GA, -10.5, -41, -36, '#9a8c7a')
    f.add('raio', p=[39, -8.9, -38.5], missao=7, secreto=True)
    # margem de lá: mata
    for x in range(-58, 56, 9):   # para antes de x 59: a passarela chega na margem em x 59..62
        arvore(x + ((x * 7) % 3), -59 + ((x * 5) % 3) * 0.6, 5 + (x % 3) * 0.7, ['#2f7d32', '#3f8f3a', '#356b2d'][(x // 9) % 3])
    f.add('fita', p=[-30, 0.9, -58])
    f.add('linhaMoedas', a=[-20, 0.8, -56.8], b=[20, 0.8, -56.8], n=8)
    f.add('moeda', p=[-52, 0.9, -58], v=5)
    f.add('inimigo', kind='marimbondo', p=[0, 0, -59], range=6)

    # ---------------- PASSARELA DE CIMA E MIRANTE DA GARGANTA (chefe) ----------------
    tab = '#d6c7a8'
    f.blk(59, 62, -0.3, 0, -56, -8, tab, tex='madeira', tile=2)                 # passarela: da beira sul até a margem de lá
    f.blk(44, 56, -0.3, 0, -28, -18, tab, tex='madeira', tile=2)                # mirante (arena)
    f.blk(56, 59, -0.3, 0, -24.5, -21.5, tab, tex='madeira', tile=2)            # ponte do mirante até a passarela
    corrimao(58.85, 59, -56, -24.5); corrimao(58.85, 59, -21.5, -8); corrimao(61.85, 62, -56, -8)
    corrimao(44, 56, -28.15, -28); corrimao(44, 56, -18, -17.85); corrimao(43.85, 44, -28, -18)
    corrimao(56, 56.15, -28, -24.5); corrimao(56, 56.15, -21.5, -18)
    corrimao(56, 59, -24.65, -24.5); corrimao(56, 59, -21.5, -21.35)
    for z in range(-54, -8, 6):
        for x in (59.2, 61.8):
            f.add('cyl', p=[x, B_UP, z], r=0.15, h=B_UP * -1 - 0.3, c='#78350f', lados=5, semColisao=True)
    for x, z in [(44.2, -27.8), (44.2, -18.2), (50, -27.8), (50, -18.2), (55.8, -27.8), (55.8, -18.2)]:
        f.add('cyl', p=[x, B_GA if x < 50 else B_UP, z], r=0.18, h=(-0.3 - B_GA) if x < 50 else (-0.3 - B_UP), c='#78350f', lados=5, semColisao=True)
    f.add('linhaMoedas', a=[60.5, 0.8, -12], b=[60.5, 0.8, -52], n=10)
    f.add('inimigo', kind='mboi', p=[38.5, S_CA, -23], palco=[44, -28, 56, -18, 0])
    f.add('raio', p=[50, 1.6, -23], missao=4, aparece='chefe')
    f.add('cocar', p=[57.5, 0.9, -23])

    # Raios das fitinhas e das cem moedas aparecem na entrada
    f.add('raio', p=[0, 1.6, 30], missao=5, aparece='fitas')
    f.add('raio', p=[-8, 1.6, 30], missao=6, aparece='cem')
    for x, y, z in [(-30, 30, -48), (30, 34, 40)]:
        f.add('nuvem', p=[x, y, z], r=5)
    f.save('cataratas')



# ======================================================================
# PANTANAL — campo alagado, fazenda pantaneira, Transpantaneira, piúva do tuiuiú, baía, rio e chalana
# ======================================================================
def pantanal():
    f = Fase(nome='Pantanal', musica='pantanal', ceu='#9fd4f0', neblina='#e8f0dc', fogNear=60, fogFar=200, sol='#fff3d6', chaoLuz='#6b8a3a',
             inicio=[-6, 0.1, 38], inicioYaw=PI, killY=-10,
             dicaInicial='O Pantanal! Na cheia, o campo vira um mar raso: dá pra andar dentro da água. Cuidado com os jacarés e com o Minhocão, que acordou com a Cuca!',
             missoes=[
                 {'nome': 'O Ninho do Tuiuiú', 'tipo': 'topo', 'dica': 'Siga a Transpantaneira até o fim e suba pelos galhos da piúva cor-de-rosa até o ninho do tuiuiú, lá no alto.'},
                 {'nome': 'Corrida na Transpantaneira', 'tipo': 'corrida', 'dica': 'O Zé, o peão, está no começo da estrada. Fale com ele e chegue antes dele na piúva!', 'inicio': [-23, 0.4, 33], 'inicioYaw': PI},
                 {'nome': 'Vitórias-Régias da Baía', 'tipo': 'topo', 'dica': 'Pule de folha em folha das vitórias-régias, na beira oeste da baía, até o capão do outro lado. Nadando não dá pra subir!'},
                 {'nome': 'O Minhocão do Pantanal', 'tipo': 'chefe', 'dica': 'Vá pela passarela até a ilha de barro no meio da baía. O Minhocão sai das tocas: fuja do anel vermelho e pise na cabeça dele quando ele ficar tonto!', 'inicio': [8, 0.4, -16], 'inicioYaw': PI},
                 {'nome': 'Oito Fitinhas no Pantanal', 'tipo': 'fitas', 'dica': 'Ache as 8 fitinhas: na piúva, na caixa d\'água, no fundo da baía, debaixo da ponte, num capão do oeste, num cupinzeiro do outro lado do rio, na casinha da árvore e no porto de cima.'},
                 {'nome': 'Cem Moedas do Pantanal', 'tipo': 'moedas', 'dica': 'Junte 100 moedas. Tem uma fileira delas no meio do rio: dá pra pegar de chalana!'},
                 {'nome': 'A Praia da Chalana', 'tipo': 'segredo', 'dica': 'O Seu Neco diz que no meio do rio tem uma prainha onde ninguém consegue subir nadando... a fitinha no pulso brilha perto de segredos.'},
             ],
             dicasLugar=[
                 {'p': [-23, 0.3, 30], 'r': 4, 'txt': 'Essa é a Transpantaneira, a estrada de terra que corta o Pantanal. Lá no fim tem a piúva do tuiuiú!'},
                 {'p': [31, 0, 23], 'r': 4, 'txt': 'A chalana sobe e desce o rio sozinha. É só subir e esperar!'},
                 {'p': [-11, -1, -26], 'r': 4, 'txt': 'As vitórias-régias aguentam o Tico, mas afundam um pouquinho. Pula rápido!'},
                 {'p': [8, 0.3, -18], 'r': 4, 'txt': 'A passarela leva até a ilha do barreiro. O chão lá treme...'},
                 {'p': [-38, 0.3, -38], 'r': 5, 'txt': 'A piúva é o ipê-roxo do Pantanal. O tuiuiú, a ave símbolo daqui, faz o ninho lá no alto!'},
             ])
    SUP, RASO, FUNDO = -0.3, -1.0, -4.0        # água, fundo do campo alagado (dá pé) e fundo do rio, da baía e do corixo
    lama, barro, grama, areia, madeira = '#56603a', '#9a7650', '#6a9a3a', '#e3cf9c', '#8b5e34'
    agua_c = '#4f9a8b'

    def seco(x0, x1, z0, z1, top=0.0, c=grama, tex='grama', base=RASO):
        # chão seco: um colisor só, do fundo raso até o topo (agarrar a beira saindo da água funciona)
        f.blk(x0, x1, base, top, z0, z1, c, tex=tex, tile=3)

    def corrimao(x0, x1, z0, z1, y=0.0, h=1.0, c='#a47148'):
        f.box([(x0 + x1) / 2, y + h / 2, (z0 + z1) / 2], [x1 - x0, h, z1 - z0], '#000', invis=True, noCam=True)
        f.blk(x0, x1, y + h - 0.12, y + h, z0, z1, c, semColisao=True, noShadow=True)
        f.blk(x0, x1, y + 0.45, y + 0.55, z0, z1, c, semColisao=True, noShadow=True)
        ao_x = (x1 - x0) >= (z1 - z0)
        comp = (x1 - x0) if ao_x else (z1 - z0)
        n = max(2, int(comp / 2) + 1)
        for i in range(n):
            k = i / (n - 1)
            px = x0 + 0.07 + (x1 - x0 - 0.14) * k if ao_x else (x0 + x1) / 2
            pz = (z0 + z1) / 2 if ao_x else z0 + 0.07 + (z1 - z0 - 0.14) * k
            f.box([px, y + h / 2, pz], [0.14, h, 0.14], c, semColisao=True, noShadow=True)

    def arvore(x, z, h=5.0, copa='#3f7d2c', y=0.0):
        f.add('cyl', p=[x, y, z], r=0.3, rTop=0.2, h=h, c='#6b4226', lados=6, semColisao=True)
        f.add('cyl', p=[x, y + h - 1.5, z], r=1.9, rTop=1.0, h=1.7, c=copa, lados=7, semColisao=True)
        f.add('flor', p=[x + 0.4, y + h + 0.4, z - 0.3], r=1.4, c=copa)
        f.add('cyl', p=[x, y, z], r=0.4, h=h, c='#000', invis=True)

    def tuiuiu(x, y, z, yaw=0.0):
        # tuiuiú: corpo branco, pescoço preto pelado, papo vermelho e bico preto comprido (tudo na malha juntada)
        sx, sz = math.sin(yaw), math.cos(yaw)
        f.add('cyl', p=[x - 0.12, y, z], r=0.04, h=0.9, c='#111111', lados=4, semColisao=True)
        f.add('cyl', p=[x + 0.12, y, z], r=0.04, h=0.9, c='#111111', lados=4, semColisao=True)
        f.add('flor', p=[x, y + 1.15, z], r=0.42, c='#f8fafc')
        f.add('cyl', p=[x + sx * 0.15, y + 1.35, z + sz * 0.15], r=0.1, h=0.55, c='#111111', lados=5, semColisao=True)
        f.add('cyl', p=[x + sx * 0.15, y + 1.32, z + sz * 0.15], r=0.13, h=0.16, c='#dc2626', lados=6, semColisao=True)
        f.add('cyl', p=[x + sx * 0.3, y + 1.75, z + sz * 0.3], r=0.06, rTop=0.01, h=0.55, c='#111111', lados=4, semColisao=True)

    # ---------------- CHÃO E ÁGUA ----------------
    # fundo raso (dá pé: a água bate na canela) em todo o campo; fundo fundo no rio (x 34..48), na baía e no corixo
    for x0, x1, z0, z1 in [(-62, 34, 2, 62), (-62, -10, -62, -2), (22, 34, -62, -2), (-10, 22, -24, -2), (-10, 22, -62, -52)]:
        f.blk(x0, x1, -6, RASO, z0, z1, lama)
    for x0, x1, z0, z1 in [(34, 48, -62, 62), (-10, 22, -52, -24), (-62, 34, -2, 2)]:
        f.blk(x0, x1, -7, FUNDO, z0, z1, '#3f4a2c')
    seco(48, 62, -62, 62, 0.0, base=-6)                                     # barranco do outro lado do rio
    f.add('agua', a=[-62, -62], b=[62, 62], y=SUP, c=agua_c, semFisica=True)
    f.add('agua', a=[34, -62], b=[48, 62], y=SUP, fundo=FUNDO, corrente=[0, 0.5], invis=True)   # o rio corre devagar para o sul
    f.add('agua', a=[-62, -62], b=[62, 62], y=SUP, fundo=-6, invis=True)
    for x, z in [(-62.5, 0), (62.5, 0)]:
        f.box([x, 4, z], [1, 20, 126], '#000', invis=True, noCam=True)
    for x, z in [(0, -62.5), (0, 62.5)]:
        f.box([x, 4, z], [126, 20, 1], '#000', invis=True, noCam=True)

    # ---------------- FAZENDA (sul) ----------------
    seco(-30, 22, 36, 58)
    # sede em palafita: varanda de madeira a 1,8 m, casa por cima, escada de rampa
    f.blk(-12, 8, 1.5, 1.8, 45, 57, madeira, tex='madeira')
    for x in range(-11, 9, 4):
        for z in (45.6, 56.4):
            f.box([x, 0.75, z], [0.3, 1.5, 0.3], '#5b3a1a', semColisao=True)
    f.blk(-10, 6, 1.8, 4.8, 48, 55, '#f5ead0')
    f.blk(-10.6, 6.6, 4.8, 5.3, 47.4, 55.6, '#9a3412')
    f.blk(-8.6, 4.6, 5.3, 5.9, 48.4, 54.6, '#9a3412')
    for x in (-7, -2, 3):
        f.box([x, 3.2, 47.95], [1.2, 1.2, 0.1], '#1e3a8a', semColisao=True, noShadow=True)
    f.add('ramp', p=[-14, 0, 43], s=[2.5, 1.8, 4], c=madeira, tex='madeira', yaw=0)
    corrimao(-12.75, 8, 45, 45.15, y=1.8)
    f.add('linhaMoedas', a=[-10, 2.6, 46], b=[6, 2.6, 46], n=5)
    # caixa d'água com fardos de feno para subir
    for x, z in [(12.7, 46.7), (15.3, 46.7), (12.7, 49.3), (15.3, 49.3)]:
        f.box([x, 1.7, z], [0.25, 3.4, 0.25], '#5b3a1a', semColisao=True)
    f.blk(12.5, 15.5, 3.4, 5.0, 46.5, 49.5, '#94a3b8')
    f.box([19.3, 0.8, 48], [1.6, 1.6, 1.6], '#d6b45a')                         # fardos: chão -> 1,6 -> 3,2 -> caixa d'água (5,0)
    f.box([17.3, 0.8, 48], [1.6, 1.6, 1.6], '#d6b45a')
    f.box([17.3, 2.4, 48], [1.6, 1.6, 1.6], '#d6b45a')
    f.add('fita', p=[14, 5.8, 48])
    f.add('linhaMoedas', a=[19.3, 2.4, 48], b=[17.3, 4.0, 48], n=2)
    # curral com bois
    corrimao(-28, -17, 38, 38.15); corrimao(-28, -17, 47.85, 48); corrimao(-28, -27.85, 38, 48); corrimao(-17.15, -17, 38, 43)
    for x, z, c in [(-24, 41, '#f5f5f4'), (-21, 45, '#78350f'), (-25.5, 45.5, '#e7e5e4')]:
        f.blk(x - 0.5, x + 0.5, 0.5, 1.3, z - 0.9, z + 0.9, c, semColisao=True)
        f.blk(x - 0.35, x + 0.35, 0.9, 1.5, z + 0.9, z + 1.5, c, semColisao=True)
        for dx in (-0.35, 0.35):
            for dz in (-0.7, 0.7):
                f.box([x + dx, 0.25, z + dz], [0.16, 0.5, 0.16], '#44403c', semColisao=True)
        f.add('cyl', p=[x, 0, z], r=1.0, h=1.5, c='#000', invis=True)
    f.add('placa', p=[-4, 0, 36.6], texto='Fazenda\nSão Bento', yaw=PI)
    f.add('raio', p=[-9, 1.6, 40], missao=5, aparece='fitas')
    f.add('raio', p=[1, 1.6, 40], missao=6, aparece='cem')
    for x, z in [(-26, 55), (16, 55), (20, 39)]:
        f.add('arvore', p=[x, 0, z], h=7, tipo='palmeira', folha='#4d7c0f')
    f.add('npc', kind='ancia', nome='Dona Rosa', p=[-14, 0, 37.5], yaw=PI, roupa='#7c2d12', lenco='#fde68a', pele='#8d5a3b',
          fala=['Bem-vindo ao Pantanal, menino! Na cheia o campo todo vira água, e os bichos se ajuntam nos capões.',
                'Meu avô contava do Minhocão: uma minhoca do tamanho de um rio, que cava por baixo da terra e derruba os barrancos.',
                'A Cuca acordou o bicho! Ele está na ilha de barro, no meio da baía. Vai pela passarela.',
                'E não chega perto dos jacarés pela frente, viu? Por cima, nas costas, eles não fazem nada.'])

    # ---------------- TRANSPANTANEIRA: aterro de terra do sul ao norte, com ponte sobre o corixo ----------------
    seco(-26, -20, 3, 36, 0.3, c='#b08a5a', tex='areia')
    seco(-26, -20, -44, -3, 0.3, c='#b08a5a', tex='areia')
    f.blk(-26, -20, 0.0, 0.3, -3, 3, madeira, tex='madeira')                   # ponte do corixo
    for x in (-25.6, -20.4):
        for z in (-2.5, 0, 2.5):
            f.box([x, -1.8, z], [0.3, 3.6, 0.3], '#5b3a1a', semColisao=True)
    corrimao(-26, -25.85, -3, 3, y=0.3); corrimao(-20.15, -20, -3, 3, y=0.3)
    f.add('fita', p=[-23, -0.6, 0])                                            # debaixo da ponte
    f.add('placa', p=[-19.2, 0.3, 32], texto='Transpantaneira', yaw=PI)
    for z0, z1 in [(28, 8), (-8, -26), (-30, -40)]:
        f.add('linhaMoedas', a=[-23, 1.1, z0], b=[-23, 1.1, z1], n=6)
    f.add('npc', kind='guarda', nome='Zé, o peão', curto='o Zé', p=[-21, 0.3, 33.5], yaw=PI, roupa='#b45309', chapeu='#3f2a14', pele='#a5673f',
          fala=['Ê, boi! Sou peão de comitiva, conheço essa estrada de cor.', 'Aposta uma corrida até a piúva lá no fim?', 'Valendo!'],
          corrida={'vel': 6.2, 'caminho': [[-23, 0.3, 30], [-23, 0.3, -42], [-30, 0.3, -45]], 'chegada': [-30, 0.3, -45]})
    for z in range(30, -42, -9):
        for x in (-26.6, -19.4):
            if -4 < z < 4: continue
            f.box([x, 0.8, z], [0.15, 1.6, 0.15], '#a47148', semColisao=True, noShadow=True)   # mourões da cerca da estrada

    # ---------------- CAPÃO DA PIÚVA (noroeste): galhos em espiral até o ninho do tuiuiú ----------------
    seco(-50, -26, -56, -34, 0.3)
    TX, TZ = -38, -46
    f.add('cyl', p=[TX, 0.3, TZ], r=1.0, rTop=0.8, h=15.4, c='#5b3a1a', lados=8)
    ang = 0.0
    for k in range(1, 9):
        top = 0.3 + 1.8 * k
        bx, bz = TX + math.cos(ang) * 2.4, TZ + math.sin(ang) * 2.4
        f.blk(bx - 0.9, bx + 0.9, top - 0.35, top, bz - 0.9, bz + 0.9, '#6b4226', tex='madeira')
        if k in (2, 4, 6):
            f.add('linhaMoedas', a=[bx, top + 0.8, bz], b=[bx, top + 0.8, bz], n=1)
        if k == 5:
            f.add('fita', p=[bx, top + 0.8, bz])
        ang += math.radians(70)
    f.blk(TX - 1.4, TX + 1.4, 15.7, 16.2, TZ - 1.4, TZ + 1.4, '#a16207', tex='madeira')   # ninho
    for i in range(10):
        a = i / 10 * 2 * PI
        f.box([TX + math.cos(a) * 1.3, 16.35, TZ + math.sin(a) * 1.3], [0.5, 0.3, 0.5], '#7c5a2b', semColisao=True, noShadow=True)
    for i in range(9):
        a = i / 9 * 2 * PI
        f.add('flor', p=[TX + math.cos(a) * 4.2, 12.4 + (i % 3) * 1.0, TZ + math.sin(a) * 4.2], r=1.2, c=['#ec4899', '#f472b6', '#db2777'][i % 3])
    tuiuiu(TX - 0.6, 16.2, TZ + 0.5, 0.6); tuiuiu(TX + 0.7, 16.2, TZ - 0.4, -2.2)
    f.add('raio', p=[TX, 17.8, TZ], missao=1)
    f.add('placa', p=[-30, 0.3, -47], texto='Chegada', yaw=PI / 2)
    f.add('raio', p=[-32, 1.9, -45], missao=2, aparece='corrida')
    f.add('inimigo', kind='marimbondo', p=[-44, 0.3, -38], range=5)
    for x, z in [(-48, -36), (-28, -54), (-47, -54)]:
        arvore(x, z, 5.5, '#4d7c0f', y=0.3)

    # ---------------- CAPÕES NO CAMPO ALAGADO ----------------
    for x0, x1, z0, z1 in [(-58, -50, 16, 24), (-54, -46, -20, -12), (0, 8, 14, 22), (9, 15, -14, -8), (25, 31, -34, -26)]:
        seco(x0, x1, z0, z1, 0.4)
        cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        arvore(x0 + 1.5, z0 + 1.5, 5, '#3f7d2c', 0.4)
        f.add('arvore', p=[x1 - 1.5, 0.4, z1 - 1.5], h=6, tipo='palmeira', folha='#4d7c0f')
        f.add('anelMoedas', p=[cx, 1.2, cz], r=1.6, n=6)
    f.add('fita', p=[-54, 1.2, 20])                                             # capão do oeste
    tuiuiu(-56, 0.4, 22, 1.0); tuiuiu(3, 0.4, 20, -0.6)
    # casinha na árvore do capão do meio
    f.blk(12.8, 14.2, 0.4, 1.4, -9.6, -8.2, madeira, tex='madeira')       # degrau: capão -> degrau -> casinha
    f.blk(12.5, 15.5, 2.4, 2.7, -14.5, -11.5, madeira, tex='madeira')
    for x, z in [(12.7, -14.3), (15.3, -11.7)]:
        f.box([x, 1.2, z], [0.25, 2.4, 0.25], '#5b3a1a', semColisao=True)
    f.add('fita', p=[14, 3.5, -13])
    # vida extra num capão
    f.add('cocar', p=[-50, 1.2, -16])

    # ---------------- BAÍA: vitórias-régias a oeste, passarela e a ilha do barreiro (chefe) ----------------
    for i, (x, z) in enumerate([(-7.5, -27), (-5, -29.5), (-7.5, -32), (-5, -34.5), (-7.5, -37), (-5, -39.2), (-7.5, -41.3)]):
        f.add('cyl', p=[x, -0.5, z], r=1.25, h=0.3, c='#2f9e44', lily=True, lados=12)
        f.add('flor', p=[x + 0.5, -0.1, z + 0.4], r=0.22, c='#fbcfe8')
    # capão das vitórias-régias: 2,8 m acima da água e longe das margens, então nadando ou da água rasa não sobe
    seco(-9.5, -5.5, -47, -43, 2.8, base=FUNDO)
    arvore(-8.8, -46.3, 4.0, '#3f7d2c', 2.8)
    f.add('raio', p=[-7.2, 4.4, -44.8], missao=3)
    f.add('linhaMoedas', a=[-7.5, 0.6, -32], b=[-7.5, 0.6, -37], n=3)
    f.add('fita', p=[2, FUNDO + 0.6, -30])                                       # fundo da baía
    # passarela de madeira do capão de entrada até a ilha
    seco(2, 14, -22, -14, 0.3)
    f.blk(7, 9, 0.0, 0.3, -34, -22, madeira, tex='madeira')
    for z in range(-33, -22, 3):
        for x in (7.2, 8.8):
            f.box([x, -1.8, z], [0.25, 3.6, 0.25], '#5b3a1a', semColisao=True)
    corrimao(6.85, 7, -33.5, -22, y=0.3); corrimao(9, 9.15, -33.5, -22, y=0.3)
    f.add('linhaMoedas', a=[8, 1.1, -23], b=[8, 1.1, -32], n=5)
    # ilha do barreiro: chão de barro, quatro tocas
    seco(1, 15, -46, -34, 0.3, c=barro, tex='areia', base=FUNDO)
    tocas = [[4, -37], [12, -37], [4, -43], [12, -43]]
    for x, z in tocas:
        f.add('cyl', p=[x, 0.3, z], r=1.1, h=0.03, c='#3b2414', lados=10, semColisao=True)
    f.add('inimigo', kind='minhocao', p=[tocas[0][0], 0.3, tocas[0][1]], palco=[1, -46, 15, -34, 0.3], tocas=tocas)
    f.add('raio', p=[8, 1.9, -40], missao=4, aparece='chefe')
    f.add('cocar', p=[14, 1.2, -45])

    # ---------------- RIO, PORTOS E CHALANA ----------------
    seco(28, 34, 18, 28, 0.0)
    f.blk(34, 36.5, -0.4, 0.0, 21, 25, madeira, tex='madeira')
    seco(28, 34, -54, -42, 0.0)
    f.blk(34, 36.5, -0.4, 0.0, -50, -46, madeira, tex='madeira')
    f.blk(29, 32, 0, 2.4, -53, -50, '#a16207', tex='madeira')                   # ranchinho do porto de cima
    f.blk(28.7, 32.3, 2.4, 2.7, -53.3, -49.7, '#7c2d12')
    f.box([30.5, 1.0, -48.8], [1.2, 2.0, 1.2], '#d6b45a')                        # fardo pra subir no telhado
    f.add('fita', p=[30.5, 3.5, -51.5])
    f.add('mover', p=[38, SUP, 23], s=[3, 0.6, 6], c='#1e3a8a', tex='madeira', cabine='#facc15',
          path=[[38, SUP, 23], [38, SUP, -48]], vel=3.0, espera=2.5)   # convés a y 0, casco até -0,6 (quem nada bate nele)
    f.add('linhaMoedas', a=[38, 1.2, 12], b=[38, 1.2, -38], n=10)
    f.add('placa', p=[30, 0, 27], texto='Porto da\nChalana', yaw=PI)
    f.add('npc', kind='barqueiro', nome='Seu Neco, o chalaneiro', p=[31, 0, 24], yaw=PI / 2, roupa='#065f46', chapeu='#fde68a', pele='#a5673f',
          fala=['A chalana sobe o rio sozinha até o porto de cima. Sobe nela!', 'No meio do rio tem uma prainha. Nadando ninguém sobe nela, é alta demais...',
                'Mas de cima da chalana, passando do lado, quem sabe um pulo bem dado?'])
    # prainha no meio do rio (segredo): barranco de areia de 2 m, alto demais para subir nadando
    # (saindo da água o pulo só agarra beirada até uns 1,3 m) e longe demais da margem leste (4,4 m);
    # da chalana, que passa a 1,1 m, é um pulo com agarrada na beirada
    seco(40.6, 43.6, -14, -8, 2.0, c=areia, tex='areia', base=FUNDO)
    f.add('raio', p=[42.1, 3.6, -11], missao=7, secreto=True)
    # barranco do outro lado: cupinzeiros e tuiuiús
    for i, (x, z, h) in enumerate([(52, 10, 1.7), (55, -5, 1.2), (53, -25, 1.7), (57, 30, 1.4)]):
        f.add('cyl', p=[x, 0, z], r=1.0, rTop=0.45, h=h, c='#b45309', lados=7)
    f.add('fita', p=[53, 2.7, -25])
    tuiuiu(56, 0, 15, PI); tuiuiu(58, 0, -15, -1.2)
    for z in range(-50, 60, 12):
        arvore(59, z, 5.5, '#4d7c0f')
    f.add('linhaMoedas', a=[52, 0.8, 40], b=[52, 0.8, 18], n=5)

    # ---------------- JACARÉS NO ALAGADO ----------------
    for x, z in [(-40, 10), (10, 28), (-42, -22), (28, -40), (17, -6), (-5, 8)]:
        f.add('inimigo', kind='jacare', p=[x, RASO, z], range=5)
    f.add('inimigo', kind='jacare', p=[55, 0, -40], range=5)
    # moedas soltas no campo
    f.add('linhaMoedas', a=[-12, 0.0, 30], b=[-12, 0.0, 6], n=6)
    f.add('linhaMoedas', a=[22, 0.0, 30], b=[22, 0.0, 6], n=6)
    f.add('anelMoedas', p=[-40, 0.0, 10], r=2, n=6)
    f.add('linhaMoedas', a=[-28, 0.8, 37], b=[20, 0.8, 37], n=8)
    f.add('linhaMoedas', a=[33, 0.8, -43], b=[33, 0.8, -53], n=4)
    f.add('linhaMoedas', a=[52, 0.8, -10], b=[52, 0.8, -50], n=5)
    f.add('linhaMoedas', a=[-35, 0.0, 30], b=[-35, 0.0, 5], n=6)
    f.add('linhaMoedas', a=[16, 0.0, -20], b=[30, 0.0, -20], n=6)
    f.add('linhaMoedas', a=[-56, 0.0, -30], b=[-56, 0.0, -50], n=5)
    f.add('anelMoedas', p=[8, 1.1, -40], r=5.5, n=8)
    for x, y, z in [(-36, 2, 10), (10, 2, -46), (-50, 3, 40)]:
        f.add('nuvem', p=[x * 2, 30 + y, z * 2], r=5)
    f.save('pantanal')

def retangulos_menos(x0, x1, z0, z1, buracos):
    # divide o retângulo em pedaços que não cobrem os buracos (para o chão ter o açude e a cacimba abertos)
    xs = sorted({x0, x1, *[min(max(v, x0), x1) for b in buracos for v in (b[0], b[1])]})
    zs = sorted({z0, z1, *[min(max(v, z0), z1) for b in buracos for v in (b[2], b[3])]})
    faixas = []
    for za, zb in zip(zs, zs[1:]):
        spans, ini = [], None
        for xa, xb in zip(xs, xs[1:]):
            mx, mz = (xa + xb) / 2, (za + zb) / 2
            livre = not any(b[0] < mx < b[1] and b[2] < mz < b[3] for b in buracos)
            if livre and ini is None: ini = xa
            if not livre and ini is not None: spans.append((ini, xa)); ini = None
        if ini is not None: spans.append((ini, xs[-1]))
        if faixas and faixas[-1][2] == spans and faixas[-1][1] == za: faixas[-1][1] = zb
        else: faixas.append([za, zb, spans])
    return [(a, b, za, zb) for za, zb, spans in faixas for a, b in spans]


def sertao():
    f = Fase(nome='Sertão e Caatinga', musica='sertao', ceu='#8ec5ea', neblina='#f3e3c3', fogNear=60, fogFar=210, sol='#fff0c8', chaoLuz='#a0784a',
             inicio=[-3, 0.1, 35], inicioYaw=PI, killY=-16,
             dicaInicial='O sertão! Terra seca, sol forte e a caatinga cheia de mandacaru. Cuidado com os espinhos, e dizem que a Cuca soltou a Mula sem Cabeça por aqui...',
             missoes=[
                 {'nome': 'O Cruzeiro da Serra', 'tipo': 'topo', 'dica': 'Siga a estrada de terra para o norte até a serra e suba pelas pedras, em volta do morro, até o cruzeiro lá no alto.'},
                 {'nome': 'Corrida do Vaqueiro', 'tipo': 'corrida', 'dica': 'O vaqueiro Chico está na saída da vila. Fale com ele e chegue antes dele no pé da serra!', 'inicio': [-3, 0.1, 31], 'inicioYaw': PI},
                 {'nome': 'Os Redemoinhos do Paredão', 'tipo': 'topo', 'dica': 'No cânion do nordeste, entre nos redemoinhos de poeira: eles levam o Tico pra cima, de beirada em beirada, até a toca das pinturas no alto do paredão.'},
                 {'nome': 'A Mula sem Cabeça', 'tipo': 'chefe', 'dica': 'Entre no terreiro de pedra. Quando a Mula relinchar e aparecer a seta vermelha, fique na frente de uma pedra grande e pule pro lado: ela bate e fica tonta. Aí pule nas costas dela!', 'inicio': [24, 0.1, 0], 'inicioYaw': PI / 2},
                 {'nome': 'Oito Fitinhas do Sertão', 'tipo': 'fitas', 'dica': 'Ache as 8 fitinhas: na serra, no fundo do açude, no telhado da igreja, numa beirada do paredão, no catavento, no portão do terreiro, na casa de farinha e no alto do lajedo.'},
                 {'nome': 'Cem Moedas do Sertão', 'tipo': 'moedas', 'dica': 'Junte 100 moedas. Os calangos também deixam moeda quando o Tico pula neles!'},
                 {'nome': 'A Cacimba do Cangaceiro', 'tipo': 'segredo', 'dica': 'O Seu Januário conta que um cangaceiro escondeu um tesouro numa cacimba seca no meio da caatinga... e que um redemoinho mora lá dentro.'},
             ],
             dicasLugar=[
                 {'p': [-3, 0, 26], 'r': 4, 'txt': 'Essa estrada de terra vai até a serra do cruzeiro, lá no norte.'},
                 {'p': [40, 0, -32], 'r': 5, 'txt': 'Redemoinho de poeira! Entra nele que ele te leva pra cima. Depois anda pro lado da parede.'},
                 {'p': [26, 0, 0], 'r': 4, 'txt': 'O terreiro de pedra... ouviu um relincho? Lá dentro mora a Mula sem Cabeça.'},
                 {'p': [-20, 0, -4], 'r': 5, 'txt': 'Mandacaru tem espinho! Pule por cima ou passe longe.'},
                 {'p': [30, 0, 30], 'r': 5, 'txt': 'O açude guarda a água da chuva pro ano todo. Dá pra nadar!'},
             ])
    terra, terra2, estrada, pedra, pedra2, taipa, telha, madeira = '#c79a5f', '#b98a50', '#d9b27a', '#a8896a', '#8f7357', '#d9a066', '#b45309', '#8b5e34'
    SUP = -0.6

    def juazeiro(x, z, h=4.0, y=0.0):
        # juazeiro: a árvore que fica verde mesmo na seca
        f.add('cyl', p=[x, y, z], r=0.3, rTop=0.22, h=h, c='#5b3a1a', lados=6, semColisao=True)
        f.add('flor', p=[x, y + h + 0.3, z], r=1.9, c='#4d7c2a')
        f.add('flor', p=[x + 1.0, y + h - 0.2, z + 0.4], r=1.3, c='#5f8f34')
        f.add('cyl', p=[x, y, z], r=0.4, h=h, c='#000', invis=True)

    def seca(x, z, h=3.5, y=0.0):
        # árvore seca da caatinga: galhos cinzentos sem folha
        f.add('cyl', p=[x, y, z], r=0.18, rTop=0.1, h=h, c='#9ca3af', lados=5, semColisao=True)
        for i, (dx, dz) in enumerate([(0.6, 0.2), (-0.5, 0.4), (0.1, -0.6)]):
            f.add('cyl', p=[x + dx * 0.5, y + h * (0.55 + i * 0.12), z + dz * 0.5], r=0.06, rTop=0.03, h=1.2, c='#9ca3af', lados=4, semColisao=True)

    # ---------------- CHÃO ----------------
    ACUDE = (32, 54, 24, 46)
    GRUTA = (-46, -34, 4, 16)
    for x0, x1, z0, z1 in retangulos_menos(-60, 60, -60, 60, [ACUDE, GRUTA]):
        f.blk(x0, x1, -6, 0, z0, z1, terra, tex='areia', tile=4)
    for x, z in [(-60.5, 0), (60.5, 0)]:
        f.box([x, 6, z], [1, 24, 122], '#000', invis=True, noCam=True)
    for x, z in [(0, -60.5), (0, 60.5)]:
        f.box([x, 6, z], [122, 24, 1], '#000', invis=True, noCam=True)
    # capim seco em manchas
    for x0, x1, z0, z1 in [(-56, -44, -24, -12), (-30, -16, 14, 24), (6, 18, -24, -14), (-56, -48, 30, 44)]:
        f.blk(x0, x1, -0.4, 0.02, z0, z1, '#a8a14a', tex='grama', tile=3)
    # estrada da vila até a serra e o ramal do terreiro
    f.blk(-6, 0, -0.2, 0.04, -26, 30, estrada, tex='areia', tile=4)
    f.blk(-30, -6, -0.2, 0.04, -32, -26, estrada, tex='areia', tile=4)
    f.blk(0, 30, -0.2, 0.04, -2, 2, estrada, tex='areia', tile=4)

    # ---------------- VILA (sul) ----------------
    f.add('placa', p=[2, 0, 30], texto='Vila de\nSão João', yaw=PI)
    # igreja branca com torre: casa ao lado e a lona da barraca levam ao telhado (fitinha)
    f.blk(-10, -2, 0, 5.0, 46, 56, '#f5f5f4')
    f.blk(-10.3, -1.7, 5.0, 5.4, 45.7, 56.3, telha)
    f.blk(-7.5, -4.5, 0, 9.0, 43.5, 46, '#f5f5f4')
    f.blk(-7.8, -4.2, 9.0, 9.4, 43.2, 46.3, telha)
    f.box([-6, 10.4, 44.7], [0.25, 2.0, 0.25], '#3b2414', semColisao=True)
    f.box([-6, 10.8, 44.7], [1.2, 0.25, 0.25], '#3b2414', semColisao=True)
    f.box([-6, 2.0, 43.45], [1.6, 2.8, 0.1], '#7c3a12', semColisao=True, noShadow=True)
    f.box([-6, 7.2, 43.45], [1.0, 1.0, 0.1], '#1e3a8a', semColisao=True, noShadow=True)
    f.add('casa', p=[1, 0, 51], w=5, d=5, h=2.6, parede=taipa, telhado=telha)       # telhado: colisor até 3,3
    f.box([4.4, 0.75, 47.8], [1.4, 1.5, 1.4], madeira)                                # caixote: chão -> 1,5 -> telhado da casa
    f.add('fita', p=[-6, 6.2, 52])
    f.add('linhaMoedas', a=[-9, 6.0, 49], b=[-3, 6.0, 49], n=4)
    for x, z, w in [(-20, 50, 5), (-20, 40, 4), (12, 34, 4)]:
        f.add('casa', p=[x, 0, z], w=w, d=4, h=2.5, parede=taipa, telhado=telha)
    # feira: barracas com lona que pula
    for x, z, cores in [(-14, 33, ['#dc2626', '#facc15']), (-9, 33, ['#2563eb', '#ffffff']), (8, 44, ['#16a34a', '#facc15'])]:
        f.add('guardasol', p=[x, 0, z], h=2.3, r=1.4, cores=cores)
    f.add('linhaMoedas', a=[-14, 4.2, 33], b=[-9, 4.2, 33], n=3)
    # catavento: caixotes -> caixa d'água -> plataforma (fitinha)
    for x, z in [(13.2, 39.2), (16.8, 39.2), (13.2, 42.8), (16.8, 42.8)]:
        f.box([x, 2.2, z], [0.25, 4.4, 0.25], '#6b7280', semColisao=True)
    f.blk(12.8, 17.2, 4.1, 4.4, 38.8, 43.2, '#6b7280')
    f.add('cyl', p=[15, 4.4, 41], r=0.12, h=3.2, c='#4b5563', lados=5, semColisao=True)
    for i in range(6):
        a = i / 6 * 2 * PI
        f.box([15 + math.cos(a) * 0.9, 7.6 + math.sin(a) * 0.9, 40.6], [0.25, 1.6, 0.05], '#e5e7eb', semColisao=True, yaw=0)
    f.box([20.7, 0.75, 41], [1.5, 1.5, 1.5], madeira)                                # caixotes: chão -> 1,5 -> 3,0 -> plataforma (4,4)
    f.box([19.2, 0.75, 41], [1.5, 1.5, 1.5], madeira)
    f.box([19.2, 2.25, 41], [1.5, 1.5, 1.5], madeira)
    f.add('fita', p=[15, 5.2, 41])
    # casa de farinha: galpão aberto, fardos até o telhado (fitinha)
    for x, z in [(8.2, 48.2), (17.8, 48.2), (8.2, 55.8), (17.8, 55.8)]:
        f.box([x, 1.5, z], [0.3, 3.0, 0.3], madeira, semColisao=True)
    f.blk(8, 18, 3.0, 3.4, 48, 56, telha)
    f.box([19.4, 0.8, 52], [1.6, 1.6, 1.6], '#d6b45a')
    f.box([21.0, 0.8, 52], [1.6, 1.6, 1.6], '#d6b45a')
    f.box([21.0, 2.4, 52], [1.6, 1.6, 1.6], '#d6b45a')
    f.blk(11, 15, 0, 0.9, 50, 54, '#9a7650')                                          # forno de farinha
    f.add('fita', p=[13, 4.2, 52])
    f.add('raio', p=[-12, 1.6, 40], missao=5, aparece='fitas')
    f.add('raio', p=[4, 1.6, 40], missao=6, aparece='cem')
    f.add('npc', kind='ancia', nome='Seu Januário, o sanfoneiro', curto='o Seu Januário', p=[-8, 0, 38], yaw=PI, roupa='#7c2d12', chapeu='#a16207', pele='#8d5a3b',
          fala=['Ô, menino! Seja bem-vindo ao sertão. Aqui a chuva é pouca, mas o povo é festeiro!',
                'Quando a Cuca passou, soltou a Mula sem Cabeça no terreiro de pedra, a leste. De noite ela corre soltando fogo pelo pescoço!',
                'Ela é ligeira mas é cega: se correr direto numa pedra, fica zonza.',
                'E dizem que um cangaceiro escondeu um tesouro numa cacimba seca, no meio da caatinga a oeste. Quem cair lá dentro... só sai se o vento ajudar.'])
    for x, z in [(-26, 56), (22, 58), (-28, 32)]:
        juazeiro(x, z, 4.5)
    f.add('linhaMoedas', a=[-18, 0.8, 45], b=[-12, 0.8, 45], n=4)
    f.add('linhaMoedas', a=[6, 0.8, 30], b=[18, 0.8, 30], n=5)

    # ---------------- ESTRADA E CAATINGA ----------------
    f.add('npc', kind='guarda', nome='Chico, o vaqueiro', curto='o Chico', p=[-1, 0, 30.5], yaw=PI, roupa='#92400e', chapeu='#78350f', pele='#a5673f',
          fala=['Ê, boiada! Sou vaqueiro, conheço essa caatinga de cor.', 'Aposta uma carreira até o pé da serra?', 'Valendo!'],
          corrida={'vel': 6.2, 'caminho': [[-3, 0, 27], [-3, 0, -28], [-26, 0, -29]], 'chegada': [-26, 0, -29]})
    for z0, z1 in [(24, 10), (4, -10), (-14, -24)]:
        f.add('linhaMoedas', a=[-3, 1.0, z0], b=[-3, 1.0, z1], n=5)
    f.add('placa', p=[-24, 0, -31.5], texto='Chegada', yaw=PI)
    f.add('raio', p=[-26, 1.6, -29], missao=2, aparece='corrida')
    # mandacarus e xique-xiques espalhados (longe da estrada)
    for x, z, h in [(-14, 20, 4.5), (-22, 8, 3.8), (-12, -2, 4.2), (-28, -10, 5.0), (-16, -18, 3.6), (8, 22, 4.0), (14, 8, 4.8), (10, -8, 3.8),
                    (20, 18, 4.2), (-50, 0, 4.4), (-54, -30, 4.0), (-48, 24, 4.6), (24, 32, 3.8), (-36, 30, 4.0), (6, -26, 4.4), (-20, -44, 4.0)]:
        f.add('mandacaru', p=[x, 0, z], h=h, bracos=2 + int(h * 10) % 2, flor=int(h * 10) % 3 == 0)
    for x, z in [(-10, 14), (-18, 0), (12, 16), (16, -2), (-34, -18), (-44, 30), (20, -22), (-26, 26), (-8, -14), (6, 12)]:
        f.add('xiquexique', p=[x, 0, z], h=1.0, r=0.7)
    for x, z in [(-40, -6), (22, -16), (-18, 30), (-50, 46)]:
        seca(x, z, 3.6)
    for x, z in [(-30, 16), (18, 24), (-46, -46)]:
        juazeiro(x, z, 4.2)
    for x, z in [(-24, 18), (-14, -8), (10, 0), (-40, 22), (16, -12), (-36, -24), (-52, 10)]:
        f.add('inimigo', kind='calango', p=[x, 0, z], range=6)
    for p_, r in [((-22, 0.0, 12), 2.0), ((12, 0.0, -18), 2.0), ((-44, 0.0, -14), 2.0)]:
        f.add('anelMoedas', p=[p_[0], 0.8, p_[2]], r=r, n=6)
    f.add('cocar', p=[-52, 1.0, 40])
    f.add('linhaMoedas', a=[8, 1.0, 0], b=[26, 1.0, 0], n=6)
    f.add('linhaMoedas', a=[-56, 0.8, 20], b=[-56, 0.8, -10], n=6)
    f.add('linhaMoedas', a=[-34, 0.8, 0], b=[-34, 0.8, -14], n=5)
    f.add('linhaMoedas', a=[16, 0.8, 4], b=[24, 0.8, 14], n=5)
    f.add('anelMoedas', p=[-46, 0.8, 36], r=2.2, n=6)
    # lajedo: pedras empilhadas no meio da caatinga (fitinha no alto)
    for x0, x1, z0, z1, top in [(-25, -19, -24, -18, 1.4), (-24, -20, -23.5, -20.5, 2.8), (-23, -20.5, -23, -21, 4.2)]:
        f.blk(x0, x1, 0, top, z0, z1, pedra, tex='rocha', tile=3)
    f.add('fita', p=[-21.8, 5.0, -22])
    f.add('linhaMoedas', a=[-24.5, 2.2, -19], b=[-23.5, 3.6, -21], n=2)

    # ---------------- CACIMBA SECA E A GRUTA DO CANGACEIRO (segredo) ----------------
    gx0, gx1, gz0, gz1 = GRUTA
    for x0, x1, z0, z1 in retangulos_menos(gx0, gx1, gz0, gz1, [(-41, -39, 9, 11), (-37, -35, 5, 7)]):
        f.blk(x0, x1, -1.2, 0, z0, z1, terra, tex='areia', tile=4)                       # teto da gruta (o chão por cima)
    f.blk(gx0, gx1, -10, -8, gz0, gz1, '#6b5640', tex='rocha', tile=3)                     # chão da gruta
    for x0, x1, z0, z1 in [(gx0, gx0 + 1, gz0, gz1), (gx1 - 1, gx1, gz0, gz1), (gx0, gx1, gz0, gz0 + 1), (gx0, gx1, gz1 - 1, gz1)]:
        f.blk(x0, x1, -8, -1.2, z0, z1, '#7a6148', tex='rocha', tile=3)
    for x0, x1, z0, z1 in [(-41.6, -38.4, 8.4, 9), (-41.6, -38.4, 11, 11.6), (-41.6, -41, 9, 11), (-39, -38.4, 9, 11)]:
        f.blk(x0, x1, 0, 0.8, z0, z1, pedra2, tex='pedra', tile=1)                     # boca da cacimba
    f.box([-40, 1.7, 8.7], [0.15, 1.8, 0.15], madeira, semColisao=True)
    f.box([-40, 1.7, 11.3], [0.15, 1.8, 0.15], madeira, semColisao=True)
    f.box([-40, 2.6, 10], [0.15, 0.15, 2.8], madeira, semColisao=True)
    # a saída é pela fenda: um redemoinho mora embaixo dela e joga o Tico de volta para cima
    f.add('redemoinho', p=[-36, -8, 6], r=0.95, h=8.8, sobe=9, saida=[0, 1])
    for x, z, r in [(-37.6, 4.6, 0.6), (-34.3, 7.5, 0.5), (-34.6, 4.4, 0.45)]:
        f.add('pedra', p=[x, 0.2, z], r=r, c=pedra2)
    f.box([-44, -7.5, 6], [1.4, 1.0, 1.0], '#7c2d12')                                    # baú do cangaceiro
    f.box([-44, -6.95, 6], [1.45, 0.1, 1.05], '#ca8a04', semColisao=True)
    f.add('raio', p=[-44, -6.4, 6], missao=7, secreto=True)
    f.add('anelMoedas', p=[-38, -7.2, 13], r=1.4, n=5)

    # ---------------- SERRA DO CRUZEIRO (noroeste) ----------------
    SX, SZ = -36, -40
    f.add('cyl', p=[SX, 0, SZ], r=5.0, rTop=4.2, h=16, c=pedra, tex='rocha', lados=9, tile=4)
    ang = math.radians(60)
    for k in range(1, 10):
        top = 1.6 * k
        bx, bz = SX + math.cos(ang) * 6.6, SZ + math.sin(ang) * 6.6
        f.blk(bx - 1.2, bx + 1.2, top - 1.0, top, bz - 1.2, bz + 1.2, pedra2, tex='rocha', tile=3)
        if k in (2, 4, 6, 8):
            f.add('linhaMoedas', a=[bx, top + 0.9, bz], b=[bx, top + 0.9, bz], n=1)
        if k == 5:
            f.add('fita', p=[bx, top + 0.9, bz])
        ang -= 0.56
    f.box([SX, 17.2, SZ], [0.35, 2.4, 0.35], '#f5f5f4', semColisao=True)            # cruzeiro
    f.box([SX, 17.8, SZ], [1.6, 0.3, 0.3], '#f5f5f4', semColisao=True)
    f.add('raio', p=[SX + 1.6, 17.6, SZ], missao=1)
    f.add('inimigo', kind='marimbondo', p=[-28, 0, -44], range=5)
    for x, z in [(-46, -32), (-44, -52), (-26, -50)]:
        f.add('mandacaru', p=[x, 0, z], h=4.6, bracos=3)

    # ---------------- CÂNION E PAREDÃO (nordeste): redemoinhos até a toca das pinturas ----------------
    f.blk(28, 60, -6, 14, -60, -40, pedra, tex='rocha', tile=5)                          # paredão
    f.blk(32, 38, 3.6, 4.5, -40, -37.5, pedra2, tex='rocha', tile=3)                      # beirada 1
    f.blk(40, 48, 8.1, 9.0, -40, -37.5, pedra2, tex='rocha', tile=3)                      # beirada 2
    f.add('redemoinho', p=[35, 0, -35.9], r=1.25, h=6.0, sobe=9, saida=[0, -1])
    f.add('redemoinho', p=[43, 0, -35.9], r=1.25, h=10.5, sobe=9.5, saida=[0, -1])
    f.add('redemoinho', p=[46.6, 9.0, -39.0], r=0.9, h=4.9, sobe=10, saida=[0, -1])   # topo 13,9: quem anda na borda do paredão (14) não é pego
    f.add('fita', p=[33.5, 5.3, -38.8])
    f.add('linhaMoedas', a=[36, 5.3, -38.8], b=[37.5, 5.3, -38.8], n=2)
    f.add('linhaMoedas', a=[41, 9.8, -38.8], b=[45, 9.8, -38.8], n=3)
    f.add('linhaMoedas', a=[35, 1.0, -30], b=[52, 1.0, -30], n=6)
    # toca das pinturas: rocha com aba por cima e os desenhos de ocre na parede
    f.blk(46, 56, 14, 19, -59, -56, pedra2, tex='rocha', tile=3)
    f.blk(46, 56, 18, 19, -56, -52.5, pedra2, tex='rocha', tile=3)
    for x, y, w, h in [(48, 15.6, 0.12, 0.8), (48, 16.2, 0.6, 0.1), (48.3, 15.1, 0.1, 0.5), (47.7, 15.1, 0.1, 0.5),          # gente
                       (50, 15.7, 1.0, 0.3), (49.6, 15.25, 0.1, 0.5), (50.4, 15.25, 0.1, 0.5), (50.6, 16.05, 0.12, 0.4),     # veado
                       (52.4, 15.6, 0.12, 0.8), (52.4, 16.2, 0.6, 0.1), (53.6, 15.9, 0.8, 0.8), (54.8, 15.4, 0.12, 0.9)]:
        f.box([x, y, -55.96], [w, h, 0.06], '#b4441c', semColisao=True, noShadow=True)
    f.add('raio', p=[51, 15.6, -54], missao=3)
    f.add('linhaMoedas', a=[32, 14.8, -50], b=[44, 14.8, -50], n=5)
    for x, z in [(34, -56), (58, -44), (40, -46)]:
        f.add('mandacaru', p=[x, 14, z], h=3.8)
    f.add('placa', p=[38, 0, -25], texto='Cânion do\nParedão', yaw=PI)

    # ---------------- TERREIRO DA MULA (leste) ----------------
    f.blk(30, 54, -6, 0.3, -12, 12, '#b5a48a', tex='pedra', tile=3)
    for x0, x1, z0, z1 in [(30, 54, -12.6, -12), (30, 54, 12, 12.6), (54, 54.6, -12.6, 12.6), (29.4, 30, -12.6, -3), (29.4, 30, 3, 12.6)]:
        f.blk(x0, x1, 0.3, 1.3, z0, z1, pedra2, tex='pedra', tile=1)
    pedras = [(37.5, -4.5), (46.5, -4.5), (37.5, 4.5), (46.5, 4.5)]
    for x, z in pedras:
        f.add('cyl', p=[x, 0.3, z], r=1.3, rTop=1.0, h=2.4, c=pedra2, tex='rocha', lados=7)
    f.add('inimigo', kind='mula', p=[42, 0.3, -9], palco=[30, -12, 54, 12, 0.3], pedras=[[x, z, 1.3] for x, z in pedras])
    f.add('raio', p=[42, 1.9, 0], missao=4, aparece='chefe')
    # portão do terreiro: dois pilares de pedra; pelo muro (1,3) sobe no pilar (2,9) e pega a fitinha
    for z in (-3.45, 3.45):
        f.blk(29.25, 30.15, 0.3, 2.9, z - 0.45, z + 0.45, pedra2, tex='rocha', tile=2)
    f.add('fita', p=[29.7, 3.7, 3.45])
    f.add('anelMoedas', p=[42, 1.1, 0], r=10.5, n=10)
    f.add('placa', p=[27.5, 0, -3.6], texto='Terreiro', yaw=-PI / 2)
    f.add('cocar', p=[57, 1.0, 8])

    # ---------------- AÇUDE (sudeste) ----------------
    ax0, ax1, az0, az1 = ACUDE
    f.blk(ax0, ax1, -6, -4.0, az0, az1, '#6b5a40')
    f.add('agua', a=[ax0, az0], b=[ax1, az1], y=SUP, fundo=-4.0, c='#5b8fa8')
    f.blk(30, 56, 0, 1.2, 46, 48, '#9ca3af', tex='pedra', tile=2)                       # barragem
    f.add('fita', p=[43, -3.4, 36])
    f.add('linhaMoedas', a=[34, 0.6, 35], b=[52, 0.6, 35], n=7)
    f.add('linhaMoedas', a=[32, 2.0, 47], b=[54, 2.0, 47], n=6)
    f.add('npc', kind='ancia', nome='Dona Zefa', p=[29, 0, 40], yaw=PI / 2, roupa='#be185d', lenco='#fef3c7', pele='#8d5a3b',
          fala=['Esse açude foi a salvação da vila na seca grande.', 'Dizem que tem uma fitinha brilhando lá no fundo. Mergulha que tu acha!'])
    for x, z in [(56, 30), (58, 50), (28, 50)]:
        juazeiro(x, z, 4.4)

    for x, y, z in [(-36, 2, 10), (10, 2, -46), (-50, 3, 40), (40, 4, 20)]:
        f.add('nuvem', p=[x * 2, 34 + y, z * 2], r=5)
    f.save('sertao')

# ======================================================================
# CASTELO DA CUCA — a última fase: a subida das muralhas e a luta com a Cuca
# Só usa peças já testadas nas outras fases: plataforma que anda, guarda-chuva elástico,
# plataforma-elevador, redemoinho (aqui um vento roxo de feitiço) e espinhos.
# ======================================================================
def castelo():
    TOPO = 14.0   # altura da muralha e da arena
    f = Fase(nome='Castelo da Cuca', musica='castelo', ceu='#4c2f7a', neblina='#8e6fb8', fogNear=55, fogFar=190, sol='#ffd9f0', chaoLuz='#4a3566',
             inicio=[0, 0.1, 30], inicioYaw=PI, killY=-20,
             dicaInicial='O Castelo da Cuca! Os Sete Sóis estão presos lá em cima. Atravessa a ponte que anda, passa pelo jardim de espinhos e sobe a muralha.',
             missoes=[
                 {'nome': 'As Muralhas do Castelo', 'tipo': 'topo', 'dica': 'Atravesse o abismo na plataforma que anda, passe pelo jardim de espinhos e suba a muralha: o guarda-chuva da bruxa, o elevador e o vento roxo levam o Tico lá pra cima. O Raio está no alto da torrinha.'},
                 {'nome': 'A Cuca', 'tipo': 'chefe', 'dica': 'Entre no pátio da Cuca. Quando cair um anel vermelho no chão, sai de baixo: é poção. Quando o anel grande te seguir, corre pra longe antes dela mergulhar: ela crava a vassoura no chão e fica tonta. Aí pula na cabeça dela!',
                  'inicio': [0, TOPO + 0.1, -16.5], 'inicioYaw': PI},
             ],
             dicasLugar=[
                 {'p': [0, 0, 21], 'r': 4, 'txt': 'Essa plataforma vai e volta sobre o abismo. Pula nela quando ela chegar perto!'},
                 {'p': [0, 0, 3], 'r': 4, 'txt': 'O jardim da Cuca é todo de espinho. Contorna as cercas, não encosta nelas!'},
                 {'p': [-6, 0, -8], 'r': 3.5, 'txt': 'O guarda-chuva da bruxa é elástico: pula em cima dele pra alcançar a primeira beirada!'},
                 {'p': [10, 9.5, -12.8], 'r': 3, 'txt': 'Vento de feitiço! Entra nele que ele te leva até o alto da muralha.'},
             ])
    pedra, pedra2, roxo, telha, espinho, madeira = '#6b6478', '#57506a', '#581c87', '#3b0764', '#1f3b2a', '#5b3a1a'

    # --- ilha da chegada (sul) ---
    f.blk(-9, 9, -6, 0, 20, 36, pedra, tex='pedra', tile=3)
    for x0, x1 in [(-9, -8.6), (8.6, 9)]:
        f.blk(x0, x1, 0, 0.9, 20, 36, pedra2, tex='pedra')
    f.blk(-9, 9, 0, 0.9, 35.6, 36, pedra2, tex='pedra')
    f.blk(-9, -2, 0, 0.9, 20, 20.4, pedra2, tex='pedra'); f.blk(2, 9, 0, 0.9, 20, 20.4, pedra2, tex='pedra')
    f.add('npc', kind='curupira', nome='Curupira', p=[4, 0, 27], yaw=-PI / 2,
          fala=['Tico! Eu vim da mata pra te avisar: a Cuca guarda os Sete Sóis lá no alto do castelo.', 'Ela joga poção do alto, e quando fica com raiva mergulha na vassoura. Depois do mergulho ela fica tonta: aí é a tua vez!', 'Vai lá, menino. O Brasil inteiro tá torcendo!'])
    f.add('placa', p=[-4, 0, 23], texto='Castelo da Cuca\nEntrada proibida!', yaw=PI)
    f.add('linhaMoedas', a=[0, 0.6, 32], b=[0, 0.6, 24], n=5)
    # --- ponte que anda sobre o abismo ---
    # as pontas do caminho encostam nas duas beiradas: dá para entrar e sair andando, sem vão
    f.add('mover', p=[0, -0.25, 18.4], s=[3, 0.5, 3], c='#7c3aed', path=[[0, -0.25, 18.4], [0, -0.25, 7.6]], vel=2.6, espera=1.4)
    f.add('linhaMoedas', a=[0, 1.2, 16], b=[0, 1.2, 9], n=4)
    # --- jardim de espinhos (pátio de baixo) ---
    f.blk(-12, 12, -6, 0, -14, 6, pedra, tex='pedra', tile=3)
    for x0, x1 in [(-12, -11.6), (11.6, 12)]:
        f.blk(x0, x1, 0, 0.9, -14, 6, pedra2, tex='pedra')
    f.blk(-12, -2, 0, 0.9, 5.6, 6, pedra2, tex='pedra'); f.blk(2, 12, 0, 0.9, 5.6, 6, pedra2, tex='pedra')
    # cercas de espinho: altas demais para pular, então o caminho faz zigue-zague
    f.blk(-11.6, 4, 0, 2.6, -1.6, -0.6, espinho, espinho=True)
    f.blk(-4, 11.6, 0, 2.6, -7.6, -6.6, espinho, espinho=True)
    for x in range(-10, 5, 2):
        f.add('flor', p=[x, 2.7, -1.1], r=0.22, c='#be123c')
    for x in range(-3, 12, 2):
        f.add('flor', p=[x, 2.7, -7.1], r=0.22, c='#be123c')
    f.add('linhaMoedas', a=[8, 0.6, 3], b=[8, 0.6, -4], n=4)
    f.add('linhaMoedas', a=[-8, 0.6, -4], b=[-8, 0.6, -11], n=4)
    f.add('inimigo', kind='assombracao', p=[7, 0, 1], range=4)
    f.add('inimigo', kind='assombracao', p=[-7, 0, -10], range=4)
    f.add('inimigo', kind='sapo', p=[0, 0, -4], range=4)
    f.add('cocar', p=[10.5, 0.8, -12.5])
    # --- a muralha: guarda-chuva, beirada, elevador, beirada, vento ---
    f.blk(-14, 14, 0, TOPO, -20, -14, pedra2, tex='pedra', tile=3)
    for x in range(-13, 14, 3):   # ameias
        f.blk(x - 0.6, x + 0.6, TOPO, TOPO + 1.0, -20, -19.4, pedra2, tex='pedra', noCam=True)
    # baixo o bastante para um pulo simples (topo 1,65 m) e forte o bastante para chegar à beirada A mesmo soltando o pulo
    f.add('guardasol', p=[-6, 0, -9.5], h=1.5, r=1.4, mola=17, cores=['#581c87', '#1f2937'])
    f.blk(-12, -4, 0, 3.6, -14, -12, pedra, tex='pedra')            # beirada A
    f.add('mover', p=[-2, 3.35, -13], s=[2.5, 0.5, 2.5], c='#a3e635', path=[[-2, 3.35, -13], [-2, 9.25, -13]], vel=1.8, espera=1.4)
    f.blk(0.5, 12, 0, 9.5, -14, -12, pedra, tex='pedra')            # beirada B
    f.add('linhaMoedas', a=[-11, 4.2, -13], b=[-5, 4.2, -13], n=4)
    f.add('linhaMoedas', a=[2, 10.1, -13], b=[8, 10.1, -13], n=4)
    f.add('redemoinho', p=[10.5, 9.5, -12.8], r=1.2, h=6.5, sobe=9, saida=[0, -1], c='#c084fc')
    # torrinha no alto da muralha com o Raio da missão 1
    f.blk(-6, -4, TOPO, TOPO + 1.4, -18, -16, pedra, tex='pedra')
    f.add('cyl', p=[-9, TOPO, -17], r=1.8, h=2.8, c=pedra, lados=8, tex='pedra')
    f.add('raio', p=[-9, TOPO + 4.4, -17], missao=1)
    # --- o pátio da Cuca (arena) ---
    f.blk(-14, 14, 0, TOPO, -46, -20, pedra2, tex='pedra', tile=3)
    for x0, x1, z0, z1 in [(-14, -13.4, -46, -20), (13.4, 14, -46, -20), (-14, 14, -46, -45.4)]:
        f.blk(x0, x1, TOPO, TOPO + 1.2, z0, z1, pedra, tex='pedra')
    # paredes invisíveis em volta do pátio: fugindo do mergulho da Cuca ninguém pula a mureta e cai no abismo
    for x0, x1, z0, z1 in [(-14.6, -14, -46.6, -14), (14, 14.6, -46.6, -14), (-14.6, 14.6, -46.6, -46)]:
        f.blk(x0, x1, TOPO, TOPO + 9, z0, z1, '#000', invis=True, noCam=True)
    # piso da arena em xadrez roxo (só desenho)
    for i in range(-5, 5):
        for j in range(10):
            if (i + j) % 2 == 0:
                f.blk(i * 2, i * 2 + 2, TOPO, TOPO + 0.02, -42 + j * 2, -40 + j * 2, '#3b2a55', semColisao=True, noShadow=True)
    for x, z in [(-12, -22), (12, -22), (-12, -44), (12, -44)]:   # tochas
        f.add('cyl', p=[x, TOPO, z], r=0.25, h=2.2, c=madeira, lados=6)
        f.add('flor', p=[x, TOPO + 2.4, z], r=0.35, c='#a3e635')
    f.add('inimigo', kind='cuca', p=[0, TOPO, -36], palco=[-11, -43, 11, -22.5, TOPO])
    f.add('raio', p=[0, TOPO + 1.6, -32], missao=2, aparece='chefe')   # 1,6 m: dá para pegar andando, como nos outros chefes
    # torre de menagem ao fundo e torres dos cantos (cenário)
    f.blk(-9, 9, 0, 32, -56, -46, pedra2, tex='pedra', tile=3, noCam=True)
    f.add('cyl', p=[0, 32, -51], r=6.5, h=7, c=telha, lados=8, rTop=0.3, semColisao=True)
    for x, z in [(-14, -17), (14, -17), (-14, -46), (14, -46)]:
        f.add('cyl', p=[x, 0, z], r=2.4, h=TOPO + 5, c=pedra, lados=10, tex='pedra')
        f.add('cyl', p=[x, TOPO + 5, z], r=2.9, h=4, c=telha, lados=10, rTop=0.2, semColisao=True)
    for x, y, z in [(-40, 10, -20), (40, 6, 10), (-30, 4, 40), (30, 14, -60), (0, 20, 70)]:
        f.add('nuvem', p=[x, y, z], r=6)
    f.save('castelo')


if __name__ == '__main__':
    hub(); treino(); amazonia(); rio(); carnaval(); lencois(); cataratas(); pantanal(); sertao(); castelo()
