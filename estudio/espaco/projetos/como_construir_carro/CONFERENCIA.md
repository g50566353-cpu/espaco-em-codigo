# Conferência: Como é construído um carro

Análise de 672 quadros a 12 qps (56.0 s).

## Frase → imagem

| fala | pedaço | pede | visto | |
|---|---|---|---|---|
| A1.1 | Como um rolo de aço | rolo | rolo 100% | ok |
| A1.2 | vira um carro? | carro | carro 100% | ok |
| A2.1 | Vem comigo | mascote | mascote 100% | ok |
| A2.2 | pela fábrica. | fabrica | fabrica 100% | ok |
| B1.1 | Primeiro, a prensa | prensa | prensa 100% | ok |
| B1.2 | esmaga a chapa | prensa, chapa | prensa 100%, chapa 100% | ok |
| B1.3 | com mil e seiscentas | prensa | prensa 100% | ok |
| B1.4 | toneladas. | prensa | prensa 100% | ok |
| B2.1 | É o peso de | milcarros | milcarros 100% | ok |
| B2.2 | mais de mil carros. | milcarros | milcarros 100% | ok |
| B3.1 | Cada batida leva | prensa | prensa 100% | ok |
| B3.2 | três segundos, | prensa | prensa 100% | ok |
| B3.3 | e sai teto, | teto | teto 100% | ok |
| B3.4 | porta | porta | porta 100% | ok |
| B3.5 | e capô. | capo | capo 100% | ok |
| C1.1 | Aí os robôs | robos | robos 100% | ok |
| C1.2 | juntam tudo, | robos, carroceria | robos 100%, carroceria 100% | ok |
| C1.3 | com quatro mil | solda, carroceria | solda 100%, carroceria 100% | ok |
| C1.4 | pontinhos de solda. | solda, carroceria | solda 100%, carroceria 100% | ok |
| C2.1 | Só que aço pelado | carroceria | carroceria 100% | ok |
| C2.2 | enferruja. | ferrugem | ferrugem 100% | ok |
| C3.1 | Então ele mergulha | carroceria, tanque | carroceria 100%, tanque 100% | ok |
| C3.2 | numa piscina de tinta, | tanque | tanque 100% | ok |
| C3.3 | e um choque elétrico | choque, tanque | choque 100%, tanque 100% | ok |
| C3.4 | gruda tudo no metal. | tinta, carroceria | tinta 100%, carroceria 100% | ok |
| D1.1 | Depois vem a cor, | cor, carroceria | cor 85%, carroceria 100% | ok |
| D1.2 | e um forno a | forno | forno 100% | ok |
| D1.3 | cento e cinquenta graus. | forno | forno 100% | ok |
| D2.1 | Agora, a parte estranha: | carroceria | carroceria 100% | ok |
| D2.2 | eles arrancam | portas, carroceria | portas 67%, carroceria 100% | ok |
| D2.3 | as portas! | portas | portas 100% | ok |
| D3.1 | É pro pessoal entrar | pessoal | pessoal 100% | ok |
| D3.2 | e montar os bancos. | bancos | bancos 100% | ok |
| E1.1 | O motor entra | motor | motor 100% | ok |
| E1.2 | por baixo. | motor | motor 100% | ok |
| E1.3 | A fábrica chama isso | motor | motor 100% | ok |
| E1.4 | de casamento. | casamento | casamento 100% | ok |
| E2.1 | Vêm as rodas, | rodas | rodas 100% | ok |
| E2.2 | as portas voltam, | portas | portas 100% | ok |
| E2.3 | e uma chuva forte | chuva, carro | chuva 100%, carro 100% | ok |
| E2.4 | mostra se entra água. | chuva, carro | chuva 100%, carro 100% | ok |
| F1.1 | Aí alguém gira | chave | chave 100% | ok |
| F1.2 | a chave, | chave | chave 100% | ok |
| F1.3 | e ele liga | farol, carro | farol 100%, carro 100% | ok |
| F1.4 | pela primeira vez. | farol, carro | farol 100%, carro 100% | ok |
| F2.1 | E atrás dele | fila | fila 100% | ok |
| F2.2 | já vem outro: | fila | fila 100% | ok |
| F2.3 | é um por minuto! | fila, relogio | fila 100%, relogio 100% | ok |
| Q1.1 | E você: | mascote | mascote 100% | ok |
| Q1.2 | ia no volante | volante | volante 100% | ok |
| Q1.3 | ou de carona? | carona | carona 100% | ok |
| Q1.4 | Comenta aí. | mascote | mascote 100% | ok |

## Planos

