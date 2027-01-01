# Procurei e Achei Game

O jogo se chamava Vila Coral. A pasta, o endereço e o progresso guardado continuam com `vila-coral`, para o link e o progresso antigos valerem. No jogo, Vila Coral é o nome da cidade.

Jogo 3D de mundo aberto no navegador, feito com os modelos 3D da Vila Coral. Sem violência e sem nada para instalar.

## Jogar

- Abra `PROCUREI-E-ACHEI-GAME.html` com dois cliques. O arquivo tem tudo dentro (cerca de 12 MB) e funciona sem internet.
- O jogo pergunta em qual aparelho você está: celular, tablet ou computador.
- O progresso fica salvo no próprio navegador.

## O que tem na ilha

- Ilha de cerca de 1,5 km por 1,4 km: cidade com praça, praia e porto, fazenda, haras, serra com mirante, ponte e a ilha do aeroporto.
- 7 biomas com bichos, plantas e marcos próprios: Savana, Terra Gelada, Mata dos Pinheiros, Selva, Bambuzal, Terra dos Coalas e Pantanal, mais o recife no mar. A Estrada dos Biomas passa por eles.
- 14 missões, 74 estrelas escondidas e um álbum de 35 bichos.
- Mar para explorar: mergulho com um minuto de fôlego (X desce, Espaço sobe), submarino, naufrágio, cidade submersa, recifes, 12 baús, 3 ilhas com píer e 13 lugares para descobrir. Quem fica sem ar só sobe; ninguém se machuca.
- Corpo de bombeiros com caminhão, mangueira e chamados pelo rádio. Moradores com rotina, que entram nas lojas, trabalham e levam a pessoa até um lugar. Além dos 31 personagens, 62 moradores com nome e visual próprios: até 54 na rua no computador e 28 no celular.
- 31 personagens: quem conversa com você entra na mochila, e aí dá para jogar com essa pessoa.
- 21 tipos de veículos e montarias: carros, caminhões, caminhão de bombeiros, ônibus, moto, bicicleta, trator, lancha, pesqueiro, veleiro, moto aquática, submarino, helicóptero, avião, cavalo e elefante.
- Trânsito, moradores nas calçadas, dia e noite.
- Luz que muda com a hora: sol baixo e céu rosado no fim da tarde; à noite, postes, janelas, faróis e lanternas acesos.
- Sons do lugar: passarinhos de dia, grilos e sapos à noite, gaivotas na praia, a voz de cada bicho por perto, a fonte da praça, os carros que passam e um passo diferente em rua, grama, areia, neve e madeira.
- Calçada, linhas e postes de luz em todas as ruas e estradas, e 480 vagas de estacionamento na cidade.
- 23 lojas para entrar, de 9 tipos: mercado, restaurante, roupas, móveis, eletrônicos, bichos, imobiliária, concessionária e haras. Os produtos ficam nas paredes e o meio da loja é livre para andar.
- 12 casas à venda, de 200 a 1600 moedas. Na sua casa dá para dormir, trocar de roupa e usar os móveis comprados; cada casa rende aluguel por dia.

## Compras

| Onde | O que muda no jogo |
|---|---|
| Mercado Coral, Restaurante | comida dá energia: correr mais e pular mais alto por um tempo |
| Moda Coral | roupas para o personagem de camisa azul |
| Casa Bonita, Vila Eletro | móveis e aparelhos aparecem em todas as suas casas |
| Amigo Pet | o bicho adotado anda com você |
| Lar Coral (imobiliária, perto da praça) | as 12 casas, em maquetes |
| Auto Coral (concessionária) | moto, caminhonete, van, esportivo, viatura e helicóptero, além de pintura e motor turbo |
| Haras Coral (na estrada, a leste) | cavalo e elefante |

A mochila não vende nada: ela chama os veículos que já são seus e marca o caminho da loja para os que faltam.

As lojas e as casas aparecem no mapa como casinhas coloridas: amarelo é casa à venda, verde é casa sua. Durante uma missão as portas ficam fechadas.

## Comandos no computador

| Tecla | O que faz |
|---|---|
| W A S D | andar, dirigir e pilotar |
| Mouse | olhar em volta |
| Shift | correr, turbo |
| Espaço | pular, frear, subir (no ar) |
| X | descer (no ar) |
| E | falar, entrar, sair, comprar, fazer carinho |
| G, H | acenar, buzina |
| M, C, Esc | mapa, mochila, pausa |

No celular há uma alavanca à esquerda, botões à direita, e arrastar a tela olha em volta.

## Mexer no código

```bash
npm run dev
```

Abre em `http://localhost:3000` e recarrega quando um arquivo muda. Depois de mudar algo, gere o arquivo único:

```bash
npm run montar
```

