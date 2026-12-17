---
title: Dokumentenspeicher (S3)
description: Wo erp4us hochgeladene Dokumente und Artikelbilder ablegt und was du heute einstellen kannst.
locale: de
slug: documents-storage
translationKey: documents-storage
order: 4
---

## So funktioniert es

Dokumente und Artikelbilder liegen in einem S3-kompatiblen Objektspeicher, der zum Kern gehört. Einzurichten ist nichts: `erpctl init` erzeugt die Schlüssel, `erpctl up` legt die Buckets an und prüft, dass jeder Schlüssel schreiben, lesen und löschen kann.

| Bucket           | Genutzt von                                      | Grenze              |
| ---------------- | ------------------------------------------------ | ------------------- |
| `documents`      | Dem Dokumentendienst: Uploads und ihre Versionen | 10 MiB pro Dokument |
| `article-images` | Den Stammdaten: Artikelbilder                    | —                   |

- Jeder Bucket hat einen eigenen Zugriffsschlüssel. Die Schlüssel-IDs stehen in `.erp4us/stack/compose.env` (`DOCUMENTS_S3_KEY_ID`, `ARTICLE_IMAGES_S3_KEY_ID`); die geheimen Schlüssel und das Admin-Token des Speichers liegen in `.erp4us/stack/secrets/`.
- Der Objektspeicher hängt in einem internen Docker-Netz. Er hat keinen Port auf deinem Server und ist nur für die Dienste erreichbar, die ihn nutzen.
- Die Daten liegen im Docker-Volume `erp4us-<id>_object-data`. Die Metadaten der Dokumente stehen in MongoDB.

## Was du einplanen solltest

- **Nur eine Kopie.** Der Speicher läuft als einzelner Knoten ohne Replikation. Fällt die Festplatte aus, sind die Dokumente ohne Sicherung verloren. Sichere `object-data` zusammen mit der Datenbank und `.erp4us/`; siehe [Sicherungen](../updates-and-backups/#sicherungen).
- **Speicherplatz.** Dokumente vergrößern das Volume `object-data` im Docker-Speicher des Servers.

## Externer S3-Speicher

Einen anderen S3-Anbieter oder deinen eigenen S3-Server statt des eingebauten Speichers zu nutzen, ist **heute nicht einstellbar**: Die Speicheradresse steht fest in `compose.yaml`. Ändere `compose.yaml` in deinem Checkout nicht; die Änderung würde mit dem nächsten Update kollidieren.

Weiter: [Updates und Sicherungen](../updates-and-backups/).
