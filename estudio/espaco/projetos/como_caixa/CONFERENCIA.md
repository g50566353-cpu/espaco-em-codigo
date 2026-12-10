# Conferência: Como é feita uma caixa de som

Análise de 588 quadros a 12 qps (49.0 s).

## Frase → imagem

| fala | pedaço | pede | visto | |
|---|---|---|---|---|
| A1.1 | O som de muita caixa | caixa | caixa 100% | ok |
| A1.2 | sai de um pedaço | cone | cone 100% | ok |
| A1.3 | de papel. | cone | cone 100% | ok |
| A2.1 | Como um papel, | cone | cone 100% | ok |
| A2.2 | um ímã | ima | ima 100% | ok |
| A2.3 | e um fio | bobina | bobina 100% | ok |
| A2.4 | viram música? | ondas | ondas 100% | ok |
| A2.5 | Volta a fita. | pecas | pecas 100% | ok |
| B1.1 | Começa no ímã: | ima | ima 100% | ok |
| B1.2 | um anel pesado, | ima | ima 100% | ok |
| B1.3 | com um furo no meio. | ima | ima 100% | ok |
| B2.1 | Ali entra a bobina: | bobina | bobina 93% | ok |
| B2.2 | um fio de cobre | bobina | bobina 100% | ok |
| B2.3 | enrolado num tubo. | bobina | bobina 100% | ok |
| B3.1 | Um calço deixa ela no centro, | calco, bobina | calco 100%, bobina 100% | ok |
| B3.2 | colam o cone de papel | cone | cone 100% | ok |
| B3.3 | e a borda mole, | borda | borda 100% | ok |
| B3.4 | e o calço sai. | calco | calco 100% | ok |
| C1.1 | E aí, o truque: | bobina | bobina 100% | ok |
| C1.2 | a música chega | corrente | corrente 89% | ok |
| C1.3 | como eletricidade. | corrente, bobina | corrente 100%, bobina 100% | ok |
| C2.1 | O fio vira um ímã | bobina, ima | bobina 100%, ima 100% | ok |
| C2.2 | que puxa e empurra, | setas, cone | setas 100%, cone 100% | ok |
| C2.3 | e o cone treme, | cone | cone 100% | ok |
| C2.4 | empurrando o ar. | ondas, cone | ondas 45%, cone 100% | ALERTA |
| D1.1 | Mas solto, | cone | cone 100% | ok |
| D1.2 | ele quase não tem grave. | cone | cone 100% | ok |
| D1.3 | Sabe por quê? | cone | cone 100% | ok |
| D2.1 | O ar que sai de trás | tras | tras 100% | ok |
| D2.2 | anula | tras, frente | tras 100%, frente 100% | ok |
| D2.3 | o da frente. | frente | frente 100% | ok |
| D3.1 | Por isso ele vai | caixa | caixa 80% | ok |
| D3.2 | pra dentro de uma caixa, | caixa | caixa 100% | ok |
| D3.3 | que prende o som de trás. | caixa, tras | caixa 100%, tras 94% | ok |
| D4.1 | E o furo? | furo | furo 86% | ok |
| D4.2 | Ele vira o som de trás | furo, tras | furo 54%, tras 100% | ALERTA |
| D4.3 | e reforça o grave. | furo, frente | furo 50%, frente 100% | ALERTA |
| E1.1 | Em cima, o tweeter, | tweeter | tweeter 86% | ok |
| E1.2 | que treme até vinte mil | tweeter | tweeter 100% | ok |
| E1.3 | vezes por segundo, | tweeter | tweeter 100% | ok |
| E1.4 | faz os agudos. | tweeter | tweeter 100% | ok |
| E2.1 | E essa ideia | cone | cone 100% | ok |
| E2.2 | do cone de papel | cone | cone 100% | ok |
| E2.3 | tem cem anos. | ano, cone | ano 100%, cone 100% | ok |
| Q1.1 | E você: | caixa | caixa 100% | ok |
| Q1.2 | mais grave | grave | grave 71% | ok |
| Q1.3 | ou mais agudo? | agudo | agudo 70% | ok |
| Q1.4 | Comenta aí. | caixa | caixa 100% | ok |

## Planos

