@echo off
REM QR ile (yeniden) baglama. Calisan botu kapatir, eski oturumu "auth.eski-<tarih>" adiyla saklar, QR gosterir.
REM Baglaninca 2 dk sonra pencere KENDILIGINDEN kapanir ve gizli bot baslar. Pencereyi X ile KAPATMA.
title WhatsApp Bot - QR ile baglan
mode con cols=120 lines=62
cd /d "%~dp0"
echo Calisan bot kapatiliyor...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0durdur.ps1"
ping -n 4 127.0.0.1 >nul
for /f %%t in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set "DAMGA=%%t"
if exist auth ren auth "auth.eski-%DAMGA%"
if exist "auth.eski-%DAMGA%" echo Eski oturum auth.eski-%DAMGA% adiyla saklandi.
set "WA_QR_PENCERE=1"
echo.
echo Telefonda: WhatsApp ^> Ayarlar ^> Bagli Cihazlar
echo   1) Listede bu botun ESKI kaydi varsa once ondan CIKIS YAP.
echo   2) "Cihaz Bagla" ile QR'i okut. QR ayrica tarayicida da acilir (qr.html). QR 20 sn'de bir yenilenir.
echo   "QR TAMAM" yazisindan 2 dk sonra pencere kendiliginden kapanir. Pencereye TIKLAMA, X ile KAPATMA.
echo.
node bot.js
set "WA_QR_PENCERE="
echo.
echo Gizli bot baslatiliyor...
wscript "%~dp0gizli.vbs"
ping -n 6 127.0.0.1 >nul
