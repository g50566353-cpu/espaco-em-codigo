# Conferência: Como funciona uma fechadura comum por dentro

Análise de 1027 quadros a 24 qps (42.8 s).

## Frase → imagem

| fala | pedaço | pede | visto | |
|---|---|---|---|---|
| A1.1 | Por que a chave do vizinho | chave | chave 100% | ok |
| A1.2 | entra na sua fechadura, | chave | chave 100% | ok |
| A1.3 | mas trava e não gira | chave | chave 100% | ok |
| A1.4 | de jeito nenhum? | mascote | mascote 100% | ok |
| B1.1 | Olha ela por dentro: | fechadura | fechadura 100% | ok |
| B1.2 | um cilindro que gira, | cilindro | cilindro 100% | ok |
| B1.3 | preso por cinco pares de pininhos, | pinos | pinos 100% | ok |
| B1.4 | com molas em cima. | molas | molas 100% | ok |
| B2.1 | Essa é a linha de corte: | linha | linha 90% | ok |
| B2.2 | se um pino atravessar ela, | linha | linha 100% | ok |
| B2.3 | nada gira. | cilindro | cilindro 100% | ok |
| C1.1 | Sem chave, os pinos de cima | pinos | pinos 100% | ok |
| C1.2 | descem e atravessam a linha. | linha | linha 100% | ok |
| C2.1 | A chave do vizinho cabe no buraco, | chave | chave 100% | ok |
| C2.2 | mas os dentes são outros: | dentes | dentes 100% | ok |
| C2.3 | uns pinos sobem demais, | pinos | pinos 100% | ok |
| C2.4 | outros, de menos. | pinos | pinos 100% | ok |
| C2.5 | Travou! Reprovado! | cilindro | cilindro 100% | ok |
| D1.1 | Agora a chave certa: | chave | chave 100% | ok |
| D1.2 | cada dentinho sobe um pino | dentes | dentes 100% | ok |
| D1.3 | na altura exata. | pinos | pinos 100% | ok |
| D2.1 | Os cinco cortes formam | linha | linha 100% | ok |
| D2.2 | uma linha reta perfeita, | linha | linha 100% | ok |
| D2.3 | o cilindro gira livre | cilindro | cilindro 100% | ok |
| D2.4 | e puxa o trinco. | trinco | trinco 100% | ok |
| D2.5 | Aprovado! | trinco | trinco 100% | ok |
| E1.1 | E o mais chocante: | dentes | dentes 100% | ok |
| E1.2 | basta um dente | dentes | dentes 100% | ok |
| E1.3 | com meio milímetro de diferença | dentes | dentes 100% | ok |
| E1.4 | pra um pino só | pinos | pinos 100% | ok |
| E1.5 | travar a porta inteira! | porta | porta 100% | ok |
| Q1.1 | Você já ficou trancado | porta | porta 100% | ok |
| Q1.2 | do lado de fora de casa | porta | porta 100% | ok |
| Q1.3 | sem chave? | mascote | mascote 100% | ok |
| Q1.4 | Sim ou nunca? | mascote | mascote 100% | ok |

## Planos

| plano | de | dura | novo | herói | |
|---|---|---|---|---|---|
| p01 | 0.00 | 2.92 | a chave errada entra e trava | chave 25% da altura | ok |
| p02 | 2.92 | 1.38 | a chave força e não gira | chave 37% da altura | ok |
| p03 | 4.29 | 0.83 | a cara de quem não entende | mascote 59% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p04 | 5.13 | 2.08 | a fechadura ampliada abre | fechadura 34% da altura | ok |
| p05 | 7.21 | 3.00 | os cinco pares de pinos caem | pinos 24% da altura | ok |
| p06 | 10.21 | 1.33 | a linha de corte aparece | linha 31% da altura | herói cortado pela borda |
| p07 | 11.54 | 2.13 | um pino atravessa a linha | linha 35% da altura | ok |
| p08 | 13.67 | 3.13 | sem chave os pinos de cima caem | pinos 24% da altura | ok |
| p09 | 16.79 | 1.79 | a chave do vizinho entra | chave 14% da altura | herói cortado pela borda |
| p10 | 18.58 | 1.38 | os dentes são outros | dentes 23% da altura | ok |
| p11 | 19.96 | 2.50 | uns altos, outros baixos | pinos 32% da altura | ok |
| p12 | 22.46 | 1.21 | reprovado | cilindro 17% da altura | ok |
| p13 | 23.67 | 1.33 | a chave certa entra | chave 15% da altura | herói cortado pela borda |
| p14 | 25.00 | 2.63 | cada dentinho sobe um pino | dentes 22% da altura | ok |
| p15 | 27.63 | 2.71 | os cinco cortes em linha | linha 28% da altura | ok |
| p16 | 30.33 | 1.21 | o cilindro gira livre | cilindro 19% da altura | ok |
| p17 | 31.54 | 1.54 | o trinco corre e a porta abre | trinco 18% da altura | ok |
| p18 | 33.08 | 2.08 | de volta: um dente só | dentes 10% da altura | ok |
| p19 | 35.17 | 2.63 | meio milímetro | dentes 13% da altura | ok |
| p20 | 37.79 | 1.21 | a porta inteira travada | porta 37% da altura | herói cortado pela borda |
| p21 | 39.00 | 2.25 | trancado do lado de fora | porta 34% da altura | herói cortado pela borda |
| p22 | 41.25 | 1.54 | sim ou nunca? | mascote 34% da altura | herói cortado pela borda |

## Resultado

**Nenhum alerta.**


31 aviso(s) (confira no quadro):

- p03 (4.3 s): herói cortado pela borda
- p03 (4.3 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p06 (10.2 s): herói cortado pela borda
- p09 (16.8 s): herói cortado pela borda
- p13 (23.7 s): herói cortado pela borda
- p20 (37.8 s): herói cortado pela borda
- p21 (39.0 s): herói cortado pela borda
- p22 (41.3 s): herói cortado pela borda
- p01: a faixa da legenda fica clara por 2.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p02: a faixa da legenda fica clara por 1.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p03: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p04: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p05: a faixa da legenda fica clara por 3.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p06: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p07: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p08: a faixa da legenda fica clara por 3.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p09: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p10: a faixa da legenda fica clara por 1.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p11: a faixa da legenda fica clara por 2.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p12: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p13: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p14: a faixa da legenda fica clara por 2.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p15: a faixa da legenda fica clara por 2.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p16: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p17: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p18: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p19: a faixa da legenda fica clara por 2.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p20: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p21: a faixa da legenda fica clara por 2.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p22: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- composição: B:texto sobre o heroi em 4.6 s

Folha de contato (1 quadro por segundo): `saida/folha.jpg`
