---
title: Überblick und Voraussetzungen
description: Was Not Another Business System ist, welche Dienste laufen, was zu einer Installation gehört und was dein Server braucht.
locale: de
slug: overview
translationKey: overview
order: 1
---

> **Frühe Entwicklung.** Es gibt noch keine Produktionsversion. Installiere Not Another Business System, um es mit synthetischen Daten auszuprobieren, nicht für dein echtes Geschäft.

## Was Not Another Business System ist

Not Another Business System ist ein kostenloses ERP für kleine Unternehmen, das du selbst betreibst. Es läuft als Gruppe von Containern mit Docker Compose auf einem Linux-Server. Nutzer melden sich über [Keycloak](https://www.keycloak.org/) an und arbeiten im Browser im Workspace.

Installiert und betrieben wird es mit `nabsctl`, dem Kommandozeilenwerkzeug aus dem Repository [platform](https://github.com/notbs-org/platform). `nabsctl init` erzeugt Passwörter, Schlüssel und Zertifikate. `nabsctl up` startet die Dienste.

## Die Dienste im Überblick

Der **Kern** läuft immer. **Profile** fügen Geschäftsbereiche hinzu, wenn du sie brauchst.

| Bereich           | Dienste                                                                                          | Gestartet durch           |
| ----------------- | ------------------------------------------------------------------------------------------------ | ------------------------- |
| Zugang            | TLS-Proxy für den Workspace und ein eigener Port für die Verwaltung                              | Kern                      |
| Anmeldung         | Identitätsdienst mit eigener Datenbank                                                           | Kern                      |
| Daten, Ereignisse | Eine Datenbank je Dienst und ein gemeinsamer Nachrichtendienst                                   | Kern                      |
| Stammdaten        | Artikel, Partner und Artikelbilder                                                               | Kern                      |
| Dokumente         | Hoch- und Herunterladen von Dokumenten, gespeichert in einem eingebauten S3-kompatiblen Speicher | Kern                      |
| Assistent         | Registry mit einem Modell-Gateway; ein eingebautes Testmodell, bis du ein echtes anbindest       | Kern                      |
| Verkauf           | Angebote und Aufträge                                                                            | `--profile sales`         |
| Einkauf           | Bestellvorschläge, Bestellungen und Lieferantenangebote                                          | `--profile purchasing`    |
| Lager             | Bestand, Reservierungen, Wareneingänge und Lieferungen                                           | `--profile inventory`     |
| Fertigung         | Artikel, Stücklisten und Fertigungsläufe                                                         | `--profile manufacturing` |
| Diagnose          | Zustands- und Laufzeitinformationen für Administratoren                                          | `--profile diagnostics`   |

`--profile all` wählt alle Profile. Nur der Proxy veröffentlicht Ports auf dem Host.

## Was zu einer Installation gehört

| Teil                   | Ort                                        | Was es ist                                                                                            |
| ---------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Platform-Checkout      | das geklonte Verzeichnis `platform`        | `compose.yaml`, `images.lock` und die Dienstkonfiguration. `nabsctl` liest sie; behalte den Checkout. |
| Deployment-Verzeichnis | `.nabs/` im Checkout                       | Von `nabsctl init` angelegt: alle Passwörter, Schlüssel und Zertifikate. Es ist die einzige Kopie.    |
| Daten-Volumes          | Docker-Volumes mit dem Namen `nabs-<id>_…` | Datenbanken, Dokumente, Anmeldedaten und Ereignisströme.                                              |

`images.lock` legt die Images von Not Another Business System per Digest fest. `nabsctl status` zeigt das installierte Release und Dienste mit abweichenden Images.

## Voraussetzungen

- **Linux-Server** mit amd64 (x86-64) und einem Benutzer, der Docker verwenden darf.
- **Docker Engine mit dem Compose-Plugin**, über den lokalen Daemon (`/var/run/docker.sock`). Verwende eine aktuelle Compose-Version: `nabsctl` nutzt `docker compose pull --policy` und `docker compose up --wait --wait-timeout`. `nabsctl doctor` prüft, ob Compose und Docker erreichbar sind.
- **Git und curl** auf einem Linux-x86_64-Server. `nabsctl` ist eine einzelne fertige Datei zum Herunterladen; Rust ist nicht nötig.
- **Internetzugang** beim Installieren und Aktualisieren, um Images von ghcr.io und Docker Hub zu laden.
- **Einen Hostnamen**, den die Rechner deiner Nutzer auf den Server auflösen, falls nicht nur der Server selbst Not Another Business System nutzen soll.

### Geschätzter Bedarf

Das sind **Schätzungen** anhand der Dienste in `compose.yaml`, keine Messungen. Die einzige Speichergrenze in `compose.yaml` sind 1,5 GiB für das Modell-Gateway.

| Ressource       | Schätzung                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| Arbeitsspeicher | 8 GiB RAM. Der Kern startet etwa 15 dauerhaft laufende Container; `--profile all` fügt etwa 14 hinzu. |
| CPU             | 2 oder mehr Kerne. Der erste Start dauert einige Minuten.                                             |
| Festplatte      | 20 GB frei für Images und erste Daten. Danach wachsen vor allem MongoDB und der Objektspeicher.       |

Weiter: [Installieren](../install/).
