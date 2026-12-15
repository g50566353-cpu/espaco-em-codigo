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

## Situação (Fase A, Fase B enxuta, Rio de Janeiro, Carnaval e Lençóis Maranhenses)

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
- Carnaval completo com 7 missões (o painel no hub abre com 8 Raios): carnaval de rua com praça do coreto,
  avenida, casario colorido, ladeira até o Alto da Sé e o Largo do Boneco Gigante.
  1. Topo do Alto da Sé: subir a ladeira e a torre do sino pelos degraus de madeira em volta dela.
  2. Corrida do Passista: do pé da ladeira até a porta da igreja lá no alto.
  3. Sombrinhas Contra o Relógio: tapete dourado, tambor e três sombrinhas de frevo (camas elásticas), 10 s até o alto da Torre do Som.
  4. O Boneco Gigante: chefe que rodopia com os braços abertos; tonto, senta no chão e toma pisão na cabeça ou ginga.
  5. Oito Fitinhas da Folia. 6. Cem Moedas da Folia (o trio elétrico passa por uma linha de moedas).
  7. Segredo: atravessar o casario pelos telhados até um mirante escondido.
  Trio elétrico é uma plataforma móvel que anda pela avenida (embarque no palanque; do palco dá para pular no camarote).
  Frevo original na trilha.
- Lençóis Maranhenses completo com 7 missões (o painel no hub abre com 12 Raios): dunas brancas com lagoas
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
- Inimigos: caranguejo, Caranguejo-Rei, Boneco Gigante, Serpente das Dunas, sapo-cururu, marimbondo, assombração cinza, Saci (rouba o boné). Curupira é aliado.
- Poderes: pipa (planar) e berimbau dourado. Vida extra: cocar dourado.
- HUD de sol com 8 pedaços, moedas, Raios, vidas, fitinhas, fôlego, barra do chefe e dicas do Juba.
- Visual: céu em degradê com sol, nuvens fofas que andam devagar, água com brilho, tufos de capim e florzinhas
  (um só desenho por fase), texturas mais nítidas (calçadão em pedra portuguesa), Pão de Açúcar de pedra
  arredondada com mata nas encostas e sombra macia na qualidade alta.
- Menus, 3 slots, abertura em cordel com xilogravuras, seleção de missão, pausa, opções, roupas desbloqueáveis,
  créditos e menu de depuração.

Falta:
- As fases a partir das Cataratas e as fases bônus (os painéis já estão no hub, marcados "Em construção").
- Boitatá, os três encontros com a Cuca, o castelo e a festa do final.
- Poderes Chinelo de Ferro e Abadá Fantasma; Iara, Boto, Mula sem cabeça, Capelobo e morcegos.
- Porão do casarão, câmeras fixas usadas nas salas (o sistema existe, nenhuma fase usa ainda).
- Otimização para celular (juntar a geometria estática para reduzir as chamadas de desenho).
- Teste de desempenho em aparelho real: o teste automático roda sem GPU.
