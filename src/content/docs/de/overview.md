---
title: Überblick und Voraussetzungen
description: Was erp4us ist, welche Dienste laufen, was zu einer Installation gehört und was dein Server braucht.
locale: de
slug: overview
translationKey: overview
order: 1
---

> **Frühe Entwicklung.** Es gibt noch keine Produktionsversion. Installiere erp4us, um es mit synthetischen Daten auszuprobieren, nicht für dein echtes Geschäft.

## Was erp4us ist

erp4us ist ein kostenloses ERP für kleine Unternehmen, das du selbst betreibst. Es läuft als Gruppe von Containern mit Docker Compose auf einem Linux-Server. Nutzer melden sich über [Keycloak](https://www.keycloak.org/) an und arbeiten im Browser im Workspace.

Installiert und betrieben wird es mit `erpctl`, dem Kommandozeilenwerkzeug aus dem Repository [erp4us-platform](https://github.com/erp4us-org/erp4us-platform). `erpctl init` erzeugt Passwörter, Schlüssel und Zertifikate. `erpctl up` startet die Dienste.

## Die Dienste im Überblick

Der **Kern** läuft immer. **Profile** fügen Geschäftsbereiche hinzu, wenn du sie brauchst.

| Bereich           | Dienste                                                                                                  | Gestartet durch           |
| ----------------- | -------------------------------------------------------------------------------------------------------- | ------------------------- |
| Zugang            | Caddy, der TLS-Proxy und einzige Dienst mit einem Port auf deinem Server; dahinter der Workspace         | Kern                      |
| Anmeldung         | Keycloak mit seiner PostgreSQL-Datenbank                                                                 | Kern                      |
| Daten, Ereignisse | MongoDB (eine Datenbank je Geschäftsdienst) und NATS JetStream                                           | Kern                      |
| Stammdaten        | Artikel, Partner und Artikelbilder                                                                       | Kern                      |
| Dokumente         | Hoch- und Herunterladen von Dokumenten, gespeichert in Garage, einem eingebauten S3-kompatiblen Speicher | Kern                      |
| Assistent         | Registry hinter einem LiteLLM-Modell-Gateway; ein eingebautes Testmodell, bis du ein echtes anbindest    | Kern                      |
| Verkauf           | Angebote und Aufträge                                                                                    | `--profile sales`         |
| Einkauf           | Bestellvorschläge, Bestellungen und Lieferantenangebote                                                  | `--profile purchasing`    |
| Lager             | Bestand, Reservierungen, Wareneingänge und Lieferungen                                                   | `--profile inventory`     |
| Fertigung         | Produkte, Stücklisten und Fertigungsläufe                                                                | `--profile manufacturing` |
| Diagnose          | Zustands- und Laufzeitinformationen für Administratoren                                                  | `--profile diagnostics`   |

`--profile all` wählt alle Profile. Alle Dienste außer Caddy bleiben in privaten Docker-Netzen.

## Was zu einer Installation gehört

| Teil                   | Ort                                          | Was es ist                                                                                           |
| ---------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Platform-Checkout      | das geklonte Verzeichnis `erp4us-platform`   | `compose.yaml`, `images.lock` und die Dienstkonfiguration. `erpctl` liest sie; behalte den Checkout. |
| Deployment-Verzeichnis | `.erp4us/` im Checkout                       | Von `erpctl init` angelegt: alle Passwörter, Schlüssel und Zertifikate. Es ist die einzige Kopie.    |
| Daten-Volumes          | Docker-Volumes mit dem Namen `erp4us-<id>_…` | Datenbanken, Dokumente, Anmeldedaten und Ereignisströme.                                             |

`images.lock` legt jedes erp4us-Image per Digest fest, `compose.yaml` die Images von Drittanbietern. Wer denselben Checkout nutzt, startet dieselben Images.

## Voraussetzungen

- **Linux-Server** mit amd64 (x86-64) und einem Benutzer, der Docker verwenden darf.
- **Docker Engine mit dem Compose-Plugin**, über den lokalen Daemon (`/var/run/docker.sock`). Verwende eine aktuelle Compose-Version: `erpctl` nutzt `docker compose pull --policy` und `docker compose up --wait --wait-timeout`. `erpctl doctor` prüft, ob Compose und Docker erreichbar sind.
- **Git und eine Rust-Toolchain**, um `erpctl` zu bauen. Ein fertiges `erpctl` zum Herunterladen gibt es noch nicht.
- **Vorerst einen Checkout von [erp4us-ui](https://github.com/erp4us-org/erp4us-ui)**, weil das Image der Workspace-Oberfläche noch nicht veröffentlicht ist ([erp4us-ui#328](https://github.com/erp4us-org/erp4us-ui/issues/328)). `erpctl up` baut es aus dem Checkout; siehe [Installieren](../install/).
- **Internetzugang** beim Installieren und Aktualisieren, um Images von ghcr.io und Docker Hub zu laden und die Oberfläche zu bauen.
- **Einen Hostnamen**, den die Rechner deiner Nutzer auf den Server auflösen, falls nicht nur der Server selbst erp4us nutzen soll.

### Geschätzter Bedarf

Das sind **Schätzungen** anhand der Dienste in `compose.yaml`, keine Messungen. Die einzige Speichergrenze in `compose.yaml` sind 1,5 GiB für das Modell-Gateway.

| Ressource       | Schätzung                                                                                                               |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Arbeitsspeicher | 8 GiB RAM. Der Kern startet etwa 15 dauerhaft laufende Container; `--profile all` fügt etwa 14 hinzu.                   |
| CPU             | 2 oder mehr Kerne. Der erste Start dauert einige Minuten.                                                               |
| Festplatte      | 20 GB frei für Images, den Bau der Oberfläche und erste Daten. Danach wachsen vor allem MongoDB und der Objektspeicher. |

Weiter: [Installieren](../install/).
