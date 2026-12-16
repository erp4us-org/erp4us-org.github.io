---
title: Install
description: Download erpctl, generate the installation with erpctl init, start it with erpctl up and sign in as the administrator.
locale: en
slug: install
translationKey: install
order: 2
---

Check the [requirements](../overview/#requirements) first. Host names below such as `erp.example.com` are examples.

## 1. Get erpctl and the platform files

```sh
git clone https://github.com/erp4us-org/erp4us-platform
cd erp4us-platform
curl -fsSL -o erpctl https://github.com/erp4us-org/erp4us-platform/releases/download/erpctl-latest/erpctl
sudo install -m 0755 erpctl /usr/local/bin/erpctl
erpctl version
```

`erpctl` is a single static file, built from the platform `main` branch.

Run every `erpctl` command in this directory. Elsewhere, pass `--platform-dir /path/to/erp4us-platform`.

## 2. Generate the installation: `erpctl init`

```sh
erpctl init
```

```text
Deployment initialized (production, stable)
Stack secrets and certificates created in /srv/erp4us-platform/.erp4us/stack
Next: erpctl up, then open https://erp4us.localhost
```

By default erp4us answers at `https://erp4us.localhost` on port 443 and listens on `127.0.0.1` only, so only a browser on the server itself can reach it. Choose the address before the first start:

| Option          | Default            | Use                                                                                                                            |
| --------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `--host NAME`   | `erp4us.localhost` | The name users open. A lowercase DNS name with at least one dot. Your DNS must point it to the server.                         |
| `--port PORT`   | `443`              | The HTTPS port on the server.                                                                                                  |
| `--listen ADDR` | `127.0.0.1`        | The address the port binds to. Keep loopback for a single machine or behind your own proxy; `0.0.0.0` opens it to the network. |
| `--root DIR`    | `.erp4us`          | The deployment directory. Its parent directory must exist. Pass the same `--root` to every later command.                      |

Example for a server in the office network:

```sh
erpctl init --host erp.example.com --listen 0.0.0.0
```

The settings are fixed once created. Running `erpctl init` again with the same settings changes nothing; with other settings it stops with `the stack was generated for …`. To start over on an installation without data, run `erpctl down --volumes`, delete `.erp4us/` and run `init` again.

### What init generates

Everything goes into `.erp4us/` (mode `0700`, ignored by Git). It is the only copy of these secrets: [back it up](../updates-and-backups/#backups) and never share it.

| File in `.erp4us/stack/`      | Content                                                                                 |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| `compose.env`                 | Host, port, listen address and every database, NATS, Keycloak and object-store password |
| `admin-password`              | One-time password of the first administrator, `admin`                                   |
| `secrets/keycloak-realm.json` | The Keycloak realm `erp4us` with the Workspace client and the `admin` user              |
| `secrets/`                    | Object-store keys, model gateway keys and the TLS private keys                          |
| `tls/ca.pem`, `tls/site.pem`  | A local certificate authority and the site certificate it signed for your host name     |
| `identity-policy.json`        | What each user may do in erp4us; `admin` gets every permission                          |
| `workspace-models.json`       | Assistant settings: model routes, prices and monthly budget                             |

The private key of the local certificate authority is not kept. The site certificate is valid for 825 days.

## 3. Start: `erpctl up`

```sh
erpctl up
```

`up` pulls the images pinned in `images.lock`, starts the core and waits until every health check passes (up to 600 seconds; change with `--wait-timeout`). The first run takes several minutes.

```text
erp4us is running at https://erp4us.localhost
Sign in as admin; the first-login password is in /srv/erp4us-platform/.erp4us/stack/admin-password (Keycloak asks you to replace it).
To avoid browser warnings, trust /srv/erp4us-platform/.erp4us/stack/tls/ca.pem.
```

### Profiles

Add business areas with `--profile`. Repeat it or use `all`:

```sh
erpctl up --profile sales --profile inventory
erpctl up --profile all
```

Profiles: `sales`, `purchasing`, `inventory`, `manufacturing`, `diagnostics`, `all`. Pass the same options every time you run `up`. Purchasing for orders reads stock from Inventory: with `purchasing` and without `inventory`, that part answers with an error.

To try it out, `erpctl demo-data` after `erpctl up --profile all` fills an empty installation with synthetic sample data: articles, partners, stock and open quotations.

## 4. First sign-in

1. Open the address `erpctl up` printed, for example `https://erp4us.localhost`.
2. Your browser warns about the certificate because the local certificate authority is new to it. Import `.erp4us/stack/tls/ca.pem` as a trusted authority in the browser or operating system of each computer that uses erp4us. Alternatively put a TLS proxy with a trusted certificate in front.
3. Sign in as `admin` with the password from the server:

   ```sh
   cat .erp4us/stack/admin-password
   ```

4. Keycloak asks for a new password: at least 12 characters, not the user name. The generated one no longer works afterwards.

The Keycloak administration console is at `https://HOST/admin/`. It uses a separate Keycloak administrator: user `admin` with `KEYCLOAK_ADMIN_PASSWORD` from `.erp4us/stack/compose.env`.

If you open the port to a network (`--listen 0.0.0.0`), keep the server off the public internet: the Keycloak administration console is served on the same address.

## Stop, start and inspect

```sh
erpctl down                          # stop and remove the containers; data stays
erpctl up                            # start again, with the same options as before
erpctl compose -- ps                 # any docker compose subcommand
erpctl compose -- logs keycloak
```

`erpctl down --volumes` deletes every database, document and key store. It cannot be undone.

The containers restart on their own after a reboot when Docker starts, unless you stopped them.

## Updates

When a newer release is out, Administration → System shows it with its changelog and updates the whole installation with one click, as long as `erpctl agent` runs on the server. By hand: make a backup, `git pull`, download `erpctl` again and run `erpctl update`. See [Updates and backups](../updates-and-backups/).

## More users

Add people in Administration → Users and choose what each role may do in Administration → Roles. To load many users at once, `erpctl demo-data --users FILE` reads them from a file; see [Self-hosted install](https://github.com/erp4us-org/erp4us-platform/blob/main/docs/operations.md#self-hosted-install) in the platform operations guide.

Next: [Connect an AI model](../ai-model/).
