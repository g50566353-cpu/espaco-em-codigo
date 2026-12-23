# Conferência: Como é feita uma TV

Análise de 621 quadros a 12 qps (51.8 s).

## Frase → imagem

| fala | pedaço | pede | visto | |
|---|---|---|---|---|
| A1.1 | A tela dessa TV | tv | tv 100% | ok |
| A1.2 | já foi | tv | tv 100% | ok |
| A1.3 | um monte de areia! | areia | areia 100% | ok |
| A2.1 | Vem comigo | mascote | mascote 100% | ok |
| A2.2 | pela fábrica. | fabrica | fabrica 55% | ALERTA |
| B1.1 | A areia derrete, | forno | forno 100% | ok |
| B1.2 | vira vidro líquido | vidro | vidro 92% | ok |
| B1.3 | e transborda | calha | calha 100% | ok |
| B1.4 | dos dois lados de uma calha. | calha | calha 100% | ok |
| B2.1 | Embaixo, as duas cascatas | calha | calha 100% | ok |
| B2.2 | se juntam no ar, | folha | folha 83% | ok |
| B2.3 | sem encostar em nada. | folha | folha 100% | ok |
| B3.1 | Sai uma folha | folha | folha 100% | ok |
| B3.2 | de três metros, | folha, regua | folha 100%, regua 100% | ok |
| B3.3 | que dá oito TVs. | oito | oito 75% | ok |
| C1.1 | Mas ela tem um inimigo: | folha | folha 100% | ok |
| C1.2 | o grão de poeira. | poeira | poeira 100% | ok |
| C2.1 | Um só já pode | poeira | poeira 100% | ok |
| C2.2 | estragar um pontinho da tela. | pontinho | pontinho 75% | ok |
| C3.1 | Então, pra entrar, | pessoal | pessoal 100% | ok |
| C3.2 | todo mundo toma | pessoal | pessoal 100% | ok |
| C3.3 | um banho de vento. | vento | vento 100% | ok |
| D1.1 | Num vidro, eles imprimem | vidro1 | vidro1 100% | ok |
| D1.2 | uns vinte e cinco milhões | chavinhas | chavinhas 100% | ok |
| D1.3 | de interruptores. | chavinhas | chavinhas 100% | ok |
| D2.1 | No outro, vão as cores: | vidro2 | vidro2 100% | ok |
| D2.2 | vermelho, | vermelho | vermelho 100% | ok |
| D2.3 | verde | verde | verde 100% | ok |
| D2.4 | e azul. | azul | azul 100% | ok |
| D3.1 | No meio, pingam | gotas | gotas 100% | ok |
| D3.2 | o cristal líquido, | gotas | gotas 100% | ok |
| D3.3 | que um cientista achou | cientista | cientista 100% | ok |
| D3.4 | estudando cenoura! | cenoura | cenoura 92% | ok |
| E1.1 | Fecha tudo | sanduiche | sanduiche 100% | ok |
| E1.2 | que nem sanduíche, | sanduiche | sanduiche 100% | ok |
| E1.3 | e acende uma luz atrás. | luz | luz 53% | ALERTA |
| E2.1 | Aí o cristal vira | janelinhas | janelinhas 100% | ok |
| E2.2 | uma janelinha, | janelinhas | janelinhas 100% | ok |
| E2.3 | que deixa a luz passar | janelinhas | janelinhas 100% | ok |
| E2.4 | ou não. | janelinhas | janelinhas 100% | ok |
| F1.1 | Entra a placa, | placa | placa 100% | ok |
| F1.2 | fecha a tampa, | tampa | tampa 100% | ok |
| F1.3 | e no teste ela... | tvteste | tvteste 100% | ok |
| F1.4 | liga! | tvteste | tvteste 100% | ok |
| F2.1 | Só em Manaus, | fila | fila 100% | ok |
| F2.2 | eles montam mais de | fila | fila 100% | ok |
| F2.3 | um milhão por mês! | fila | fila 100% | ok |
| Q1.1 | E você: | mascote | mascote 100% | ok |
| Q1.2 | vê TV no sofá | sofa | sofa 100% | ok |
| Q1.3 | ou na cama? | cama | cama 100% | ok |
| Q1.4 | Comenta aí. | mascote | mascote 100% | ok |

## Planos

