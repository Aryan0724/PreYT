' Runs the PreYT publish trigger once at logon, with no console window.
'
' Why: Windows Task Scheduler's "start when available" does not reliably run a
' missed task after sleep or hibernate. On Nov 24 the machine was off overnight,
' every 2-hour repetition was missed, and the day started one post behind until
' a manual dispatch. A logon hook closes that gap.
'
' The workflow gate makes the extra dispatch free: when no post is due, the
' gate job exits in about a minute and nothing is installed or built.
'
' Install by copying this file to:
'   %APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup
' Remove it from that folder to undo.

Set sh = CreateObject("WScript.Shell")
sh.Run "powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File ""D:\research\diamond-intelligence-next\scripts\trigger-publish.ps1""", 0, False
