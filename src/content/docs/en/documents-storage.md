---
title: Document storage (S3)
description: Where Not Another Business System keeps uploaded documents and article images, and what you can configure today.
locale: en
slug: documents-storage
translationKey: documents-storage
order: 4
---

## How it works

Documents and article images are stored in an S3-compatible object store that runs as part of the core. Nothing needs to be set up: `nabsctl init` creates the keys and `nabsctl up` creates the buckets and checks that each key can write, read and delete.

| Bucket           | Used by                                           | Limit               |
| ---------------- | ------------------------------------------------- | ------------------- |
| `documents`      | The Documents service: uploads and their versions | 10 MiB per document |
| `article-images` | Master Data: article images                       | —                   |

- Each bucket has its own access key. The key IDs are in `.nabs/stack/compose.env` (`DOCUMENTS_S3_KEY_ID`, `ARTICLE_IMAGES_S3_KEY_ID`); the secret keys and the storage admin token are in `.nabs/stack/secrets/`.
- The object store is on an internal Docker network. It has no port on your server and is reachable only by the services that use it.
- The data lives in the Docker volume `nabs-<id>_object-data`. The document metadata is in MongoDB.

## What to plan for

- **One copy only.** The store runs as a single node without replication. A failed disk loses the documents unless you have a backup. Back up `object-data` together with the database and `.nabs/`; see [Backups](../updates-and-backups/#backups).
- **Disk space.** Documents grow the `object-data` volume on the server's Docker storage.

## External S3 storage

Using another S3 provider or your own S3 server instead of the built-in store is **not configurable today**: the storage address is fixed in `compose.yaml`. Don't change `compose.yaml` in your checkout; your change would conflict with the next update.

Next: [Updates and backups](../updates-and-backups/).
