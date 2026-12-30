# Conferência: Como os fogos de artifício fazem cores e desenhos

Análise de 1110 quadros a 24 qps (46.3 s).

## Frase → imagem

| fala | pedaço | pede | visto | |
|---|---|---|---|---|
| A1.1 | Um fogo de artifício | capsula | capsula 100% | ok |
| A1.2 | não explode de qualquer jeito: | capsula | capsula 100% | ok |
| A2.1 | tem um desenho escondido | capsula | capsula 100% | ok |
| A2.2 | lá dentro. | capsula | capsula 100% | ok |
| B1.1 | Abre a cápsula e olha: | coracao | coracao 100% | ok |
| B1.2 | um monte de bolinhas de pólvora, | coracao | coracao 100% | ok |
| B1.3 | já arrumadas em forma de coração. | coracao | coracao 100% | ok |
| B2.1 | O desenho que tá aqui | coracao | coracao 100% | ok |
| B2.2 | é o que abre no céu. | fogo | fogo 100% | ok |
| C1.1 | Pra subir, ela entra num tubo. | tubo | tubo 100% | ok |
| C1.2 | A carga de baixo explode | carga | carga 100% | ok |
| C1.3 | e cospe a cápsula lá pra cima. | capsula | capsula 80% | ok |
| C2.1 | Esse mesmo fogo acende | pavio | pavio 100% | ok |
| C2.2 | um pavio lento. | pavio | pavio 100% | ok |
| C2.3 | Ele vai queimando enquanto ela sobe, | pavio | pavio 100% | ok |
| C2.4 | e só chega no meio lá no alto. | pavio | pavio 100% | ok |
| C3.1 | Aí... | pavio | pavio 100% | ok |
| C3.2 | bum! | fogo | fogo 100% | ok |
| C3.3 | As bolinhas voam todas juntas, | fogo | fogo 100% | ok |
| C3.4 | e o coração cresce inteiro. | fogo | fogo 100% | ok |
| D1.1 | E a cor? | metais | metais 100% | ok |
| D1.2 | É metal esquentando! | metais | metais 100% | ok |
| D2.1 | Cobre dá azul. | cobre | cobre 100% | ok |
| D2.2 | Estrôncio, vermelho. | estroncio | estroncio 100% | ok |
| D2.3 | Sódio, amarelo. | sodio | sodio 100% | ok |
| D2.4 | E bário, verde. | bario | bario 100% | ok |
| D3.1 | E o azul é o mais difícil de fazer! | cobre | cobre 100% | ok |
| Q1.1 | Qual cor de fogo você acha | cores | cores 100% | ok |
| Q1.2 | mais bonita? | cores | cores 100% | ok |
| Q1.3 | Comenta aí! | cores | cores 100% | ok |

## Planos

| plano | de | dura | novo | herói | |
|---|---|---|---|---|---|
| p01 | 0.00 | 3.50 | o coração no céu e a cápsula fechada | capsula 20% da altura | ok |
| p02 | 3.50 | 2.13 | uma fresta: tem alguma coisa lá dentro | capsula 22% da altura | ok |
| p03 | 5.63 | 1.79 | a cápsula aberta: um coração | coracao 22% da altura | ok |
| p04 | 7.42 | 1.96 | as bolinhas de perto | coracao 46% da altura | herói cortado pela borda |
| p05 | 9.38 | 1.92 | arrumadas em forma de coração | coracao 39% da altura | ok |
| p06 | 11.29 | 2.58 | o mesmo desenho abre no céu | coracao 24% da altura | ok |
| p07 | 13.88 | 2.38 | a cápsula entra no tubo | tubo 25% da altura | ok |
| p08 | 16.25 | 1.58 | a carga de baixo | carga 15% da altura | ok |
| p09 | 17.83 | 2.13 | a cápsula sai voando | tubo 21% da altura | herói fora da janela (entre 12% e 60% da altura) |
| p10 | 19.96 | 2.96 | a subida e o pavio acendendo | pavio 9% da altura | ok |
| p11 | 22.92 | 1.83 | o pavio queimando de perto | pavio 17% da altura | ok |
| p12 | 24.75 | 2.13 | o fogo chegando lá no alto | pavio 10% da altura | ok |
| p13 | 26.88 | 0.88 | o fogo chega no meio | capsula 39% da altura | ok |
| p14 | 27.75 | 2.71 | bum: o coração cresce | fogo 34% da altura | ok |
| p15 | 30.46 | 1.88 | a turma olhando o coração inteiro | fogo 27% da altura | herói cortado pela borda |
| p16 | 32.33 | 2.50 | os quatro metais na bancada | metais 28% da altura | ok |
| p17 | 34.83 | 6.13 | cada metal dá uma cor | metais 30% da altura | ok |
| p18 | 40.96 | 2.42 | o azul é o mais difícil | cobre 10% da altura | ok |
| p19 | 43.38 | 2.88 | as quatro cores e a turma | cores 26% da altura | ok |

## Resultado

**Nenhum alerta.**


22 aviso(s) (confira no quadro):

- p04 (7.4 s): herói cortado pela borda
- p09 (17.8 s): herói fora da janela (entre 12% e 60% da altura)
- p15 (30.5 s): herói cortado pela borda
- p01: a faixa da legenda fica clara por 3.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p02: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p03: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p04: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p05: a faixa da legenda fica clara por 1.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p06: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p07: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p08: a faixa da legenda fica clara por 1.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p09: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p10: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p11: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p12: a faixa da legenda fica clara por 0.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p14: a faixa da legenda fica clara por 2.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p15: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p16: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p17: a faixa da legenda fica clara por 5.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p18: a faixa da legenda fica clara por 2.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p19: a faixa da legenda fica clara por 2.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- composição: B:texto sobre o heroi em 1.9 s

Folha de contato (1 quadro por segundo): `saida/folha.jpg`
