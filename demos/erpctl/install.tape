Output install.raw.gif
Output install.txt
Source terminal.tape
Set PlaybackSpeed 1.25

# Images have been built or cached before recording; this is a fresh deployment.
Sleep 350ms
Type `erpctl release validate release.json --signature release.sig \`
Enter
Type `  --public-key "$RELEASE_KEY" --sha256 "$RELEASE_SHA"`
Enter
Wait+Screen /signature verified/
Sleep 900ms
Type `erpctl --root ./dev install --manifest release.json \`
Enter
Type `  --signature release.sig --public-key "$RELEASE_KEY" \`
Enter
Type `  --port "$DEMO_PORT"`
Enter
Wait+Screen@45s /installed: .* on 127\.0\.0\.1:/
Sleep 5s
Screenshot install.png
Sleep 250ms
