# Anúncio da atualização do Procurei e Achei Game

Vídeo em pé (1080×1920), 47 s, filmado no próprio jogo, com a voz Archie em uma tomada (131 palavras, 2,9 por segundo).

- **Pergunta que abre:** e se eu te contar que tem uma cidade escondida no fundo do mar do nosso jogo?
- **O que a pessoa repete depois:** o jogo ganhou mar para explorar, bombeiros, lojas de carro e de casa, fazenda maior e cidade cheia.
- **Pergunta final:** e aí, o que você vai explorar primeiro?
- **Convite:** o link do jogo está no comentário fixado (quem publica precisa fixar).

## O que é dito e o que aparece

| Tempo | Fala | Cena | O que se vê |
|---|---|---|---|
| 0,0 | cidade escondida no fundo do mar | a, b | o mascote nada até o portal; a estátua do golfinho |
| 4,4 | o nome e "atualização gigante" | c, d | voo sobre a cidade e a ilha, nome do jogo e faixa vermelha |
| 8,0 | mergulha de verdade | e | o mascote desce até o recife |
| 10,1 | golfinhos | f | o mascote nada ao lado de dois golfinhos |
| 11,4 | navio naufragado | g | o navio visto por trás, com o timão |
| 13,7 | pilotar um submarino | h | o mascote dentro do submarino |
| 15,9 | quartel de bombeiros | i | a fachada com o caminhão na garagem |
| 18,2 | dirige o caminhão | j | o caminhão na rua |
| 19,4 | apaga o fogo com a mangueira | l | o jato acerta o fogo, que some em "mangueira" |
| 21,3 | loja de carro | m | Auto Coral |
| 22,8 | loja de casa | n | Lar Coral |
| 24,9 | fazenda e plantação | o | descida até os canteiros |
| 27,0 | cavalos, bichos | p, q | o mascote a cavalo; porcos e galinhas |
| 29,4 | cidade cheia, 62 moradores novos | r, s | gente andando na praça; 17 dos moradores novos acenam |
| 33,3 | passeiam, conversam | t | dois conversam e outros passam atrás |
| 35,0 | levam você pelo caminho | u | um morador guia o mascote |
| 37,0 | celular, tablet, computador | v | o jogo de verdade em cada aparelho |
| 40,8 | o que você vai explorar primeiro? | x | o mascote pergunta |
| 43,1 | link no comentário fixado | z | cartão do comentário |

## De onde vêm os números

São do próprio jogo: 62 é o tamanho da lista em `jogos/vila-coral/src/povo.js`, conferido pelo teste `testes/povo.cjs`. As cenas usam o arquivo único publicado.

## Encenação

Nas cenas r, s, t, u e q, os moradores e os bichos são os do jogo, postos em lugares escolhidos para a foto. Os marcadores de missão no chão ficam escondidos, e o fogo da cena l já começa em um terço, porque apagar inteiro leva quase quatro segundos.

## Como refazer

`python3 tempos.py` (legenda e cortes), `bash gravar_tudo.sh` (filma), `python3 piscadas.py` (piscada e primeiro quadro), `node perto.cjs r,s,t,u,q` (ninguém dentro de ninguém), `node anda.cjs h,p,j` (o veículo anda de verdade), `python3 som.py` (trilha) e `bash juntar.sh` (monta e entrega). Para fotos de prova: `bash fotos.sh a,b c,d`, que apaga os quadros gravados daquelas cenas.
