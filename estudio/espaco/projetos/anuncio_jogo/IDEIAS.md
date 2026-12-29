# Anúncio do jogo Procurei e Achei Game

Vídeo vertical de 42 s, filmado no próprio jogo (`jogos/vila-coral`). A narração é da voz Archie, em uma tomada só.

**Pergunta que abre:** "E se você pudesse entrar no mundo dos nossos vídeos e jogar?"
**Fim:** "O link do jogo tá no comentário fixado!" O link precisa ser fixado nos comentários por quem publicar: https://g50566353-cpu.github.io/espaco-em-codigo/vila-coral/

Os números falados (13 missões, 40 estrelas e 30 bichos) são os do `LEIAME.md` do jogo.

## Narração

E se você pudesse entrar no mundo dos nossos vídeos e jogar? Esse é o Procurei e Achei Game! Uma ilha inteira, aberta, pra você explorar. Dá pra pegar um carro emprestado, e quem tava dirigindo ainda desce e acena pra você. Dá pra andar de moto, de ônibus, pilotar lancha, helicóptero e até avião! São treze missões ajudando os moradores, quarenta estrelas escondidas e trinta bichos pra encontrar. Você junta moedas, entra nas lojas, troca de roupa e compra a sua própria casa. É de graça, roda no celular, no tablet e no computador, e não precisa instalar nada. Quer jogar agora? O link do jogo tá no comentário fixado!

## Como refazer

O áudio da voz fica fora do git, como nos outros projetos: baixe do histórico do Higgsfield (trabalho que começa com `5a5ea799`) para `voz_final/bruto/tudo.mp3`.

Rode tudo nesta pasta, nesta ordem:

1. `bash gravar_tudo.sh`: grava as cenas de `cenas_jogo.js` em `saida/q/`, só nos quadros pedidos por `cortes.json`. Para fotos de prova, use `node gravar.cjs a,b --fotos`.
2. `python3 piscadas.py`: procura manchas que mudam e voltam entre três quadros seguidos e salva uma tira de cada suspeita. Sombra, confete e poste passando também aparecem, então olhe as tiras.
3. `node montar.cjs --trecho 0,253` e também `253,506`, `506,760` e `760,1013` (podem rodar juntos): legendas de `palavras.json`, nome do jogo, aparelhos, cartão do comentário e marca d'água.
4. `python3 som.py`: voz, música do jogo refeita em código e quatro efeitos, com alvo de -14 LUFS.
5. `bash juntar.sh`: gera `entrega/procurei-e-achei-game.mp4`.
