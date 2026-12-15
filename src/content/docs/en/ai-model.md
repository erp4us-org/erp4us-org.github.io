---
title: Connect an AI model
description: Run erp4us without an AI provider, or connect a local or remote model through the built-in model gateway.
locale: en
slug: ai-model
translationKey: ai-model
order: 3
---

The Workspace assistant never calls a model directly. It goes through the **model gateway**, a LiteLLM proxy in the core of the stack that only the assistant can reach, over TLS with a key that `erpctl init` generated.

## Without AI: the default

After `erpctl init` the gateway routes to a built-in **test model**. It needs no key, has no internet access and sends nothing off the server. Its answers are synthetic, for example `Synthetic answer: …`, and only show that the assistant is wired up. Treat them as test output, not as information.

The other erp4us services don't use the model gateway. There is no setting yet to switch the assistant off completely.

## Connect a model

The gateway speaks to any **OpenAI-compatible** endpoint: a provider on the internet or a model server in your own network. erp4us uses two model routes, one for the assistant and one for reasoning; you choose which of your models serves each.

1. **Copy the example configuration** into the deployment directory, which Git ignores:

   ```sh
   cp infrastructure/local-services/models.provider.example.yaml .erp4us/models.yaml
   chmod 644 .erp4us/models.yaml
   ```

2. **Edit `.erp4us/models.yaml`.** In both entries, set `model` to `openai/` followed by your model ID and `api_base` to your endpoint, for example `https://llm.example.com/v1`. Keep the `model_name` values: the assistant asks for them by name. Never write the key into this file.

   For a model server in your network, use its address, for example `http://192.0.2.10:8000/v1`. The gateway runs in a container: a server on the same machine must listen on an address containers can reach, not only on `127.0.0.1`.

3. **Store the key in a file.** Create `.erp4us/model-provider.key` with a text editor and put only the key in it, so the key doesn't end up in your shell history. If your server needs no key, write any placeholder text. Then:

   ```sh
   chmod 644 .erp4us/model-provider.key
   ```

   The containers read these files as a different user, which is why they are `0644`. The `.erp4us/` directory itself stays private (`0700`).

4. **Point the stack at both files and allow outbound traffic.** Add to `.erp4us/stack/compose.env`, with absolute paths:

   ```sh
   ERP4US_MODEL_GATEWAY_CONFIG=/srv/erp4us-platform/.erp4us/models.yaml
   ERP4US_MODEL_PROVIDER_KEY_FILE=/srv/erp4us-platform/.erp4us/model-provider.key
   ERP4US_MODEL_EGRESS_INTERNAL=false
   ```

5. **Set your prices and budget** in `.erp4us/stack/workspace-models.json`, under `cost` for each route, in micro-euros per million tokens. `budget.monthly_limit_micro_eur` sets the monthly budget (`20000000` is 20 EUR); `calls_per_minute` limits the request rate.

6. **Restart the stack** with the options you normally use:

   ```sh
   erpctl down
   erpctl up --ui-from ../erp4us-ui
   ```

Questions and the business data needed to answer them go to the model you configured. Choose a provider that meets your data protection requirements, or a server in your own network. The gateway configuration turns off LiteLLM's message logging, telemetry and caching.

To go back to the test model, remove the three lines from `compose.env` and restart.

## Embedding model

The self-hosted stack has **no embedding model and no document search over embeddings** today. There is nothing to configure for it.

Next: [Document storage](../documents-storage/).
