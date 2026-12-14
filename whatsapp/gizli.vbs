' WhatsApp botunu PENCERESIZ baslatir (baslat.bat dongusu). Baslangic klasorundeki kisayol bunu calistirir.
Set fso = CreateObject("Scripting.FileSystemObject")
d = fso.GetParentFolderName(WScript.ScriptFullName)
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = d
sh.Run "cmd /c """ & d & "\baslat.bat""", 0, False
