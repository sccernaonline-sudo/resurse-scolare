@echo off
rem Actualizeaza lista materialelor pentru portalul deschis de pe laptop (fara push).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0assets\genereaza-lista-locala.ps1"
pause
