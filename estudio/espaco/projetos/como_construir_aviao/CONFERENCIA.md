# Conferência: Como é construído um avião

Análise de 1109 quadros a 24 qps (46.2 s).

## Frase → imagem

| fala | pedaço | pede | visto | |
|---|---|---|---|---|
| A1.1 | Um avião tem mais de | aviao | aviao 100% | ok |
| A1.2 | trezentas mil peças. | pecas | pecas 84% | ok |
| A2.1 | Mas ele não nasce | galpao | galpao 100% | ok |
| A2.2 | numa fábrica só. | galpao | galpao 100% | ok |
| B1.1 | O corpo chega de trem, | trem, corpo | trem 100%, corpo 100% | ok |
| B1.2 | de uma fábrica a mais de | trem | trem 100% | ok |
| B1.3 | três mil quilômetros. | trem | trem 100% | ok |
| B2.1 | Por dentro, ganha canos | canos, corpo | canos 91%, corpo 100% | ok |
| B2.2 | e cinquenta e oito quilômetros | fios, corpo | fios 64%, corpo 100% | ok |
| B2.3 | de fio. | fios, corpo | fios 100%, corpo 100% | ok |
| C1.1 | Aí um guindaste | guindaste, corpo | guindaste 100%, corpo 100% | ok |
| C1.2 | levanta tudo, | guindaste, corpo | guindaste 100%, corpo 100% | ok |
| C1.3 | e entram as asas. | asas, corpo | asas 80%, corpo 100% | ok |
| C2.1 | A asa não é oca: | asas | asas 100% | ok |
| C2.2 | ela é o tanque | tanque, asas | tanque 100%, asas 100% | ok |
| C2.3 | de combustível. | tanque, asas | tanque 100%, asas 100% | ok |
| D1.1 | Depois vêm a cauda | cauda, aviao | cauda 79%, aviao 100% | ok |
| D1.2 | e as rodas. | rodas, aviao | rodas 92%, aviao 100% | ok |
| D2.1 | Um teste estranho: | aviao | aviao 100% | ok |
| D2.2 | enchem o avião de ar, | ar, aviao | ar 100%, aviao 100% | ok |
| D2.3 | como se voasse | ar, aviao | ar 100%, aviao 100% | ok |
| D2.4 | no dobro da altura, | ar, aviao | ar 100%, aviao 100% | ok |
| D2.5 | pra caçar vazamento. | ar, aviao | ar 100%, aviao 100% | ok |
| D3.1 | Os motores | motores, aviao | motores 100%, aviao 100% | ok |
| D3.2 | só entram no fim. | motores, aviao | motores 100%, aviao 100% | ok |
| D4.1 | Tudo isso em menos de | semanas, aviao | semanas 100%, aviao 100% | ok |
| D4.2 | duas semanas. | semanas, aviao | semanas 100%, aviao 100% | ok |
| E1.1 | Aí vem a pintura: | pintura, aviao | pintura 100%, aviao 100% | ok |
| E1.2 | uns cento e trinta quilos | tinta, aviao | tinta 100%, aviao 100% | ok |
| E1.3 | de tinta. | tinta, aviao | tinta 100%, aviao 100% | ok |
| E2.1 | E as trezentas mil peças | aviao | aviao 100% | ok |
| E2.2 | fazem o primeiro voo, | voo, aviao | voo 100%, aviao 100% | ok |
| E2.3 | um voo de teste. | voo, aviao | voo 100%, aviao 100% | ok |
| Q1.1 | E você: | mascote | mascote 100% | ok |
| Q1.2 | janela | janela | janela 100% | ok |
| Q1.3 | ou corredor? | mascote | mascote 100% | ok |
| Q1.4 | Comenta aí. | mascote | mascote 100% | ok |

## Planos

