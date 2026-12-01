Output backup.raw.gif
Output backup.txt
Source terminal.tape

Sleep 350ms
Type "erpctl --root ./dev backup create"
Enter
Wait+Screen@25s /Backup created at/
Sleep 1s
Type "erpctl backup verify ./dev/backups/*"
Enter
Wait+Screen /Backup .* verified/
Sleep 6s
Screenshot backup.png
Sleep 250ms
