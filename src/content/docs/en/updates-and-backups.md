---
title: Updates and backups
description: Update an installation with one click or with nabsctl update, update single services from the administration panel, and back up and restore the whole installation.
locale: en
slug: updates-and-backups
translationKey: updates-and-backups
order: 5
---

## Updates

Every release is named by its date, such as `2026.12.16.1`, and comes with a changelog. The Workspace footer shows the running release; `nabsctl status` shows it on the server.

### With one click

When the `diagnostics` profile is active and the host agent runs (see [below](#single-services-from-the-administration-panel)), it looks for a newer release every hour. Administration → System then shows the new release and what’s new in it. After you confirm, the agent:

1. checks that 4 GiB of disk space are free;
2. makes a backup with `nabsctl backup create`;
3. moves the platform checkout to the new release and downloads `nabsctl-latest` and checks its checksum;
4. runs `nabsctl update` and waits until every service is ready.

If the update fails, the agent attempts to return to the previous release. It keeps the backup. Check `nabsctl status` and service health before resuming work. The [example service](https://github.com/notbs-org/platform/blob/main/docs/operations.md#the-whole-stack-to-a-newer-release) starts the agent with the downloaded binary.

### By hand

Every image is pinned by digest: the images for Not Another Business System in `images.lock`, the third-party images in `compose.yaml`. A new release is a newer platform checkout, and `nabsctl update` brings the installation to it. Data volumes stay.

1. [Make a backup](#backups).
2. Get the new release and the matching `nabsctl`:

   ```sh
   git pull
   curl -fsSL -o nabsctl https://github.com/notbs-org/platform/releases/download/nabsctl-latest/nabsctl
   sudo install -m 0755 nabsctl /usr/local/bin/nabsctl
   ```

3. Apply it:

   ```sh
   nabsctl update
   ```

`update`:

- adds settings that the new release needs and your `.nabs/stack/compose.env` lacks; existing values stay;
- gives the administrator `admin` the permissions of the new release; other users keep theirs;
- pulls the images and recreates the containers of the profiles you started with `nabsctl up`, then waits until every health check passes (up to 600 seconds; change with `--wait-timeout`).

It reports the new settings, whether the administrator's permissions changed and which images changed.

## Single services from the administration panel

With the `diagnostics` profile (`nabsctl up --profile diagnostics` or `--profile all`), the administration panel lists for each service the installed image, the one in `images.lock` and the previous one. After a confirmation it can restart a service, update it to the image in `images.lock` or roll it back. For this, the host agent must run on the server:

```sh
nabsctl agent
```

Keep it running, for example as a systemd service of the user who runs `nabsctl`; the [platform operations guide](https://github.com/notbs-org/platform/blob/main/docs/operations.md#single-services-from-the-admin-panel) has an example unit. Without the agent, the panel reports that the host is unavailable.

- Individual actions apply to Master Data, Registry, Documents, the Workspace UI, Sales, Purchasing, Inventory and Manufacturing. Use `nabsctl update` for the whole installation, including Diagnostics, sign-in and one-time jobs.
- It takes the target image from `images.lock` or the recorded previous image, never from the request. Run `git pull` first, so that `images.lock` names the new images.
- It listens on a Unix socket in `.nabs/stack/agent/`, not on a network port, and admits only the Diagnostics container.
- If an updated service does not become healthy, the agent starts the previous image again.
- It logs every operation with the user who started it; the panel shows the latest 50.
- A later `nabsctl up` or `nabsctl update` brings every service back to `images.lock`.

## Current limits

Be aware of these before you rely on an installation:

- **No production release yet.** Every release on the platform `main` branch is a tested image set, but none is meant for real business data yet.
- **Certificates.** The site certificate from `nabsctl init` is valid for 825 days. There is no renewal command yet.
- **No downgrade.** To go back to an older release, restore a backup made with it.

## Backups

```sh
nabsctl backup create
```

`backup create` stops the stack for the time of the copy, writes `.nabs/backups/TIMESTAMP/` (mode `0700`) and starts the stack again. Not Another Business System is unavailable while it runs. The bundle holds:

- `stack.tar`: the settings, passwords, keys and certificates from `.nabs/stack`;
- one archive per data volume (below);
- the `images.lock` the installation ran;
- `backup.json` with the SHA-256 checksum of every file.

| Volume                | Content                                           |
| --------------------- | ------------------------------------------------- |
| `mongo-data`          | Business databases                                |
| `object-data`         | Documents and article images                      |
| `keycloak-db`         | Users, passwords and sign-in settings             |
| `jetstream-data`      | Event streams between the services                |
| `registry-ledger`     | The assistant's budget ledger                     |
| `identity-principals` | Effective grants managed by Registry              |
| `identity-keys`       | Public sign-in keys, fetched again at every start |

Check a copy at any time; this needs no Docker:

```sh
nabsctl backup verify .nabs/backups/TIMESTAMP
```

- The bundle contains every secret and all business data unencrypted. Encrypt it and keep a copy off the server.
- Never use `nabsctl down --volumes` for a backup: it deletes the data.

### Restore

A restore goes into a new, empty deployment directory:

```sh
nabsctl --root /srv/nabs-restore backup restore /srv/backup/TIMESTAMP
```

- It checks the bundle first.
- The platform checkout must have the same `images.lock` as the backup. If not, it stops: check out the platform revision of the backup (its `images.lock` is in the bundle), restore, then `git pull` and `nabsctl update`.
- It refuses a deployment directory or volumes that already exist, so it never overwrites data.
- It restores the settings, secrets and volumes and starts the profiles that ran at backup time. Users sign in with the passwords they had then.
- Pass the same `--root` to every later command.

To restore on the same server, run `nabsctl down` for the old deployment first. Its data stays until `nabsctl down --volumes`.

Next: [Troubleshooting](../troubleshooting/).
