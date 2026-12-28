# Procurei e Achei Game

O jogo se chamava Vila Coral. A pasta, o endereço e o progresso guardado continuam com `vila-coral`, para o link e o progresso antigos valerem. No jogo, Vila Coral é o nome da cidade.

Jogo 3D de mundo aberto no navegador, feito com os modelos 3D da Vila Coral. Sem violência e sem nada para instalar.

## Jogar

- Abra `PROCUREI-E-ACHEI-GAME.html` com dois cliques. O arquivo tem tudo dentro (cerca de 12 MB) e funciona sem internet.
- O jogo pergunta em qual aparelho você está: celular, tablet ou computador.
- O progresso fica salvo no próprio navegador.

## O que tem na ilha

- Cidade com praça, praia e porto, fazenda, reserva, lago com cachoeira, morro com mirante, ponte e a ilha do aeroporto.
- 13 missões, 40 estrelas escondidas e um álbum de 30 bichos.
- 31 personagens: quem conversa com você entra na mochila, e aí dá para jogar com essa pessoa.
- 19 tipos de veículos e montarias: carros, caminhões, ônibus, moto, bicicleta, trator, barcos, helicóptero, avião, cavalo e elefante.
- Trânsito, moradores nas calçadas, dia e noite.
- Calçada em todas as ruas e estradas, e 480 vagas de estacionamento na cidade.
- 22 lojas para entrar, de 7 tipos: mercado, restaurante, roupas, móveis, eletrônicos, bichos e carros.
- 12 casas à venda, de 200 a 1600 moedas. Na sua casa dá para dormir, trocar de roupa e usar os móveis comprados; cada casa rende aluguel por dia.

## Compras

| Onde | O que muda no jogo |
|---|---|
| Mercado Coral, Restaurante | comida dá energia: correr mais e pular mais alto por um tempo |
| Moda Coral | roupas para o personagem de camisa azul |
| Casa Bonita, Vila Eletro | móveis e aparelhos aparecem em todas as suas casas |
| Amigo Pet | o bicho adotado anda com você |
| Auto Coral | carros para a garagem, pintura e motor turbo |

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
| `src/mapa.js`, `src/povoa.js` | relevo, ruas e o que existe em cada lugar |
| `src/cenario.js` | chão, ruas, mar, céu e as cópias dos modelos |
| `src/jogador.js`, `src/frota.js`, `src/camera.js` | jogador, veículos e câmera |
| `src/vida.js`, `src/gente.js` | trânsito, moradores e bichos; quem dirigia desce quando o veículo é emprestado (`testes/emprestimo.cjs` confere) |
| `src/comercio.js`, `src/interiores.js` | lojas, preços, casas à venda, placas e o lado de dentro |
| `src/missoes.js` | as 13 missões |
| `src/tela.js`, `src/som.js`, `src/entrada.js` | interface, som e comandos |
| `ferramentas/converter.mjs` | transforma os GLB de `estudio/espaco/projetos/vila_coral_3d/Modelos` em `dados/modelos.bin` |

## Testes

```bash
bash testes/tudo.sh
```

Precisa do Playwright com o Chromium. Um robô joga as 13 missões do começo ao fim (ele é levado direto até quem dá cada missão); outro compra tudo em todas as lojas e casas; os demais procuram coisa dentro de coisa, superfície que pisca, botão em cima de botão, e conferem teclado, toque, salvar e continuar.

## Publicado no GitHub Pages

Endereço: https://g50566353-cpu.github.io/espaco-em-codigo/vila-coral/ (ramo `gh-pages`, pasta `vila-coral/`).

Para atualizar, monte a pasta em uma cópia do ramo `gh-pages` e depois faça commit e push nesse ramo:

```bash
node jogos/vila-coral/ferramentas/montar-site.cjs <cópia do gh-pages>/vila-coral
```

## Limites

- Os testes usam um navegador sem placa de vídeo. A fluidez em celulares reais ainda não foi medida; o jogo diminui a qualidade sozinho quando os quadros atrasam.
- Three.js (MIT, `lib/THREE_LICENSE`) e fflate (MIT) estão em `lib/`.
