# Zabelê

Uma IA pessoal que roda no seu computador e abre no navegador. O nome vem de uma ave brasileira e pode ser trocado nos Ajustes.

| Modo | O que faz |
|---|---|
| **Conversa** | Chatbot com memória da conversa, imagens anexadas, busca na web e criação de imagens. |
| **Pesquisa** | Faz várias buscas, abre as páginas, compara as fontes e responde com citações numeradas. |
| **Imagens** | Cria imagens a partir de uma descrição e muda imagens já criadas. |
| **Código** | Lê o seu projeto, edita arquivos, roda comandos e testa. Mostra cada mudança antes e tem botão de desfazer. |
| **Computador** | Vê a tela e usa o mouse e o teclado para fazer uma tarefa, por texto ou por voz. |

## Como abrir

Precisa do Python 3.11 ou mais novo ([python.org/downloads](https://www.python.org/downloads/)).

- **Windows:** dois cliques em `iniciar.bat`.
- **Mac:** dois cliques em `iniciar.command`. Se o Mac bloquear por ser um arquivo baixado, abra Ajustes do Sistema > Privacidade e Segurança e clique em "Abrir Mesmo Assim".
- **Linux:** `./iniciar.sh` no terminal.

Na primeira vez, o iniciador mostra a lista de pacotes (`requirements.txt`, todos do pypi.org) e só instala se você responder `s`. Tudo fica na pasta `.venv`, aqui dentro.

O navegador abre sozinho. O endereço tem uma senha que muda a cada vez: use sempre o link que o iniciador mostra.

## O cérebro

A Zabelê é o aplicativo. Quem pensa é um modelo, e você escolhe qual em **Ajustes**.

- **Claude** (pago por uso). Crie uma chave em [platform.claude.com](https://platform.claude.com) e cole nos Ajustes. É o mais capaz e o melhor para Código e Computador. O padrão é o Opus 5.6, e o gasto estimado aparece ao lado do botão de enviar. A busca na web custa US$ 10 por mil buscas, além do texto, e já entra na conta.
- **Grátis.** Use o FreeLLMAPI: abra o programa, copie a chave unificada da página Keys e cole nos Ajustes. O programa de mesa usa `http://127.0.0.1:31415`, e a versão de servidor usa a porta 3001. A qualidade depende do modelo que ele escolher. O modo Computador precisa de um modelo que enxergue imagens.

**Imagens** vão para qualquer serviço com a rota `/v1/images/generations`: o próprio FreeLLMAPI ou `https://gen.pollinations.ai`, com uma chave de lá. O Claude não cria imagens, então esta parte precisa de um desses dois mesmo quando o cérebro é o Claude.

## Segurança

- As chaves ficam só no cofre de senhas do sistema (Keychain no Mac, Gerenciador de Credenciais no Windows, Secret Service no Linux). Nunca vão para arquivo, e o painel não consegue mostrá-las de volta.
- O servidor só atende este computador e recusa qualquer página que não seja a do app.
- O que você escreve, os arquivos lidos no modo Código e as capturas de tela do modo Computador vão para o serviço do cérebro escolhido. Com o Opus 5.6, a Anthropic guarda os dados por 30 dias.
- As conversas ficam em `~/.zabele`. As do modo Computador não são gravadas.
- O modo Código edita só dentro da pasta escolhida e pergunta antes de ler arquivos de senha, como `.env`. **Um comando aprovado roda com as suas permissões e pode mexer fora da pasta.** Leia o comando antes de aprovar.
- O botão de desfazer devolve os arquivos que a IA editou. O que um comando mudou não volta.

### Modo Computador

- **Parar:** aperte Esc duas vezes, em qualquer programa, ou use o botão Parar.
- **Aprovar:** F8 aceita e F9 recusa, em qualquer programa. A *Janelinha* (Chrome e Edge) mostra o pedido por cima das outras janelas.
- Se você mexer no mouse, a IA pausa e pergunta se continua.
- *Pergunta a cada passo* é o padrão. *Só pergunta o importante* deixa a IA agir sozinha e **pede** que ela confirme antes de enviar, comprar, apagar ou publicar. Isso é uma instrução ao modelo, não uma trava: fique olhando.
- Só enxerga a tela principal.
- **Mac:** libere Gravação de Tela, Acessibilidade e Monitoramento de Entrada para o Terminal, em Ajustes do Sistema > Privacidade e Segurança.
- **Linux:** funciona na sessão Xorg, não no Wayland.
- **Voz:** o Chrome e o Edge mandam o áudio do microfone para o serviço de fala do navegador. A IA recebe só o texto.

## Para quem mexe no código

| Arquivo | Papel |
|---|---|
| `app/servidor.py` | Rotas locais e as conferências de cada pedido. |
| `app/agente.py` | O laço: pede ao modelo, executa as ferramentas e repete. |
| `app/cerebro.py` | O pedido ao modelo, pelo SDK oficial da Anthropic. |
| `app/modos.py` | Instruções, ferramentas e esforço de cada modo. |
| `app/codigo.py`, `web.py`, `imagem.py`, `computador.py` | As ferramentas. |
| `app/pagina/` | A interface, sem dependências. |

No Claude, o app liga a troca automática de modelo: se o filtro de segurança recusar um pedido por engano, outro modelo da Anthropic responde (`fallbacks` em `cerebro.py`).

Os testes usam um serviço falso que fala o mesmo protocolo, então não gastam crédito:

```bash
.venv/bin/python -m pip install pytest
```

```bash
.venv/bin/python -m pytest testes
```

Os testes do modo Computador só rodam no Linux, numa tela virtual:

```bash
xvfb-run -a -s "-screen 0 1600x1000x24" .venv/bin/python -m pytest testes/test_computador.py
```
