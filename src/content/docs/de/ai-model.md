---
title: Ein KI-Modell anbinden
description: erp4us ohne KI-Anbieter betreiben oder ein lokales oder entferntes Modell über das eingebaute Modell-Gateway anbinden.
locale: de
slug: ai-model
translationKey: ai-model
order: 3
---

Der Assistent im Workspace ruft nie direkt ein Modell auf. Er geht über das **Modell-Gateway**, einen LiteLLM-Proxy im Kern, den nur der Assistent erreicht, per TLS und mit einem Schlüssel, den `erpctl init` erzeugt hat.

## Ohne KI: der Standard

Nach `erpctl init` leitet das Gateway an ein eingebautes **Testmodell** weiter. Es braucht keinen Schlüssel, hat keinen Internetzugang und sendet nichts vom Server weg. Seine Antworten sind synthetisch, zum Beispiel `Synthetic answer: …`, und zeigen nur, dass der Assistent verbunden ist. Behandle sie als Testausgabe, nicht als Information.

Die übrigen erp4us-Dienste nutzen das Modell-Gateway nicht. Eine Einstellung, um den Assistenten ganz abzuschalten, gibt es noch nicht.

## Ein Modell anbinden

Das Gateway spricht mit jedem **OpenAI-kompatiblen** Endpunkt: einem Anbieter im Internet oder einem Modellserver in deinem eigenen Netz. erp4us nutzt zwei Modellrouten, eine für den Assistenten und eine für Schlussfolgerungen; du legst fest, welches deiner Modelle jede bedient.

1. **Kopiere die Beispielkonfiguration** in das Deployment-Verzeichnis, das Git ignoriert:

   ```sh
   cp infrastructure/local-services/models.provider.example.yaml .erp4us/models.yaml
   chmod 644 .erp4us/models.yaml
   ```

2. **Bearbeite `.erp4us/models.yaml`.** Setze in beiden Einträgen `model` auf `openai/` gefolgt von deiner Modell-ID und `api_base` auf deinen Endpunkt, zum Beispiel `https://llm.example.com/v1`. Lass die Werte von `model_name` stehen: Der Assistent fragt unter diesen Namen an. Schreib den Schlüssel nie in diese Datei.

   Für einen Modellserver in deinem Netz nimmst du seine Adresse, zum Beispiel `http://192.0.2.10:8000/v1`. Das Gateway läuft in einem Container: Ein Server auf demselben Rechner muss auf einer Adresse lauschen, die Container erreichen, nicht nur auf `127.0.0.1`.

3. **Leg den Schlüssel in einer Datei ab.** Erstelle `.erp4us/model-provider.key` mit einem Texteditor und schreib nur den Schlüssel hinein, damit er nicht in deiner Shell-History landet. Braucht dein Server keinen Schlüssel, schreib einen beliebigen Platzhalter. Dann:

   ```sh
   chmod 644 .erp4us/model-provider.key
   ```

   Die Container lesen diese Dateien als anderer Benutzer, deshalb `0644`. Das Verzeichnis `.erp4us/` selbst bleibt privat (`0700`).

4. **Verweise den Stack auf beide Dateien und erlaube ausgehenden Verkehr.** Ergänze in `.erp4us/stack/compose.env`, mit absoluten Pfaden:

   ```sh
   ERP4US_MODEL_GATEWAY_CONFIG=/srv/erp4us-platform/.erp4us/models.yaml
   ERP4US_MODEL_PROVIDER_KEY_FILE=/srv/erp4us-platform/.erp4us/model-provider.key
   ERP4US_MODEL_EGRESS_INTERNAL=false
   ```

5. **Trage Preise und Budget ein**, in `.erp4us/stack/workspace-models.json` unter `cost` je Route, in Mikro-Euro pro Million Token. `budget.monthly_limit_micro_eur` legt das Monatsbudget fest (`20000000` sind 20 EUR); `calls_per_minute` begrenzt die Anfragerate.

6. **Starte den Stack neu**, mit deinen üblichen Optionen:

   ```sh
   erpctl down
   erpctl up --ui-from ../erp4us-ui
   ```

Fragen und die Geschäftsdaten, die zur Antwort nötig sind, gehen an das eingerichtete Modell. Wähle einen Anbieter, der deine Datenschutzanforderungen erfüllt, oder einen Server im eigenen Netz. Die Gateway-Konfiguration schaltet bei LiteLLM das Protokollieren von Nachrichten, Telemetrie und Caching ab.

Zurück zum Testmodell: Entferne die drei Zeilen aus `compose.env` und starte neu.

## Embedding-Modell

Der selbst betriebene Stack hat heute **kein Embedding-Modell und keine Dokumentsuche über Embeddings**. Dafür gibt es nichts einzurichten.

Weiter: [Dokumentenspeicher](../documents-storage/).
