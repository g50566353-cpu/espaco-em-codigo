#!/usr/bin/env python3
"""Escreve o roteiro.json de "Do Sol até a lâmpada" a partir do texto abaixo: uma fala por linha, 'id | pausa | pedaços'.
Cada pedaço termina em '|nomes' (o que a tela tem de mostrar enquanto ele é dito). *palavra* sai em dourado na legenda."""
import json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
TEXTO = '''
A1 .15 É noite, e o bairro inteiro>bairro / *apagou*.>apagao
A2 .15 Nem poste, nem tevê, nem geladeira.>bairro
A3 .2 Só uma casa>casa / continua *acesa*.>lampada
A4 .3 E olha que doido:>lampada / a luz dessa lâmpada saiu do *Sol*...>sol / hoje de manhã!>sol
A5 .2 Como é que o sol da manhã>sol / fica guardado>bateria / pra acender a casa de noite?>lampada
A6 .9 Vem comigo! A gente vai seguir essa energia>mascote / passo a passo, lá do telhado>paineis / até o *clique* do interruptor.>interruptor
B1 .2 Tudo começa no Sol,>sol / a cento e cinquenta milhões de quilômetros daqui.>terra
B2 .2 A luz sai de lá>sol / e leva uns *oito minutos* pra chegar na Terra.>viagem
B3 .3 Ou seja: a luz que está batendo no telhado agora>telhado / saiu do Sol antes de você começar a ver este vídeo!>telhado
B4 .2 Ela vem em pacotinhos de energia,>fotons / chamados *fótons*.>fotons
B5 .25 E é muita coisa: com sol forte,>fotons / cada metro quadrado de telhado>metro / recebe uns *mil watts*.>metro
B6 .2 Só que, na maioria das casas,>telhado / isso tudo só serve pra esquentar a telha.>telha
B7 .9 Quem muda essa história é ele:>painel / o *painel solar*.>painel
C1 .2 E sabe do que ele é feito?>painel / De uma prima da areia da praia:>areia / o *quartzo*.>quartzo
C2 .2 Num forno fortíssimo,>forno / o quartzo vira *silício*.>silicio
C3 .2 O silício é derretido>cadinho / a mais de mil e quatrocentos graus,>cadinho / e dali puxam, bem devagar,>cristal / um cristal *gigante*.>cristal
C4 .2 Depois, um fio com pó de diamante>fio / fatia o cristal em folhas.>fatias
C5 .25 E são tão finas, que precisa de umas *cinco*>pilha / pra dar a grossura de um cartão de banco!>cartao
C6 .2 Cada folha ganha uma capa azul,>capa / que ajuda a segurar a luz,>capa / e uns risquinhos de *prata*,>prata / que vão recolher a eletricidade.>prata
C7 .9 Isso é uma célula solar.>celula / Junta setenta e duas,>celulas / cobre com vidro, põe a moldura,>moldura / e tá pronto o painel!>painel
D1 .3 Tá, mas como é que luz vira eletricidade?>painel / Encolhe comigo,>mascote / e vamos entrar numa célula!>mascote
D2 .2 Aqui dentro tem duas camadas de silício.>camadas
D3 .2 Na de cima, *sobram* elétrons.>cima / Na de baixo, *faltam*.>baixo
D4 .2 E onde as duas se encontram>juncao / aparece uma ladeira invisível,>ladeira / que só empurra pra um lado.>ladeira
D5 .25 Aí chega um fóton e... *pá*!>foton / Arranca um elétron do lugar.>eletron
D6 .2 A ladeira empurra esse elétron pra cima,>eletron / até o risquinho de prata.>prata2
D7 .2 De lá, ele sai pelo fio,>fio / faz o trabalho dele,>trabalho / e volta por baixo.>volta
D8 .3 Um elétron atrás do outro, sem parar:>fila / isso é a *corrente elétrica*.>fila
D9 .2 Uma célula sozinha é fraquinha:>umacelula / dá só *meio volt*.>umacelula
D10 .25 Mas com setenta e duas em fila, a força vai somando,>soma / e passa de *trinta e cinco* volts!>soma
D11 .2 E nem toda luz vira energia, viu?>quinto / De cada cinco partes, o painel aproveita>quinto / mais ou menos *uma*.>quinto
D12 .9 O resto vira calor, ou escapa.>resto
E1 .2 Agora, bora pro telhado!>telhado / Primeiro entram os *trilhos*,>trilhos / presos na madeira, embaixo da telha.>madeira
E2 .25 Depois, os painéis, de preferência>paineis / virados pro *norte*,>norte / porque, na maior parte do Brasil,>norte / o Sol passa mais desse lado.>sol
E3 .2 Eles ficam inclinados,>paineis / e a própria chuva ajuda a lavar.>chuva
E4 .2 E se o dia ficar nublado?>nuvem / Gera menos... mas *gera*.>nuvem
E5 .25 E calorão, é bom?>calor / *Não*! O painel gosta de luz, não de calor.>calor / Quente demais, ele rende menos.>calor
E6 .2 Dos painéis descem dois cabos,>cabos / que passam por uma caixa de proteção.>caixa / Deu problema? Ela *corta* tudo.>caixa
E7 .9 E atenção: isso é serviço de eletricista, tá?>leo / Nada de subir sozinho!>leo
F1 .2 Só que agora apareceu um problema.>mascote / A corrente do painel anda sempre pro mesmo lado.>cc / É a corrente *contínua*.>cc
F2 .2 Já a da tomada vai e volta,>ca / *sessenta* vezes por segundo!>ca / É a corrente *alternada*.>ca
F3 .25 É como se cada uma falasse uma língua.>cc,ca
F4 .3 E quem traduz é esta caixa aqui:>inversor / o *inversor*.>inversor
F5 .2 Lá dentro, chaves eletrônicas>chaves / ligam e desligam milhares de vezes por segundo,>chaves / até desenhar uma *onda* certinha.>onda
F6 .2 E o nosso é um inversor híbrido:>inversor / ele também é o *chefe* da energia.>inversor
F7 .2 Primeiro, ele alimenta o que está ligado na casa.>tv
F8 .9 O que sobra, vai pra *bateria*.>bateria / E se a bateria encher, o resto vai pra rua,>rua / e vira crédito na conta de luz!>credito
G1 .2 E chegamos nela: a bateria de *lítio*.>bateria / É prima da bateria do seu celular.>celular
G2 .2 Dentro dela tem dezesseis células,>pilhas / e cada uma funciona assim:>pilhas
G3 .2 de um lado, lítio com ferro e fosfato.>catodo / Do outro, *grafite*,>anodo / parente do grafite do lápis.>lapis
G4 .2 Quando o Sol carrega a bateria,>ions / os íons de lítio atravessam pro lado do grafite,>ions / e ficam *guardados* lá.>anodo
G5 .2 É igual empurrar uma bola ladeira acima:>morro / dá trabalho pra subir,>morro / mas lá em cima ela fica *pronta* pra descer.>morro
G6 .2 E tem até um vigia eletrônico,>vigia / que cuida da temperatura>vigia / e da carga de cada célula.>vigia
G7 .9 Enche de dia, esvazia de noite,>ciclo / e isso *milhares* de vezes.>ciclo
H1 .3 Aí... o Sol vai embora,>sol / e os painéis *dormem*.>paineis
H2 .3 E, de repente, a rua inteira>bairro / *apaga*!>apagao
H3 .2 O inversor percebe na hora,>inversor / e se *desliga* da rua.>desliga
H4 .25 Sabe por quê? Pra não dar *choque*>eletricista / em quem vai consertar os fios!>eletricista
H5 .2 E então, ele chama a bateria.>bateria
H6 .2 A bola desce a ladeira:>morro / os íons de lítio voltam,>ions / e os elétrons correm pelo fio.>ions
H7 .9 O inversor desenha a onda de novo,>onda / e a energia segue pra dentro da casa.>caminho
I1 .2 Ela passa pelo quadro de luz,>quadro / onde cada *disjuntor* protege um pedaço da casa.>disjuntor
I2 .2 Sobe pela parede, corre por cima do teto,>caminho / desce... e para aqui: no *interruptor*.>interruptor
I3 .3 O caminho está cortado,>interruptor / esperando você.>interruptor
I4 .7 *Clique*!>clique
I5 .2 A energia entra na lâmpada,>lampada / e um circuitinho faz ela andar>driver / pra um lado só, de novo.>driver
I6 .25 Porque *LED* só gosta de corrente contínua.>leds
I7 .25 E agora vem a parte mais bonita:>mascote / o LED é o painel solar ao *contrário*!>contrario
I8 .3 No painel, a luz arranca o elétron.>contrario / No LED, o elétron cai...>contrario / e *devolve* a luz!>contrario
I9 .3 Ela nasce azul,>azul / passa por uma capa *amarela*,>amarela / e sai branquinha.>branca
I10 .9 E pronto: o sol da manhã>casa / acendeu a sua *noite*!>lampada
J1 .25 Mas quanto tempo dura?>bateria / Na conta, dez quilowatts-hora>bateria / dão pra uma lâmpada de nove watts>lampada / por mais de um *mês*!>mes
J2 .2 Na vida real é menos,>inversor / porque o próprio inversor também *gasta*.>inversor
J3 .25 Já um *chuveiro* elétrico>chuveiro / acaba com ela em menos de duas horas.>esvazia
J4 .3 Por isso, no apagão,>casa / a gente escolhe o que fica ligado.>casa
Q1 .3 E você: se a sua rua apagasse hoje à noite,>mascote / o que não podia faltar na sua casa?>casa / *Conta* aí nos comentários!>mascote
'''
falas = []
for l in TEXTO.strip().splitlines():
    i, pausa, resto = l.split(' ', 2)
    ped = []
    for p in resto.split(' / '):
        t, n = p.rsplit('>', 1); ped.append(f'{t.strip()}|{n.strip()}')
    falas.append({'id': i, 'pausa': float(pausa), 'pedacos': ped})
