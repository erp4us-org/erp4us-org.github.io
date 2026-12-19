---
title: Fehlerbehebung
description: Die Meldungen, die nabsctl am häufigsten ausgibt, was sie bedeuten und was zu tun ist.
locale: de
slug: troubleshooting
translationKey: troubleshooting
order: 6
---

`nabsctl` gibt Fehler als `nabsctl: <Meldung>` aus und endet mit einem Exit-Code ungleich 0. Mit `--output json` gibt es stattdessen `{"code": …, "message": …}` aus. Die Meldungen sind auf Englisch.

## Meldungen von nabsctl

| Meldung                                                                                                    | Exit | Was zu tun ist                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no stack has been generated; run nabsctl init first`                                                      | 7    | Führe `nabsctl init` aus. Hast du das schon getan, nutzt du ein anderes Deployment-Verzeichnis: Arbeite im selben Verzeichnis oder gib dasselbe `--root` an.                                                    |
| `compose.yaml is missing; run nabsctl in the platform directory or pass --platform-dir`                    | 6    | Wechsle mit `cd` in den Platform-Checkout oder ergänze `--platform-dir`.                                                                                                                                        |
| `images not published yet: …`                                                                              | 5    | Die ausgecheckte `images.lock` nennt für diese Dienste kein veröffentlichtes Image. Führe `git pull` im Platform-Checkout aus. Nur auf einem Entwicklungszweig baust du sie mit `--build-from` und `--ui-from`. |
| `… is not a checkout of the ui repository`                                                                 | 6    | `--ui-from` muss auf das Wurzelverzeichnis eines ui-Checkouts zeigen (das mit dem `Dockerfile`).                                                                                                                |
| `the stack was generated for https://…; remove the deployment directory to start over with other settings` | 8    | Host, Port und Lauschadresse lassen sich nach `init` nicht ändern. Führe `init` ohne sie aus, oder fang neu an wie unter [Installieren](../install/#2-installation-erzeugen-nabsctl-init) beschrieben.          |
| `the host name must be a lowercase DNS name with at least one dot, …`                                      | 6    | Nimm einen Namen wie `erp.example.com`: Kleinbuchstaben, mindestens ein Punkt.                                                                                                                                  |
| `the stack directory is incomplete, not private or was changed by hand`                                    | 6    | `.nabs/stack` und seine privaten Dateien müssen `0700`/`0600` bleiben und dir gehören. Stelle die Rechte wieder her, etwa mit `chmod 700 .nabs/stack` und `chmod 600 .nabs/stack/compose.env`.                  |
| `demo data needs Sales and Inventory; start them with nabsctl up --profile all`                            | 6    | Starte diese Profile und führe `nabsctl demo-data` für eine leere Firma aus.                                                                                                                                    |
| `the backup is damaged or incomplete: …`                                                                   | 4    | Eine Datei der Sicherung fehlt oder weicht von `backup.json` ab. Nimm eine andere Kopie der Sicherung.                                                                                                          |
| `the backup was made with another images.lock; …`                                                          | 5    | Checke die Platform-Revision der Sicherung aus (ihre `images.lock` liegt in der Sicherung), stelle wieder her, dann `git pull` und `nabsctl update`.                                                            |
| `restore needs an empty deployment: … already exists`                                                      | 8    | Wähle ein leeres `--root` und einen Host ohne gleichnamige Volumes. Beim Stoppen bleiben die Volumes erhalten. Siehe [Wiederherstellen](../updates-and-backups/#wiederherstellen).                              |
| `Docker is not installed or is not on PATH`                                                                | 9    | Installiere Docker Engine mit dem Compose-Plugin. `nabsctl doctor` prüft die Einrichtung.                                                                                                                       |
| `docker compose build failed; see its output above`                                                        | 9    | Nur mit `--build-from` oder `--ui-from` auf einem Entwicklungszweig. Lies die Ausgabe des Baus; er braucht Internetzugang, um Pakete zu laden.                                                                  |
| `docker compose up failed; see its output above` oder `docker compose up timed out`                        | 9    | Ein Dienst wurde nicht gesund. Siehe [Ein Dienst startet nicht](#ein-dienst-startet-nicht).                                                                                                                     |
| `docker compose exited with status …`                                                                      | 9    | Der Befehl, den du mit `nabsctl compose --` ausgeführt hast, ist fehlgeschlagen; seine eigene Ausgabe nennt den Grund.                                                                                          |

## Meldungen von Docker Compose

| Meldung                                                    | Was zu tun ist                                                                                                                                                    |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `required variable … is missing a value: Run nabsctl init` | Deiner `compose.env` fehlt ein Wert, den die aktuelle `compose.yaml` braucht. Führe nach `git pull` `nabsctl update` aus: Es ergänzt die fehlenden Einstellungen. |
| `required variable … is missing a value: Run nabsctl up`   | Du hast `docker compose` direkt aufgerufen. Nutze `nabsctl compose -- …`, das die Image-Festlegungen mitgibt.                                                     |
| `address already in use` am Port des Proxys                | Ein anderes Programm nutzt den Port. Beende es, oder fang mit `nabsctl init --port …` in einer neuen Installation an.                                             |

## Ein Dienst startet nicht

```sh
nabsctl compose -- ps --all
nabsctl compose -- logs --tail 100 keycloak
```

Ersetze `keycloak` durch den Dienst, der nicht gesund ist. Auf einem langsamen Server gibst du mit `nabsctl up --wait-timeout 1200` mehr Zeit.

## Der Browser verbindet nicht oder warnt

- **Warnung zum Zertifikat:** Importiere `.nabs/stack/tls/ca.pem` als vertrauenswürdige Zertifizierungsstelle; siehe [Erste Anmeldung](../install/#4-erste-anmeldung).
- **Geht auf dem Server, aber nicht von anderen Rechnern:** Standardmäßig lauscht der Port nur auf `127.0.0.1`, und `nabs.localhost` meint immer den Rechner, auf dem der Browser läuft. Nutze `--host` und `--listen` in einer neuen Installation und sorge dafür, dass dein DNS den Namen auf den Server zeigen lässt.
- **Passwort vergessen?** Bitte die Benutzerverwaltung um ein neues Passwort. Für den ersten Administrator nutze die separate Konsole unter `https://HOST:8444/admin/` auf dem Server. Siehe [Erste Anmeldung](../install/#4-erste-anmeldung).

## Weiterhin ratlos?

Frag in den [Diskussionen zu Not Another Business System](https://github.com/notbs-org/core/discussions) oder eröffne ein Issue in [platform](https://github.com/notbs-org/platform/issues). Veröffentliche nie den Inhalt von `.nabs/`.

Weiter: [Not Another Business System benutzen](../using-nabs/).
