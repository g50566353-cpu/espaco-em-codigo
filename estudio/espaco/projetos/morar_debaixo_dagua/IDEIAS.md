# E se você respirasse debaixo d'água? (como seria morar lá)

**Pergunta-mãe:** e se você respirasse debaixo d'água?
**Resposta que fica:** respirar seria só o começo. Lá embaixo você passa frio, vê o sangue verde, não sabe de onde vem o som e passa sede.
**Pergunta final:** "E você: ia morar no fundo do mar?"

Refeito do zero, com outro ângulo: o vídeo `e_se_respirassemos` explica guelras, litros de água e o líquido de 1966; este mostra a vida no fundo do mar. As fontes estão no `roteiro.json`.

| ideia | o que se vê |
|---|---|
| morar no mar | sala na areia, sofá e uma baleia que passa na janela |
| a água rouba calor 25 vezes mais rápido | 25 bolinhas de calor saem do mascote; da Malu, dentro da bolha de ar, sai uma por vez |
| tremer de frio | a pele fica azul e ele treme |
| sangue verde | a gota que sai do dedo é verde |
| a água engole o vermelho primeiro | quatro feixes descem; o vermelho para antes, o azul chega ao fundo; a maçã perde a cor na descida |
| não saber de onde vem o som | anéis saem da Nina; os dois ouvidos acendem juntos |
| sede no mar | copo com cubos de sal; as gotas saem do corpo e ele murcha |
| o peixe joga o sal fora | cubos de sal saem da guelra |
| os Bajau | mergulhador com óculos de madeira debaixo do barco |
| baço 50% maior | dois baços e dois tanques: 12 e 18 bolinhas de oxigênio |

Cuidados: os Bajau prendem o ar, não respiram na água (a fala diz "chega perto"). As escalas são ilustrativas.

**Voz:** John, voz masculina, modelo `elevenlabs_v4` da Higgsfield, uma tomada de 55,8 s. A primeira tomada, com a voz feminina Elodie, foi trocada porque o dono do canal pediu voz de homem. A lista de vozes da Higgsfield não diz o gênero: a escolha foi conferida pelas ressonâncias da voz (F4 de 3507 Hz, contra 3515 da Lotus e 4270 da Elodie). Os tempos das palavras vêm da transcrição do OpusClip AI Producer (`voz_lotus/ouvidas.json`). Para trocar a voz, rode `voz_lotus/cortar.py`, `voz_lotus/montar_linhas.mjs`, `gerar_palavras.py` e `gerar_plano.py`, e renderize de novo.
