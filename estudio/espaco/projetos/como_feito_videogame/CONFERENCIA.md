# Conferência: Como é feito um videogame

Análise de 652 quadros a 12 qps (54.3 s).

## Frase → imagem

| fala | pedaço | pede | visto | |
|---|---|---|---|---|
| A1.1 | Dentro de todo videogame | console | console 100% | ok |
| A1.2 | existe uma cidade. | cidade | cidade 77% | ok |
| A2.1 | Bora ver | mascote | mascote 100% | ok |
| A2.2 | como ela é construída? | fabrica | fabrica 80% | ok |
| B1.1 | Tudo começa | placa | placa 100% | ok |
| B1.2 | com uma placa cheia de ruas de cobre, | ruas | ruas 96% | ok |
| B1.3 | por onde passa a energia. | energia | energia 93% | ok |
| B2.1 | Uma máquina passa | rodo | rodo 100% | ok |
| B2.2 | uma pasta de metal, | pasta | pasta 100% | ok |
| B2.3 | e outra coloca as peças. | pecas | pecas 93% | ok |
| B3.1 | Tem máquina que põe | pecas | pecas 100% | ok |
| B3.2 | mais de trinta por segundo! | contador | contador 100% | ok |
| C1.1 | E aqui vai | chip | chip 100% | ok |
| C1.2 | o chefe da cidade: | chip | chip 100% | ok |
| C1.3 | o chip. | chip | chip 100% | ok |
| C2.1 | É menor que | chip | chip 100% | ok |
| C2.2 | uma moeda de um real, | moeda | moeda 100% | ok |
| C2.3 | mas tem mais de dez bilhões | chavinhas | chavinhas 91% | ok |
| C2.4 | de chavinhas. | chavinhas | chavinhas 100% | ok |
| D1.1 | Aí vai tudo | placaforno | placaforno 100% | ok |
| D1.2 | pro forno, | forno | forno 100% | ok |
| D1.3 | a uns duzentos e quarenta graus. | forno | forno 100% | ok |
| D2.1 | A pasta derrete | solda | solda 100% | ok |
| D2.2 | e gruda as peças. | solda | solda 100% | ok |
| E1.1 | Só que o chip | chipquente | chipquente 100% | ok |
| E1.2 | esquenta muito jogando. | chipquente | chipquente 100% | ok |
| E2.1 | Então ele ganha | metal | metal 14% | ALERTA |
| E2.2 | um bloco de metal | metal | metal 100% | ok |
| E2.3 | e um ventilador. | ventilador | ventilador 100% | ok |
| F1.1 | E a casca? | molde | molde 100% | ok |
| F1.2 | São bolinhas de plástico, | bolinhas | bolinhas 100% | ok |
| F1.3 | derretidas | rosca | rosca 100% | ok |
| F1.4 | e apertadas numa forma. | molde | molde 100% | ok |
| G1.1 | Numa fábrica do Japão, | robos | robos 100% | ok |
| G1.2 | trinta e dois robôs | robos | robos 100% | ok |
| G1.3 | montam um videogame | robos | robos 100% | ok |
| G1.4 | a cada trinta segundos! | robos | robos 100% | ok |
| H1.1 | Aí ligam, testam... | teste | teste 100% | ok |
| H1.2 | funcionou? | teste | teste 100% | ok |
| H1.3 | Vai pra caixa! | caixa | caixa 100% | ok |
| Q1.1 | E você: | mascote | mascote 100% | ok |
| Q1.2 | joga sozinho | sozinho | sozinho 100% | ok |
| Q1.3 | ou com os amigos? | amigos | amigos 78% | ok |

## Planos

