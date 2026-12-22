"""O modo Computador: a IA olha a tela e usa o mouse e o teclado da pessoa.

O molde das 17 ações vem do SDK da Anthropic; aqui fica o que move o computador de verdade (mss para a tela, pynput
para o mouse e o teclado). As travas:
- nada acontece sem o aceite do aviso e, no modo cuidadoso, sem um sim para cada leva de ações;
- mexer no mouse pausa a IA; Esc duas vezes para tudo, em qualquer programa;
- as capturas de tela ficam só na memória: não vão para o disco."""
import base64
import io
import os
import platform
import threading
import time

from anthropic.tools import ToolError
from anthropic.tools.computer import (BetaAbstractComputerToolset20260801, BetaComputerCursorPositionResult, BetaScreenshotResult,
                                      BetaToolsetCallContext)
from PIL import Image

from .cerebro import Parou

NAO_RODOU = 'Not executed: an earlier computer action in this turn failed.'      # o texto exato que a API pede
SEM_EFEITO = {'screenshot', 'zoom', 'cursor_position', 'wait'}
LADO, ALTO = 1280, 800                        # a captura cabe nesta caixa, com a proporção da tela
SISTEMA = {'Darwin': 'macOS', 'Windows': 'Windows'}.get(platform.system(), 'Linux')
TECLAS = {'return': 'enter', 'escape': 'esc', 'page_up': 'page_up', 'prior': 'page_up', 'page_down': 'page_down', 'next': 'page_down',
          'pageup': 'page_up', 'pagedown': 'page_down', 'control': 'ctrl', 'super': 'cmd', 'super_l': 'cmd', 'win': 'cmd', 'windows': 'cmd',
          'meta': 'cmd', 'command': 'cmd', 'option': 'alt', 'del': 'delete', 'capslock': 'caps_lock', 'caps_lock': 'caps_lock', 'ins': 'insert'}
SINAIS = {'plus': '+', 'minus': '-', 'equal': '=', 'comma': ',', 'period': '.', 'slash': '/', 'backslash': '\\', 'semicolon': ';'}


def impedimentos() -> list[str]:
    """O que falta no sistema para o modo funcionar, em frases para a pessoa."""
    faltam = []
    if SISTEMA == 'Linux':
        if os.environ.get('XDG_SESSION_TYPE') == 'wayland':
            faltam.append('Este Linux usa Wayland, que não deixa um programa controlar a tela. Entre na sessão "Xorg" para usar este modo.')
        elif not os.environ.get('DISPLAY'):
            faltam.append('Não há uma tela gráfica neste computador.')
    if SISTEMA == 'macOS':
        try:
            import HIServices
            import Quartz
            if not Quartz.CGPreflightScreenCaptureAccess():
                Quartz.CGRequestScreenCaptureAccess()
                faltam.append('Libere a Gravação de Tela para o Terminal em Ajustes do Sistema > Privacidade e Segurança, e abra o app de novo.')
            if not HIServices.AXIsProcessTrusted():
                faltam.append('Libere a Acessibilidade para o Terminal em Ajustes do Sistema > Privacidade e Segurança, e abra o app de novo.')
        except (ImportError, AttributeError):
            pass                                          # sem a biblioteca de conferência, o próprio sistema avisa
    return faltam


def teclado_da_ia(keyboard):
    """No Linux, o pynput manda as letras por um caminho que os terminais ignoram por segurança. Aqui elas saem pela
    extensão XTEST, como se viessem de um teclado de verdade."""
    if SISTEMA != 'Linux':
        return keyboard.Controller()
    from Xlib import X, XK
    from Xlib.ext import xtest

    class Teclado(keyboard.Controller):
        def _send_key(self, event, keycode, shift_state):
            d = self._display
            descendo = event.__name__ == 'KeyPress'
            with self.modifiers as presos:
                extras = [d.keysym_to_keycode(s) for m, s, t in ((self.SHIFT_MASK, XK.XK_Shift_L, keyboard.Key.shift), (self.ALT_GR_MASK, 0xFE03, keyboard.Key.alt_gr))
                          if m and shift_state & m and t not in presos]
            if descendo:
                for c in extras:
                    xtest.fake_input(d, X.KeyPress, c)
            xtest.fake_input(d, X.KeyPress if descendo else X.KeyRelease, keycode)
            if not descendo:
                for c in extras:
                    xtest.fake_input(d, X.KeyRelease, c)
            d.sync()

        def devolver(self):
            """Tira do teclado as letras que entraram emprestadas (as que o teclado da pessoa não tem)."""
            for codigo in {c for c, _, _ in self._borrows.values()}:
                self._display.change_keyboard_mapping(codigo, [[0] * 4])
            self._display.sync()
            self._borrows.clear()

    return Teclado()


