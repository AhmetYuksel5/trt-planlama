#!/bin/bash
# QR ile (yeniden) baglama - Finder'da cift tiklaninca Terminal'de acilir.
# Calisan botu kapatir, eski oturumu "auth.eski-<tarih>" adiyla saklar, QR gosterir (tarayicida qr.html da acilir).
# Baglaninca 2 dk sonra kendiliginden biter ve bot arka planda baslar. Pencereyi KAPATMA.
cd "$(dirname "$0")" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:$PATH"
printf '\e[8;62;120t'
echo "Calisan bot kapatiliyor..."
./durdur.sh
sleep 3
DAMGA=$(date +%Y%m%d-%H%M%S)
if [ -d auth ]; then mv auth "auth.eski-$DAMGA" && echo "Eski oturum auth.eski-$DAMGA adiyla saklandi."; fi
echo
echo "Telefonda: WhatsApp > Ayarlar > Bagli Cihazlar"
echo "  1) Listede bu botun ESKI kaydi varsa once ondan CIKIS YAP."
echo "  2) \"Cihaz Bagla\" ile QR'i okut. QR ayrica tarayicida da acilir (qr.html). QR 20 sn'de bir yenilenir."
echo "  \"QR TAMAM\" yazisindan 2 dk sonra kendiliginden biter. Pencereyi KAPATMA."
echo
WA_QR_PENCERE=1 caffeinate -is node bot.js
echo
echo "Bot arka planda baslatiliyor..."
./baslat-hizmet.sh
sleep 3
