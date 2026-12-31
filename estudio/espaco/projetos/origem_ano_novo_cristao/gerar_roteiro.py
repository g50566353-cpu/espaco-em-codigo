#!/usr/bin/env python3
"""Gera o roteiro.json de "Por que estamos em 2027?" (fala | o que a tela tem de mostrar).
O gancho e a pergunta final foram escritos por quem pediu o vídeo. Sem pausa entre as falas: ritmo acelerado."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
FALAS = {
 'A1': ['Você já *parou* pra pensar|dc', 'por que o mundo *inteiro*|calendario', 'tá entrando em dois *mil* e vinte e sete,|calendario', 'e não no ano *dez* mil?|dezmil'],
 'B1': ['O *calendário* que quase o planeta inteiro usa|globo', 'foi organizado no mundo *cristão*|monge', 'e divide a *história* em duas:|linha', '*antes* de Cristo|antes', 'e *depois* de Cristo,|depois', 'contando a partir do *nascimento* de Jesus.|presepio'],
 'C1': ['Já o *primeiro* Ano Novo da Bíblia|biblia', 'tá em *Êxodo* doze:|biblia', 'Deus mandou *Moisés*|moises', 'marcar o mês da saída do *Egito*|egito', 'como o *primeiro* do ano.|mes', 'Recomeçar era sinal de *livramento* e gratidão!|povo'],
 'D1': ['E o primeiro de *janeiro*?|dias', 'É o *oitavo* dia do Natal,|dias', 'quando, em *Lucas* dois,|presepio', 'o menino recebeu o nome de *Jesus*.|nome'],
 'E1': ['Por isso, em vez de só contar os *segundos*,|relogio', '*milhões* de cristãos|igreja', 'passam a virada em *vigília*,|igreja', 'no *culto*|culto', 'ou *orando* em família,|familia', '*agradecendo* o ano que terminou|velho', 'e *entregando* o próximo a Deus.|novo'],
 'F1': ['Como diz *Eclesiastes* três:|biblia', 'há um *tempo* certo|estacoes', 'pra cada *propósito* debaixo do céu.|estacoes'],
 'Q1': ['Você passa a virada no *culto*,|culto', '*orando* em casa com a família|familia', 'ou os *dois*?|mascote', '*Comenta* aí!|mascote'],
}
FONTES = [
 'A contagem "anno Domini" foi criada em 525 pelo monge Dionísio, o Exíguo, numa tabela da Páscoa; o calendário gregoriano, do papa Gregório XIII (1582), manteve a contagem. Wikipedia: https://en.wikipedia.org/wiki/Dionysius_Exiguus ; Time: https://time.com/4462775/bc-ad-dating-history/',
 'O ano do nascimento foi estimado: a maioria dos historiadores põe o nascimento de Jesus alguns anos antes do ano 1 (Herodes morreu por volta de 4 a.C.).',
 'Êxodo 12.2: "Este mês vos será o princípio dos meses; este vos será o primeiro dos meses do ano." É o mês de abibe (nisã), em março/abril. https://www.biblestudytools.com/aa/exodo/12-2.html',
 'O 1º de janeiro é a oitava do Natal; Lucas 2.21 conta que, no oitavo dia, o menino recebeu o nome de Jesus. Vatican News: https://www.vaticannews.va/pt/feriados-liturgicos/solenidade-de-santa-maria--mae-de-deus-.print.html ; Naming of Jesus: https://www.wikiwand.com/en/articles/Naming_of_Jesus',
 'O culto de vigília da virada vem dos morávios (1733) e foi adotado por João Wesley, dos metodistas (1740). https://en.wikipedia.org/wiki/Watchnight_service',
 'Eclesiastes 3.1: "Para tudo há uma ocasião certa; há um tempo certo para cada propósito debaixo do céu" (NVI).',
]
json.dump({'titulo': 'Por que estamos em 2027?', 'pergunta_mae': 'Por que o mundo conta os anos a partir de Jesus?', 'inicio': 0, 'perfil': '@Procureiea', 'fontes': FONTES, 'voz_guia': {'mac': 'Luciana', 'taxa': 210},
 'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': [{'id': k, 'pausa': 0, 'pedacos': v} for k, v in FALAS.items()]}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
print(sum(len(p.split('|')[0].split()) for v in FALAS.values() for p in v), 'palavras'); print(' '.join(p.split('|')[0].replace('*', '') for v in FALAS.values() for p in v))
