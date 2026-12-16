---
title: erp4us benutzen
description: Was der Workspace heute kann, wie du mit dem Assistenten arbeitest und wo du die Administration findest.
locale: de
slug: using-erp4us
translationKey: using-erp4us
order: 7
---

erp4us entsteht zuerst für einen kleinen Maschinenbauer, der alle Teile zukauft: **Angebot → Auftrag → Einkauf → Wareneingang → Versand**. Die [Demos](../../demos/) zeigen jede der folgenden Seiten mit synthetischen Daten.

## Der Workspace

- **Ein Layout.** Das Menü steht in einer Seitenleiste links. Brotkrumen und Prozessleiste bleiben beim Scrollen oben stehen, so siehst du immer, wo ein Datensatz im Ablauf steht.
- **Arbeitsschritte.** Neben jedem Datensatz zeigen kompakte Arbeitsschritte, was wann und von wem erledigt wurde.
- **Dokumente per E-Mail.** Angebote, Aufträge und Bestellungen werden PDFs mit deinem Briefkopf und gehen per E-Mail aus dem Firmenpostfach hinaus.
- **Einkauf.** Nachbestellen schlägt Bestellungen für Artikel unter ihrem Mindestbestand vor, je Hauptlieferant und mit dessen Artikelnummer.
- **Auf dem Handy.** Dieselben Seiten funktionieren auf einem schmalen Bildschirm; das Menü öffnet sich als Schublade.

## Mit dem Assistenten arbeiten

Das Eingabefeld oben auf jeder Seite nimmt Suchen und Fragen in deinen Worten an, zum Beispiel:

- „Was kommt morgen an?“
- „Ladenhüter“
- „Top-Kunden“
- „KI-Kosten diesen Monat“

Der Assistent antwortet mit einem kurzen Satz und einer kleinen Tabelle, nennt die verwendeten Datensätze und bietet Anschlussfragen an. Er sieht nur, was du sehen darfst. Soll sich etwas ändern, etwa eine Bestellung, bereitet er die Aktion vor und **du bestätigst** sie. Ohne einen Menschen ändert sich nichts.

## Administration

Administratoren finden diese Bereiche unter **Administration**:

| Bereich      | Was du dort tust                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------ |
| Benutzer     | Personen anlegen, Konten sperren, letzte Anmeldung sehen.                                        |
| Rollen       | Eine Matrix, was jede Rolle darf. Berechtigungen, die mit einem Release neu sind, sind markiert. |
| Briefkopf    | Firmenname, Adresse und Logo für die PDFs.                                                       |
| Mail         | Das Firmenpostfach für eingehende (IMAP) und ausgehende (SMTP) Mail.                             |
| KI & Modelle | Das Modellprofil für Alltags- und Detailfragen wählen; Status und Budget sehen.                  |
| System       | Prüfungen, das laufende Release, der Changelog und das Update mit einem Klick samt Sicherung.    |

Der Release-Name in der Fußzeile, etwa `2026.12.16.1`, öffnet den Stand jedes Dienstes und was neu ist. Wie Updates und Sicherungen auf dem Server laufen: [Updates und Sicherungen](../updates-and-backups/).
