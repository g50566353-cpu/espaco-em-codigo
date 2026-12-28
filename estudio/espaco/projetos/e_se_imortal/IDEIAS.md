# E se você fosse imortal?

**Pergunta-mãe:** e se você fosse imortal?
**Resposta que fica:** o difícil não é viver pra sempre, é sobrar: as pessoas, os continentes, o mar e até a Terra vão embora, e você fica.
**Pergunta final:** "E você: ia querer viver pra sempre?"

As fontes estão no `roteiro.json`. O vídeo `e_se_ossos` já usa quedas, raio X e gesso; este não usa nada disso.

| ideia | o que se vê |
|---|---|
| mil anos de festa | um bolo de três andares coberto de velas, e o mascote pequeno do lado |
| a água-viva que quase consegue | a água-viva pulsa em cima de um dedo; machucada, encolhe, vira um pólipo e solta uma água-viva nova |
| não envelhecer não basta | o contador de anos corre; um vaso de planta despenca bem do lado dele |
| nada te mata | outro vaso bate no brilho dourado em volta dele e se parte |
| todo mundo vai, você fica | no mesmo banco: criança, moça, velhinha, e depois só o banco; o mascote não muda |
| um ano da vida | bolo de dez anos com uma fatia de um décimo; no de mil, um farelo |
| continentes juntos | um mapa com peças; as Américas encostam na África e ele atravessa andando |
| o mar seca | a praia: o Sol cresce, a água desce e o barco encalha |
| o Sol incha | o Sol vermelho cresce até tomar o lugar da Terra |
| sobrar | ele flutua no escuro ao lado do banco vazio |

Cuidados: a água-viva "quase consegue" (ela pode ser comida ou adoecer); os prazos do Sol e dos continentes são estimativas, por isso a fala diz "uns" e "podem"; o um décimo e o um milésimo são só a conta, sem afirmar que o tempo parece mais rápido.

**Voz:** Archie, modelo `elevenlabs_v4` da Higgsfield, uma tomada só. As ressonâncias (F3 de 2614 Hz e F4 de 3497 Hz) ficam ao lado das do John (2672 e 3545), a voz masculina do vídeo anterior, e longe das da Elodie (3149 e 4194). Os tempos das palavras vêm da transcrição do OpusClip AI Producer (`voz_archie/ouvidas.json`). Para trocar a voz, rode `voz_archie/cortar.py`, `voz_archie/montar_linhas.mjs`, `gerar_palavras.py` e `gerar_plano.py`, e renderize de novo.

**Final:** renderizado em 8 pedaços, 4 por vez (`render_pedacos.mjs --base final --partes 8 --juntos 4`), 12 minutos. O mixador entregou −16 LUFS; o áudio da entrega recebeu 2,3 dB com limitador e ficou em −14,7 LUFS.
