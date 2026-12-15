#!/bin/bash
# WhatsApp botu - Mac dongusu (launchd bunu acilista penceresiz calistirir; acilis-kur.sh).
# Bot kapanirsa (coktu / bekci yeniden baslatti) 10 sn sonra yeniden acar. Kayitlar: bot-log.txt
# caffeinate -is: bot calistikca Mac uykuya gecmez (ekran kapanabilir).
cd "$(dirname "$0")" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:$PATH"
while true; do
  if [ -f bot-log.txt ] && [ "$(stat -f%z bot-log.txt)" -gt 20000000 ]; then mv -f bot-log.txt bot-log.eski.txt; fi
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Bot baslatiliyor..." >> bot-log.txt
  caffeinate -is node bot.js >> bot-log.txt 2>&1
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Bot durdu (kod $?), 10 sn sonra yeniden baslatilacak." >> bot-log.txt
  sleep 10
done