| Pasta | O que tem |
|---|---|
| `src/mapa.js`, `src/povoa.js` | relevo, lagos, biomas e o que existe em cada lugar |
| `src/vias.js` | todas as ruas e estradas: traçado, curvas, linhas, guias e calçadas |
| `src/pecas.js` | modelos feitos em código: plantas dos biomas, postes e placas |
| `src/barcos.js` | os cinco barcos, com casco por seções |
| `src/aeronaves.js` | o avião de duas hélices e o helicóptero, que entram no lugar dos modelos 91 e 92 do pacote |
| `src/marinhos.js` | modelos do mar: corais, naufrágio, ruínas, baú, farol e bichos marinhos |
| `src/recifes.js` | onde fica cada coisa do mar e das ilhas (baús e lugares são salvos pela posição e pelo id: só acrescente no fim) |
| `src/mar.js` | o mergulho por dentro: neblina, luz, cardumes, fôlego, baús e descobertas |
| `src/povo.js` | os 62 moradores extras: corpo, nome e cores de cada um |
| `src/moradores.js` | portas, bancos, turmas de trabalho e falas dos moradores |
| `src/bombeiros.js` | caminhão, fogo e chamados |
| `src/rural.js` | plantações, haras, pomar e estufa |
| `src/cenario.js` | chão, ruas, mar, céu, postes, faróis e as cópias dos modelos |
| `src/modelos.js` | abre o pacote e guarda o material único: reflexo do céu no vidro, contorno, luz dos postes perto e do farol |
| `src/ambiente.js` | os sons em volta: bichos, natureza, trânsito, aeronaves e passos |
| `src/jogador.js`, `src/frota.js`, `src/camera.js` | jogador, veículos e câmera |
| `src/vida.js`, `src/gente.js` | trânsito, moradores e bichos; quem dirigia desce quando o veículo é emprestado (`testes/emprestimo.cjs` confere) |
| `src/comercio.js`, `src/interiores.js` | lojas, preços, casas à venda, placas e o lado de dentro |
| `src/missoes.js` | as 14 missões |
| `src/tela.js`, `src/som.js`, `src/entrada.js` | interface, som e comandos |
| `ferramentas/converter.mjs` | transforma os GLB de `estudio/espaco/projetos/vila_coral_3d/Modelos` em `dados/modelos.bin` |

## Testes

```bash
bash testes/tudo.sh
```

Precisa do Playwright com o Chromium. Um robô joga as 14 missões do começo ao fim (ele é levado direto até quem dá cada missão); outro compra tudo em todas as lojas; os demais procuram coisa dentro de coisa, superfície que pisca, botão em cima de botão, e conferem teclado, toque, salvar e continuar.

`node testes/sons.cjs` grava o som do jogo sem tocar e mede o volume em nove situações (os arquivos ficam na pasta `PASTA`, para ouvir). `node testes/pisca-luz.cjs` confere que nada pisca enquanto o sol anda e os postes acendem.

## Publicado no GitHub Pages

Endereço: https://g50566353-cpu.github.io/espaco-em-codigo/vila-coral/ (ramo `gh-pages`, pasta `vila-coral/`).

Para atualizar, monte a pasta em uma cópia do ramo `gh-pages` e depois faça commit e push nesse ramo:

```bash
node jogos/vila-coral/ferramentas/montar-site.cjs <cópia do gh-pages>/vila-coral
```

## Limites

- Os testes usam um navegador sem placa de vídeo. A fluidez em celulares reais ainda não foi medida; o jogo diminui a qualidade sozinho quando os quadros atrasam.

- O volume dos sons foi medido, não ouvido: a escolha final de cada som é de quem joga.

## Celular e tablet

- A luz dos postes e dos faróis é conta no material e mancha pintada no chão, e não luz da cena: acender não refaz nada. No celular contam os 2 postes mais perto, sem contorno nem reflexo do céu; no computador, os 8.

- A qualidade automática (`src/ritmo.js`) mede o tempo entre quadros, ignora engasgos soltos e lembra o nível que o aparelho aguentou. Se baixar a qualidade não adianta (modo de pouca energia, 30 quadros por segundo), ela volta ao que era.
- Tela de 120 ou 144 por segundo desenha um quadro sim, outro não, para esquentar menos.
- Telas muito grandes, como a do iPad Pro, têm um limite de pontos desenhados.
- A sombra usa o modelo de longe. Corpo escondido não recalcula os ossos. O fundo do mar a mais de 250 m não é desenhado, porque a água ali é opaca. O céu é pintado por último, só onde nada o cobre.
- `node testes/ritmo.cjs celular 2` e `node testes/ritmo.cjs tablet 2` medem o custo por quadro sempre com a mesma gente na rua. Rode um de cada vez e compare versões na mesma máquina. `node testes/ritmo-auto.mjs` confere a qualidade automática com tempos inventados.
- Three.js (MIT, `lib/THREE_LICENSE`) e fflate (MIT) estão em `lib/`.
