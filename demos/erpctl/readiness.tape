Output readiness.raw.gif
Output readiness.txt
Source terminal.tape

Sleep 350ms
Type "erpctl --root ./dev stop"
Enter
Wait+Screen /Deployment stopped/
Sleep 450ms
Type "erpctl --root ./dev status"
Enter
Wait+Screen /loopback endpoint not ready/
Sleep 1s
Type "erpctl --root ./dev start"
Enter
Wait+Screen /Deployment started/
Sleep 450ms
Type "erpctl --root ./dev status --require-ready"
Enter
Wait+Screen /loopback endpoint ready/
Sleep 5s
Screenshot readiness.png
Sleep 250ms
