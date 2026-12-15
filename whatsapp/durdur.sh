#!/bin/bash
# Bu klasordeki botu durdurur: launchd hizmetini (acilista baslatan) ve calisan node surecini kapatir.
# Baska klasordeki node programlarina dokunmaz. Yeniden baslatmak: ./baslat-hizmet.sh
cd "$(dirname "$0")" || exit 1
ETIKET="net.plannersflow.wabot"
launchctl bootout "gui/$(id -u)/$ETIKET" 2>/dev/null
if [ -f bot.kilit ]; then
  PID=$(sed -E 's/.*"pid":([0-9]+).*/\1/' bot.kilit)
  if [ -n "$PID" ] && ps -p "$PID" -o comm= | grep -qi node; then kill "$PID" 2>/dev/null; sleep 2; kill -9 "$PID" 2>/dev/null; fi
  rm -f bot.kilit
fi
echo "Bot durduruldu."