class Vigia:
    """Atalhos que valem em qualquer programa: Esc duas vezes para tudo; F8 aceita e F9 recusa o pedido aberto."""

    def __init__(self, ctx):
        from pynput import keyboard
        self.ctx, self.teclado, self.ultimo_esc, self.surdo_ate, self.ouvinte = ctx, keyboard, 0.0, 0.0, None

    def apertou(self, tecla):
        agora = time.monotonic()
        if agora < self.surdo_ate:                        # foi a própria IA que apertou
            return
        if tecla == self.teclado.Key.esc:
            if agora - self.ultimo_esc < 0.6:
                self.ctx.interromper()
            self.ultimo_esc = agora
        elif tecla == self.teclado.Key.f8:
            self.ctx.responder(None, 'sim')
        elif tecla == self.teclado.Key.f9:
            self.ctx.responder(None, 'nao')

    def __enter__(self):
        try:
            self.ouvinte = self.teclado.Listener(on_press=self.apertou)
            self.ouvinte.daemon = True
            self.ouvinte.start()
        except Exception:                                 # sem permissão para ouvir o teclado, o botão Parar continua valendo
            self.ouvinte = None
            self.ctx.emitir({'tipo': 'aviso', 'texto': 'Os atalhos do teclado não estão disponíveis. Use o botão Parar.'})
        return self

    def __exit__(self, *_):
        if self.ouvinte:
            self.ouvinte.stop()


