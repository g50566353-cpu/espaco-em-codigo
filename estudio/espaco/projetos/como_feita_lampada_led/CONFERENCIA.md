# Conferência: Como é feita uma lâmpada de LED

Análise de 646 quadros a 12 qps (53.8 s).

## Frase → imagem

| fala | pedaço | pede | visto | |
|---|---|---|---|---|
| A1.1 | Essa luz branca | lampada | lampada 100% | ok |
| A1.2 | de LED | lampada | lampada 100% | ok |
| A1.3 | nasceu azul! | azul | azul 100% | ok |
| A2.1 | Vem comigo | mascote | mascote 100% | ok |
| A2.2 | pela fábrica. | fabrica | fabrica 100% | ok |
| B1.1 | Eles derretem | cadinho | cadinho 100% | ok |
| B1.2 | um pó branco, | po | po 100% | ok |
| B1.3 | e dali cresce | cristal | cristal 67% | ok |
| B1.4 | um cristal: safira! | cristal | cristal 100% | ok |
| B2.1 | Fatiam que nem pão, | fatias | fatias 100% | ok |
| B2.2 | em discos fininhos. | disco | disco 87% | ok |
| B3.1 | No forno, a mil graus, | forno | forno 100% | ok |
| B3.2 | um gás vai pintando | gas | gas 100% | ok |
| B3.3 | camadas mais finas | camadas | camadas 100% | ok |
| B3.4 | que um cabelo. | cabelo | cabelo 100% | ok |
| C1.1 | De cada disco | disco | disco 100% | ok |
| C1.2 | saem milhares de pedacinhos, | chips | chips 70% | ok |
| C1.3 | menores que um grão de arroz. | arroz | arroz 100% | ok |
| C2.1 | Aí liga a energia: | chip | chip 100% | ok |
| C2.2 | os elétrons caem | eletrons | eletrons 100% | ok |
| C2.3 | em buraquinhos, | buracos | buracos 100% | ok |
| C2.4 | e cada tombo | eletrons | eletrons 100% | ok |
| C2.5 | solta luz! | luz | luz 100% | ok |
| C3.1 | Só que ela sai azul. | azul | azul 100% | ok |
| C3.2 | E foi tão difícil | azul | azul 100% | ok |
| C3.3 | que deu até Nobel! | nobel | nobel 71% | ok |
| D1.1 | Pra ficar branca, | azul | azul 100% | ok |
| D1.2 | pingam uma pasta amarela. | amarelo | amarelo 94% | ok |
| D1.3 | Azul com amarelo... | mistura | mistura 100% | ok |
| D1.4 | dá branco! | branco | branco 100% | ok |
| E1.1 | Os pontinhos vão | placa | placa 100% | ok |
| E1.2 | numa placa de metal, | placa | placa 100% | ok |
| E1.3 | que puxa o calor. | calor | calor 100% | ok |
| E2.1 | E embaixo, | circuito | circuito 100% | ok |
| E2.2 | um circuito amansa | circuito | circuito 100% | ok |
| E2.3 | a força da tomada. | tomada | tomada 100% | ok |
| F1.1 | Encaixa a rosca, | rosca | rosca 100% | ok |
| F1.2 | põe a capinha, | capa | capa 100% | ok |
| F1.3 | e no teste ela... | teste | teste 100% | ok |
| F1.4 | acende! | teste | teste 100% | ok |
| F2.1 | E gasta quatro vezes | conta | conta 100% | ok |
| F2.2 | menos energia | conta | conta 100% | ok |
| F2.3 | que a lâmpada antiga! | antiga | antiga 100% | ok |
| Q1.1 | E você: | mascote | mascote 100% | ok |
| Q1.2 | prefere luz branca | branca | branca 100% | ok |
| Q1.3 | ou amarelada? | amarelada | amarelada 100% | ok |
| Q1.4 | Comenta aí. | mascote | mascote 100% | ok |

## Planos

