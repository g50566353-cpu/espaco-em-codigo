# Conferência: Como funciona a ponta da caneta esferográfica

Análise de 493 quadros a 12 qps (41.1 s).

## Frase → imagem

| fala | pedaço | pede | visto | |
|---|---|---|---|---|
| A1.1 | Tem uma peça menor que um milímetro | ponta | ponta 100% | ok |
| A1.2 | na ponta da sua caneta | ponta | ponta 100% | ok |
| A1.3 | que faz ela não vazar | tinta | tinta 100% | ok |
| A1.4 | no seu bolso. | bolso | bolso 100% | ok |
| B1.1 | Olha a ponta bem de perto: | bico | bico 100% | ok |
| B1.2 | uma bolinha de metal super dura, | bolinha | bolinha 95% | ok |
| B1.3 | encaixada certinho no bico, | bolinha | bolinha 100% | ok |
| B1.4 | igual um desodorante roll-on. | desodorante | desodorante 100% | ok |
| B2.1 | Parou de escrever? | papel | papel 100% | ok |
| B2.2 | A bolinha fecha o bico, | bolinha | bolinha 100% | ok |
| B2.3 | e a tinta, que é bem grossa, | tinta | tinta 100% | ok |
| B2.4 | não escorre. | tinta | tinta 100% | ok |
| C1.1 | Arrastou no papel? | papel | papel 100% | ok |
| C1.2 | Ela gira, pega a tinta por trás | bolinha | bolinha 100% | ok |
| C1.3 | e passa pro papel. | risco | risco 100% | ok |
| C1.4 | Aprovado! | risco | risco 100% | ok |
| D1.1 | Segredo um: | furo | furo 100% | ok |
| D1.2 | esse furinho minúsculo | furo | furo 100% | ok |
| D1.3 | no meio do tubo. | furo | furo 100% | ok |
| D1.4 | Ele deixa o ar entrar | ar | ar 100% | ok |
| D1.5 | e iguala a pressão. | ar | ar 100% | ok |
| D2.1 | Se tampar o furinho, | furo | furo 100% | ok |
| D2.2 | forma um vácuo, | tinta | tinta 100% | ok |
| D2.3 | a tinta trava | tinta | tinta 100% | ok |
| D2.4 | e para de descer! | tinta | tinta 100% | ok |
| E1.1 | Segredo dois: | tampa | tampa 100% | ok |
| E1.2 | o furo no topo da tampa | tampa | tampa 100% | ok |
| E1.3 | existe pra salvar vidas. | tampa | tampa 100% | ok |
| E2.1 | Se uma criança engolir a tampa | garganta | garganta 100% | ok |
| E2.2 | sem querer, | garganta | garganta 100% | ok |
| E2.3 | o ar ainda passa | ar | ar 100% | ok |
| E2.4 | por dentro dela. | ar | ar 100% | ok |
| Q1.1 | Você já sabia | mascote | mascote 100% | ok |
| Q1.2 | pra que servia o furinho | furo | furo 100% | ok |
| Q1.3 | no meio da caneta? | furo | furo 100% | ok |
| Q1.4 | Sim ou descobriu agora? | mascote | mascote 100% | ok |

## Planos

| plano | de | dura | novo | herói | |
|---|---|---|---|---|---|
| p01 | 0.00 | 2.08 | a caneta sem bolinha jorra e mancha tudo | tinta 17% da altura | ok |
| p02 | 2.08 | 2.42 | o bico está vazio | ponta 16% da altura | ok |
| p03 | 4.50 | 0.67 | a caneta no bolso, limpa | bolso 17% da altura | ok |
| p04 | 5.17 | 1.33 | a ponta ampliada e cortada | bico 22% da altura | ok |
| p05 | 6.50 | 3.58 | a bolinha de metal | bolinha 32% da altura | ok |
| p06 | 10.08 | 1.25 | igual ao roll-on | desodorante 17% da altura | herói cortado pela borda |
| p07 | 11.33 | 2.08 | a bolinha fecha o bico | bolinha 21% da altura | ok |
| p08 | 13.42 | 2.33 | a tinta grossa para | tinta 26% da altura | herói cortado pela borda |
| p09 | 15.75 | 2.75 | a bolinha encosta e gira | bolinha 21% da altura | ok |
| p10 | 18.50 | 0.92 | o risco sai no papel | risco 22% da altura | ok |
| p11 | 19.42 | 0.75 | aprovado | risco 16% da altura | ok |
| p12 | 20.17 | 0.83 | a caneta inteira e o furinho | furo 5% da altura | herói pequeno demais (menos de 6% da altura) |
| p13 | 21.00 | 2.08 | o furinho de perto | furo 6% da altura | ok |
| p14 | 23.08 | 2.17 | o ar entra pelo furo | ar 16% da altura | ok |
| p15 | 25.25 | 2.00 | o dedo tampa o furo | furo 8% da altura | ok |
| p16 | 27.25 | 1.75 | a tinta trava | tinta 28% da altura | herói cortado pela borda |
| p17 | 29.00 | 2.50 | a tampa e o furo do topo | tampa 36% da altura | herói cortado pela borda |
| p18 | 31.50 | 1.50 | salvar vidas | tampa 41% da altura | herói cortado pela borda |
| p19 | 33.00 | 2.00 | a tampa entala no caminho do ar | garganta 29% da altura | ok |
| p20 | 35.00 | 1.67 | o ar passa pelo furo | ar 22% da altura | ok |
| p21 | 36.67 | 2.92 | você já sabia? | mascote 35% da altura | herói cortado pela borda |
| p22 | 39.58 | 1.50 | sim ou descobriu agora? | mascote 40% da altura | herói cortado pela borda |

## Resultado

**Nenhum alerta.**


32 aviso(s) (confira no quadro):

- p06 (10.1 s): herói cortado pela borda
- p08 (13.4 s): herói cortado pela borda
- p12 (20.2 s): herói pequeno demais (menos de 6% da altura)
- p16 (27.3 s): herói cortado pela borda
- p17 (29.0 s): herói cortado pela borda
- p18 (31.5 s): herói cortado pela borda
- p21 (36.7 s): herói cortado pela borda
- p22 (39.6 s): herói cortado pela borda
- p05: a tela quase não muda em relação ao p04 (diferença 10.5%, 30% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p01: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p02: a faixa da legenda fica clara por 2.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p03: a faixa da legenda fica clara por 0.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p04: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p05: a faixa da legenda fica clara por 3.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p06: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p07: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p08: a faixa da legenda fica clara por 2.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p09: a faixa da legenda fica clara por 2.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p10: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p11: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p12: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p13: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p14: a faixa da legenda fica clara por 2.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p15: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p16: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p17: a faixa da legenda fica clara por 2.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p18: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p19: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p20: a faixa da legenda fica clara por 1.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p21: a faixa da legenda fica clara por 2.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p22: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- composição: B:texto sobre o heroi em 4.3 s

Folha de contato (1 quadro por segundo): `saida/folha.jpg`
