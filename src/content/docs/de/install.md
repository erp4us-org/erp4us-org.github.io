---
title: Installieren
description: erpctl herunterladen, die Installation mit erpctl init erzeugen, mit erpctl up starten und als Administrator anmelden.
locale: de
slug: install
translationKey: install
order: 2
---

Prüfe zuerst die [Voraussetzungen](../overview/#voraussetzungen). Hostnamen wie `erp.example.com` sind Beispiele.

## 1. erpctl und die Platform-Dateien holen

```sh
git clone https://github.com/erp4us-org/erp4us-platform
cd erp4us-platform
curl -fsSL -o erpctl https://github.com/erp4us-org/erp4us-platform/releases/download/erpctl-latest/erpctl
sudo install -m 0755 erpctl /usr/local/bin/erpctl
erpctl version
```

`erpctl` ist eine einzelne statische Datei, gebaut aus dem `main`-Zweig der Platform.

Führe die Befehle im Checkout aus. Gib andernorts sowohl `--platform-dir /pfad/zu/erp4us-platform` als auch `--root /pfad/zu/erp4us-platform/.erp4us` an.

## 2. Installation erzeugen: `erpctl init`

```sh
erpctl init
```

```text
Deployment initialized (production, stable)
Stack secrets and certificates created in /srv/erp4us-platform/.erp4us/stack
Next: erpctl up, then open https://erp4us.localhost
```

Standardmäßig antwortet erp4us unter `https://erp4us.localhost` auf Port 443 und lauscht nur auf `127.0.0.1`. Dann erreicht es nur ein Browser auf dem Server selbst. Lege die Adresse vor dem ersten Start fest:

| Option          | Standard           | Zweck                                                                                                                                             |
| --------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--host NAME`   | `erp4us.localhost` | Der Name, den Nutzer öffnen. Ein DNS-Name in Kleinbuchstaben mit mindestens einem Punkt. Dein DNS muss ihn auf den Server zeigen lassen.          |
| `--port PORT`   | `443`              | Der HTTPS-Port auf dem Server.                                                                                                                    |
| `--listen ADDR` | `127.0.0.1`        | Die Adresse, an die der Port gebunden wird. Loopback für einen einzelnen Rechner oder hinter deinem eigenen Proxy; `0.0.0.0` öffnet ihn ins Netz. |
| `--root DIR`    | `.erp4us`          | Das Deployment-Verzeichnis. Das übergeordnete Verzeichnis muss existieren. Gib bei jedem späteren Befehl dasselbe `--root` an.                    |

Beispiel für einen Server im Büronetz:

```sh
erpctl init --host erp.example.com --listen 0.0.0.0
```

Die Einstellungen stehen nach dem Erzeugen fest. Ein erneutes `erpctl init` mit denselben Einstellungen ändert nichts; mit anderen bricht es mit `the stack was generated for …` ab. Um eine Installation ohne Daten neu anzulegen, führe `erpctl down --volumes` aus, lösche `.erp4us/` und starte `init` erneut.

### Was init erzeugt

Alles landet in `.erp4us/` (Modus `0700`, von Git ignoriert). Es ist die einzige Kopie dieser Geheimnisse: [sichere es](../updates-and-backups/#sicherungen) und gib es nie weiter.

| Datei in `.erp4us/stack/`     | Inhalt                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| `compose.env`                 | Host, Port, Lauschadresse und alle Passwörter für Datenbanken, NATS, Keycloak und Objektspeicher |
| `admin-password`              | Einmalpasswort des ersten Administrators `admin`                                                 |
| `secrets/keycloak-realm.json` | Der Keycloak-Realm `erp4us` mit dem Workspace-Client und dem Benutzer `admin`                    |
| `secrets/`                    | Schlüssel für Objektspeicher und Modell-Gateway sowie die privaten TLS-Schlüssel                 |
| `tls/ca.pem`, `tls/site.pem`  | Eine lokale Zertifizierungsstelle und das von ihr für deinen Hostnamen ausgestellte Zertifikat   |
| `identity-policy.json`        | Erster Administrator und Pfad zu den von Registry verwalteten Rechten                            |
| `workspace-models.json`       | Einstellungen des Assistenten: Modellrouten, Preise und Monatsbudget                             |

Der private Schlüssel der lokalen Zertifizierungsstelle wird nicht aufbewahrt. Das Zertifikat gilt 825 Tage.

## 3. Starten: `erpctl up`

```sh
erpctl up
```

`up` lädt die in `images.lock` festgelegten Images, startet den Kern und wartet, bis jede Zustandsprüfung besteht (bis zu 600 Sekunden; änderbar mit `--wait-timeout`). Der erste Lauf dauert einige Minuten.

```text
erp4us is running at https://erp4us.localhost
Sign in as admin; the first-login password is in /srv/erp4us-platform/.erp4us/stack/admin-password (Keycloak asks you to replace it).
To avoid browser warnings, trust /srv/erp4us-platform/.erp4us/stack/tls/ca.pem.
```

### Profile

Geschäftsbereiche fügst du mit `--profile` hinzu. Wiederhole die Option oder nutze `all`:

```sh
erpctl up --profile sales --profile inventory
erpctl up --profile all
```

Profile: `sales`, `purchasing`, `inventory`, `manufacturing`, `diagnostics`, `all`. Gib bei jedem `up` dieselben Optionen an. Der Einkauf für Aufträge liest den Bestand aus dem Lager: mit `purchasing` und ohne `inventory` antwortet dieser Teil mit einem Fehler.

Zum Ausprobieren füllt `erpctl demo-data` nach `erpctl up --profile all` eine leere Installation mit erfundenen Beispieldaten: Artikel, Partner, Bestand und offene Angebote.

## 4. Erste Anmeldung

1. Öffne die Adresse, die `erpctl up` ausgegeben hat, zum Beispiel `https://erp4us.localhost`.
2. Dein Browser warnt vor dem Zertifikat, weil er die lokale Zertifizierungsstelle nicht kennt. Importiere `.erp4us/stack/tls/ca.pem` als vertrauenswürdige Zertifizierungsstelle in Browser oder Betriebssystem jedes Rechners, der erp4us nutzt. Alternativ stellst du einen TLS-Proxy mit vertrauenswürdigem Zertifikat davor.
3. Melde dich als `admin` mit dem Passwort vom Server an:

   ```sh
   cat .erp4us/stack/admin-password
   ```

4. Keycloak verlangt ein neues Passwort: mindestens 12 Zeichen, nicht der Benutzername. Das erzeugte Passwort gilt danach nicht mehr.

Die Verwaltungskonsole für die Anmeldung hat eine eigene Adresse: `https://HOST:8444/admin/`. Nimm den Hostnamen aus `init`. Die Konsole lauscht standardmäßig auf `127.0.0.1`, auch mit `--listen 0.0.0.0`. Nutze von einem anderen Rechner den [privaten Tunnel aus der Betriebsanleitung](https://github.com/erp4us-org/erp4us-platform/blob/main/docs/operations.md#self-hosted-install). Für das Konsolenkonto `admin` gilt `KEYCLOAK_ADMIN_PASSWORD` aus `.erp4us/stack/compose.env`.

## Stoppen, starten und nachsehen

```sh
erpctl down                          # Container stoppen und entfernen; Daten bleiben
erpctl up                            # wieder starten, mit denselben Optionen wie zuvor
erpctl compose -- ps                 # jeder docker-compose-Unterbefehl
erpctl compose -- logs keycloak
```

`erpctl down --volumes` löscht alle Datenbanken, Dokumente und Schlüsselspeicher. Das lässt sich nicht rückgängig machen.

Nach einem Neustart des Servers starten die Container von selbst, sobald Docker läuft, außer du hast sie gestoppt.

## Updates

Mit dem Profil `diagnostics` und laufendem `erpctl agent` kannst du ein neueres Release unter **Administration → System** prüfen und das Update bestätigen. Die manuellen Schritte stehen unter [Updates und Sicherungen](../updates-and-backups/).

## Weitere Benutzer

Personen legst du in Administration → Benutzer an; was jede Rolle darf, wählst du in Administration → Rollen. Viele Benutzer auf einmal liest `erpctl demo-data --users DATEI` aus einer Datei; siehe [Self-hosted install](https://github.com/erp4us-org/erp4us-platform/blob/main/docs/operations.md#self-hosted-install) im englischen Betriebshandbuch der Plattform.

Weiter: [Ein KI-Modell anbinden](../ai-model/).
