---
title: Install
description: Download nabsctl, generate the installation with nabsctl init, start it with nabsctl up and sign in as the administrator.
locale: en
slug: install
translationKey: install
order: 2
---

Check the [requirements](../overview/#requirements) first. Host names below such as `erp.example.com` are examples.

## 1. Get nabsctl and the platform files

```sh
git clone https://github.com/notbs-org/platform
cd platform
curl -fsSL -o nabsctl https://github.com/notbs-org/platform/releases/download/nabsctl-latest/nabsctl
sudo install -m 0755 nabsctl /usr/local/bin/nabsctl
nabsctl version
```

`nabsctl` is a single static file, built from the platform `main` branch.

Run the following commands in the checkout. Elsewhere, specify both `--platform-dir /path/to/platform` and `--root /path/to/platform/.nabs`.

## 2. Generate the installation: `nabsctl init`

```sh
nabsctl init
```

```text
Deployment initialized (production, stable)
Stack secrets and certificates created in /srv/platform/.nabs/stack
Next: nabsctl up, then open https://nabs.localhost
```

By default Not Another Business System answers at `https://nabs.localhost` on port 443 and listens on `127.0.0.1` only, so only a browser on the server itself can reach it. Choose the address before the first start:

| Option          | Default          | Use                                                                                                                            |
| --------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `--host NAME`   | `nabs.localhost` | The name users open. A lowercase DNS name with at least one dot. Your DNS must point it to the server.                         |
| `--port PORT`   | `443`            | The HTTPS port on the server.                                                                                                  |
| `--listen ADDR` | `127.0.0.1`      | The address the port binds to. Keep loopback for a single machine or behind your own proxy; `0.0.0.0` opens it to the network. |
| `--root DIR`    | `.nabs`          | The deployment directory. Its parent directory must exist. Pass the same `--root` to every later command.                      |

Example for a server in the office network:

```sh
nabsctl init --host erp.example.com --listen 0.0.0.0
```

The settings are fixed once created. Running `nabsctl init` again with the same settings changes nothing; with other settings it stops with `the stack was generated for …`. To start over on an installation without data, run `nabsctl down --volumes`, delete `.nabs/` and run `init` again.

### What init generates

Everything goes into `.nabs/` (mode `0700`, ignored by Git). It is the only copy of these secrets: [back it up](../updates-and-backups/#backups) and never share it.

| File in `.nabs/stack/`        | Content                                                                                 |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| `compose.env`                 | Host, port, listen address and every database, NATS, Keycloak and object-store password |
| `admin-password`              | One-time password of the first administrator, `admin`                                   |
| `secrets/keycloak-realm.json` | The Keycloak realm `nabs` with the Workspace client and the `admin` user                |
| `secrets/`                    | Object-store keys, model gateway keys and the TLS private keys                          |
| `tls/ca.pem`, `tls/site.pem`  | A local certificate authority and the site certificate it signed for your host name     |
| `identity-policy.json`        | Initial administrator and path to the grants managed by Registry                        |
| `workspace-models.json`       | Assistant settings: model routes, prices and monthly budget                             |

The private key of the local certificate authority is not kept. The site certificate is valid for 825 days.

## 3. Start: `nabsctl up`

```sh
nabsctl up
```

`up` pulls the images pinned in `images.lock`, starts the core and waits until every health check passes (up to 600 seconds; change with `--wait-timeout`). The first run takes several minutes.

```text
NABS is running at https://nabs.localhost
Sign in as admin; the first-login password is in /srv/platform/.nabs/stack/admin-password (Keycloak asks you to replace it).
To avoid browser warnings, trust /srv/platform/.nabs/stack/tls/ca.pem.
```

### Profiles

Add business areas with `--profile`. Repeat it or use `all`:

```sh
nabsctl up --profile sales --profile inventory
nabsctl up --profile all
```

Profiles: `sales`, `purchasing`, `inventory`, `manufacturing`, `diagnostics`, `all`. Pass the same options every time you run `up`. Purchasing for orders reads stock from Inventory: with `purchasing` and without `inventory`, that part answers with an error.

To try it out, `nabsctl demo-data` after `nabsctl up --profile all` fills an empty installation with synthetic sample data: articles, partners, stock and open quotations.

## 4. First sign-in

1. Open the address `nabsctl up` printed, for example `https://nabs.localhost`.
2. Your browser warns about the certificate because the local certificate authority is new to it. Import `.nabs/stack/tls/ca.pem` as a trusted authority in the browser or operating system of each computer that uses Not Another Business System. Alternatively put a TLS proxy with a trusted certificate in front.
3. Sign in as `admin` with the password from the server:

   ```sh
   cat .nabs/stack/admin-password
   ```

4. Keycloak asks for a new password: at least 12 characters, not the user name. The generated one no longer works afterwards.

The sign-in administration console uses a separate address: `https://HOST:8444/admin/`. Use the host name from `init`. The console listens on `127.0.0.1` by default, even with `--listen 0.0.0.0`. For remote access, use the [private tunnel in the operations guide](https://github.com/notbs-org/platform/blob/main/docs/operations.md#self-hosted-install). The console account `admin` uses `KEYCLOAK_ADMIN_PASSWORD` from `.nabs/stack/compose.env`.

## Stop, start and inspect

```sh
nabsctl down                          # stop and remove the containers; data stays
nabsctl up                            # start again, with the same options as before
nabsctl compose -- ps                 # any docker compose subcommand
nabsctl compose -- logs keycloak
```

`nabsctl down --volumes` deletes every database, document and key store. It cannot be undone.

The containers restart on their own after a reboot when Docker starts, unless you stopped them.

## Updates

With the `diagnostics` profile and `nabsctl agent` running, review a newer release in **Administration → System** and confirm the update. For manual steps see [Updates and backups](../updates-and-backups/).

## More users

Use **Administration → Users** to add people and **Roles** to set permissions. On the server, `nabsctl user list` and `nabsctl role list` show the current assignments and roles.

Next: [Connect an AI model](../ai-model/).
