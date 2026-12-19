---
title: Troubleshooting
description: The messages nabsctl prints most often, what they mean and what to do.
locale: en
slug: troubleshooting
translationKey: troubleshooting
order: 6
---

`nabsctl` prints errors as `nabsctl: <message>` and exits with a code other than 0. With `--output json` it prints `{"code": …, "message": …}` instead.

## Messages from nabsctl

| Message                                                                                                    | Exit | What to do                                                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no stack has been generated; run nabsctl init first`                                                      | 7    | Run `nabsctl init`. If you already did, you are using another deployment directory: run in the same directory or pass the same `--root`.                                                          |
| `compose.yaml is missing; run nabsctl in the platform directory or pass --platform-dir`                    | 6    | `cd` into the platform checkout or add `--platform-dir`.                                                                                                                                          |
| `images not published yet: …`                                                                              | 5    | The checked-out `images.lock` names no published image for these services. Run `git pull` in the platform checkout. Only on a development branch, build them with `--build-from` and `--ui-from`. |
| `… is not a checkout of the ui repository`                                                                 | 6    | `--ui-from` must point to the root of a ui checkout (the directory with its `Dockerfile`).                                                                                                        |
| `the stack was generated for https://…; remove the deployment directory to start over with other settings` | 8    | Host, port and listen address can't change after `init`. Run `init` without them, or start over as described in [Install](../install/#2-generate-the-installation-nabsctl-init).                  |
| `the host name must be a lowercase DNS name with at least one dot, …`                                      | 6    | Use a name like `erp.example.com`: lowercase, at least one dot.                                                                                                                                   |
| `the stack directory is incomplete, not private or was changed by hand`                                    | 6    | `.nabs/stack` and its private files must stay `0700`/`0600` and owned by you. Restore the permissions, for example `chmod 700 .nabs/stack` and `chmod 600 .nabs/stack/compose.env`.               |
| `demo data needs Sales and Inventory; start them with nabsctl up --profile all`                            | 6    | Start those profiles, then run `nabsctl demo-data` on an empty company.                                                                                                                           |
| `the backup is damaged or incomplete: …`                                                                   | 4    | A file of the bundle is missing or differs from `backup.json`. Use another copy of the backup.                                                                                                    |
| `the backup was made with another images.lock; …`                                                          | 5    | Check out the platform revision of the backup (its `images.lock` is in the bundle), restore, then `git pull` and `nabsctl update`.                                                                |
| `restore needs an empty deployment: … already exists`                                                      | 8    | Choose an empty `--root` and a host without conflicting volumes. Stopping containers keeps the volumes. See [Restore](../updates-and-backups/#restore).                                           |
| `Docker is not installed or is not on PATH`                                                                | 9    | Install Docker Engine with the Compose plugin. `nabsctl doctor` checks the setup.                                                                                                                 |
| `docker compose build failed; see its output above`                                                        | 9    | Only with `--build-from` or `--ui-from` on a development branch. Read the build output; it needs internet access to fetch packages.                                                               |
| `docker compose up failed; see its output above` or `docker compose up timed out`                          | 9    | A service didn't become healthy. See [A service doesn't start](#a-service-doesnt-start).                                                                                                          |
| `docker compose exited with status …`                                                                      | 9    | The command you ran with `nabsctl compose --` failed; its own output explains why.                                                                                                                |

## Messages from Docker Compose

| Message                                                    | What to do                                                                                                                               |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `required variable … is missing a value: Run nabsctl init` | Your `compose.env` lacks a value the current `compose.yaml` needs. After `git pull`, run `nabsctl update`: it adds the missing settings. |
| `required variable … is missing a value: Run nabsctl up`   | You ran `docker compose` directly. Use `nabsctl compose -- …`, which passes the image pins.                                              |
| `address already in use` on the proxy port                 | Another program uses the port. Stop it, or start over with `nabsctl init --port …` on a fresh installation.                              |

## A service doesn't start

```sh
nabsctl compose -- ps --all
nabsctl compose -- logs --tail 100 keycloak
```

Replace `keycloak` with the service that is not healthy. On a slow server, give it more time with `nabsctl up --wait-timeout 1200`.

## The browser can't connect or warns

- **Warning about the certificate:** import `.nabs/stack/tls/ca.pem` as a trusted authority; see [First sign-in](../install/#4-first-sign-in).
- **Works on the server but not from other computers:** by default the port listens on `127.0.0.1` only, and `nabs.localhost` always means the computer the browser runs on. Use `--host` and `--listen` on a fresh installation, and make sure your DNS points the name to the server.
- **Forgot your password?** Ask a user administrator to reset it. For the first administrator, use the separate console at `https://HOST:8444/admin/` on loopback. See [First sign-in](../install/#4-first-sign-in).

## Still stuck?

Ask in the [Not Another Business System discussions](https://github.com/notbs-org/core/discussions) or open an issue in [platform](https://github.com/notbs-org/platform/issues). Never post the contents of `.nabs/`.

Next: [Using Not Another Business System](../using-nabs/).
