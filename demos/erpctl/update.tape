Output update.raw.gif
Output update.txt
Source terminal.tape

Sleep 350ms
Type `erpctl --root ./dev update plan --from "$INSTALLED_VERSION" \`
Enter
Type `  --manifest candidate.json --signature candidate.sig \`
Enter
Type `  --public-key "$RELEASE_KEY"`
Enter
Wait+Screen /nightly\.1 -> .*nightly\.2/
Sleep 1s
Type `erpctl --root ./dev update download --manifest candidate.json \`
Enter
Type `  --signature candidate.sig --public-key "$RELEASE_KEY"`
Enter
Wait+Screen@25s /Downloaded images for/
Sleep 700ms
Type "erpctl --root ./dev update status"
Enter
Wait+Screen /Last download succeeded/
Sleep 5s
Screenshot update.png
Sleep 250ms
