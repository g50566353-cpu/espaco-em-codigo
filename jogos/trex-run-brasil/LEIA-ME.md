# T-Rex Run Brasil 🇧🇷

Corrida sem fim em pixel art. Um T-Rex verde corre pelo calçadão do Rio de Janeiro, pula coqueiros e passa pelas araras-azuis. Ao fundo aparecem o Cristo Redentor no Corcovado, o Pão de Açúcar com o bondinho, o mar e a areia.

O jogo inteiro está em um arquivo só, o `index.html`. Para jogar, abra esse arquivo no navegador do computador ou do celular. Não precisa instalar nada nem ter internet.

**Link para jogar (abre no Safari do iPhone e em qualquer navegador):** https://g50566353-cpu.github.io/espaco-em-codigo/trex-run-brasil/

**Ícone:** o jogo tem ícone próprio (o dino sobre a bandeira). No iPhone, abra o link no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início: o atalho aparece com esse ícone e o nome "T-Rex Brasil".

O link mostra a cópia deste `index.html` que está no ramo `gh-pages`, na pasta `trex-run-brasil/`. Quando o jogo mudar aqui, copie o arquivo de novo para lá.

## Como jogar

| | Computador | Celular |
|---|---|---|
| Começar | Enter, espaço ou clique em **JOGAR** | Toque em **JOGAR** |
| Pular | Espaço ou seta para cima | Toque em qualquer parte da tela |
| Pulo mais alto | Segure a tecla | Segure o dedo na tela |
| Abaixar | Segure a seta para baixo | Segure o botão ↓ (canto de baixo, à direita) |
| Descer mais rápido | Seta para baixo no ar | Botão ↓ no ar |
| Pausa | P ou Esc | Botão de pausa (no alto, à esquerda) |
| Som | M | Botão de som (no alto, à esquerda) |
| Jogar de novo | Espaço, Enter ou **JOGAR NOVAMENTE** | Toque na tela ou em **JOGAR NOVAMENTE** |

- **Coqueiros:** pule. O coqueiro alto só passa com o pulo segurado.
- **Araras:** a arara baixa você pula. Na arara do meio, abaixe ou pule. Na arara alta, fique em pé, porque se pular você bate nela.
- **Pontos:** o placar (SCORE) cresce com a distância. A cada 100 pontos toca um som e o número pisca. O recorde (HI SCORE) fica guardado no navegador, mesmo depois de fechar a página.
- **Celular:** o jogo é sempre deitado. Com o celular em pé, ele aparece de lado: vire o celular para a esquerda, com a parte de baixo para a direita. Se a rotação automática do iPhone estiver ligada, pode virar para qualquer lado. Virar o celular no meio da partida pausa o jogo; toque na tela para continuar.

## Dificuldade

A velocidade começa em 180 e sobe aos poucos até o máximo da tela (até 420 pixels por segundo). Os obstáculos novos entram aos poucos:

| Pontos | O que entra |
|---|---|
| 0 | coqueiros pequenos e médios |
| 100 | coqueiro alto |
| 250 | dois coqueiros juntos |
| 300 | araras baixas e altas |
| 450 | três coqueiros juntos |
| 600 | araras do meio (abaixar) |
| 800 | sequências curtas, um obstáculo logo depois do outro |

O espaço entre os obstáculos também diminui com os pontos, mas sempre sobra tempo para pousar e pular de novo.

## Arquivos

- `index.html`: o jogo inteiro, com HTML, CSS e JavaScript no mesmo arquivo. Os desenhos são feitos no código, pixel a pixel, num Canvas. Os sons também são gerados no código, com Web Audio.
- `game-manifest.json`: a ficha do jogo, com a tela, a paleta do dinossauro, as animações e os sons. Foi conferida com o validador da skill `game-universe-studio`.
- `LEIA-ME.md`: este texto.

## Para testar e conferir

Acrescente no fim do endereço do `index.html`:

- `?folha`: mostra todos os desenhos numa folha. Com `?folha=3`, a folha aparece ampliada 3 vezes.
- `?caixas`: mostra as caixas de colisão em vermelho.
- `?seed=7`: a sequência de obstáculos fica sempre a mesma (troque o 7 por outro número).

## O que foi testado

- **Computador (1280×720):**
  - o pulo tocado chega a 43 pixels e o segurado a 57;
  - abaixado, o dino passa sob a arara do meio; em pé, passa sob a arara alta;
  - bater encerra a partida e o recorde fica salvo;
  - o jogo recomeça sem recarregar a página;
  - roda a 60 quadros por segundo, sem erros no console.
- **iPhone 13 simulado, em pé e deitado:**
  - em pé, o jogo inteiro gira e fica deitado, do mesmo tamanho que com o celular deitado;
  - com o notch e a barra de início simulados, os botões ficam longe dos dois também com o jogo girado;
  - tocar para pular e segurar para o pulo alto;
  - o botão de abaixar, a pausa, o som e o JOGAR NOVAMENTE;
  - virar o celular no meio da partida pausa o jogo, e um toque continua;
  - o iPad em pé também gira; o computador não gira, nem com a janela mais alta que larga;
  - o giro foi conferido só no navegador simulado, não num iPhone de verdade;
  - a tela não dá zoom com toques;
  - o som destrava no primeiro toque.
  - O código também pede ao iPhone para tocar o som no modo silencioso. Isso só dá para conferir num iPhone de verdade.
- **Teclado:**
  - setas, espaço, Enter, P, Esc e M;
  - o botão Jogar escondido para leitor de tela.
  - Com a opção de reduzir movimento ligada, o jogo funciona normalmente e a batida não faz a tela tremer.
- **Um robô que joga com a física do jogo:**
  - fez 36 partidas até 3000 pontos, em 4 tamanhos de tela (computador, celular em pé, celular deitado e tela estreita);
  - em nenhuma delas apareceu uma sequência de obstáculos sem saída.

## Sobre os desenhos

Os personagens, o cenário e os sons foram criados do zero para este jogo, a partir do documento de criação. Não há nenhuma marca do Google ou do Chrome no jogo, e ele não deve ser apresentado como versão oficial de nenhum outro jogo.