| plano | de | dura | novo | herói | |
|---|---|---|---|---|---|
| p01 | 0.00 | 1.67 | a lâmpada acesa | lampada 34% da altura | ok |
| p02 | 1.67 | 1.08 | por dentro é azul | azul 25% da altura | ok |
| p03 | 2.75 | 0.58 | o mascote chama | mascote 20% da altura | herói cortado pela borda |
| p04 | 3.33 | 1.08 | a fábrica em fila | fabrica 16% da altura | ok |
| p05 | 4.42 | 1.75 | o pó no fogo | cadinho 23% da altura | ok |
| p06 | 6.17 | 2.50 | o cristal cresce | cristal 9% da altura | ok |
| p07 | 8.67 | 1.33 | fatias, que nem pão | fatias 27% da altura | ok |
| p08 | 10.00 | 1.50 | um disco fininho | disco 26% da altura | ok |
| p09 | 11.50 | 1.75 | o forno | forno 33% da altura | ok |
| p10 | 13.25 | 2.08 | o gás desce | gas 20% da altura | ok |
| p11 | 15.33 | 1.08 | o fio de cabelo | cabelo 29% da altura | ok |
| p12 | 16.42 | 2.58 | o disco se parte | disco 25% da altura | ok |
| p13 | 19.00 | 1.58 | o grão de arroz | arroz 24% da altura | ok |
| p14 | 20.58 | 1.58 | os elétrons em fila | chip 33% da altura | ok |
| p15 | 22.17 | 1.92 | eles caem | eletrons 25% da altura | ok |
| p16 | 24.08 | 1.92 | cada tombo solta luz | luz 22% da altura | ok |
| p17 | 26.00 | 2.58 | a luz é azul | azul 26% da altura | ok |
| p18 | 28.58 | 1.33 | a medalha | nobel 18% da altura | ok |
| p19 | 29.92 | 1.08 | o pontinho azul | azul 16% da altura | ok |
| p20 | 31.00 | 1.67 | a pasta amarela | amarelo 14% da altura | ok |
| p21 | 32.67 | 2.08 | as duas cores se juntam | mistura 28% da altura | ok |
| p22 | 34.75 | 2.00 | os pontinhos pousam | placa 17% da altura | ok |
| p23 | 36.75 | 1.25 | o calor desce | calor 20% da altura | ok |
| p24 | 38.00 | 1.92 | a tomada e o circuito | circuito 17% da altura | ok |
| p25 | 39.92 | 1.33 | a onda calma | tomada 13% da altura | ok |
| p26 | 41.25 | 1.00 | a rosca entra | rosca 9% da altura | ok |
| p27 | 42.25 | 0.92 | a capinha | capa 18% da altura | ok |
| p28 | 43.17 | 1.33 | o teste | teste 30% da altura | ok |
| p29 | 44.50 | 0.92 | acende | teste 33% da altura | ok |
| p30 | 45.42 | 2.08 | quatro raios contra um | conta 29% da altura | ok |
| p31 | 47.50 | 1.25 | a lâmpada antiga | antiga 21% da altura | ok |
| p32 | 48.75 | 0.83 | as duas salas | mascote 16% da altura | ok |
| p33 | 49.58 | 1.08 | a luz branca | branca 19% da altura | ok |
| p34 | 50.67 | 0.92 | a luz amarelada | amarelada 19% da altura | ok |
| p35 | 51.58 | 2.25 | ele acena | mascote 17% da altura | ok |

## Resultado

**Nenhum alerta.**


46 aviso(s) (confira no quadro):

- p03 (2.8 s): herói cortado pela borda
- p07: a tela quase não muda em relação ao p06 (diferença 12.2%, 24% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p09: a tela quase não muda em relação ao p08 (diferença 13.5%, 24% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p12: a tela quase não muda em relação ao p11 (diferença 17.3%, 29% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p14: a tela quase não muda em relação ao p13 (diferença 14.7%, 27% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p19: a tela quase não muda em relação ao p18 (diferença 13.4%, 26% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p22: a tela quase não muda em relação ao p21 (diferença 15.2%, 29% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p26: a tela quase não muda em relação ao p25 (diferença 13.5%, 26% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p30: a tela quase não muda em relação ao p29 (diferença 15.4%, 27% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p32: a tela quase não muda em relação ao p31 (diferença 18.1%, 30% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p01: a faixa da legenda fica clara por 1.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p02: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p03: a faixa da legenda fica clara por 0.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p04: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p05: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p06: a faixa da legenda fica clara por 2.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p07: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p08: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p09: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p10: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p11: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p12: a faixa da legenda fica clara por 2.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p13: a faixa da legenda fica clara por 1.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p14: a faixa da legenda fica clara por 1.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p15: a faixa da legenda fica clara por 1.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p16: a faixa da legenda fica clara por 1.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p17: a faixa da legenda fica clara por 2.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p18: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p19: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p20: a faixa da legenda fica clara por 1.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p21: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p22: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p23: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p24: a faixa da legenda fica clara por 1.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p25: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p26: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p27: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p28: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p29: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p30: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p31: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p32: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p33: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p34: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p35: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- composição: B:texto sobre o heroi em 1.1 s

Folha de contato (1 quadro por segundo): `saida/folha.jpg`