| plano | de | dura | novo | herói | |
|---|---|---|---|---|---|
| p01 | 0.00 | 1.33 | a caixa de som pronta, tocando, com o lado aberto | caixa 39% da altura | ok |
| p02 | 1.33 | 2.50 | a câmera chega no lado aberto e o cone de papel acende | cone 14% da altura | ok |
| p03 | 3.83 | 0.42 | o ímã acende no fundo | ima 25% da altura | relâmpago de 0.42 s |
| p04 | 4.25 | 0.42 | a bobina de cobre acende | bobina 18% da altura | relâmpago de 0.42 s |
| p05 | 4.67 | 0.75 | as ondas azuis saem fortes pela frente | ondas 89% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true); herói fora da janela (entre 12% e 60% da altura) |
| p06 | 5.42 | 1.25 | a fita volta: a caixa se desmonta e as peças sobem | pecas 63% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p07 | 6.67 | 0.83 | o ímã desce sozinho e pousa | ima 11% da altura | ok |
| p08 | 7.50 | 2.25 | o ímã de perto: o anel com o furo no meio | ima 34% da altura | ok |
| p09 | 9.75 | 1.17 | a bobina desce para dentro do vão do ímã | bobina 23% da altura | ok |
| p10 | 10.92 | 2.08 | o fio de cobre enrolado, de perto | bobina 22% da altura | ok |
| p11 | 13.00 | 1.58 | a luva laranja (o calço) entra e centraliza a bobina | calco 41% da altura | herói cortado pela borda |
| p12 | 14.58 | 1.08 | o cone de papel desce e cola na bobina | cone 56% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p13 | 15.67 | 0.92 | a borda mole de borracha fecha o cone | borda 44% da altura | herói cortado pela borda |
| p14 | 16.58 | 1.17 | o calço sai pela frente | calco 20% da altura | herói cortado pela borda |
| p15 | 17.75 | 1.08 | os fios aparecem atrás, saindo da bobina | bobina 15% da altura | ok |
| p16 | 18.83 | 2.00 | pulsos dourados correm pelos fios até a bobina | corrente 41% da altura | herói cortado pela borda |
| p17 | 20.83 | 0.92 | a bobina acende: virou ímã | bobina 16% da altura | ok |
| p18 | 21.75 | 1.08 | a seta puxa para trás e empurra para a frente | setas 41% da altura | herói cortado pela borda |
| p19 | 22.83 | 0.92 | o cone treme | cone 51% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p20 | 23.75 | 1.25 | as ondas azuis saem empurrando o ar | ondas 57% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p21 | 25.00 | 2.00 | de lado: o alto-falante solto, ondas fracas | cone 25% da altura | herói cortado pela borda |
| p22 | 27.00 | 1.08 | atrás aparecem as ondas vermelhas | cone 23% da altura | ok |
| p23 | 28.08 | 1.00 | o som de trás, vermelho, sai pelas costas | tras 26% da altura | herói cortado pela borda |
| p24 | 29.08 | 1.33 | o vermelho dá a volta e apaga o azul num clarão | frente 34% da altura | herói cortado pela borda |
| p25 | 30.42 | 2.25 | as paredes da caixa chegam e fecham em volta | caixa 66% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p26 | 32.67 | 1.67 | lá dentro, o som de trás fica preso e apaga | caixa 41% da altura | herói cortado pela borda |
| p27 | 34.33 | 0.58 | o furo embaixo acende | furo 15% da altura | ok |
| p28 | 34.92 | 1.08 | um pulso vermelho desce, passa pelo duto e sai azul | furo 18% da altura | herói fora da tela ou tapado |
| p29 | 36.00 | 1.42 | as ondas da frente crescem: reforçou o grave | frente 64% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p30 | 37.42 | 1.17 | o tweeter desce em cima | tweeter 18% da altura | ok |
| p31 | 38.58 | 2.25 | anéis dourados finos e rápidos | tweeter 22% da altura | ok |
| p32 | 40.83 | 1.17 | o tweeter faz os agudos | tweeter 25% da altura | ok |
| p33 | 42.00 | 1.58 | o cone de papel de novo | cone 31% da altura | ok |
| p34 | 43.58 | 1.17 | o cone ganha um tom antigo e um anel dourado | ano 50% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p35 | 44.75 | 0.50 | a caixa inteira, pronta | caixa 105% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p36 | 45.25 | 0.58 | o grande solta ondas azuis largas | grave 26% da altura | ok |
| p37 | 45.83 | 0.83 | o pequeno solta anéis dourados rápidos | agudo 19% da altura | herói cortado pela borda |
| p38 | 46.67 | 2.33 | a câmera recua e segue andando, a caixa tocando | caixa 117% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |

## Resultado

**3 alerta(s)** (corrija antes de mostrar):

- C2.4 "empurrando o ar.": pede "ondas" e a tela mostra só 45% do tempo
- D4.2 "Ele vira o som de trás": pede "furo" e a tela mostra só 54% do tempo
- D4.3 "e reforça o grave.": pede "furo" e a tela mostra só 50% do tempo

44 aviso(s) (confira no quadro):

- p03 (3.8 s): relâmpago de 0.42 s
- p04 (4.3 s): relâmpago de 0.42 s
- p05 (4.7 s): herói cortado pela borda
- p05 (4.7 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p05 (4.7 s): herói fora da janela (entre 12% e 60% da altura)
- p06 (5.4 s): herói cortado pela borda
- p06 (5.4 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p11 (13.0 s): herói cortado pela borda
- p12 (14.6 s): herói cortado pela borda
- p12 (14.6 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p13 (15.7 s): herói cortado pela borda
- p14 (16.6 s): herói cortado pela borda
- p16 (18.8 s): herói cortado pela borda
- p18 (21.8 s): herói cortado pela borda
- p19 (22.8 s): herói cortado pela borda
- p19 (22.8 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p20 (23.8 s): herói cortado pela borda
- p20 (23.8 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p21 (25.0 s): herói cortado pela borda
- p23 (28.1 s): herói cortado pela borda
- p24 (29.1 s): herói cortado pela borda
- p25 (30.4 s): herói cortado pela borda
- p25 (30.4 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p26 (32.7 s): herói cortado pela borda
- p28 (34.9 s): herói fora da tela ou tapado
- p29 (36.0 s): herói cortado pela borda
- p29 (36.0 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p34 (43.6 s): herói cortado pela borda
- p34 (43.6 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p35 (44.8 s): herói cortado pela borda
- p35 (44.8 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p37 (45.8 s): herói cortado pela borda
- p38 (46.7 s): herói cortado pela borda
- p38 (46.7 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p06: a faixa da legenda fica clara por 0.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p20: a faixa da legenda fica clara por 0.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p21: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p22: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p23: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p24: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p25: a faixa da legenda fica clara por 0.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p37: a faixa da legenda fica clara por 0.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p38: a faixa da legenda fica clara por 0.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- composição: B:texto sobre o heroi em 1.4 s

Folha de contato (1 quadro por segundo): `saida/folha.jpg`
