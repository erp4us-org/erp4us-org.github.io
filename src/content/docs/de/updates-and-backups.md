---
title: Updates und Sicherungen
description: Eine Installation mit einem Klick oder mit erpctl update aktualisieren, einzelne Dienste aus der Verwaltungsoberfläche aktualisieren und die ganze Installation sichern und wiederherstellen.
locale: de
slug: updates-and-backups
translationKey: updates-and-backups
order: 5
---

## Updates

Jedes Release ist nach seinem Datum benannt, etwa `2026.12.16.1`, und hat einen Changelog. Die Fußzeile des Workspace zeigt das laufende Release; auf dem Server zeigt es `erpctl status`.

### Mit einem Klick

Wenn das Profil `diagnostics` aktiv ist und der Host-Agent läuft (siehe [unten](#einzelne-dienste-aus-der-verwaltungsoberfläche)), sucht er stündlich nach einem neueren Release. Administration → System zeigt dann das neue Release und was darin neu ist. Nach deiner Bestätigung

1. prüft der Agent, ob 4 GiB Speicherplatz frei sind;
2. legt er mit `erpctl backup create` eine Sicherung an;
3. bringt er den Platform-Checkout auf das neue Release und lädt `erpctl-latest` und prüft die Prüfsumme;
4. führt er `erpctl update` aus und wartet, bis jeder Dienst bereit ist.

Schlägt das Update fehl, versucht der Agent zum vorigen Release zurückzukehren. Die Sicherung bleibt. Prüfe `erpctl status` und den Zustand der Dienste, bevor du weiterarbeitest. Der [Beispieldienst](https://github.com/erp4us-org/erp4us-platform/blob/main/docs/operations.md#the-whole-stack-to-a-newer-release) startet den Agenten mit der heruntergeladenen Datei.

### Von Hand

Jedes Image ist per Digest festgelegt: die erp4us-Images in `images.lock`, die Images von Drittanbietern in `compose.yaml`. Eine neue Version ist ein neuerer Platform-Checkout, und `erpctl update` bringt die Installation auf diesen Stand. Die Daten-Volumes bleiben.

1. [Lege eine Sicherung an](#sicherungen).
2. Hol die neue Version und das passende `erpctl`:

   ```sh
   git pull
   curl -fsSL -o erpctl https://github.com/erp4us-org/erp4us-platform/releases/download/erpctl-latest/erpctl
   sudo install -m 0755 erpctl /usr/local/bin/erpctl
   ```

3. Wende sie an:

   ```sh
   erpctl update
   ```

`update`:

- ergänzt Einstellungen, die die neue Version braucht und die in deiner `.erp4us/stack/compose.env` fehlen; vorhandene Werte bleiben;
- gibt dem Administrator `admin` die Berechtigungen der neuen Version; andere Benutzer behalten ihre;
- lädt die Images, erstellt die Container der Profile neu, die du mit `erpctl up` gestartet hast, und wartet, bis jede Zustandsprüfung besteht (bis zu 600 Sekunden; änderbar mit `--wait-timeout`).

Es meldet die neuen Einstellungen, ob sich die Berechtigungen des Administrators geändert haben und welche Images sich geändert haben.

## Einzelne Dienste aus der Verwaltungsoberfläche

Mit dem Profil `diagnostics` (`erpctl up --profile diagnostics` oder `--profile all`) zeigt die Verwaltungsoberfläche für jeden Dienst das installierte Image, das in `images.lock` und das vorherige. Nach einer Bestätigung kann sie einen Dienst neu starten, auf das Image in `images.lock` aktualisieren oder zurücksetzen. Dafür muss der Host-Agent auf dem Server laufen:

```sh
erpctl agent
```

Lass ihn dauerhaft laufen, zum Beispiel als systemd-Dienst des Benutzers, der `erpctl` ausführt; die [Betriebsanleitung der Platform](https://github.com/erp4us-org/erp4us-platform/blob/main/docs/operations.md#single-services-from-the-admin-panel) enthält eine Beispiel-Unit. Ohne den Agenten meldet die Oberfläche, dass der Host nicht erreichbar ist.

- Einzelaktionen gelten für Stammdaten, Registry, Dokumente, Workspace, Verkauf, Einkauf, Lager und Fertigung. `erpctl update` aktualisiert die gesamte Installation einschließlich Diagnose, Anmeldung und einmaliger Aufgaben.
- Das Ziel-Image nimmt er aus `images.lock` oder aus dem gespeicherten vorherigen Image, nie aus der Anfrage. Führe zuerst `git pull` aus, damit `images.lock` die neuen Images nennt.
- Er lauscht auf einem Unix-Socket in `.erp4us/stack/agent/`, nicht auf einem Netzwerkport, und lässt nur den Diagnose-Container zu.
- Wird ein aktualisierter Dienst nicht gesund, startet der Agent wieder das vorherige Image.
- Er protokolliert jeden Vorgang mit dem Benutzer, der ihn ausgelöst hat; die Oberfläche zeigt die letzten 50.
- Ein späteres `erpctl up` oder `erpctl update` bringt jeden Dienst wieder auf `images.lock`.

## Aktuelle Grenzen

Beachte diese Punkte, bevor du dich auf eine Installation verlässt:

- **Noch kein Produktions-Release.** Jedes Release auf dem `main`-Zweig der Platform ist ein getesteter Image-Satz, aber noch keins ist für echte Geschäftsdaten gedacht.
- **Zertifikate.** Das Zertifikat aus `erpctl init` gilt 825 Tage. Einen Befehl zum Erneuern gibt es noch nicht.
- **Kein Downgrade.** Um zu einer älteren Version zurückzukehren, stellst du eine Sicherung wieder her, die mit ihr angelegt wurde.

## Sicherungen

```sh
erpctl backup create
```

`backup create` stoppt den Stack für die Dauer der Kopie, schreibt `.erp4us/backups/ZEITSTEMPEL/` (Modus `0700`) und startet den Stack wieder. Solange es läuft, ist erp4us nicht erreichbar. Die Sicherung enthält:

- `stack.tar`: die Einstellungen, Passwörter, Schlüssel und Zertifikate aus `.erp4us/stack`;
- ein Archiv je Daten-Volume (unten);
- die `images.lock`, mit der die Installation lief;
- `backup.json` mit der SHA-256-Prüfsumme jeder Datei.

| Volume                | Inhalt                                                   |
| --------------------- | -------------------------------------------------------- |
| `mongo-data`          | Geschäftsdatenbanken                                     |
| `object-data`         | Dokumente und Artikelbilder                              |
| `keycloak-db`         | Benutzer, Passwörter und Anmeldeeinstellungen            |
| `jetstream-data`      | Ereignisströme zwischen den Diensten                     |
| `registry-ledger`     | Das Budgetbuch des Assistenten                           |
| `identity-principals` | Von Registry verwaltete Zugriffsrechte                   |
| `identity-keys`       | Öffentliche Anmeldeschlüssel, bei jedem Start neu geholt |

Eine Kopie prüfst du jederzeit, ohne Docker:

```sh
erpctl backup verify .erp4us/backups/ZEITSTEMPEL
```

- Die Sicherung enthält jedes Geheimnis und alle Geschäftsdaten unverschlüsselt. Verschlüssle sie und bewahre eine Kopie außerhalb des Servers auf.
- Nutze für eine Sicherung nie `erpctl down --volumes`: Das löscht die Daten.

### Wiederherstellen

Eine Wiederherstellung geht in ein neues, leeres Deployment-Verzeichnis:

```sh
erpctl --root /srv/erp4us-restore backup restore /srv/backup/ZEITSTEMPEL
```

- Sie prüft zuerst die Sicherung.
- Der Platform-Checkout muss dieselbe `images.lock` haben wie die Sicherung. Sonst bricht sie ab: Checke die erp4us-platform-Revision der Sicherung aus (ihre `images.lock` liegt in der Sicherung), stelle wieder her, dann `git pull` und `erpctl update`.
- Sie lehnt ein vorhandenes Deployment-Verzeichnis oder vorhandene Volumes ab und überschreibt so nie Daten.
- Sie stellt Einstellungen, Geheimnisse und Volumes wieder her und startet die Profile, die zur Zeit der Sicherung liefen. Benutzer melden sich mit den Passwörtern an, die sie damals hatten.
- Gib bei jedem weiteren Befehl dasselbe `--root` an.

Um auf demselben Server wiederherzustellen, führe zuerst `erpctl down` für die alte Installation aus. Ihre Daten bleiben bis `erpctl down --volumes`.

Weiter: [Fehlerbehebung](../troubleshooting/).
