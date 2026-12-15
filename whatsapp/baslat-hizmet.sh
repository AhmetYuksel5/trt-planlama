#!/bin/bash
# Botu arka planda (penceresiz) baslatir: launchd hizmetini yukler. Acilista da kendiliginden kalkar.
# Hizmet dosyasi yoksa once ./acilis-kur.sh
ETIKET="net.plannersflow.wabot"
PLIST="$HOME/Library/LaunchAgents/$ETIKET.plist"
if [ ! -f "$PLIST" ]; then echo "Hizmet kurulu degil: once ./acilis-kur.sh"; exit 1; fi
launchctl bootout "gui/$(id -u)/$ETIKET" 2>/dev/null
launchctl bootstrap "gui/$(id -u)" "$PLIST" && echo "Bot arka planda baslatildi."
