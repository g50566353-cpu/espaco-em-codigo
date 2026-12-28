# Vila Coral: a ilha aberta

Jogo 3D de mundo aberto no navegador, feito com os modelos 3D da Vila Coral. Sem violência e sem nada para instalar.

## Jogar

- Abra `VILA-CORAL.html` com dois cliques. O arquivo tem tudo dentro (cerca de 12 MB) e funciona sem internet.
- O jogo pergunta em qual aparelho você está: celular, tablet ou computador.
- O progresso fica salvo no próprio navegador.

## O que tem na ilha

- Cidade com praça, praia e porto, fazenda, reserva, lago com cachoeira, morro com mirante, ponte e a ilha do aeroporto.
- 13 missões, 40 estrelas escondidas e um álbum de 30 bichos.
- 31 personagens: quem conversa com você entra na mochila, e aí dá para jogar com essa pessoa.
- 19 tipos de veículos e montarias: carros, caminhões, ônibus, moto, bicicleta, trator, barcos, helicóptero, avião, cavalo e elefante.
- Trânsito, moradores nas calçadas, dia e noite.

## Comandos no computador

| Tecla | O que faz |
|---|---|
| W A S D | andar, dirigir e pilotar |
| Mouse | olhar em volta |
| Shift | correr, turbo |
| Espaço | pular, frear, subir (no ar) |
| X | descer (no ar) |
| E | falar, entrar, sair, fazer carinho |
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
| `src/vida.js`, `src/gente.js` | trânsito, moradores e bichos |
| `src/missoes.js` | as 13 missões |
| `src/tela.js`, `src/som.js`, `src/entrada.js` | interface, som e comandos |
| `ferramentas/converter.mjs` | transforma os GLB de `estudio/espaco/projetos/vila_coral_3d/Modelos` em `dados/modelos.bin` |

## Testes

```bash
bash testes/tudo.sh
```

Precisa do Playwright com o Chromium. Um robô joga as 13 missões do começo ao fim (ele é levado direto até quem dá cada missão); os outros testes procuram coisa dentro de coisa, superfície que pisca, botão em cima de botão, e conferem teclado, toque, salvar e continuar.

## Publicado no GitHub Pages

Endereço: https://g50566353-cpu.github.io/espaco-em-codigo/vila-coral/ (ramo `gh-pages`, pasta `vila-coral/`).

Para atualizar, monte a pasta em uma cópia do ramo `gh-pages` e depois faça commit e push nesse ramo:

```bash
node jogos/vila-coral/ferramentas/montar-site.cjs <cópia do gh-pages>/vila-coral
```

## Limites

- Os testes usam um navegador sem placa de vídeo. A fluidez em celulares reais ainda não foi medida; o jogo diminui a qualidade sozinho quando os quadros atrasam.
- Three.js (MIT, `lib/THREE_LICENSE`) e fflate (MIT) estão em `lib/`.
