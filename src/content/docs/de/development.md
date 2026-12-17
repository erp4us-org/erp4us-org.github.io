---
title: Den Wareneingang über Dienste hinweg verfolgen
description: Verfolge eine Bestellung vom API-Vertrag bis zur Lageransicht.
locale: de
slug: development
translationKey: development
order: 10
audience: developer
---

1. Beginne mit den [API-Verträgen](https://github.com/erp4us-org/erp4us/tree/015138e64a17cde1e74ca875eec5044a0033ef6a/contracts/openapi). Procurement verwaltet die Bestellung, Inventory die Wareneingänge. Nutze die API des jeweiligen Dienstes statt einer fremden Datenbank.
2. Lies die [Ereignisverträge](https://github.com/erp4us-org/erp4us/blob/015138e64a17cde1e74ca875eec5044a0033ef6a/docs/specifications/nats-messaging.md). Die wiederholte Zustellung desselben Ereignisses darf den Bestand nicht doppelt erhöhen. Das [SDK](https://github.com/erp4us-org/erp4us-sdk) unterstützt Nachrichtenaustausch und Identitätsprüfung.
3. Prüfe bei einem Werkzeug für den Assistenten Firma, Organisation und Berechtigungen im zuständigen Dienst. Trenne das Lesen der [offenen Menge](../goods-receipt/#open-quantity) von der Bestätigung einer Buchung.

Teste vor deinem [Beitrag](https://github.com/erp4us-org/erp4us/blob/main/CONTRIBUTING.md) eine synthetische Teillieferung und prüfe, dass eine andere Organisation sie nicht lesen kann.
