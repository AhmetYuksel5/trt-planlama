#!/bin/bash
# Acilista kendiliginden baslatma (Windows'taki Baslangic kisayolunun karsiligi): kullanicinin launchd hizmeti.
# Tek baslatici budur: pm2, cron ya da ikinci bir hizmet EKLEME (ayni oturumla iki bot birbirini dusurur).
cd "$(dirname "$0")" || exit 1
KLASOR="$(pwd)"
ETIKET="net.plannersflow.wabot"
PLIST="$HOME/Library/LaunchAgents/$ETIKET.plist"
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$ETIKET</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$KLASOR/baslat.sh</string></array>
  <key>WorkingDirectory</key><string>$KLASOR</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>10</integer>
  <key>StandardOutPath</key><string>/dev/null</string>
  <key>StandardErrorPath</key><string>/dev/null</string>
</dict>
</plist>
PL
plutil -lint "$PLIST" >/dev/null && echo "Hizmet dosyasi yazildi: $PLIST"
chmod +x baslat.sh durdur.sh baslat-hizmet.sh qr-baglan.command
