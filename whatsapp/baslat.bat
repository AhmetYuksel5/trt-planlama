@echo off
REM WhatsApp botu - gizli dongu (gizli.vbs ile pencere acmadan calisir).
REM Bot kapanirsa (coktu / bekci yeniden baslatti) 10 sn sonra yeniden acar. Kayitlar: bot-log.txt
cd /d "%~dp0"
:loop
if exist bot-log.txt for %%A in (bot-log.txt) do if %%~zA GTR 20000000 move /y bot-log.txt bot-log.eski.txt >nul
echo [%date% %time%] Bot baslatiliyor...>> bot-log.txt
node bot.js >> bot-log.txt 2>&1
echo [%date% %time%] Bot durdu (kod %errorlevel%), 10 sn sonra yeniden baslatilacak.>> bot-log.txt
ping -n 11 127.0.0.1 >nul
goto loop
