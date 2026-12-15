---
title: Updates and backups
description: How to update an installation today, what doesn't work yet, and how to back up the data and secrets safely.
locale: en
slug: updates-and-backups
translationKey: updates-and-backups
order: 5
---

## Updates today

Every image is pinned by digest: the erp4us images in `images.lock`, the third-party images in `compose.yaml`. An update means a newer platform checkout. `erpctl up` then pulls the images that changed and recreates their containers. Data volumes stay.

1. [Make a backup](#backups).
2. Update the checkouts and `erpctl`:

   ```sh
   git pull
   cargo install --locked --path crates/erpctl
   git -C ../erp4us-ui pull
   ```

3. Start again with your usual options:

   ```sh
   erpctl up --ui-from ../erp4us-ui
   ```

## Current limits

Be aware of these before you rely on an installation:

- **No release yet.** The platform `main` branch is pinned to tested image sets, but there is no production release and no tested upgrade path from one version to the next.
- **New secrets.** A newer `compose.yaml` can need a password or key that your `.erp4us/stack/compose.env` doesn't have yet, for example for a new service. `erpctl up` then stops with Compose's message `required variable … is missing a value: Run erpctl init`. Running `erpctl init` again does **not** add it: on an existing installation it reports `unchanged`. Today the only way forward is a new installation with a new deployment directory. Don't make up values by hand.
- **Updating single services** from the administration panel is planned: [erp4us-platform#262](https://github.com/erp4us-org/erp4us-platform/issues/262). One manifest-driven flow for install, update, backup and restore is tracked in [erp4us-platform#257](https://github.com/erp4us-org/erp4us-platform/issues/257).
- **Certificates.** The site certificate from `erpctl init` is valid for 825 days. There is no renewal command yet.
- **No rollback.** To go back, restore a backup; erpctl has no downgrade.

## Backups

Back up both together:

- **`.erp4us/`**, the deployment directory. It holds every password and key. The data volumes can't be used without it.
- **The data volumes** of the Compose project `erp4us-<id>`:

| Volume            | Content                                           |
| ----------------- | ------------------------------------------------- |
| `mongo-data`      | All business data in MongoDB                      |
| `object-data`     | Documents and article images                      |
| `keycloak-db`     | Users, passwords and sign-in settings             |
| `jetstream-data`  | Event streams between the services                |
| `registry-ledger` | The assistant's budget ledger                     |
| `identity-keys`   | Public sign-in keys, fetched again at every start |

`erpctl backup` does **not** cover this stack. It belongs to the separate Master Data development install (`erpctl install`) and only saves that database.

### Cold backup

Stopping the stack first gives a consistent copy. erp4us is unavailable while the backup runs.

```sh
erpctl down                                   # containers stop; volumes stay
docker volume ls --filter name=erp4us-        # shows erp4us-<id>_mongo-data and so on
PROJECT=erp4us-0123456789abcdef0123456789abcdef  # example: use the prefix from the list
BACKUP=/srv/backup/erp4us-$(date +%F)
mkdir -p "$BACKUP"
for volume in mongo-data object-data keycloak-db jetstream-data registry-ledger identity-keys; do
  docker run --rm -v "${PROJECT}_${volume}:/data:ro" -v "$BACKUP:/backup" alpine:3 \
    tar -czf "/backup/${volume}.tar.gz" -C /data .
done
tar -czf "$BACKUP/erp4us-dir.tar.gz" .erp4us
erpctl up --ui-from ../erp4us-ui              # start again with your usual options
```

- The archives contain every secret and all business data unencrypted. Encrypt them and keep a copy off the server.
- Never use `erpctl down --volumes` for a backup: it deletes the data.

### Restore

A restore procedure for this stack is **not documented or tested yet**. A restore needs the `.erp4us/` directory from the same backup, because the volumes only work with its passwords. Practise any restore on a separate machine before you depend on it.

Next: [Troubleshooting](../troubleshooting/).
