# Costa Neon

Protótipo jogável de mundo aberto em 3D, no navegador. Cidade litorânea fictícia (Baía Coral) ao pôr do sol, com neon, praia, mar, ilha, trânsito, polícia e missões. Nome, mapa, carros, letreiros e músicas são originais.

## Versão 7.0 · Dia de chuva

- **Tempo.** O céu muda sozinho: limpo, nublado, chuva e tempestade. A chuva molha o asfalto, que reflete o neon, forma anéis nas poças e demora mais para secar do que para molhar. Na tempestade há trovão e um clarão lento, um por vez, sem piscar a tela.
- **Pista molhada.** O carro demora mais para frear e escorrega nas curvas, e a moto sente mais. O trânsito anda mais devagar. A velocidade máxima não muda. Parte dos pedestres abre guarda-chuva. Durante missões e trabalhos o tempo não vira.
- **C → Tempo** mostra o tempo atual e deixa travar um deles, ou voltar ao automático.
- **Continuar de onde parou.** O jogo guarda o lugar, o veículo, a hora, a vida e o colete a cada 30 segundos e ao sair. No menu, **Continuar** volta para lá e **Começar do ponto de partida** usa a casa escolhida ou a orla. Em missão, fuga, voo ou mergulho vale o último lugar seguro.
- **Fitas da Frequência 87.** São 30 fitas cor-de-rosa espalhadas pela cidade, pelos píeres e pela ilha. Cada uma vale R$ 200, com prêmio extra na 10ª, na 20ª e na 30ª. A última dobra a duração do nitro. **C → Fitas** mostra quantas faltam em cada bairro e marca a mais próxima por R$ 120.
- **Consertos.** Barcos de passeio que encostavam no píer da ilha ficavam presos ali; agora saem de ré ou são trocados. O título do menu não é mais cortado em telas de 720 pontos de altura.

Para testar esta versão: `node testes/clima.cjs clima`, `onde`, `fitas`, `barcos` e `tela`. `node testes/clima.cjs telas <pasta>` salva imagens de cada tempo.

## Versão 6.0 · Mar aberto

- **Veículos sólidos.** Quem está a pé não atravessa mais a lataria: anda em volta, sobe no capô e no teto pulando e, ao embarcar, dá a volta por fora até a porta. Veículos também não entram uns nos outros nas batidas.
- **Água.** Dá para entrar no mar andando e nadar. **X** (ou V) mergulha, **Espaço** sobe. A barra azul é o fôlego. Píeres e pedras baixas dão para subir a nado. A loja Mergulho Azul vende o cilindro, que triplica o fôlego e fica salvo.
- **Barcos.** Lancha, moto aquática e traineira ficam no píer da orla (Marina Coral) e no da ilha. Embarque com **E**. Com estrelas no mar, sai a patrulha marítima.
- **Ilha das Garças.** Fica a leste, ligada pela Ponte do Sol (avenida z = 315) ou por barco. Tem vila, morro com mirante, praia, trânsito próprio e oito lojas, com 30 na cidade toda. O ônibus do celular tem quatro paradas novas.
- **Missões.** São 23. As onze novas são regatas, volta de carro na vila, mergulho atrás de baús, resgate de banhistas, entrega pela ponte, fuga pelo mar e correio da ilha. O mapa (**M**) alterna entre a cidade e a baía, e o GPS contorna a ilha pela água quando você está de barco.
- **Dia e noite.** O ciclo dura 24 minutos. O relógio fica no canto direito da tela. À noite acendem postes, janelas, faróis e a lua.
- **Gente.** Pedestres olham para você, abrem caminho para quem corre, reclamam de esbarrão, entram em lojas, tomam banho de mar e socorrem quem caiu.
- **Avião.** Modelo novo de asa alta, com montantes, cabine com piloto, trem de pouso e hélice. Pousar na água afunda o avião.

Para testar esta versão: `node testes/mar.cjs veiculos`, `agua`, `ilha`, `gente` e `painel`. Os testes rodam sem placa de vídeo, então não medem quadros por segundo.

## Versão 5.0 · Enseada dos Ventos e Parque da Serra

