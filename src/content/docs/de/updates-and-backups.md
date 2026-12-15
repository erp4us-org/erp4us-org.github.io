---
title: Updates und Sicherungen
description: Wie du eine Installation heute aktualisierst, was noch nicht geht und wie du Daten und Geheimnisse sicher sicherst.
locale: de
slug: updates-and-backups
translationKey: updates-and-backups
order: 5
---

## Updates heute

Jedes Image ist per Digest festgelegt: die erp4us-Images in `images.lock`, die Images von Drittanbietern in `compose.yaml`. Ein Update ist ein neuerer Platform-Checkout. `erpctl up` lädt dann die geänderten Images und erstellt ihre Container neu. Die Daten-Volumes bleiben.

1. [Erstelle eine Sicherung](#sicherungen).
2. Aktualisiere die Checkouts und `erpctl`:

   ```sh
   git pull
   cargo install --locked --path crates/erpctl
   git -C ../erp4us-ui pull
   ```

3. Starte erneut mit deinen üblichen Optionen:

   ```sh
   erpctl up --ui-from ../erp4us-ui
   ```

## Aktuelle Grenzen

Beachte diese Punkte, bevor du dich auf eine Installation verlässt:

- **Noch kein Release.** Der `main`-Branch der Plattform ist auf getestete Image-Sätze festgelegt, aber es gibt keine Produktionsversion und keinen getesteten Weg von einer Version zur nächsten.
- **Neue Geheimnisse.** Eine neuere `compose.yaml` kann ein Passwort oder einen Schlüssel brauchen, den deine `.erp4us/stack/compose.env` noch nicht hat, etwa für einen neuen Dienst. `erpctl up` bricht dann mit der Compose-Meldung `required variable … is missing a value: Run erpctl init` ab. Ein erneutes `erpctl init` ergänzt ihn **nicht**: Bei einer bestehenden Installation meldet es `unchanged`. Heute bleibt nur eine neue Installation mit neuem Deployment-Verzeichnis. Erfinde keine Werte von Hand.
- **Einzelne Dienste aktualisieren** aus dem Verwaltungsbereich ist geplant: [erp4us-platform#262](https://github.com/erp4us-org/erp4us-platform/issues/262). Ein gemeinsamer, manifestgesteuerter Ablauf für Installation, Update, Sicherung und Wiederherstellung wird in [erp4us-platform#257](https://github.com/erp4us-org/erp4us-platform/issues/257) verfolgt.
- **Zertifikate.** Das Zertifikat aus `erpctl init` gilt 825 Tage. Einen Befehl zum Erneuern gibt es noch nicht.
- **Kein Zurück.** Um zurückzugehen, stellst du eine Sicherung wieder her; erpctl kennt kein Downgrade.

## Sicherungen

Sichere beides zusammen:

- **`.erp4us/`**, das Deployment-Verzeichnis. Es enthält alle Passwörter und Schlüssel. Ohne es sind die Daten-Volumes nicht nutzbar.
- **Die Daten-Volumes** des Compose-Projekts `erp4us-<id>`:

| Volume            | Inhalt                                                   |
| ----------------- | -------------------------------------------------------- |
| `mongo-data`      | Alle Geschäftsdaten in MongoDB                           |
| `object-data`     | Dokumente und Artikelbilder                              |
| `keycloak-db`     | Benutzer, Passwörter und Anmeldeeinstellungen            |
| `jetstream-data`  | Ereignisströme zwischen den Diensten                     |
| `registry-ledger` | Das Budgetbuch des Assistenten                           |
| `identity-keys`   | Öffentliche Anmeldeschlüssel, bei jedem Start neu geholt |

`erpctl backup` deckt diesen Stack **nicht** ab. Es gehört zur separaten Stammdaten-Entwicklungsinstallation (`erpctl install`) und sichert nur deren Datenbank.

### Kalte Sicherung

Wenn der Stack vorher stoppt, ist die Kopie konsistent. Während der Sicherung ist erp4us nicht erreichbar.

```sh
erpctl down                                   # Container stoppen; Volumes bleiben
docker volume ls --filter name=erp4us-        # zeigt erp4us-<id>_mongo-data usw.
PROJECT=erp4us-0123456789abcdef0123456789abcdef  # Beispiel: Präfix aus der Liste übernehmen
BACKUP=/srv/backup/erp4us-$(date +%F)
mkdir -p "$BACKUP"
for volume in mongo-data object-data keycloak-db jetstream-data registry-ledger identity-keys; do
  docker run --rm -v "${PROJECT}_${volume}:/data:ro" -v "$BACKUP:/backup" alpine:3 \
    tar -czf "/backup/${volume}.tar.gz" -C /data .
done
tar -czf "$BACKUP/erp4us-dir.tar.gz" .erp4us
erpctl up --ui-from ../erp4us-ui              # wieder starten, mit deinen üblichen Optionen
```

- Die Archive enthalten alle Geheimnisse und alle Geschäftsdaten unverschlüsselt. Verschlüssele sie und bewahre eine Kopie außerhalb des Servers auf.
- Nutze für eine Sicherung nie `erpctl down --volumes`: Das löscht die Daten.

### Wiederherstellen

Ein Ablauf zum Wiederherstellen dieses Stacks ist **noch nicht dokumentiert oder getestet**. Eine Wiederherstellung braucht das Verzeichnis `.erp4us/` aus derselben Sicherung, weil die Volumes nur mit dessen Passwörtern funktionieren. Übe jede Wiederherstellung auf einem separaten Rechner, bevor du dich darauf verlässt.

Weiter: [Fehlerbehebung](../troubleshooting/).
