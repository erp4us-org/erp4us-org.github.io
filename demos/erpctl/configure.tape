Output configure.raw.gif
Output configure.txt
Source terminal.tape

Sleep 350ms
Type "erpctl --root ./config init --profile development"
Enter
Wait+Screen /development, nightly/
Sleep 600ms
Type "erpctl --root ./config config validate"
Enter
Wait+Screen /Deployment configuration is valid/
Sleep 600ms
Type "erpctl --root ./config doctor"
Enter
Wait+Screen /local Docker access are ready/
Sleep 5s
Screenshot configure.png
Sleep 250ms