- **C → Ônibus** leva ao farol da Enseada e ao campo do Parque da Serra. A cidade tem 110 quarteirões. Com a ampliação das duas extremidades da orla, a área delimitada para circular cresceu cerca de 55%.
- **C → Oficina** lista os veículos de localização conhecida. Escolha um para marcar o GPS e use E a pé ao lado dele para entrar. Pingo 1.4, Serra Alto 4x4, Flecha GT, Vereda 300 e Raio 900 R também aparecem nas ruas. As três motos servem para a etapa de motofrete da história.
- **C → Lojas** permite localizar 22 estabelecimentos abertos. Entre e use E no caixa. Nas novas padarias e hortifrutis, procure café com broa e vitamina de frutas.
- **C → Casas** mostra oito imóveis para comprar. As quatro casas novas têm escritório, estante e quarto com divisória. Você pode escolher onde começar o jogo ao recarregar.
- Frear durante a curva diminui a aderência lateral. Picapes, utilitários e motos de trilha conservam mais tração na areia. A suspensão reage a pousos e frenagens. A massa e o ponto de impacto afetam a rotação e os danos nas batidas.
- **Perseguições** dependem da linha de visão. As viaturas recebem a última posição conhecida e se dividem na busca. Fique fora de vista até que a contagem termine para perder uma estrela.

Abra `COSTA-NEON.html` para jogar offline ou rode `npm run dev` para servir o projeto. O progresso é local ao navegador e ao endereço da página. Os números de desempenho das versões anteriores não medem esta versão.

Além dos testes anteriores, `node testes/enseada.cjs` verifica as novas casas, o embarque, a aceleração e a frenagem dos cinco veículos, a visão da polícia e os produtos das lojas. O teste usa atalhos entre endereços. Os trajetos das missões são testados separadamente pelo robô.

## Versão 4.0 · Baía Coral

Abra o celular com **C**. A campanha Frequência 87 continua disponível. No modo livre, há três tipos de trabalho e quatro imóveis.

- **Casas** mostra preços, rotas e um pedido de confirmação. A compra usa primeiro a carteira e depois o banco. Uma casa comprada pode ser escolhida como ponto de partida. Use **E** em casa para descansar ou trocar de roupa. A viagem rápida segue as regras do ônibus.
- **Trabalho** oferece entregas, transporte de passageiros em veículo civil e socorro mecânico. No transporte, pare para o embarque e o desembarque. Para consertar, fique a pé junto ao veículo por quatro segundos. A polícia pode cancelar o serviço. Os contadores de trabalhos concluídos ficam no navegador.
- **M** abre o mapa das missões. As seis novas são Reta do Farol, Copa dos Ipês, Último Trem, Relíquia do Cais, Plantão Coral e Rádio nos Bairros. Nas de apoio, pare por dois segundos em cada ponto verde.
- A iluminação e os materiais continuam estilizados. A pintura dos veículos reflete uma versão simplificada dos prédios próximos. As sombras de contato e o nível de detalhe são ajustados para reduzir o custo gráfico.

Para testar a compra e o salvamento, os trabalhos e as etapas das missões, rode `node testes/bairro.cjs`. Esse teste abrevia viagens. As rotas completas das missões novas são testadas pelo robô com `missoes5`, `missoes6` e `missoes7`. Use o mesmo navegador e origem para retomar um salvamento.

## Versão 3.0 · Frequência 87

Baía Coral agora tem 70 quarteirões, a Vila do Trilho, o Jardim dos Ipês e o Aeroporto do Farol. As seis missões originais ficam disponíveis no modo livre.

- **C** abre o celular de Dani. Entre em **História** e escolha **Seguir história**. Siga o losango dourado até o Café da Lia. São sete capítulos com duas decisões finais possíveis. Pause a história no celular para jogar os desafios avulsos. Ao voltar ao jogo, retome pelo celular.
- **M** mostra as avenidas e os pontos de interesse. Marque uma das 14 lojas verdes, uma das quatro motos ou um dos dois aviões. No celular, use **Ônibus** para viajar instantaneamente entre paradas a pé e fora de perseguições.
- **E** no balcão permite falar com o contato da história, concluir uma entrega ou comprar comida e café. Segurar **G** por 2,4 segundos ativa um assalto. No toque, segure o botão do balcão. Saia da loja e perca as estrelas para receber o saque. Se for preso ou desmaiar antes, perde o saque. Cada caixa leva três minutos para reabrir.
- **W** na pista acelera e faz decolar. Mantenha a tecla até atravessar o arco da campanha. Solte para nivelar. **A/D** viram, **S** desce e **O** liga ou desliga o pouso assistido. O avião faz uma curva automática perto da borda. Pare antes de usar **E** para sair.
- **Trabalho** oferece entregas de 125 segundos. **Banco** guarda dinheiro, **Oficina** conserta veículos parados, **Câmera** permite baixar uma foto do jogo e **Rádio** troca a estação.
- O saldo, a etapa da campanha, a escolha final e as entregas concluídas ficam no navegador. As atividades temporárias e as perseguições não são mantidas ao fechar o jogo. O armazenamento depende da origem que o navegador atribui à prévia.

