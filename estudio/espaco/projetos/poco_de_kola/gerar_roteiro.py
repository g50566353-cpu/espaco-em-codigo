#!/usr/bin/env python3
"""Gera o roteiro.json de "E se você caísse no poço de Kola?" (fala | o que a tela tem de mostrar).
O gancho e a pergunta final foram escritos por quem pediu o vídeo. Sem pausa entre as falas: ritmo acelerado, corte seco no fim."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
FALAS = {
 'A1': ['Se você *pulasse*|mascote', 'no buraco mais *profundo*|abismo', 'cavado pelo *homem*,|abismo', 'você levaria quase *quatro* minutos|cronometro', 'caindo no *escuro*.|mascote'],
 'B1': ['Esse é o poço de *Kola*,|poco', 'na *Rússia*:|bandeira', 'só *vinte* e três centímetros|regua', 'de *largura*|regua', 'e *doze* mil duzentos|corte', 'e sessenta e dois *metros*|corte', 'de *profundidade*.|corte'],
 'B2': ['Seus *ombros* nem passam,|ombros', 'mas finge que você *coube*.|ombros'],
 'C1': ['Teste um: *paraquedas*.|paraquedas', '*Impossível*!|paraquedas', 'Ele nem *abre*,|paraquedas', 'e você *bateria* na rocha|parede', 'a cada *segundo*.|parede', '*Reprovado*!|parede'],
 'D1': ['Teste dois: *queda* livre.|mascote', 'A *cinco* quilômetros,|placa5', 'já faz mais de *setenta* graus.|termometro', 'A *dez* quilômetros,|placa10', 'passa de cento e *quarenta*:|termometro', 'calor que *cozinha* tudo.|ovo', '*Reprovado*!|ovo'],
 'E1': ['No *fundo*,|fundo', 'a rocha está a cento e *oitenta* graus,|termometro', 'e a *pressão* dela|setas', 'tenta *fechar* o buraco|setas', 'com você *dentro*.|setas'],
 'F1': ['Hoje ele está *lacrado*|tampa', 'com uma tampa de *aço* soldada,|tampa', 'por *segurança*.|tampa'],
 'Q1': ['Você teria *coragem*|mascote', 'de *espiar* a tampa|tampa', 'desse buraco de *perto*?|tampa', '*Sim*|sim', 'ou *nunca*?|nunca'],
}
FONTES = [
 'Poço de Kola (SG-3), 12.262 m de profundidade, cerca de 23 cm (9 polegadas) de largura e cerca de 180 °C no fundo: https://en.wikipedia.org/wiki/Kola_Superdeep_Borehole ; https://www.zmescience.com/science/geology/worlds-deepest-hole-lies-beneath-rusty-metal-cap-kola-superdeep-borehole',
 'Quase 4 minutos: conta própria (gerar_queda.py). De cabeça, com o ar empurrando de volta e ficando mais denso no caminho, 75 kg levam 3 min 40 s; sem ar seriam 50 segundos; de barriga, perto de 6 minutos.',
 'Temperatura a 5 km: cerca de 70 °C: https://www.ixbt.com/live/comments/2421212 . A 7 km: cerca de 120 °C: https://www.vokrugsveta.ru/quiz/347880 . O pedido dizia "mais de 80" a 5 km; a fala usa "mais de setenta".',
 'Temperatura a 10 km: não foi achada uma medida publicada; "passa de cento e quarenta" sai da linha entre 120 °C a 7 km e 180 °C (ou 220 °C, em fontes russas) a 12 km, que dá de 155 a 180 °C a 10 km.',
 'Pressão no fundo: o peso de 12 km de rocha dá cerca de 3.400 vezes a pressão do ar (conta própria, rocha de 2.850 kg/m³), e é ela que tenta fechar o buraco. O ar dentro de um poço aberto só chegaria a umas 3 vezes a pressão normal: por isso a fala não diz que o ar dos pulmões seria esmagado.',
 'Tampa de metal soldada: https://www.zmescience.com/science/geology/worlds-deepest-hole-lies-beneath-rusty-metal-cap-kola-superdeep-borehole ; https://www.good.is/russians-drilled-earths-deepest-man-made-hole-but-soon-sealed-it-forever-for-mind-boggling-reason . O motivo "por segurança" veio de quem pediu o vídeo; não foi achada uma fonte que o confirme.',
]
if __name__ == '__main__':
    json.dump({'titulo': 'E se você caísse no poço de Kola?', 'pergunta_mae': 'O que aconteceria se uma pessoa caísse no buraco mais fundo do mundo?', 'inicio': 0, 'perfil': '@Procureiea', 'fontes': FONTES, 'voz_guia': {'mac': 'Luciana', 'taxa': 210},
     'voz_final': json.load(open(os.path.join(AQUI, '../e_se_imortal/roteiro.json')))['voz_final'], 'falas': [{'id': k, 'pausa': 0, 'pedacos': v} for k, v in FALAS.items()]}, open(os.path.join(AQUI, 'roteiro.json'), 'w'), ensure_ascii=False, indent=1)
    n = sum(len(p.split('|')[0].split()) for v in FALAS.values() for p in v); print(n, 'palavras,', round(n / 3.1, 1), 's a 3,1 palavras por segundo'); print(' '.join(p.split('|')[0].replace('*', '') for v in FALAS.values() for p in v))