| plano | de | dura | novo | herói | |
|---|---|---|---|---|---|
| p01 | 0.00 | 1.54 | o mascote na frente do avião pronto | aviao 35% da altura | ok |
| p02 | 1.54 | 2.04 | o avião se abre em peças e rebites | pecas 41% da altura | ok |
| p03 | 3.58 | 2.04 | as peças vão embora; aparece o galpão | galpao 19% da altura | ok |
| p04 | 5.63 | 2.83 | o trem chega do horizonte com o corpo | trem 24% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true); herói fora da janela (entre 12% e 60% da altura) |
| p05 | 8.46 | 1.67 | o trem para embaixo do guindaste | trem 79% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true); herói fora da janela (entre 12% e 60% da altura) |
| p06 | 10.13 | 1.50 | o corpo fica transparente: os canos | canos 14% da altura | ok |
| p07 | 11.63 | 2.63 | os fios acendem do nariz à cauda | fios 23% da altura | ok |
| p08 | 14.25 | 0.92 | o guindaste desce e pega o corpo | guindaste 20% da altura | herói cortado pela borda |
| p09 | 15.17 | 0.92 | o corpo sobe; o trem vai embora | corpo 40% da altura | ok |
| p10 | 16.08 | 1.38 | as asas chegam dos dois lados | asas 33% da altura | herói cortado pela borda |
| p11 | 17.46 | 1.46 | a asa fica transparente | asas 25% da altura | ok |
| p12 | 18.92 | 1.83 | o tanque enche de combustível | tanque 23% da altura | ok |
| p13 | 20.75 | 1.25 | a cauda desce | cauda 21% da altura | ok |
| p14 | 22.00 | 1.17 | as rodas e o avião no chão | rodas 19% da altura | herói cortado pela borda |
| p15 | 23.17 | 1.33 | a Taina e o medidor | aviao 41% da altura | herói cortado pela borda |
| p16 | 24.50 | 1.96 | o avião incha de ar | ar 43% da altura | herói cortado pela borda |
| p17 | 26.46 | 2.54 | a agulha passa do dobro | ar 40% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p18 | 29.00 | 0.75 | o Léo traz os motores | motores 19% da altura | ok |
| p19 | 29.75 | 1.33 | o motor encaixa e a ventoinha gira | motores 16% da altura | ok |
| p20 | 31.08 | 2.63 | as lâmpadas dos dias acendem | semanas 60% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p21 | 33.71 | 1.29 | o arco de pintura passa | pintura 26% da altura | herói cortado pela borda |
| p22 | 35.00 | 2.33 | a cor fica para trás | tinta 21% da altura | herói cortado pela borda; herói fora da janela (entre 12% e 60% da altura) |
| p23 | 37.33 | 1.54 | o avião pintado, pronto | aviao 31% da altura | ok |
| p24 | 38.88 | 1.50 | ele corre para a pista | voo 32% da altura | ok |
| p25 | 40.38 | 1.29 | decola: o voo de teste | voo 32% da altura | ok |
| p26 | 41.67 | 0.75 | o mascote de frente | mascote 20% da altura | ok |
| p27 | 42.42 | 0.58 | a janela | janela 26% da altura | herói cortado pela borda |
| p28 | 43.00 | 0.88 | o corredor | mascote 18% da altura | herói cortado pela borda |
| p29 | 43.88 | 2.33 | ele acena | mascote 22% da altura | herói cortado pela borda |

## Resultado

**Nenhum alerta.**


54 aviso(s) (confira no quadro):

- p04 (5.6 s): herói cortado pela borda
- p04 (5.6 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p04 (5.6 s): herói fora da janela (entre 12% e 60% da altura)
- p05 (8.5 s): herói cortado pela borda
- p05 (8.5 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p05 (8.5 s): herói fora da janela (entre 12% e 60% da altura)
- p08 (14.3 s): herói cortado pela borda
- p10 (16.1 s): herói cortado pela borda
- p14 (22.0 s): herói cortado pela borda
- p15 (23.2 s): herói cortado pela borda
- p16 (24.5 s): herói cortado pela borda
- p17 (26.5 s): herói cortado pela borda
- p17 (26.5 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p20 (31.1 s): herói cortado pela borda
- p20 (31.1 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p21 (33.7 s): herói cortado pela borda
- p22 (35.0 s): herói cortado pela borda
- p22 (35.0 s): herói fora da janela (entre 12% e 60% da altura)
- p27 (42.4 s): herói cortado pela borda
- p28 (43.0 s): herói cortado pela borda
- p29 (43.9 s): herói cortado pela borda
- p04: a tela quase não muda em relação ao p03 (diferença 11.7%, 22% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p18: a tela quase não muda em relação ao p17 (diferença 12.3%, 24% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p26: a tela quase não muda em relação ao p25 (diferença 10.8%, 20% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p01: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p02: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p03: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p04: a faixa da legenda fica clara por 2.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p05: a faixa da legenda fica clara por 1.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p06: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p07: a faixa da legenda fica clara por 2.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p08: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p09: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p10: a faixa da legenda fica clara por 1.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p11: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p12: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p13: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p14: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p15: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p16: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p17: a faixa da legenda fica clara por 2.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p18: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p19: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p20: a faixa da legenda fica clara por 2.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p21: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p22: a faixa da legenda fica clara por 2.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p23: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p24: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p25: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p26: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p27: a faixa da legenda fica clara por 0.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p28: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p29: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- composição: B:texto sobre o heroi em 2.9 s

Folha de contato (1 quadro por segundo): `saida/folha.jpg`
