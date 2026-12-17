# Sete Sóis do Brasil

Jogo de plataforma 3D original, com tema Brasil, feito em HTML5, JavaScript e three.js.
Tudo é gerado por código: personagens, cenários, texturas, música e efeitos. Nenhum asset de terceiros.

## Como jogar

O jogo carrega as fases com `fetch`, então precisa de um servidor (abrir o `index.html` direto do disco não funciona):

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000` nesta pasta.

## Estrutura

| Pasta/arquivo | O que tem |
|---|---|
| `js/physics.js` | colisão própria: caixas giradas, rampas, cilindros, água, mastros, raio da câmera |
| `js/player.js` | o Tico e o Juba: modelo, estados de movimento e animação |
| `js/camera.js` | câmera orbital com colisão, recentrar, 3 zooms e zonas de câmera fixa |
| `js/enemies.js` | sapo-cururu, marimbondo, assombração, Saci, caranguejo e os chefes Mapinguari, Caranguejo-Rei, Boneco Gigante e Serpente das Dunas |
| `js/levels.js` | monta a fase a partir do JSON: itens, NPCs, painéis, missões |
| `js/gfx.js` | acabamento visual feito à mão: pós-processo (brilho, sombra de contato, raios de sol, cor), céu com nuvens, vento, chão com manchas, água com ondas, contorno de luz nos personagens |
| `js/audio.js` | trilhas procedurais (choro, baião, samba, frevo, maracatu, bumba-meu-boi, mata) e efeitos |
| `js/ui.js` | menus, slots, abertura em cordel, HUD, Juba, diálogo, depuração |
| `js/save.js` | salvamento automático em localStorage, 3 slots |
| `fases/*.json` | as fases (editáveis à mão) |
| `ferramentas/gerar_fases.py` | gera os JSON e conta as moedas |
| `lib/three.module.min.js` | three.js r160 (licença MIT, em `lib/THREE_LICENSE`) |

## Controles

Teclado: WASD move, Espaço pula, Shift agacha, J ou clique ginga, mouse ou setas mexem a câmera,
Q recentra, Z troca o zoom, E fala, Esc pausa, F1 abre a depuração (voar, ver colisões, pular de fase).
Controle (Gamepad API) e toque (joystick virtual e botões) também funcionam.

## Situação (Fase A, Fase B enxuta, Rio de Janeiro, Carnaval, Lençóis Maranhenses, Cataratas do Iguaçu, Pantanal, Sertão e Caatinga e o Castelo da Cuca: o jogo tem começo, meio e fim)

Feito:
- Movimento completo do Tico, com teste automático em 60 Hz: pulo de altura variável (2,0 m cheio, 0,5 m toque),
  duplo e triplo (até 4,1 m), pulo longo (9,8 m), mortal para trás (4,2 m), chute na parede, pancada no chão,
  ginga em 3 golpes (meia-lua, armada, rasteira), mergulho no ar, deslize de barriga em ladeira, nado com fôlego,
  agarrar borda e subir, mastros e cipós, coyote time e buffer de pulo, gravidade maior na queda.
- Câmera orbital com colisão, recentrar, 3 distâncias e suporte a câmera fixa por zona.
- Sala de Treino com todos os tipos de plataforma e 1 Raio de Sol.
- Hub (casarão colonial) com painéis de azulejo animados, portão que abre com 1 Raio, torre do sino secreta,
  terraço pela ladeira, moradores com dicas e cor que volta conforme os Raios.
- Floresta Amazônica completa com 7 missões: Mapinguari, 8 fitinhas, 100 moedas, topo da Sumaúma,
  corrida com o Curupira, segredo atrás da cachoeira e caixotes do ribeirinho.
- Rio de Janeiro completo com 7 missões num mapa aberto (o painel no hub abre com 3 Raios):
  1. Topo do Pão de Açúcar: subir o morro da Urca pelas pedras e pegar o bondinho (plataforma móvel com cabine).
  2. Corrida com o Surfista: do posto de salva-vidas até o último quiosque da orla.
  3. Escadaria Contra o Relógio: tapete dourado no pé da escadaria colorida, 22 s até o mirante.
  4. O Caranguejo-Rei: chefe que investe de lado; fica de barriga para cima quando bate nas pedras.
  5. Oito Fitinhas na Orla. 6. Cem Moedas do Calçadão. 7. Segredo: pular do bondinho na pedra no meio do caminho.
  Praia, mar, calçadão com ondas pretas e brancas, quiosques, coqueiros, guarda-sóis que são camas elásticas
  (segurar o pulo joga mais alto), morro com casinhas coloridas em terraços e samba original na trilha.
- Carnaval completo com 7 missões (o painel no hub abre com 6 Raios): carnaval de rua com praça do coreto,
  avenida, casario colorido, ladeira até o Alto da Sé e o Largo do Boneco Gigante.
  1. Topo do Alto da Sé: subir a ladeira e a torre do sino pelos degraus de madeira em volta dela.
  2. Corrida do Passista: do pé da ladeira até a porta da igreja lá no alto.
  3. Sombrinhas Contra o Relógio: tapete dourado, tambor e três sombrinhas de frevo (camas elásticas), 10 s até o alto da Torre do Som.
  4. O Boneco Gigante: chefe que rodopia com os braços abertos; tonto, senta no chão e toma pisão na cabeça ou ginga.
  5. Oito Fitinhas da Folia. 6. Cem Moedas da Folia (o trio elétrico passa por uma linha de moedas).
  7. Segredo: atravessar o casario pelos telhados até um mirante escondido.
  Trio elétrico é uma plataforma móvel que anda pela avenida (embarque no palanque; do palco dá para pular no camarote).
  Frevo original na trilha.
- Lençóis Maranhenses completo com 7 missões (o painel no hub abre com 10 Raios): dunas brancas com lagoas
  de água da chuva entre elas, vila de pescadores, praia, mar e farol.
  1. Topo da Grande Duna: subir pelo lado suave; o outro lado é um escorregador até a Lagoa do Norte.
  2. Corrida até o Farol: contra o Cauã, da vila até o farol na praia, pela areia do leste.
  3. Pipa sobre a Lagoa Grande: pegar a pipa no alto da Duna do Vento e planar até a ilhota no meio da lagoa.
  4. A Serpente das Dunas: chefe que anda por baixo da areia como um monte; quando o monte para e treme ela
     dá o bote, depois fica com a cabeça pra fora, cansada, e toma pisão na cabeça ou ginga.
  5. Oito Fitinhas nas Dunas (duas no fundo das lagoas). 6. Cem Moedas de Areia (várias boiando nas lagoas).
  7. Segredo: a Lagoa Escondida atrás da duna do oeste, funda, com o Raio lá no fundo.
  Dá para mergulhar em todas as lagoas e sair pela prainha ou agarrando a beirada. Boi-bumbá na vila e
  trilha original de bumba-meu-boi (zabumba, caixa e pandeiro).
- Cataratas do Iguaçu completo com 7 missões (o painel no hub abre com 18 Raios): rio largo em cima, cânion
  lá embaixo com cachoeiras em fila, a Garganta do Diabo, hotel cor-de-rosa, trilha, elevador e barco.
  1. Passarela da Garganta: descer ao cânion (trilha ou elevador) e ir pela passarela de baixo até o mirante.
  2. Corrida na Trilha: contra a Potira, da margem do cânion trilha acima até a chegada.
  3. A Ilha do Cânion: nadar até a ilha e subir pelas pedras até o topo.
  4. O Deus-Serpente M'Boi: chefe da lenda, um pescoço enorme que sai da Garganta. Anel azul no chão é
     cuspe d'água; anel vermelho é o bote (corre que ele erra). Depois do bote fica tonto: pisão na cabeça.
  5. Oito Fitinhas nas Cataratas (uma atrás de uma cachoeira, uma no fundo do rio). 6. Cem Moedas Molhadas.
  7. Segredo: a Pedra de Naipi, lá embaixo na Garganta, alcançada pulando da ilhota do Tarobá.
  A água tem correnteza: no rio de cima ela puxa para as quedas (cair nelas leva ao cânion sem machucar),
  na Garganta e no cânion ela leva para a margem. Quati que rouba até 3 moedas e foge; a cada pouco ele para
  e olha para trás, e pisão ou ginga devolvem as moedas. Trilha original de chamamé (sanfona em terças).
- Pantanal completo com 7 missões (o painel no hub abre com 20 Raios): campo alagado com água rasa por toda
  parte (dá para andar), corixos e baía fundos (tem que nadar), fazenda de palafita, a Transpantaneira com
  ponte de madeira, capões de mata, rio com porto dos dois lados e a chalana que vai e volta.
  1. O Ninho do Tuiuiú: pela estrada até o capão da piúva e galho a galho até o ninho no alto.
  2. Corrida na Transpantaneira: contra o Zé, o peão, da fazenda até a chegada no capão.
  3. Vitórias-Régias da Baía: pulando de folha em folha (elas afundam um pouco) até o capão alto.
  4. O Minhocão do Pantanal: chefe da lenda que a Dona Rosa conta. Some num buraco, cava por baixo da ilha
     (a lama borbulha onde ele vai sair) e aparece em outra toca. Anel azul é cuspe de lama, anel vermelho é
     o bote; depois do bote fica tonto: pisão na cabeça.
  5. Oito Fitinhas no Pantanal (uma embaixo da ponte, uma no fundo da baía, uma na caixa-d'água da fazenda).
  6. Cem Moedas do Pantanal. 7. Segredo: a prainha no meio do rio, só alcançada pulando da chalana.
  Jacaré que boia na água, persegue de perto e dá bocada; pisão na cabeça vale 3 moedas.
  Trilha original de cururu (viola dedilhada, tambor e chocalho).
- Sertão e Caatinga completo com 7 missões (o painel no hub abre com 30 Raios): vila com igreja, feira,
  catavento e casa de farinha, estrada de terra, caatinga cheia de mandacaru e xique-xique (os espinhos
  machucam), a serra do cruzeiro, o cânion com o paredão, o terreiro de pedra e o açude.
  1. O Cruzeiro da Serra: pedra a pedra em volta do morro até o cruzeiro no alto.
  2. Corrida do Vaqueiro: contra o Chico, da saída da vila até o pé da serra.
  3. Os Redemoinhos do Paredão: os redemoinhos de poeira levam o Tico para cima, de beirada em beirada,
     até a toca das pinturas no alto do paredão (sem eles não dá para subir).
  4. A Mula sem Cabeça: chefe da lenda, trota soltando fogo pelo pescoço. Quando relincha aparece a seta
     vermelha e ela dispara em linha reta, deixando fogo no rastro; quem fica na frente de uma pedra grande
     e pula para o lado faz ela bater e ficar tonta: pulo nas costas dela.
  5. Oito Fitinhas do Sertão. 6. Cem Moedas do Sertão.
  7. Segredo: a cacimba seca do cangaceiro. Quem pula nela cai numa gruta com o baú; a saída é pelo
     redemoinho que mora embaixo de uma fenda.
  Calango que fica fazendo flexão e dispara em corridinhas. Trilha original de xaxado (zabumba, triângulo,
  a pisada das alpercatas e pífano).
- Castelo da Cuca, a última fase (o painel no fim do corredor do hub abre com 35 Raios; há 50 nas outras fases):
  ilha de pedra no céu roxo, ponte que anda sobre o abismo, jardim com cercas de espinho, muralha e o pátio da Cuca.
  1. As Muralhas do Castelo: guarda-chuva elástico da bruxa, elevador, vento roxo de feitiço (o redemoinho)
     até o alto da muralha e a torrinha com o Raio.
  2. A Cuca (chefe final, começa na porta do pátio): voa em roda, joga poções (anel vermelho no chão onde
     cada uma cai), depois mira com um anel grande que segue o Tico e trava meio segundo antes do mergulho.
     No mergulho ela crava a vassoura no chão e fica tonta: pulo na cabeça. A cada golpe fica mais rápida,
     joga mais poções e chama dois sapos.
  O Raio da Cuca leva ao final: cordel com xilogravuras (a Cuca foge, os Sete Sóis voltam, a festa),
  créditos e a volta ao casarão em festa (bandeirinhas, fogueira, trilha de baião e falas novas dos moradores).
  O save guarda `zerou`; o baú mostra "🏆 zerado". Vencer a Cuca de novo volta ao casarão sem repetir o final.
  Trilhas originais: castelo (modo frígio, lento) e festa (baião).
- Inimigos: caranguejo, Caranguejo-Rei, Boneco Gigante, Serpente das Dunas, M'Boi, Minhocão, Mula sem Cabeça, Cuca, quati, jacaré, calango, sapo-cururu, marimbondo, assombração cinza, Saci (rouba o boné). Curupira é aliado.
- Poderes: pipa (planar) e berimbau dourado. Vida extra: cocar dourado.
- HUD de sol com 8 pedaços, moedas, Raios, vidas, fitinhas, fôlego, barra do chefe e dicas do Juba.
- Visual: céu em degradê com sol, nuvens fofas que andam devagar, água com brilho, tufos de capim e florzinhas
  (um só desenho por fase), texturas mais nítidas (calçadão em pedra portuguesa), Pão de Açúcar de pedra
  arredondada com mata nas encostas e sombra macia na qualidade alta.
- Acabamento gráfico (`js/gfx.js`, sem bibliotecas extras):
  - média e alta: sombra de contato (SSAO) nos cantos e nos pés de tudo, brilho em volta do que brilha
    (Raios, moedas, sol na água), correção de cor própria (mais contraste, luz quente, sombra fria),
    vinheta e borda lisa (MSAA);
  - só na alta: raios de sol quando a câmera olha para o sol e sombra de 4096;
  - em todas: céu com nuvens finas que andam, capim e copas balançando ao vento, chão com manchas de cor,
    água com ondas, reflexo do sol e beira clara (fresnel) e contorno de luz nos personagens (a poeirinha de sol fica na média e na alta);
  - na baixa o pós-processo e a poeira desligam e o jogo desenha direto, como antes.
- Menus, 3 slots, abertura em cordel com xilogravuras, seleção de missão, pausa, opções, roupas desbloqueáveis,
  créditos e menu de depuração.

Falta:
- Ficaram de fora do plano original, para fechar o jogo: Fernando de Noronha, Brasília, Serra Gaúcha, as fases
  bônus, o Boitatá e os encontros com a Cuca antes do castelo (os painéis "Em construção" saíram do hub).
- Poderes Chinelo de Ferro e Abadá Fantasma; Iara, Boto, Mula sem cabeça, Capelobo e morcegos.
- Porão do casarão, câmeras fixas usadas nas salas (o sistema existe, nenhuma fase usa ainda).
- Otimização para celular: a geometria estática lisa, os Raios, as fitinhas e as árvores já são juntados;
  falta juntar as caixas com textura (cada uma ainda é uma chamada de desenho).
- Teste de desempenho em aparelho real: o teste automático roda sem GPU.

## Publicado no GitHub Pages

Endereço: https://g50566353-cpu.github.io/espaco-em-codigo/sete-sois/ (ramo `gh-pages`, pasta `sete-sois/`).
No iPhone: abra no Safari, toque em Compartilhar e em "Adicionar à Tela de Início". Pelo ícone, o jogo abre
em tela cheia, sem a barra do Safari. A pasta publicada é uma cópia de `index.html`, `estilo.css`, `js/`,
`lib/` e `fases/`, com `manifest.webmanifest`, os ícones (sol do HUD) e as etiquetas de tela de início no
`index.html`. Ao mudar o jogo, copie de novo esses arquivos para `gh-pages/sete-sois/`.
