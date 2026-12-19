---
title: Ein KI-Modell anbinden
description: Not Another Business System ohne KI-Anbieter betreiben oder ein lokales oder entferntes Modell über das eingebaute Modell-Gateway anbinden.
locale: de
slug: ai-model
translationKey: ai-model
order: 3
---

Registry erreicht das **Modell-Gateway** über TLS mit einem von `nabsctl init` erzeugten Schlüssel. Der Browser braucht keinen Anbieterschlüssel.

## Ohne KI: der Standard

Nach `nabsctl init` leitet das Gateway an ein eingebautes **Testmodell** weiter. Es braucht keinen Schlüssel, hat keinen Internetzugang und sendet nichts vom Server weg. Seine Antworten sind synthetisch, zum Beispiel `Synthetic answer: …`, und zeigen nur, dass der Assistent verbunden ist. Behandle sie als Testausgabe, nicht als Information.

Datensuche und direkte Navigation funktionieren ohne Modell. Eine Testantwort ist von einer Auskunft aus den Datensätzen der Dienste zu unterscheiden.

## Ein Modell anbinden

Das Gateway spricht mit einem kompatiblen Endpunkt für Chat-Anfragen: einem Anbieter im Internet oder einem Modellserver in deinem eigenen Netz. Not Another Business System nutzt zwei Modellrouten, eine für den Assistenten und eine für Schlussfolgerungen; du legst fest, welches deiner Modelle jede bedient.

1. **Kopiere die Beispielkonfiguration** in das Deployment-Verzeichnis, das Git ignoriert:

   ```sh
   cp infrastructure/local-services/models.provider.example.yaml .nabs/models.yaml
   chmod 644 .nabs/models.yaml
   ```

2. **Bearbeite `.nabs/models.yaml`.** Setze in beiden Einträgen `model` auf deine Modell-ID mit dem Präfix aus der Vorlage und `api_base` auf deinen Endpunkt, zum Beispiel `https://llm.example.com/v1`. Lass die Werte von `model_name` stehen: Der Assistent fragt unter diesen Namen an. Schreib den Schlüssel nie in diese Datei.

   Für einen Modellserver in deinem Netz nimmst du seine Adresse, zum Beispiel `http://192.0.2.10:8000/v1`. Das Gateway läuft in einem Container: Ein Server auf demselben Rechner muss auf einer Adresse lauschen, die Container erreichen, nicht nur auf `127.0.0.1`.

3. **Leg den Schlüssel in einer Datei ab.** Erstelle `.nabs/model-provider.key` mit einem Texteditor und schreib nur den Schlüssel hinein, damit er nicht in deiner Shell-History landet. Braucht dein Server keinen Schlüssel, schreib einen beliebigen Platzhalter. Dann:

   ```sh
   chmod 644 .nabs/model-provider.key
   ```

   Die Container lesen diese Dateien als anderer Benutzer, deshalb `0644`. Das Verzeichnis `.nabs/` selbst bleibt privat (`0700`).

4. **Verweise den Stack auf beide Dateien und erlaube ausgehenden Verkehr.** Ergänze in `.nabs/stack/compose.env`, mit absoluten Pfaden:

   ```sh
   NABS_MODEL_GATEWAY_CONFIG=/srv/platform/.nabs/models.yaml
   NABS_MODEL_PROVIDER_KEY_FILE=/srv/platform/.nabs/model-provider.key
   NABS_MODEL_EGRESS_INTERNAL=false
   ```

5. **Trage Preise und Budget ein**, in `.nabs/stack/workspace-models.json` unter `cost` je Route, in Mikro-Euro pro Million Token. `budget.monthly_limit_micro_eur` legt das Monatsbudget fest (`20000000` sind 20 EUR); `calls_per_minute` begrenzt die Anfragerate.

6. **Starte den Stack neu**, mit deinen üblichen Optionen:

   ```sh
   nabsctl down
   nabsctl up
   ```

Fragen und die Geschäftsdaten, die zur Antwort nötig sind, gehen an das eingerichtete Modell. Wähle einen Anbieter, der deine Datenschutzanforderungen erfüllt, oder einen Server im eigenen Netz. Die Gateway-Konfiguration schaltet das Protokollieren von Nachrichten, Telemetrie und Caching ab.

Zurück zum Testmodell: Entferne die drei Zeilen aus `compose.env` und starte neu.

Weiter: [Dokumentenspeicher](../documents-storage/).
