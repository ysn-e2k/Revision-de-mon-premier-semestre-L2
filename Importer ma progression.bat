@echo off
rem Ouvre le site sur l'import de la progression. Rien a installer : le site s'ouvre dans le navigateur, meme sans internet.
setlocal
set "PAGE=%~dp0importer.html"
if not exist "%PAGE%" goto absent
if not exist "%~dp0js\app.js" goto absent

rem Si les fichiers .html s'ouvrent dans un editeur de code, on passe par Edge, present sur tous les Windows.
set "APP="
for /f "tokens=3*" %%A in ('%SystemRoot%\System32\reg.exe query "HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.html\UserChoice" /v ProgId 2^>nul ^| %SystemRoot%\System32\find.exe "ProgId"') do set "APP=%%A %%B"
echo "%APP%" | %SystemRoot%\System32\findstr.exe /i "code notepad sublime txtfile cursor atom webstorm" >nul && goto edge
start "" "%PAGE%"
exit /b

:edge
start "" msedge "%PAGE%"
exit /b

:absent
echo.
echo   Il manque des fichiers du site a cote de ce lanceur.
echo.
echo   Si le dossier est dans un fichier .zip : clic droit sur le .zip,
echo   puis "Extraire tout", et relance ce fichier depuis le dossier extrait.
echo.
pause