| plano | de | dura | novo | herói | |
|---|---|---|---|---|---|
| p01 | 0.00 | 1.58 | o rolo de aço, com o mascote | rolo 15% da altura | herói cortado pela borda |
| p02 | 1.58 | 1.08 | o carro pronto ao lado | carro 30% da altura | herói cortado pela borda |
| p03 | 2.67 | 0.58 | o mascote chama | mascote 16% da altura | ok |
| p04 | 3.25 | 1.00 | a fábrica inteira, vista da ponta | fabrica 49% da altura | herói cortado pela borda; herói fora da janela (entre 12% e 60% da altura) |
| p05 | 4.25 | 1.25 | a prensa e a chapa | prensa 35% da altura | herói cortado pela borda |
| p06 | 5.50 | 0.92 | o martelo esmaga a chapa | prensa 40% da altura | herói cortado pela borda |
| p07 | 6.42 | 2.25 | mil e seiscentas toneladas | prensa 45% da altura | herói cortado pela borda |
| p08 | 8.67 | 0.67 | os carrinhos caem | milcarros 120% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true); herói fora da janela (entre 12% e 60% da altura) |
| p09 | 9.33 | 1.50 | mais de mil: a torre | milcarros 48% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p10 | 10.83 | 2.17 | outra batida | prensa 42% da altura | herói cortado pela borda |
| p11 | 13.00 | 2.25 | saem o teto, a porta e o capô | teto 22% da altura | herói cortado pela borda; herói fora da janela (entre 12% e 60% da altura) |
| p12 | 15.25 | 0.75 | as partes se juntam | carroceria 25% da altura | ok |
| p13 | 16.00 | 0.92 | os robôs soldam | robos 38% da altura | herói cortado pela borda |
| p14 | 16.92 | 2.08 | os pontos acendem: quatro mil | solda 33% da altura | ok |
| p15 | 19.00 | 1.25 | a carroceria crua | carroceria 37% da altura | herói cortado pela borda |
| p16 | 20.25 | 0.83 | a ferrugem cresce | ferrugem 33% da altura | herói cortado pela borda |
| p17 | 21.08 | 1.00 | ele chega pendurado e desce | carroceria 30% da altura | herói cortado pela borda |
| p18 | 22.08 | 1.33 | dentro da piscina de tinta | tanque 53% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p19 | 23.42 | 1.08 | os raios | choque 49% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p20 | 24.50 | 1.50 | a tinta gruda e ele sobe | tinta 54% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p21 | 26.00 | 1.25 | a cor cobre a carroceria | cor 31% da altura | ok |
| p22 | 27.25 | 0.75 | ele entra no forno | forno 41% da altura | herói cortado pela borda |
| p23 | 28.00 | 1.50 | cento e cinquenta graus | forno 44% da altura | herói cortado pela borda |
| p24 | 29.50 | 1.67 | o carro pintado chega | carroceria 33% da altura | herói cortado pela borda |
| p25 | 31.17 | 2.00 | as portas são arrancadas | portas 31% da altura | herói cortado pela borda |
| p26 | 33.17 | 1.00 | o Léo e a Eva trazem os bancos | pessoal 45% da altura | herói cortado pela borda; herói maior que a largura (afaste a câmera ou use "macro": true) |
| p27 | 34.17 | 1.25 | os bancos entram pelos vãos | bancos 18% da altura | ok |
| p28 | 35.42 | 0.83 | o motor sobe | motor 12% da altura | ok |
| p29 | 36.25 | 0.83 | e encaixa por baixo | motor 13% da altura | ok |
| p30 | 37.08 | 1.08 | encaixado | motor 15% da altura | ok |
| p31 | 38.17 | 1.33 | as alianças e o confete | casamento 21% da altura | ok |
| p32 | 39.50 | 1.00 | as rodas encaixam | rodas 30% da altura | ok |
| p33 | 40.50 | 1.08 | as portas descem do trilho | portas 34% da altura | ok |
| p34 | 41.58 | 1.17 | a chuva; o mascote no guarda-sol | chuva 40% da altura | herói cortado pela borda |
| p35 | 42.75 | 1.50 | a água bate e escorre | chuva 44% da altura | herói cortado pela borda |
| p36 | 44.25 | 0.92 | a chave no contato | chave 19% da altura | ok |
| p37 | 45.17 | 0.67 | a chave gira | chave 20% da altura | ok |
| p38 | 45.83 | 2.17 | os faróis acendem | farol 17% da altura | herói cortado pela borda; herói fora da janela (entre 12% e 60% da altura) |
| p39 | 48.00 | 1.75 | atrás dele, outro | fila 20% da altura | herói cortado pela borda |
| p40 | 49.75 | 1.42 | um a cada volta do relógio | fila 21% da altura | ok |
| p41 | 51.17 | 0.83 | o mascote de frente | mascote 25% da altura | ok |
| p42 | 52.00 | 0.75 | o volante | volante 22% da altura | herói cortado pela borda |
| p43 | 52.75 | 1.00 | o banco do carona | carona 22% da altura | herói cortado pela borda; herói fora da janela (entre 12% e 60% da altura) |
| p44 | 53.75 | 2.25 | ele acena | mascote 28% da altura | ok |

