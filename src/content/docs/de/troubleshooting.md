---
title: Fehlerbehebung
description: Die Meldungen, die erpctl am häufigsten ausgibt, was sie bedeuten und was zu tun ist.
locale: de
slug: troubleshooting
translationKey: troubleshooting
order: 6
---

`erpctl` gibt Fehler als `erpctl: <Meldung>` aus und endet mit einem Exit-Code ungleich 0. Mit `--output json` gibt es stattdessen `{"code": …, "message": …}` aus. Die Meldungen sind auf Englisch.

## Meldungen von erpctl

| Meldung                                                                                                                  | Exit | Was zu tun ist                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------ | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no stack has been generated; run erpctl init first`                                                                     | 7    | Führe `erpctl init` aus. Hast du das schon getan, nutzt du ein anderes Deployment-Verzeichnis: Arbeite im selben Verzeichnis oder gib dasselbe `--root` an.                                                                                                                   |
| `compose.yaml is missing; run erpctl in the erp4us-platform directory or pass --platform-dir`                            | 6    | Wechsle mit `cd` in den Platform-Checkout oder ergänze `--platform-dir`.                                                                                                                                                                                                      |
| `images not published yet: ui. For development, build them with --build-from BACKEND_CHECKOUT and --ui-from UI_CHECKOUT` | 5    | Derzeit erwartet: Das Image der Oberfläche ist nicht veröffentlicht ([erp4us-ui#328](https://github.com/erp4us-org/erp4us-ui/issues/328)). Führe `erpctl up --ui-from ../erp4us-ui` mit einem erp4us-ui-Checkout aus. `--build-from` nur, wenn weitere Images genannt werden. |
| `… is not a checkout of the erp4us-ui repository`                                                                        | 6    | `--ui-from` muss auf das Wurzelverzeichnis eines erp4us-ui-Checkouts zeigen (das mit dem `Dockerfile`).                                                                                                                                                                       |
| `the stack was generated for https://…; remove the deployment directory to start over with other settings`               | 8    | Host, Port und Lauschadresse lassen sich nach `init` nicht ändern. Führe `init` ohne sie aus, oder fang neu an wie unter [Installieren](../install/#2-installation-erzeugen-erpctl-init) beschrieben.                                                                         |
| `the host name must be a lowercase DNS name with at least one dot, …`                                                    | 6    | Nimm einen Namen wie `erp.example.com`: Kleinbuchstaben, mindestens ein Punkt.                                                                                                                                                                                                |
| `the stack directory is incomplete, not private or was changed by hand`                                                  | 6    | `.erp4us/stack` und seine privaten Dateien müssen `0700`/`0600` bleiben und dir gehören. Stelle die Rechte wieder her, etwa mit `chmod 700 .erp4us/stack` und `chmod 600 .erp4us/stack/compose.env`.                                                                          |
| `this deployment holds a signed Master Data install; use a separate --root`                                              | 8    | Das Verzeichnis gehört zu einer `erpctl install`-Entwicklungsinstallation. Nutze für diesen Stack ein anderes `--root`.                                                                                                                                                       |
| `Docker is not installed or is not on PATH`                                                                              | 9    | Installiere Docker Engine mit dem Compose-Plugin. `erpctl doctor` prüft die Einrichtung.                                                                                                                                                                                      |
| `docker compose build failed; see its output above`                                                                      | 9    | Meist der Bau der Oberfläche. Lies die Ausgabe des Baus; er braucht Internetzugang, um Pakete zu laden.                                                                                                                                                                       |
| `docker compose up failed; see its output above` oder `docker compose up timed out`                                      | 9    | Ein Dienst wurde nicht gesund. Siehe [Ein Dienst startet nicht](#ein-dienst-startet-nicht).                                                                                                                                                                                   |
| `docker compose exited with status …`                                                                                    | 9    | Der Befehl, den du mit `erpctl compose --` ausgeführt hast, ist fehlgeschlagen; seine eigene Ausgabe nennt den Grund.                                                                                                                                                         |

## Meldungen von Docker Compose

| Meldung                                                   | Was zu tun ist                                                                                                                                                      |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `required variable … is missing a value: Run erpctl init` | Deiner `compose.env` fehlt ein Wert, den die aktuelle `compose.yaml` braucht. Nach einem Update siehe [Neue Geheimnisse](../updates-and-backups/#aktuelle-grenzen). |
| `required variable … is missing a value: Run erpctl up`   | Du hast `docker compose` direkt aufgerufen. Nutze `erpctl compose -- …`, das die Image-Festlegungen mitgibt.                                                        |
| `address already in use` am Port des Proxys               | Ein anderes Programm nutzt den Port. Beende es, oder fang mit `erpctl init --port …` in einer neuen Installation an.                                                |

## Ein Dienst startet nicht

```sh
erpctl compose -- ps --all
erpctl compose -- logs --tail 100 keycloak
```

Ersetze `keycloak` durch den Dienst, der nicht gesund ist. Auf einem langsamen Server gibst du mit `erpctl up --wait-timeout 1200` mehr Zeit.

## Der Browser verbindet nicht oder warnt

- **Warnung zum Zertifikat:** Importiere `.erp4us/stack/tls/ca.pem` als vertrauenswürdige Zertifizierungsstelle; siehe [Erste Anmeldung](../install/#4-erste-anmeldung).
- **Geht auf dem Server, aber nicht von anderen Rechnern:** Standardmäßig lauscht der Port nur auf `127.0.0.1`, und `erp4us.localhost` meint immer den Rechner, auf dem der Browser läuft. Nutze `--host` und `--listen` in einer neuen Installation und sorge dafür, dass dein DNS den Namen auf den Server zeigen lässt.
- **Administratorpasswort vergessen:** Die Datei `admin-password` gilt nur für die erste Anmeldung. Setze das Passwort in der Keycloak-Verwaltungskonsole unter `https://HOST/admin/` zurück.

## Weiterhin ratlos?

Frag in den [erp4us-Diskussionen](https://github.com/erp4us-org/erp4us/discussions) oder eröffne ein Issue in [erp4us-platform](https://github.com/erp4us-org/erp4us-platform/issues). Veröffentliche nie den Inhalt von `.erp4us/`.

Weiter: [erp4us benutzen](../using-erp4us/).
