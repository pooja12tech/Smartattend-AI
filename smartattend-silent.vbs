Set WshShell = CreateObject("WScript.Shell")
strPath = WScript.ScriptFullName
strDir = Left(strPath, InStrRev(strPath, "\"))
WshShell.Run """" & strDir & "smartattend-launcher.bat""", 0, False
Set WshShell = Nothing