## Resultado

**Nenhum alerta.**


90 aviso(s) (confira no quadro):

- p01 (0.0 s): herói cortado pela borda
- p02 (1.6 s): herói cortado pela borda
- p04 (3.3 s): herói cortado pela borda
- p04 (3.3 s): herói fora da janela (entre 12% e 60% da altura)
- p05 (4.3 s): herói cortado pela borda
- p06 (5.5 s): herói cortado pela borda
- p07 (6.4 s): herói cortado pela borda
- p08 (8.7 s): herói cortado pela borda
- p08 (8.7 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p08 (8.7 s): herói fora da janela (entre 12% e 60% da altura)
- p09 (9.3 s): herói cortado pela borda
- p09 (9.3 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p10 (10.8 s): herói cortado pela borda
- p11 (13.0 s): herói cortado pela borda
- p11 (13.0 s): herói fora da janela (entre 12% e 60% da altura)
- p13 (16.0 s): herói cortado pela borda
- p15 (19.0 s): herói cortado pela borda
- p16 (20.3 s): herói cortado pela borda
- p17 (21.1 s): herói cortado pela borda
- p18 (22.1 s): herói cortado pela borda
- p18 (22.1 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p19 (23.4 s): herói cortado pela borda
- p19 (23.4 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p20 (24.5 s): herói cortado pela borda
- p20 (24.5 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p22 (27.3 s): herói cortado pela borda
- p23 (28.0 s): herói cortado pela borda
- p24 (29.5 s): herói cortado pela borda
- p25 (31.2 s): herói cortado pela borda
- p26 (33.2 s): herói cortado pela borda
- p26 (33.2 s): herói maior que a largura (afaste a câmera ou use "macro": true)
- p34 (41.6 s): herói cortado pela borda
- p35 (42.8 s): herói cortado pela borda
- p38 (45.8 s): herói cortado pela borda
- p38 (45.8 s): herói fora da janela (entre 12% e 60% da altura)
- p39 (48.0 s): herói cortado pela borda
- p42 (52.0 s): herói cortado pela borda
- p43 (52.8 s): herói cortado pela borda
- p43 (52.8 s): herói fora da janela (entre 12% e 60% da altura)
- p05: a tela quase não muda em relação ao p04 (diferença 14.3%, 28% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p17: a tela quase não muda em relação ao p16 (diferença 12.0%, 23% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p21: a tela quase não muda em relação ao p20 (diferença 15.8%, 30% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p24: a tela quase não muda em relação ao p23 (diferença 15.8%, 29% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p34: a tela quase não muda em relação ao p33 (diferença 13.7%, 27% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p39: a tela quase não muda em relação ao p38 (diferença 15.3%, 29% do brilho do quadro): o corte parece o mesmo plano repetido. Mude o tamanho (ocupa ou lente), o lado do quadro (compo), o assunto ou o ângulo de verdade, ou junte os dois planos
- p01: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p02: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p03: a faixa da legenda fica clara por 0.6 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p04: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p05: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p06: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p07: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p08: a faixa da legenda fica clara por 0.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p09: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p10: a faixa da legenda fica clara por 2.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p11: a faixa da legenda fica clara por 2.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p12: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p13: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p14: a faixa da legenda fica clara por 2.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p15: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p16: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p17: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p18: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p19: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p20: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p21: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p22: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p23: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p24: a faixa da legenda fica clara por 1.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p25: a faixa da legenda fica clara por 2.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p26: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p27: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p28: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p29: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p30: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p31: a faixa da legenda fica clara por 1.3 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p32: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p33: a faixa da legenda fica clara por 1.1 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p34: a faixa da legenda fica clara por 1.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p35: a faixa da legenda fica clara por 1.5 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p36: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p37: a faixa da legenda fica clara por 0.7 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p38: a faixa da legenda fica clara por 2.2 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p39: a faixa da legenda fica clara por 1.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p40: a faixa da legenda fica clara por 1.4 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p41: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p42: a faixa da legenda fica clara por 0.8 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p43: a faixa da legenda fica clara por 1.0 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- p44: a faixa da legenda fica clara por 0.9 s (mais de 30% dos pixels claros atrás da palavra: água, anéis, um corpo brilhante); a palavra perde contraste. Mude o ângulo, tire o objeto claro de trás da palavra ou use "veu": true
- composição: B:texto sobre o heroi em 6.6 s

Folha de contato (1 quadro por segundo): `saida/folha.jpg`
