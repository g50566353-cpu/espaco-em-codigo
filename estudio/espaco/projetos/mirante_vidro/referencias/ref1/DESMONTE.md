# Desmontagem da referência (vídeo do mirante de vidro, 2 min 54 s)

Só para estudo: nada desta referência entra no vídeo novo (nem texto, nem imagem, nem som). O vídeo
novo usa o mesmo **tema** (como se faz um chão de vidro sobre um penhasco) e um formato parecido, com
roteiro, fatos escolhidos, cenas, elenco e voz nossos.

## Como foi desmontado

- Os 5.216 quadros (576×1024, 30 qps) foram extraídos um por um para estudo (fora do git, na área de
  rascunho da sessão) e lidos em folhas de contato de um quadro por segundo.
- `npm run video -- referencia` mediu os cortes, o brilho, a paleta e o volume (`REFERENCIA.md`,
  `folha_cortes.jpg`).
- A fala foi transcrita (Fish Audio, modelo flash). A transcrição fica só aqui, resumida por bloco.

## Números

| medida | valor |
|---|---|
| duração | 173,9 s (fala até ~168 s; depois a tela final da plataforma de vídeo) |
| tamanho | 576×1024 (9:16), 30 qps, 5.216 quadros |
| fala | ~560 palavras em ~168 s = 3,3 palavras por segundo, uma voz só |
| cortes | 130 (45 por minuto); plano mediano 0,6 s; 67% dos planos com até 1,8 s |
| brilho médio | 111 de 255 (dia claro, verde e terra) |
| volume | −14,3 LUFS |

## O formato

- **O dispositivo:** "você constrói a coisa". Cada bloco é um problema, a solução e o nome da peça
  ("Esse é o…", "Essa é a…"). São 10 peças nomeadas: contrapeso, tirantes, vidro temperado, vidro
  laminado, junta de dilatação, guarda-corpo, prova de carga, lotação máxima, amortecedores e, no fim,
  os detalhes (protetor de sapato, armário de celular).
- **O refrão:** quase todo bloco termina com a mesma frase de fracasso, e a tela mostra uma "foto"
  torta com o boneco caindo. O refrão é o relógio do vídeo: avisa que o próximo problema vem aí.
- **O gancho (0–5 s):** o perigo de tirar foto na beira do penhasco, mostrado com o boneco e o celular.
- **O meio:** uma corrente de "mas…" e "então…": cada solução cria o próximo problema.
- **Um mecanismo explicado de verdade (52–72 s):** o vidro temperado, com a grade de bolinhas que
  esquenta (laranja), esfria (azul) e "espreme" a casca; depois a rachadura que se espalha.
- **O fim (155–168 s):** o mirante pronto e cheio, "parabéns, você construiu", e um pedido de
  comentário com duas respostas.

## Linguagem visual

- Mundo 3D de blocos, dia claro: penhasco de terra em camadas, pinheiros, casinhas, céu azul.
- Um boneco de camisa amarela é o "você"; amigos e multidão de bonecos coloridos.
- Muitos cortes curtos (0,6 s); a câmera muda de lado e de tamanho a cada frase.
- Legenda: **uma palavra por vez**, branca com contorno, no terço de baixo.
- Nome da peça: rótulo amarelo pequeno no alto; setas e números (14 m, 600 °C, 16) entram com pop.
- Para o mecanismo do vidro, a cena troca por um fundo azul-escuro de diagrama (o único lugar fora do
  palco).

## Bloco a bloco (tempos aproximados; o que se vê)

| s | o que a fala faz | o que a tela mostra |
|---|---|---|
| 0–7 | o perigo da foto na beira | o boneco no penhasco com o celular; telas de jornal |
| 7–21 | a tábua com o amigo do outro lado; nome: contrapeso | tábua em gangorra, o chão despenca, o amigo segura |
| 21–36 | passarela de aço presa na rocha; nome: tirantes | corte do penhasco: furos fundos, barras, cimento enchendo |
| 36–52 | o chão vira vidro de janela; estoura | a grade de aço some, entra o vidro, ele estoura sob os pés |
| 52–72 | o vidro temperado: forno, jato de ar, a casca espremida | fundo azul: grade de bolinhas laranja→azul, setas, martelo |
| 72–84 | o temperado desmancha de uma vez | a rachadura se espalha pela placa inteira |
| 84–98 | camadas com plástico; nome: vidro laminado | placas empilhadas com camadas finas entre elas |
| 98–112 | aço e vidro dilatam diferente; nome: junta de dilatação | borrachinhas e uma folga amarela em volta do vidro |
| 112–122 | o passo para trás; nome: guarda-corpo | o boneco cai; depois a parede de vidro na altura do peito |
| 122–136 | gente demais; prova de carga e lotação máxima | piscinas de água sobre a passarela, ponteiro de peso; catraca com o número 16 |
| 136–152 | o balanço; nome: amortecedores | a passarela sacode como cama elástica; blocos com molas embaixo da ponta |
| 152–160 | os detalhes finais | protetor de sapato, armário de celular, criança pulando no vidro |
| 160–168 | "parabéns" e o pedido de comentário com duas respostas | a foto boa do boneco, um cartão de rede social |
| 168–174 | — | tela final da plataforma |

## O que levamos para o nosso vídeo (formato, não conteúdo)

- Problema → solução, cada solução abrindo a próxima pergunta, e um refrão que marca cada fracasso.
- Um mecanismo explicado de verdade (o vidro temperado) no meio.
- O objeto em corte (o penhasco aberto mostrando o que segura a passarela).
- Um pedido de comentário curto e pessoal no fim.

## O que fica diferente (é nosso)

- Gancho próprio: um mirante real brasileiro (a plataforma de Canela, na Serra Gaúcha, a ~360 m do rio
  e com 35 m para fora do penhasco).
- O refrão é outro: a engenheira Tainá carimba **REPROVADO** em cada tentativa, e só no fim **APROVADO**.
- Menos peças e mais tempo em cada mecanismo: a viga que tomba sem âncora, o forno de 620 °C com a casca
  em compressão (setas), a placa que vira cacos, as camadas coladas que seguram, e os amortecedores de
  massa (o mirante do Grand Canyon tem três, de 12 toneladas).
- Um palco só: o penhasco em corte, sem trocar para um fundo de diagrama.
- Elenco Vila Coral (o mascote de camisa azul, a Tainá engenheira, turistas), voz Lotus da ElevenLabs,
  legenda e cores do kit, e a duração da série (~1 min).
