---
title: Troubleshooting
description: The messages erpctl prints most often, what they mean and what to do.
locale: en
slug: troubleshooting
translationKey: troubleshooting
order: 6
---

`erpctl` prints errors as `erpctl: <message>` and exits with a code other than 0. With `--output json` it prints `{"code": …, "message": …}` instead.

## Messages from erpctl

| Message                                                                                                                  | Exit | What to do                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------ | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no stack has been generated; run erpctl init first`                                                                     | 7    | Run `erpctl init`. If you already did, you are using another deployment directory: run in the same directory or pass the same `--root`.                                                                                                       |
| `compose.yaml is missing; run erpctl in the erp4us-platform directory or pass --platform-dir`                            | 6    | `cd` into the platform checkout or add `--platform-dir`.                                                                                                                                                                                      |
| `images not published yet: ui. For development, build them with --build-from BACKEND_CHECKOUT and --ui-from UI_CHECKOUT` | 5    | Expected for now: the UI image is not published ([erp4us-ui#328](https://github.com/erp4us-org/erp4us-ui/issues/328)). Run `erpctl up --ui-from ../erp4us-ui` with an erp4us-ui checkout. Use `--build-from` only if other images are listed. |
| `… is not a checkout of the erp4us-ui repository`                                                                        | 6    | `--ui-from` must point to the root of an erp4us-ui checkout (the directory with its `Dockerfile`).                                                                                                                                            |
| `the stack was generated for https://…; remove the deployment directory to start over with other settings`               | 8    | Host, port and listen address can't change after `init`. Run `init` without them, or start over as described in [Install](../install/#2-generate-the-installation-erpctl-init).                                                               |
| `the host name must be a lowercase DNS name with at least one dot, …`                                                    | 6    | Use a name like `erp.example.com`: lowercase, at least one dot.                                                                                                                                                                               |
| `the stack directory is incomplete, not private or was changed by hand`                                                  | 6    | `.erp4us/stack` and its private files must stay `0700`/`0600` and owned by you. Restore the permissions, for example `chmod 700 .erp4us/stack` and `chmod 600 .erp4us/stack/compose.env`.                                                     |
| `this deployment holds a signed Master Data install; use a separate --root`                                              | 8    | The directory belongs to an `erpctl install` development stack. Use another `--root` for this stack.                                                                                                                                          |
| `Docker is not installed or is not on PATH`                                                                              | 9    | Install Docker Engine with the Compose plugin. `erpctl doctor` checks the setup.                                                                                                                                                              |
| `docker compose build failed; see its output above`                                                                      | 9    | Usually the UI build. Read the build output; it needs internet access to fetch packages.                                                                                                                                                      |
| `docker compose up failed; see its output above` or `docker compose up timed out`                                        | 9    | A service didn't become healthy. See [A service doesn't start](#a-service-doesnt-start).                                                                                                                                                      |
| `docker compose exited with status …`                                                                                    | 9    | The command you ran with `erpctl compose --` failed; its own output explains why.                                                                                                                                                             |

## Messages from Docker Compose

| Message                                                   | What to do                                                                                                                                     |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `required variable … is missing a value: Run erpctl init` | Your `compose.env` lacks a value the current `compose.yaml` needs. After an update, see [New secrets](../updates-and-backups/#current-limits). |
| `required variable … is missing a value: Run erpctl up`   | You ran `docker compose` directly. Use `erpctl compose -- …`, which passes the image pins.                                                     |
| `address already in use` on the proxy port                | Another program uses the port. Stop it, or start over with `erpctl init --port …` on a fresh installation.                                     |

## A service doesn't start

```sh
erpctl compose -- ps --all
erpctl compose -- logs --tail 100 keycloak
```

Replace `keycloak` with the service that is not healthy. On a slow server, give it more time with `erpctl up --wait-timeout 1200`.

## The browser can't connect or warns

- **Warning about the certificate:** import `.erp4us/stack/tls/ca.pem` as a trusted authority; see [First sign-in](../install/#4-first-sign-in).
- **Works on the server but not from other computers:** by default the port listens on `127.0.0.1` only, and `erp4us.localhost` always means the computer the browser runs on. Use `--host` and `--listen` on a fresh installation, and make sure your DNS points the name to the server.
- **Forgot the administrator password:** the file `admin-password` only works for the first sign-in. Reset the password in the Keycloak administration console at `https://HOST/admin/`.

## Still stuck?

Ask in the [erp4us discussions](https://github.com/erp4us-org/erp4us/discussions) or open an issue in [erp4us-platform](https://github.com/erp4us-org/erp4us-platform/issues). Never post the contents of `.erp4us/`.

Next: [Using erp4us](../using-erp4us/).
