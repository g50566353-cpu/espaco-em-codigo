@echo off
rem Abre a Zabele no Windows. Na primeira vez, mostra o que vai instalar e pergunta.
setlocal
cd /d "%~dp0"

set "PY="
where py >nul 2>nul && py -3 -c "import sys; sys.exit(sys.version_info < (3, 11))" >nul 2>nul && set "PY=py -3"
if not defined PY python -c "import sys; sys.exit(sys.version_info < (3, 11))" >nul 2>nul && set "PY=python"
if not defined PY (
  echo Falta o Python 3.11 ou mais novo. Baixe em https://www.python.org/downloads/ e abra este arquivo de novo.
  pause
  exit /b 1
)

if exist ".venv\instalado.txt" fc /b requirements.txt ".venv\instalado.txt" >nul 2>nul && goto abrir
echo Para funcionar, a Zabele precisa destes pacotes, baixados do pypi.org para a pasta .venv daqui de dentro:
echo.
findstr /v /b "#" requirements.txt
echo.
set "RESPOSTA="
set /p "RESPOSTA=Posso instalar? (s/n) "
if /i not "%RESPOSTA:~0,1%"=="s" (
  echo Nada foi instalado.
  pause
  exit /b 0
)
%PY% -m venv .venv || goto falhou
".venv\Scripts\python.exe" -m pip install --quiet --index-url https://pypi.org/simple -r requirements.txt || goto falhou
copy /y requirements.txt ".venv\instalado.txt" >nul

:abrir
".venv\Scripts\python.exe" -m app %*
if errorlevel 1 pause
exit /b

:falhou
echo A instalacao falhou. Veja a mensagem acima.
pause
exit /b 1