class Mesa(BetaAbstractComputerToolset20260801):
    """O computador da pessoa. As coordenadas que chegam são as da captura e viram coordenadas da tela aqui."""

    def __init__(self, ctx, vigia=None):
        super().__init__(confirm=self.permitido)
        import mss
        from pynput import keyboard, mouse
        self.ctx, self.vigia, self.mss, self.mouse_mod, self.tec_mod = ctx, vigia, mss, mouse, keyboard
        self.rato, self.teclado = mouse.Controller(), teclado_da_ia(keyboard)
        self.livre = ctx.conversa.permissao == 'livre'
        self.liberadas: set[str] = set()                  # ações que a pessoa aprovou nesta leva
        with mss.MSS() as m:
            tela = m.monitors[1]                          # a tela principal
        self.x0, self.y0, self.larg, self.alt = tela['left'], tela['top'], tela['width'], tela['height']
        escala = min(1.0, LADO / self.larg, ALTO / self.alt)
        self.tam = (max(1, round(self.larg * escala)), max(1, round(self.alt * escala)))
        self.onde, self.segurado = self.rato.position, False

    def close(self):
        """No fim ou na parada, nada fica apertado e o teclado volta a ser o da pessoa."""
        super().close()
        if self.segurado:
            self.rato.release(self.mouse_mod.Button.left)
        if hasattr(self.teclado, 'devolver'):
            self.teclado.devolver()

    # ---------- permissão, pausa e parada ----------
    def permitido(self, contexto) -> bool:
        return contexto.member in SEM_EFEITO or self.livre or contexto.tool_use.id in self.liberadas

    def marcar(self):
        """Guarda onde o mouse ficou: se ele aparecer em outro lugar, foi a pessoa."""
        self.onde = self.rato.position

    def mexeram(self) -> bool:
        x, y = self.rato.position
        return abs(x - self.onde[0]) > 6 or abs(y - self.onde[1]) > 6

    def vivo(self):
        if self.ctx.parar.is_set():
            raise Parou

    def ensurdecer(self, teclas):
        """A Vigia só ignora o Esc que a própria IA aperta. Enquanto ela digita ou espera, o Esc da pessoa vale."""
        if self.vigia and self.tec_mod.Key.esc in teclas:
            self.vigia.surdo_ate = time.monotonic() + 0.3

    def execute(self, context, name, input):
        if self.ctx.parar.is_set():
            raise Parou
        if name not in SEM_EFEITO and self.mexeram():
            resposta = self.ctx.perguntar('Você mexeu no mouse. Continuo?', 'Pausei para não atrapalhar.')
            self.marcar()
            if resposta != 'sim':
                self.ctx.interromper()
                raise Parou
            raise ToolError('The person used the mouse for a moment and the screen may have changed. Take a new screenshot before acting.')
        self.vivo()
        try:
            return super().execute(context, name, input)
        finally:
            self.marcar()

    # ---------- coordenadas e capturas ----------
    def ponto(self, c):
        x, y = c
        if not (0 <= x < self.tam[0] and 0 <= y < self.tam[1]):
            raise ToolError(f'[{x}, {y}] is outside the {self.tam[0]}x{self.tam[1]} screenshot')
        return self.x0 + x * self.larg // self.tam[0], self.y0 + y * self.alt // self.tam[1]

    def capturar(self) -> Image.Image:
        try:
            with self.mss.MSS() as m:
                bruta = m.grab(m.monitors[1])
        except Exception as erro:
            raise ToolError('The screen could not be captured. It may be locked.') from erro
        return Image.frombytes('RGB', bruta.size, bruta.bgra, 'raw', 'BGRX')

    @staticmethod
    def embrulhar(imagem) -> BetaScreenshotResult:
        saida = io.BytesIO()
        imagem.save(saida, 'JPEG', quality=85)
        return BetaScreenshotResult(data=base64.b64encode(saida.getvalue()).decode(), media_type='image/jpeg')

    def screenshot(self, context, input):
        r = self.embrulhar(self.capturar().resize(self.tam, Image.LANCZOS))
        self.ctx.emitir({'tipo': 'tela', 'imagem': r.data})
        return r

    def zoom(self, context, input):
        x0, y0, x1, y1 = input.region
        if not (0 <= x0 < x1 <= self.tam[0] and 0 <= y0 < y1 <= self.tam[1]):
            raise ToolError(f'The region must fit inside the {self.tam[0]}x{self.tam[1]} screenshot')
        cheia = self.capturar()
        fx, fy = cheia.width / self.tam[0], cheia.height / self.tam[1]
        parte = cheia.crop((int(x0 * fx), int(y0 * fy), max(int(x0 * fx) + 1, int(x1 * fx)), max(int(y0 * fy) + 1, int(y1 * fy))))
        escala = min(LADO / parte.width, ALTO / parte.height)
        return self.embrulhar(parte.resize((max(1, int(parte.width * escala)), max(1, int(parte.height * escala))), Image.LANCZOS))

    # ---------- mouse ----------
    def ir(self, c):
        if c is None:
            return
        alvo = self.ponto(c)
        inicio = self.rato.position
        for i in range(1, 9):                             # um caminho curto e visível, para a pessoa acompanhar
            self.rato.position = tuple(round(a + (b - a) * i / 8) for a, b in zip(inicio, alvo))
            time.sleep(0.012)
        time.sleep(0.05)

    def segurando(self, texto):
        return self.teclado.pressed(*self.combinacao(texto)) if texto else self.teclado.pressed()

    def clicar(self, input, botao, vezes):
        self.ir(input.coordinate)
        with self.segurando(input.text):
            self.rato.click(getattr(self.mouse_mod.Button, botao), vezes)
        time.sleep(0.15)

    def left_click(self, context, input):
        self.clicar(input, 'left', 1)

    def right_click(self, context, input):
        self.clicar(input, 'right', 1)

    def middle_click(self, context, input):
        self.clicar(input, 'middle', 1)

    def double_click(self, context, input):
        self.clicar(input, 'left', 2)

    def triple_click(self, context, input):
        self.clicar(input, 'left', 3)

    def left_click_drag(self, context, input):
        self.ponto(input.coordinate)                      # confere o destino antes de segurar o botão
        self.ir(input.start_coordinate)
        with self.segurando(input.text):
            self.rato.press(self.mouse_mod.Button.left)
            try:
                self.ir(input.coordinate)
            finally:
                self.rato.release(self.mouse_mod.Button.left)

    def mouse_move(self, context, input):
        self.ir(input.coordinate)

    def left_mouse_down(self, context, input):
        self.rato.press(self.mouse_mod.Button.left)
        self.segurado = True

    def left_mouse_up(self, context, input):
        self.rato.release(self.mouse_mod.Button.left)
        self.segurado = False

    def cursor_position(self, context, input):
        x, y = self.rato.position
        return BetaComputerCursorPositionResult(x=int((x - self.x0) * self.tam[0] // self.larg), y=int((y - self.y0) * self.tam[1] // self.alt))

    def scroll(self, context, input):
        if not 1 <= input.scroll_amount <= 30:
            raise ToolError('scroll_amount must be between 1 and 30')
        self.ir(input.coordinate)
        dx, dy = {'up': (0, 1), 'down': (0, -1), 'left': (-1, 0), 'right': (1, 0)}[input.scroll_direction]
        with self.segurando(input.text):
            for _ in range(input.scroll_amount):
                self.vivo()
                self.rato.scroll(dx, dy)
                time.sleep(0.02)

    # ---------- teclado ----------
    def combinacao(self, texto):
        teclas = []
        for parte in (['+'] if texto == '+' else texto.split('+')):
            nome = parte.strip().lower()
            nome = SINAIS.get(nome, TECLAS.get(nome, nome))
            if len(nome) == 1:
                teclas.append(nome)
            elif hasattr(self.tec_mod.Key, nome):
                teclas.append(getattr(self.tec_mod.Key, nome))
            else:
                raise ToolError(f'Unknown key: {parte[:30]!r}')
        return teclas

    def type(self, context, input):
        if len(input.text) > 5000:
            raise ToolError('The text is too long: send up to 5000 characters at a time')
        for i, letra in enumerate(input.text):
            if i % 10 == 0:
                self.vivo()
            if letra in '\n\t':
                self.teclado.tap(self.tec_mod.Key.enter if letra == '\n' else self.tec_mod.Key.tab)
            elif letra != '\r':
                self.teclado.type(letra)
            time.sleep(0.012)

    def key(self, context, input):
        vezes = input.repeat or 1
        if not 1 <= vezes <= 50:
            raise ToolError('repeat must be between 1 and 50')
        *antes, ultima = teclas = self.combinacao(input.text)
        for _ in range(vezes):
            self.vivo()
            self.ensurdecer(teclas)
            with self.teclado.pressed(*antes):
                self.teclado.tap(ultima)
            time.sleep(0.04)

    def hold_key(self, context, input):
        if not 0 < input.duration <= 10:
            raise ToolError('duration must be up to 10 seconds')
        teclas = self.combinacao(input.text)
        self.ensurdecer(teclas)
        with self.teclado.pressed(*teclas):
            self.esperar(input.duration)

    def wait(self, context, input):
        if not 0 <= input.duration <= 30:
            raise ToolError('duration must be up to 30 seconds')
        self.esperar(input.duration)

    def esperar(self, segundos):
        fim = time.monotonic() + segundos
        while time.monotonic() < fim:
            self.vivo()
            time.sleep(min(0.1, max(0.0, fim - time.monotonic())))


def descrever(nome: str, e: dict) -> str:
    """Uma ação em português, para a pessoa saber o que vai aprovar."""
    e = e if isinstance(e, dict) else {}
    onde = f" em {tuple(e['coordinate'])}" if isinstance(e.get('coordinate'), list) else ''
    frases = {'left_click': 'Clicar', 'right_click': 'Clicar com o botão direito', 'middle_click': 'Clicar com o botão do meio', 'double_click': 'Clique duplo',
              'triple_click': 'Clique triplo', 'mouse_move': 'Levar o mouse', 'left_mouse_down': 'Segurar o botão do mouse', 'left_mouse_up': 'Soltar o botão do mouse',
              'left_click_drag': f"Arrastar de {e.get('start_coordinate')}", 'scroll': f"Rolar a tela ({e.get('scroll_direction')})", 'screenshot': 'Olhar a tela',
              'zoom': 'Olhar um pedaço de perto', 'cursor_position': 'Ver onde está o mouse', 'wait': f"Esperar {e.get('duration')} s"}
    if nome == 'type':
        return f"Digitar: {e.get('text')}"
    if nome in ('key', 'hold_key'):
        return f"Apertar {e.get('text')}" + (f" ({e['repeat']} vezes)" if e.get('repeat') else '')
    return frases.get(nome, nome) + onde + (f" segurando {e['text']}" if e.get('text') else '')


# As mesmas ações, descritas como ferramentas comuns, para o cérebro grátis (que não conhece a ferramenta de computador)
_PONTO = {'type': 'array', 'items': {'type': 'integer'}, 'description': '[x, y] in screenshot pixels, origin at the top left'}
SIMPLES = [
    ('screenshot', 'Take a screenshot of the whole screen.', {}, []),
    ('left_click', 'Click at a point.', {'coordinate': _PONTO}, ['coordinate']),
    ('double_click', 'Double-click at a point.', {'coordinate': _PONTO}, ['coordinate']),
    ('right_click', 'Right-click at a point.', {'coordinate': _PONTO}, ['coordinate']),
    ('scroll', 'Scroll at a point.', {'coordinate': _PONTO, 'scroll_direction': {'type': 'string', 'enum': ['up', 'down', 'left', 'right']}, 'scroll_amount': {'type': 'integer'}}, ['scroll_direction', 'scroll_amount']),
    ('type', 'Type text at the keyboard focus.', {'text': {'type': 'string'}}, ['text']),
    ('key', 'Press a key or combination, such as Return or ctrl+s.', {'text': {'type': 'string'}}, ['text']),
    ('wait', 'Wait some seconds.', {'duration': {'type': 'number'}}, ['duration']),
]
NOMES_SIMPLES = {n for n, *_ in SIMPLES}


def definicoes_simples() -> list[dict]:
    return [{'name': n, 'description': d, 'input_schema': {'type': 'object', 'properties': p, 'required': r}} for n, d, p, r in SIMPLES]


def contexto_simples(bloco) -> BetaToolsetCallContext:
    return BetaToolsetCallContext.construct(tool_use=bloco)


uma_mesa = threading.Lock()                               # uma tarefa de computador por vez
