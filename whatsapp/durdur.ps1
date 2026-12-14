# Bu klasordeki botu durdurur: baslat.bat dongusunu ve onun calistirdigi node surecini kapatir.
# Baska klasordeki node programlarina dokunmaz.
$d = $PSScriptRoot
$bat = (Join-Path $d 'baslat.bat').ToLower()
$cmds = Get-CimInstance Win32_Process -Filter "Name='cmd.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.ToLower().Contains($bat) }
foreach ($c in $cmds) {
  Get-CimInstance Win32_Process -Filter "ParentProcessId=$($c.ProcessId)" | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Stop-Process -Id $c.ProcessId -Force -ErrorAction SilentlyContinue
}
$k = Join-Path $d 'bot.kilit'
if (Test-Path $k) {
  try {
    $p = [int]((Get-Content $k -Raw | ConvertFrom-Json).pid)
    $pr = Get-Process -Id $p -ErrorAction Stop
    if ($pr.ProcessName -eq 'node') { Stop-Process -Id $p -Force }
  } catch {}
  Remove-Item $k -Force -ErrorAction SilentlyContinue
}
Write-Host "Bot durduruldu."