r = {
 'titulo': 'Do Sol até a lâmpada: a energia solar com bateria de lítio, passo a passo',
 'pergunta_mae': 'Como é que o sol da manhã acende uma lâmpada de LED de noite?',
 'fontes': [
  'Célula de silício: camada fina com fósforo sobre camada com boro, campo na junção, 0,5 a 0,6 V por célula: Florida Solar Energy Center (https://energyresearch.ucf.edu/?p=2780). 72 células em série x 0,5 V = 36 V (conta própria).',
  'Cristal puxado do silício derretido (Czochralski), fatias cortadas com fio de diamante, película antirreflexo, contatos de prata e fitas de cobre: Departamento de Energia dos EUA (https://www.energy.gov/eere/solar/solar-manufacturing-basics).',
  'Fatia de silício com cerca de 160 micrômetros: MIT Climate (https://climate.mit.edu/posts/cheaper-solar-cells-thinner-really-better). Cartão de banco: 0,76 mm (ISO/IEC 7810); 0,76 / 0,16 = 4,75, dito como "umas cinco" (conta própria).',
  'Ponto de fusão do silício: 1.414 °C. Distância Terra-Sol: 149,6 milhões de km; a luz leva 499 s (8 min 19 s). Sol forte: 1.000 W/m², a condição padrão de teste dos módulos. Valores de tabela.',
  'Eficiência típica dos módulos: cerca de 20% (Universidade de Michigan, https://css.umich.edu/factsheets/photovoltaic-energy-factsheet) e acima de 22% nos melhores comerciais (Fraunhofer ISE, Photovoltaics Report). Dito como "de cada cinco partes, mais ou menos uma".',
  'Orientação: no Hemisfério Sul a regra geral é voltar para o norte, mas há uma faixa larga com pouca perda (Canal Solar, https://canalsolar.com.br/os-modulos-fv-devem-ser-orientados-sempre-para-o-norte/). Por isso "de preferência" e "na maior parte do Brasil".',
  'O módulo perde potência com o calor acima de 25 °C (Canal Solar, https://canalsolar.com.br/frente-fria-temperaturas-baixas-prejudicam-paineis-solares/) e continua gerando, menos, com nuvens (Intelbras, https://www.intelbras.com/pt-br/blog/energia-solar-na-chuva).',
  'Inversor híbrido: primeiro o consumo da casa, depois a bateria e por fim a rede (Canal Solar, https://canalsolar.com.br/inversores-hibridos-solucoes-inteligentes-mercado-solar/). Créditos: Lei 14.300/2022.',
  'Bateria de fosfato de ferro-lítio: íons vão do catodo para o grafite na carga e voltam na descarga; BMS vigia as células; milhares de ciclos (https://www.solar-electric.com/learning-center/batteries-and-charging/lithium-battery-technology.html). 16 células de 3,2 V = 51,2 V (conta própria).',
  'Proteção contra ilhamento, para não energizar a rede com gente trabalhando nela: NREL (https://www.nrel.gov/docs/fy22osti/77782.pdf).',
  'Duração (conta própria): 10 kWh x 0,8 útil / 9 W = 889 h = 37 dias, só com a lâmpada e sem contar o consumo do próprio inversor, que o vídeo avisa que existe; 10 kWh / 5,5 kW = 1,8 h. Chuveiro de 5.500 W: https://idec.org.br/node/31157',
  'Frequência da rede brasileira: 60 Hz (ANEEL, PRODIST Módulo 8; valor de tabela, página não aberta nesta pesquisa).',
  'LED: o elétron cai de nível e solta luz; o branco é um chip azul com fósforo amarelo (as mesmas fontes do vídeo da lâmpada de LED).',
 ],
 'voz_guia': {'mac': 'Luciana', 'taxa': 190},
 'voz_final': {'id': 'hzcQtaL2e6Qrqg03np6e', 'modelo': 'eleven_v4'},
 'falas': falas,
}
json.dump(r, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
limpo = lambda f: ' '.join(p.split('|')[0].replace('*', '') for p in f['pedacos'])
pal = sum(len(limpo(f).split()) for f in falas); txt = '\n\n'.join(limpo(f) for f in falas)
print(len(falas), 'falas', pal, 'palavras', len(txt), 'caracteres; ~%.0f s de fala + %.0f s de pausas' % (pal / 146 * 50.8, sum(f['pausa'] for f in falas)))
# os blocos para a voz (um por grupo de capítulos), um arquivo por bloco
for n, letras in enumerate(['AB', 'CD', 'EF', 'GH', 'IJQ'], 1):
    b = '\n\n'.join(limpo(f) for f in falas if f['id'][0] in letras); open(os.path.join(AQUI, f'voz_lotus/bloco{n}.txt'), 'w').write(b); print('bloco', n, letras, len(b))