## Mapa e progresso

Pressione **M** ou toque no botão **Mapa** para abrir Baía Coral. O relógio da missão para durante a consulta. Selecione um desafio para ver as regras, o prêmio de referência e o caminho até o feixe de luz. Um clique na cidade cria um destino livre. A missão em andamento tem prioridade sobre o destino livre.

O conversível Brisa fica ao lado do personagem. Entre com **E** e acelere com **W** para chegar à Volta da Orla. O painel mostra a direção do próximo trecho, a distância em linha reta e o tempo até perder uma estrela fora de vista. Se falhar, o GPS volta a indicar o ponto de partida.

Ao vencer, o jogo salva o menor tempo de cada corrida e fuga ou a maior integridade do carro em cada entrega. A marca aparece no mapa. Salvamentos antigos continuam válidos no mesmo navegador e endereço. Arquivos locais e sites usam armazenamentos separados.

## Abrir

- **Mais fácil:** dê dois cliques em `COSTA-NEON.html`. É um arquivo só, funciona sem internet e sem instalar nada.
- **Para mexer no código sem instalar nada:** abra o [editor online](https://stackblitz.com/github/g50566353-cpu/espaco-em-codigo/tree/jogo-sete-sois/jogos/costa-neon?title=Costa%20Neon). O código fica de um lado e o jogo do outro. Quem edita mexe em uma cópia própria; este repositório não muda.
- **Para mexer no código no seu computador:** com o Node.js instalado, rode o comando abaixo nesta pasta e abra `http://localhost:3000`. A página recarrega sozinha quando um arquivo muda.

  ```bash
  npm run dev
  ```

Precisa de um navegador atual com WebGL 2. Só o Chromium (base do Chrome e do Edge) foi testado; Firefox e Safari 16.4 em diante devem funcionar, mas não foram testados.

## Controles

| | A pé | No carro |
|---|---|---|
| W A S D ou setas | andar | acelerar, ré e virar |
| Shift | correr | nitro |
| Espaço | pular | freio de mão (drift) |
| Mouse | girar a câmera | olhar em volta |
| Clique esquerdo ou J | socar, bater ou atirar | atirar (pistola ou submetralhadora) |
| Clique direito ou K | mirar; de mãos vazias, defender | |
| 1 a 5, Q ou roda do mouse | trocar de arma | |
| E ou F | entrar no veículo ou usar o balcão | sair |
| C | celular | celular |
| G | segurar no caixa para assaltar | |
| O | | pouso assistido |
| R | recarregar | trocar ou desligar a rádio |
| H | | buzina |
| M | mapa e missões | mapa e missões |
| ESC ou P | pausa | pausa |

Ao abrir, o jogo pergunta **Onde você vai jogar?** e sugere o aparelho que reconheceu. O botão **Trocar aparelho**, no início e na pausa, faz a pergunta de novo. Um endereço com `?aparelho=celular`, `tablet` ou `computador` pula a pergunta.

- **Celular:** botões na tela, sombras mais leves e menos gente e carros na rua. Funciona deitado ou em pé: em pé, a página gira sozinha.
- **Tablet:** os mesmos botões, maiores, com imagem melhor quando o aparelho aguenta.
- **Computador:** teclado e mouse.

No toque, **Mirar** liga e desliga, **Descer** e **Subir** servem para nadar, e arrastar a partir de Atacar também gira a câmera. O teste desses comandos é `node testes/celular.cjs`.

## O que tem

- **Missões:** 12, incluindo duas de apoio (A). Corrida por pontos (C), fuga da polícia (F) e entrega de carro sem bater (E). Entre no feixe de luz para começar.
- **Dinheiro:** missões, drifts com mais de 0,9 s e saltos com mais de 0,75 s no ar. Fica salvo no navegador.
- **Procurado:** bater em viatura, atropelar, derrubar objetos, roubar carro na frente da polícia e passar de 108 km/h perto dela. Fique 7 segundos fora da vista para começar a perder estrelas.
- **Armas:** punhos, taco, pistola, submetralhadora e escopeta. Ficam espalhadas pela cidade, com munição, colete e curativo, e aparecem no minimapa. Um tiro ou uma briga à vista de alguém chama a polícia.
- **Polícia a pé:** os policiais descem da viatura, cercam, dão voz de prisão e, com 3 estrelas ou se você estiver atirando, trocam tiros usando a viatura como proteção. Voltam para o carro quando você foge.
- **Pedestres:** cada um tem um jeito (medroso, curioso, cidadão ou valente). Eles conversam, sentam, atravessam no sinal, fogem, se rendem, filmam, ligam para a polícia ou revidam.
- **Preso ou apagado:** você volta na delegacia ou no hospital e perde 10% do dinheiro (no mínimo $150 ou $100, se tiver).

## Código

| Arquivo | Papel |
|---|---|
| `src/mapa.js` | ruas, prédios, colisores, chão, linha de visão e rotas, sem Three.js |
| `src/combate.js`, `armas_modelo.js` | armas, socos, mira, dano e itens |
| `src/corpo.js`, `pedestres.js`, `guardas.js` | modelo e poses das pessoas, comportamento dos pedestres e dos policiais a pé |
| `src/cidade.js`, `detalhes.js`, `malha.js`, `materiais.js`, `ceu_mar.js`, `pos.js` | visual da cidade, céu, mar e acabamento da imagem |
| `src/veiculos.js`, `carros_modelo.js` | física arcade única para todos os carros, e os modelos |
| `src/transito.js`, `policia.js`, `pessoas.js` | trânsito, perseguição e pedestres |
| `src/jogador.js`, `camera.js`, `entrada.js` | jogador, câmera, teclado, mouse e toque |
| `src/clima.js`, `fitas.js` | tempo, chuva e guarda-chuvas; fitas escondidas |
| `src/aparelho.js` | pergunta do aparelho, antes de montar a cidade |
| `src/missoes.js`, `hud.js`, `audio.js`, `efeitos.js` | missões, painel, som e partículas |
| `src/main.js` | junta tudo, menu, pausa e qualidade automática |

Os módulos se importam pelo nome `jogo/arquivo.js`. Depois de mudar algo, monte o arquivo único de novo:

```bash
node ferramentas/montar.mjs
```

## Testes

Um robô joga pelas mesmas intenções do jogador. Precisa do Playwright com Chromium. Nas missões ele tem até três tentativas, porque o trânsito e a polícia mudam a cada partida; as derrotas aparecem no resultado. Para testar outra taxa de quadros, use `HZ=144` ou `HZ=40` antes do comando.

```bash
for t in transito policia combate guardas npc missoes1 missoes2 missoes3 missoes4 missoes5 missoes6 missoes7 bordas tela arquivo; do node testes/robo.cjs $t; done
```

Para conferir também o mapa, os comandos, a largada, o salvamento e a navegação por toque no arquivo único, rode `node testes/navegacao.cjs` com Playwright e Chromium. A variável `CANAL=chrome` permite usar o Chrome instalado.

## Desempenho

O jogo mede o tempo de cada quadro e baixa sozinho a resolução, as sombras e o brilho quando a média passa de 21 ms. Se dois degraus seguidos não ajudarem, ele devolve a imagem boa; se a média melhorar por 20 segundos, tenta subir de novo. Nos testes, a cena típica teve de 200 a 250 chamadas de desenho e de 700 a 900 mil triângulos, já com as sombras, e a simulação custou menos de 1 ms por passo. A imagem no nível mais alto custa quase o dobro da primeira versão (medido por software, sem placa de vídeo); o nível 3 custa quase o mesmo que ela. A taxa de quadros em placa de vídeo real não foi medida.

O teste `node testes/expansao.cjs` percorre a campanha e as 14 lojas. Usa atalhos de posição nos deslocamentos longos e isola o pagamento depois da fuga. A perseguição em si é verificada separadamente pelo teste `policia`. Os números de desempenho acima são históricos e não medem a versão 3.0.

## Licença de terceiros

Three.js r160, licença MIT (`lib/THREE_LICENSE`).

## Link público

https://g50566353-cpu.github.io/espaco-em-codigo/costa-neon/ (GitHub Pages, ramo `gh-pages`, pasta `costa-neon/`). Para atualizar: `node jogos/costa-neon/ferramentas/montar-site.cjs <cópia do gh-pages>/costa-neon`, depois commit e push nesse ramo.
