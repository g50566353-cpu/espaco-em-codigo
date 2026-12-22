"""As chaves ficam só no cofre de senhas do sistema (Keychain no Mac, Gerenciador de Credenciais no Windows,
Secret Service no Linux). Nunca vão para arquivo, e nenhuma rota do servidor devolve o valor de uma chave.

Sem cofre (um Linux sem ambiente gráfico, por exemplo), a chave pode vir de uma variável de ambiente, só para leitura."""
import os

import keyring
from keyring.errors import KeyringError, PasswordDeleteError

SERVICO = 'zabele-ia'
NOMES = {'claude': 'ZABELE_CHAVE_CLAUDE', 'gratis': 'ZABELE_CHAVE_GRATIS', 'imagem': 'ZABELE_CHAVE_IMAGEM'}


class SemCofre(Exception):
    """O sistema não tem um cofre de senhas que sirva."""


def disponivel() -> bool:
    modulo = type(keyring.get_keyring()).__module__
    # "fail" e "null" não guardam nada; os do pacote keyrings.alt guardam em arquivo, e isso não vale
    return not modulo.startswith(('keyring.backends.fail', 'keyring.backends.null', 'keyrings.alt'))


def ler(nome: str) -> str | None:
    if disponivel():
        try:
            valor = keyring.get_password(SERVICO, nome)
            if valor:
                return valor
        except KeyringError:
            pass
    return os.environ.get(NOMES[nome]) or None


def guardar(nome: str, valor: str) -> None:
    if nome not in NOMES:
        raise ValueError('chave desconhecida')
    if not disponivel():
        raise SemCofre(f'Este sistema não tem cofre de senhas. Defina a variável de ambiente {NOMES[nome]} antes de iniciar.')
    try:
        keyring.set_password(SERVICO, nome, valor.strip())
    except KeyringError as erro:
        raise SemCofre('O cofre de senhas do sistema recusou a gravação. Desbloqueie o cofre e tente de novo.') from erro


def apagar(nome: str) -> None:
    if nome in NOMES and disponivel():
        try:
            keyring.delete_password(SERVICO, nome)
        except (PasswordDeleteError, KeyringError):
            pass


def situacao() -> dict:
    return {nome: bool(ler(nome)) for nome in NOMES}
