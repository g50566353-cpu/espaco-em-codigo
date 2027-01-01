#!/usr/bin/env python3
"""Escreve o roteiro.json de "5 superpoderes testados com a física real" a partir do texto abaixo: uma fala por linha,
'id pausa pedaços'. Os pedaços são separados por ' / ' e cada um termina em '>nomes' (o que a tela tem de mostrar). *palavra* sai em dourado.
O gancho, as transições entre capítulos e a pergunta final foram escritos por quem pediu o vídeo."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
TEXTO = '''
A1 .1 Nos filmes, ter *superpoderes* parece perfeito.>mascote,onibus
A2 .15 Mas se a física da *vida real* entrar no meio,>afunda / quase todos viram um *desastre* em segundos.>partido,carimbo
A3 .8 Hoje a gente vai testar *cinco* superpoderes famosos,>cinco / e o último é tão *bizarro*>quinto / que você nunca mais vai querer ter ele.>quinto
B1 .5 Poder número um: *superforça*.>titulo
B2 .2 Você mete a mão embaixo de um caminhão de *vinte* toneladas>caminhao / e levanta tudo. Fácil, né?>caminhao
B3 .2 Só que o peso dele não some.>caminhao / Ele desce pelos seus braços,>peso / passa pelas pernas>peso / e vai parar todinho na *sola* dos seus dois pés.>sola
B4 .2 São vinte toneladas>sola / num pedacinho de chão menor que uma folha de *papel*!>folha
B5 .2 Dá umas *cinco* vezes a pressão de um pneu de caminhão.>pneu / O asfalto racha>racha / e você afunda no chão>afunda / igual um *prego* na madeira.>prego
B6 .1 *Reprovado*!>carimbo
B65 .6 Pro asfalto aguentar,>sapatao / cada sapato seu teria que ser umas cinco vezes *maior*.>sapatao / Um super-herói com pé de *palhaço*!>sapatao
B7 .3 Tá, mas e se o chão fosse indestrutível?>mascote / Aí quem quebra é o *objeto*.>aviao
B8 .2 Um avião é feito pra espalhar o peso>aviao / pelas asas>asas / e pelas rodas.>rodas / Ninguém projetou ele>aviao / pra ficar apoiado em duas *mãozinhas*.>maos
B9 .2 Você puxa com tudo...>maos / e fica só com um pedaço da *lataria*.>lataria
B10 .2 Aí você tenta um *prédio*, pela quina.>predio / Só que cada pedaço da parede>predio / foi feito pra segurar o que tá em *cima* dele, e mais nada.>predio / O prédio nem se mexe,>predio / e você vai embora com um *tijolo*.>tijolo
B11 .1 Reprovado de novo!>carimbo
B12 .5 Se na terra deu ruim,>mascote / imagina lá no *céu*...>ceu
C1 .5 Poder número dois: *voar*.>titulo
C2 .2 Você dobra os joelhos, dá um pulo>mascote / e sobe, feliz da vida,>mascote / até passar das *nuvens*. Que vista!>nuvens
C3 .2 Só que, na altura dos aviões,>aviaoalto / faz uns cinquenta graus *negativos*.>termometro / O congelador da sua casa>congelador / é *quentinho* perto disso.>congelador
C4 .2 E o ar lá em cima é tão fino,>ar / que quase não tem *oxigênio* pra respirar.>ar
C5 .2 Sem máscara, até um piloto treinado>relogio / tem menos de um *minuto*>relogio / antes de ficar confuso.>relogio / Logo depois, ele *apaga*.>relogio
C6 .2 E você tá lá de camiseta!>gelo / Congela, *desmaia*,>gelo / e volta pro chão do jeito mais rápido que existe.>queda
C7 .1 *Reprovado*!>carimbo
C8 .6 Então é só voar *baixinho*, né?>mascote / Até aparecer o primeiro *besouro*.>besouro
C9 .2 A duzentos e cinquenta por hora,>velocidade / inseto vira pedrada,>besouro / e a *chuva* parece agulha.>chuva
C10 .2 E um pássaro de um quilo?>passaro / Bate com a energia de um saco de *cimento*>cimento / caindo do segundo andar.>cimento / Bem na sua cara!>passaro
C11 .2 É por isso que o vidro do avião>vidro / é testado contra batida de *pássaro*.>vidro
C12 .2 E mesmo de casaco, máscara e capacete,>equipado / sobra um problema bem vida real:>radar / o *radar* do aeroporto.>radar
C13 .2 Lá embaixo, você é só um pontinho>radar / sem nome e sem autorização.>radar / Daqui a pouco tem dois *caças* do seu lado,>cacas / mandando você pousar.>cacas
C14 .4 Ok, então melhor ficar no chão,>mascote / escondido, sem *ninguém* ver...>mascote / será?>mascote
D1 .5 Poder número três: *invisibilidade*.>titulo
D2 .2 Você aperta o botão, *some*,>some / dá dois passos,>fantasma / e pou!>parede / De cara na *parede*.>parede
D3 .2 O que aconteceu?>fantasma / Pra você enxergar,>olho / a luz tem que entrar no olho>luz / e *bater* lá no fundo,>retina / numa telinha chamada *retina*.>retina
D4 .2 É ela que segura a luz>retina / e avisa o cérebro:>cerebro / cuidado, olha a parede!>cerebro
D45 .2 Câmera funciona igualzinho:>camera / sem um fundo pra segurar a luz, não tem *foto*.>camera
D5 .2 Só que ficar invisível é o *contrário* disso:>transparente / a luz tem que passar *reto* pelo seu corpo,>transparente / sem bater em nada.>transparente
D6 .2 Nem na retina!>transparente / Ou seja: ninguém te vê,>escuro / e você também não vê *ninguém*.>escuro / Escuridão total.>escuro
D7 .1 *Reprovado*!>carimbo
D8 .6 E piora na hora do almoço.>mesa / Você fica invisível,>mesa / mas o hambúrguer *não*.>hamburguer
D9 .2 Ele desce mastigado>bolo / e fica ali, *flutuando* na altura da sua barriga,>bolo / por horas, até a digestão acabar.>bolo
D10 .2 Tem conserto? Até tem, mas é bizarro:>olhos / deixar só os *olhos* de fora.>olhos
D11 .2 Você enxerga de novo,>olhos / e a rua inteira vê *duas* bolinhas>rua / vindo na direção dela.>rua / O *cachorro* ia ser o primeiro a correr!>cao
D12 .5 Se ficar parado escondido não presta,>olhos / e se você fosse *rápido* demais>corredor / pra qualquer um te pegar?>corredor
E1 .5 Poder número quatro: *supervelocidade*.>titulo
E2 .2 Três, dois, um... você arranca na velocidade do *som*,>corredor / mais de mil e duzentos quilômetros por hora,>velocimetro / e o seu tênis pega *fogo*!>fogo
E3 .2 Andando, você nem sente o ar.>mascote / Mas nessa velocidade,>lixa / ele vira uma *lixa* gigante.>lixa
E4 .2 A roupa rasga,>roupa / a sola *derrete* no asfalto,>sola / e quanto mais rápido, pior.>termo
E5 .2 A três vezes a velocidade do som,>termo / o ar espremido na sua frente>choque / passa dos *quinhentos* graus.>termo / É mais quente que forno de *pizza*!>forno
E6 .1 *Reprovado*!>carimbo
E65 .6 E olha o perigo de *piscar*:>pisca / uma piscada dura uns três décimos de segundo.>pisca / Nesse tempinho, você já andou *cem* metros>metros / de olho fechado!>metros
E7 .3 E tem o barulho.>corredor / Quem passa do som>onda / empurra o ar tão rápido>onda / que ele se amontoa numa onda só:>onda / o *estrondo* sônico.>onda
E75 .2 Jato voando baixo já quebrou muita *vidraça* assim.>jato
E8 .2 Você passa pela sua rua,>janelas / e as janelas vão *estourando*, uma por uma.>janelas / Boa sorte com os vizinhos!>vizinhos
E9 .2 Aí vem a conta da *fome*.>mascote / Empurrar esse ar todo>lixa / queima *dezenas* de milhares de calorias em minutos,>calorias / e isso é chutando baixo.>calorias
E10 .2 Pra não desmaiar,>lanches / você teria que comer *centenas* de lanches por dia.>lanches / Não sobra nem tempo pra correr!>lanches
E11 .4 Mas nenhum desses chega perto>mascote / do erro mais *bizarro* da física,>cinco / no número cinco...>quinto
F1 .5 Poder número cinco: parar o *tempo*.>titulo
F2 .2 Você estala os dedos,>mascote / e o mundo inteiro *congela*.>mundo / O cachorro no meio do pulo,>cachorro / a bola parada no ar...>bola
F3 .2 Só que, na mesma hora,>mundo / fica tudo *preto*.>preto
F4 .2 É que a *luz* também parou.>fotons / Nenhum raio novo chega no seu olho.>fotons
F5 .2 Pra enxergar alguma coisa,>fotons / você teria que andar pra frente>cata / e ir *trombando* com a luz parada no caminho.>cata
F6 .2 Então é só andar, né?>cata / É aí que vem o *pior*.>moleculas
F7 .2 O ar é feito de um monte de bolinhas,>moleculas / as *moléculas*,>moleculas / que vivem se mexendo.>moleculas / Por isso elas saem da frente quando você passa.>passa
F8 .2 Com o tempo parado, elas *travam* no lugar.>trava / O ar em volta de você vira *concreto*.>bloco
F9 .2 Você empurra, e parece vidro.>bloco / Não dá pra dar um passo,>bloco / não dá pra levantar o braço,>bloco / não dá nem pra *respirar*.>bloco
F10 .1 *Reprovado*!>carimbo
F11 .6 Mas digamos que você fosse forte>mascote / e abrisse caminho mesmo assim.>tunel / Ainda tem a *volta*.>tunel
F12 .2 Todo o ar que você empurrou ficou *espremido*.>espremido / Quando o tempo volta a andar,>espremido / ele se solta de uma vez só...>espremido / *bum*!>explosao
F13 .2 Você parou o tempo>cozinha / só pra pegar o último pedaço de *pizza*,>pizza / e explodiu a cozinha.>cozinha
G1 .6 Então *nenhum* superpoder presta na vida real?>cinco
G2 .2 Tem *um* que escapa:>mascote / a *regeneração* acelerada.>regenera
G3 .2 Um corte que fecha em minutos,>corte / um osso quebrado que cola num *dia*.>osso
G4 .2 E sabe por que esse funciona?>osso / Porque o seu corpo *já faz* isso, só que devagar.>corpo
G5 .2 O osso emenda em algumas semanas,>osso2 / e o *fígado* cresce de volta>figado / mesmo perdendo mais da metade!>figado
G6 .2 E tem um bicho, o *axolote*,>axolote / que refaz a pata inteira.>axolote
G7 .2 Ninguém quebra a física:>celulas / é só fabricar *célula* mais depressa.>celulas / O preço é a comida:>comida / muita *proteína* e muita caloria,>comida / porque célula não nasce do nada.>comida
G8 .2 Um superpoder que você paga com almoço?>comida / *Aprovado*!>aprovado
G9 .5 Mesmo com todos esses *defeitos*,>cinco / qual desses cinco poderes>cinco / você ainda teria *coragem* de escolher?>cinco / Comenta o *número* aí embaixo,>comenta / e já corre pro próximo *vídeo*!>proximo
'''
falas = []
for l in TEXTO.strip().split('\n'):
    i, pausa, resto = l.split(' ', 2)
    ped = []
    for p in resto.split(' / '):
        txt, nomes = p.rsplit('>', 1); ped.append(txt.strip() + '|' + nomes.strip())
    falas.append({'id': i, 'pausa': float(pausa), 'pedacos': ped})
FONTES = [
 'Pressão nos pés (conta própria): 20 t x 9,8 = 196 kN; duas solas de sapato somam perto de 0,05 m² (uma folha A4 tem 0,062 m²): 196 / 0,05 = 3,9 MPa. Pneu de caminhão: cerca de 0,7 a 0,8 MPa (100 a 120 psi). 3,9 / 0,75 = 5,2, dito como "umas cinco vezes".',
 'Frio na altura dos aviões: na atmosfera padrão (ICAO Doc 7488) a temperatura cai 6,5 °C por quilômetro até 11 km; a 10 km faz cerca de -50 °C. Congelador doméstico: -18 °C.',
 'Tempo de consciência útil a 35.000 pés (10,7 km): 30 a 60 segundos. Universidade da Colúmbia Britânica, https://www.eoas.ubc.ca/courses/atsc113/flying/met_concepts/02-met_concepts/02b-oxygen_physiology/index.html ; FAA AC 61-107B, https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_61-107B_CHG_1.pdf (são médias, variam de pessoa para pessoa).',
 'Pássaro de 1 kg a 250 km/h (69 m/s): 1/2 m v² = 2.400 J, a mesma energia de um saco de cimento de 50 kg caindo de 4,9 m (conta própria).',
 'O vidro na frente dos pilotos tem de aguentar um pássaro de quatro libras (1,8 kg) na velocidade de cruzeiro: 14 CFR 25.775, https://www.law.cornell.edu/cfr/text/14/25.775',
 'Uma pessoa transparente seria cega, porque a retina precisa absorver luz: Universidade do Texas em Austin, https://web2.ph.utexas.edu/~coker2/index.files/science11.html ; é o problema 42 do capítulo 15 do livro Pearson Physics.',
 'Velocidade do som a 20 °C: 343 m/s = 1.235 km/h. Ar freado a Mach 3 ao nível do mar: T = 288 K x (1 + 0,2 x 9) = 806 K = 533 °C (fórmula da temperatura de estagnação). Forno de pizza a lenha: 400 a 485 °C. Na velocidade do som o ar só esquenta uns 60 °C: quem pega fogo ali é a sola arrastando no asfalto.',
 'Piscada: uma piscada dura de 0,1 a 0,4 s; 0,3 s x 343 m/s = 103 m (conta própria).',
 'Sapato cinco vezes maior (conta própria): baixa a pressão de 3,9 MPa para perto da de um pneu de caminhão, que o asfalto aguenta.',
 'Estrondo sônico: aviões muito baixos geram de 20 a 144 libras por pé quadrado, e acima de umas poucas libras já pode haver vidro quebrado. NASA FS-016, https://www.nasa.gov/centers/dryden/pdf/120274main_FS-016-DFRC.pdf ; Força Aérea dos EUA, https://www.af.mil/About-Us/Fact-Sheets/Display/article/104540/sonic-boom/',
 'Fome (conta própria): força do ar na velocidade do som = 1/2 x 1,2 x 343² x 0,6 m² = 42 kN, ou 14 MW, mais de 3.000 quilocalorias por segundo. "Dezenas de milhares em minutos" é um piso, e o vídeo avisa que é chutando baixo. Lanche de 500 kcal: 200 lanches = 100.000 kcal.',
 'Parar o tempo é um experimento mental: nenhuma física conhecida permite. O vídeo só leva a sério a regra "tudo para": luz parada não chega no olho, e molécula parada não sai do lugar.',
 'O fígado recupera a massa depois de perder até dois terços (em pessoas, semanas a meses): https://vivo.colostate.edu/hbooks/pathphys/digestion/liver/regen.html ; https://en.wikipedia.org/wiki/Liver_regeneration',
 'O axolote refaz o membro inteiro depois de perdê-lo, no tamanho certo: revisão de 2015 na revista Regeneration, https://pmc.ncbi.nlm.nih.gov/articles/PMC4895312/',
 'Osso quebrado: em geral de 6 a 12 semanas. Royal Osteoporosis Society, https://theros.org.uk/information-and-support/osteoporosis/living-with-osteoporosis/recovering-from-a-broken-bone/',
 'Curar custa comida: recomendação de 1,5 a 2 g de proteína por quilo por dia para adultos queimados graves, ESPEN 2013, https://edisciplinas.usp.br/pluginfile.php/3654756/mod_resource/content/1/Queimaduras%20ESPEN%202013.pdf ; o gasto de energia em repouso pode chegar perto do dobro (revisões no PubMed Central).',
]
json.dump({'titulo': '5 superpoderes testados com a física da vida real', 'pergunta_mae': 'Algum superpoder funcionaria na vida real?', 'perfil': '@Procureiea', 'fontes': FONTES,
 'voz_guia': {'mac': 'Luciana', 'taxa': 190}, 'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': falas}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
limpo = lambda f: ' '.join(p.split('|')[0].replace('*', '') for p in f['pedacos'])
pal = lambda fs: sum(len(limpo(f).split()) for f in fs)
print(len(falas), 'falas', pal(falas), 'palavras; por capítulo:', {c: pal([f for f in falas if f['id'][0] == c]) for c in 'ABCDEFG'})
for n, letras in enumerate(['AB', 'C', 'D', 'E', 'FG'], 1):   # os blocos para a voz: uma tomada por bloco
    b = '\n\n'.join(limpo(f) for f in falas if f['id'][0] in letras); open(os.path.join(AQUI, f'voz_archie/bloco{n}.txt'), 'w').write(b); print('bloco', n, letras, len(b), 'caracteres')