| plano | de | dura | novo | herói | |
|---|---|---|---|---|---|
| p01 | 0.00 | 1.92 | o videogame fechado | console 29% da altura | ok |
| p02 | 1.92 | 1.42 | a tampa sobe: tem uma cidade dentro | cidade 23% da altura | ok |
| p03 | 3.33 | 0.50 | o mascote chama | mascote 31% da altura | herói cortado pela borda; herói fora da janela (entre 12% e 60% da altura) |
| p04 | 3.83 | 1.17 | a fábrica em fila | fabrica 32% da altura | herói cortado pela borda |
| p05 | 5.00 | 2.17 | a placa verde | placa 34% da altura | ok |
| p06 | 7.17 | 0.92 | as ruas de cobre se desenham | ruas 32% da altura | ok |
| p07 | 8.08 | 1.58 | a energia corre pelas ruas | energia 30% da altura | ok |
| p08 | 9.67 | 2.42 | o rodo passa a pasta | pasta 26% da altura | ok |
| p09 | 12.08 | 1.58 | a cabeça põe as peças | pecas 30% da altura | ok |
| p10 | 13.67 | 3.00 | chuva de peças | pecas 29% da altura | ok |
| p11 | 16.67 | 2.83 | o chip desce com a coroa | chip 16% da altura | ok |
| p12 | 19.50 | 1.92 | a pastilha e a moeda | moeda 23% da altura | herói cortado pela borda |
| p13 | 21.42 | 2.92 | as chavinhas na lupa | chavinhas 31% da altura | ok |
| p14 | 24.33 | 3.42 | a placa entra no forno | forno 38% da altura | herói cortado pela borda |
| p15 | 27.75 | 2.50 | a pasta derrete na lupa | solda 35% da altura | ok |
| p16 | 30.25 | 2.25 | o chip fica vermelho de quente | chipquente 17% da altura | ok |
| p17 | 32.50 | 3.00 | o bloco de metal e o ventilador | metal 18% da altura | ok |
| p18 | 35.50 | 2.58 | a máquina de plástico e a forma | molde 20% da altura | ok |
| p19 | 38.08 | 2.42 | a rosca empurra e a forma aperta | rosca 18% da altura | ok |
| p20 | 40.50 | 3.50 | duas fileiras de robôs | robos 27% da altura | ok |
| p21 | 44.00 | 1.92 | um videogame a cada trinta segundos | robos 27% da altura | ok |
| p22 | 45.92 | 2.83 | ligam e testam | teste 26% da altura | ok |
| p23 | 48.75 | 1.00 | vai pra caixa | caixa 21% da altura | ok |
| p24 | 49.75 | 1.83 | o mascote joga no sofá | mascote 23% da altura | ok |
| p25 | 51.58 | 2.75 | os amigos aparecem | amigos 41% da altura | ok |

## Resultado

**1 alerta(s)** (corrija antes de mostrar):

- E2.1 "Então ele ganha": pede "metal" e a tela mostra só 14% do tempo

32 aviso(s) (confira no quadro):

- p03 (3.3 s): herói cortado pela borda
- p03 (3.3 s): herói fora da janela (entre 12% e 60% da altura)
- p04 (3.8 s): herói cortado pela borda
- p12 (19.5 s): herói cortado pela borda
- p14 (24.3 s): herói cortado pela borda
- p08: a tela quase não muda em relação ao p07 (diferença 9.6%, 19% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p11: a tela quase não muda em relação ao p10 (diferença 9.7%, 19% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p01: a faixa da legenda fica clara por 1.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p02: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p03: a faixa da legenda fica clara por 0.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p04: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p05: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p06: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p07: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p08: a faixa da legenda fica clara por 2.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p09: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p10: a faixa da legenda fica clara por 2.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p11: a faixa da legenda fica clara por 2.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p12: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p13: a faixa da legenda fica clara por 2.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p14: a faixa da legenda fica clara por 3.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p15: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p16: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p17: a faixa da legenda fica clara por 2.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p18: a faixa da legenda fica clara por 2.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p19: a faixa da legenda fica clara por 2.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p20: a faixa da legenda fica clara por 3.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p21: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p22: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p23: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p24: a faixa da legenda fica clara por 1.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p25: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true

Folha de contato (1 quadro por segundo): `saida/folha.jpg`