| plano | de | dura | novo | herói | |
|---|---|---|---|---|---|
| p01 | 0.00 | 1.08 | a TV ligada | tv 23% da altura | herói cortado pela borda |
| p02 | 1.08 | 1.50 | a tela vira areia | areia 19% da altura | ok |
| p03 | 2.58 | 0.58 | o mascote chama | mascote 21% da altura | ok |
| p04 | 3.17 | 1.00 | a fábrica em fila | fabrica 59% da altura | herói fora da tela ou tapado; herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true); herói fora da janela (entre 12% e 60% da altura) |
| p05 | 4.17 | 1.08 | o forno derrete a areia | forno 23% da altura | ok |
| p06 | 5.25 | 1.00 | o vidro enche a calha | vidro 12% da altura | herói cortado pela borda; herói fora da janela (entre 12% e 60% da altura) |
| p07 | 6.25 | 2.50 | transborda dos dois lados | calha 24% da altura | herói cortado pela borda |
| p08 | 8.75 | 1.42 | as duas cascatas descem | calha 21% da altura | ok |
| p09 | 10.17 | 1.00 | viram uma folha só | folha 22% da altura | ok |
| p10 | 11.17 | 1.33 | nada encosta nela | folha 22% da altura | ok |
| p11 | 12.50 | 1.58 | a folha vira de frente | folha 32% da altura | herói cortado pela borda |
| p12 | 14.08 | 1.08 | oito telas | oito 38% da altura | ok |
| p13 | 15.17 | 1.25 | a poeira chega | poeira 12% da altura | herói fora da tela ou tapado; herói cortado pela borda; herói fora da janela (entre 12% e 60% da altura) |
| p14 | 16.42 | 1.17 | a cara dela | poeira 11% da altura | ok |
| p15 | 17.58 | 0.75 | a tela acesa | poeira 17% da altura | ok |
| p16 | 18.33 | 1.75 | o pontinho estragado | pontinho 11% da altura | ok |
| p17 | 20.08 | 2.00 | a cabine; todos de branco | pessoal 25% da altura | ok |
| p18 | 22.08 | 1.17 | o vento leva a poeira | vento 28% da altura | ok |
| p19 | 23.25 | 1.50 | a luz imprime no vidro | vidro1 32% da altura | ok |
| p20 | 24.75 | 2.58 | as chavinhas na lupa | chavinhas 31% da altura | herói cortado pela borda |
| p21 | 27.33 | 1.42 | o outro vidro | vidro2 31% da altura | ok |
| p22 | 28.75 | 1.42 | as três cores | vermelho 16% da altura | ok |
| p23 | 30.17 | 2.17 | as gotas pingam | gotas 28% da altura | ok |
| p24 | 32.33 | 1.25 | o cientista | cientista 22% da altura | ok |
| p25 | 33.58 | 1.17 | a cenoura | cenoura 22% da altura | ok |
| p26 | 34.75 | 0.58 | as camadas separadas | sanduiche 28% da altura | ok |
| p27 | 35.33 | 1.08 | as fatias apertam | sanduiche 29% da altura | ok |
| p28 | 36.42 | 1.50 | a luz acende atrás | luz 27% da altura | ok |
| p29 | 37.92 | 1.83 | a lupa mostra as janelinhas | janelinhas 33% da altura | herói cortado pela borda |
| p30 | 39.75 | 1.83 | a luz passa | janelinhas 28% da altura | ok |
| p31 | 41.58 | 0.83 | a placa entra | placa 15% da altura | herói cortado pela borda |
| p32 | 42.42 | 0.75 | a tampa fecha | tampa 30% da altura | herói cortado pela borda |
| p33 | 43.17 | 1.50 | ela gira e liga | tvteste 29% da altura | ok |
| p34 | 44.67 | 1.83 | o portão de Manaus | fila 23% da altura | herói cortado pela borda |
| p35 | 46.50 | 1.17 | filas de TVs | fila 21% da altura | herói cortado pela borda |
| p36 | 47.67 | 0.50 | o mascote na sala | mascote 19% da altura | ok |
| p37 | 48.17 | 0.67 | o sofá | sofa 17% da altura | ok |
| p38 | 48.83 | 0.67 | a cama | cama 17% da altura | herói cortado pela borda |
| p39 | 49.50 | 2.25 | ele acena | mascote 21% da altura | ok |

## Resultado

**2 alerta(s)** (corrija antes de mostrar):

- A2.2 "pela fábrica.": pede "fabrica" e a tela mostra só 55% do tempo
- E1.3 "e acende uma luz atrás.": pede "luz" e a tela mostra só 53% do tempo

59 aviso(s) (confira no quadro):

- p01 (0.0 s): herói cortado pela borda
- p04 (3.2 s): herói fora da tela ou tapado
- p04 (3.2 s): herói cortado pela borda
- p04 (3.2 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p04 (3.2 s): herói fora da janela (entre 12% e 60% da altura)
- p06 (5.3 s): herói cortado pela borda
- p06 (5.3 s): herói fora da janela (entre 12% e 60% da altura)
- p07 (6.3 s): herói cortado pela borda
- p11 (12.5 s): herói cortado pela borda
- p13 (15.2 s): herói fora da tela ou tapado
- p13 (15.2 s): herói cortado pela borda
- p13 (15.2 s): herói fora da janela (entre 12% e 60% da altura)
- p20 (24.8 s): herói cortado pela borda
- p29 (37.9 s): herói cortado pela borda
- p31 (41.6 s): herói cortado pela borda
- p32 (42.4 s): herói cortado pela borda
- p34 (44.7 s): herói cortado pela borda
- p35 (46.5 s): herói cortado pela borda
- p38 (48.8 s): herói cortado pela borda
- p17: a tela quase não muda em relação ao p16 (diferença 17.3%, 29% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p01: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p02: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p03: a faixa da legenda fica clara por 0.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p04: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p05: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p06: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p07: a faixa da legenda fica clara por 2.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p08: a faixa da legenda fica clara por 1.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p09: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p10: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p11: a faixa da legenda fica clara por 1.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p12: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p13: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p14: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p15: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p16: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p17: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p18: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p19: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p20: a faixa da legenda fica clara por 2.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p21: a faixa da legenda fica clara por 1.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p22: a faixa da legenda fica clara por 1.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p23: a faixa da legenda fica clara por 2.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p24: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p25: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p26: a faixa da legenda fica clara por 0.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p27: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p28: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p29: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p30: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p31: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p32: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p33: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p34: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p35: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p36: a faixa da legenda fica clara por 0.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p37: a faixa da legenda fica clara por 0.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p38: a faixa da legenda fica clara por 0.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p39: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true

Folha de contato (1 quadro por segundo): `saida/folha.jpg`
