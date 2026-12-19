---
title: Overview and requirements
description: What Not Another Business System is, which services run, what an installation contains and what your server needs.
locale: en
slug: overview
translationKey: overview
order: 1
---

> **Early development.** There is no production release yet. Install Not Another Business System to try it with synthetic data, not to run your business.

## What Not Another Business System is

Not Another Business System is a free ERP for small businesses that you host yourself. It runs as a set of containers with Docker Compose on one Linux server. People sign in through [Keycloak](https://www.keycloak.org/) and work in the Workspace in their browser.

You install and operate it with `nabsctl`, the command-line tool from the [platform](https://github.com/notbs-org/platform) repository. `nabsctl init` creates the passwords, keys and certificates. `nabsctl up` starts the services.

## The services at a glance

The **core** always runs. **Profiles** add business areas when you need them.

| Area            | Services                                                                          | Started by                |
| --------------- | --------------------------------------------------------------------------------- | ------------------------- |
| Entry point     | TLS proxy for the Workspace and a separate administration port                    | core                      |
| Sign-in         | Identity service with its own database                                            | core                      |
| Data and events | One database per service and a shared event broker                                | core                      |
| Master data     | Articles, partners and article images                                             | core                      |
| Documents       | Document upload and download, stored in a built-in S3-compatible object store     | core                      |
| Assistant       | Registry with a model gateway; a built-in test model until you connect a real one | core                      |
| Sales           | Quotations and orders                                                             | `--profile sales`         |
| Purchasing      | Purchase proposals, purchase orders and supplier quotes                           | `--profile purchasing`    |
| Inventory       | Stock, reservations, goods receipts and shipments                                 | `--profile inventory`     |
| Manufacturing   | Articles, bills of materials and production runs                                  | `--profile manufacturing` |
| Diagnostics     | Health and runtime information for administrators                                 | `--profile diagnostics`   |

`--profile all` selects every profile. Only the proxy publishes ports on the host.

## What an installation contains

| Part                 | Where                               | What it is                                                                                            |
| -------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Platform checkout    | the `platform` directory you cloned | `compose.yaml`, `images.lock` and the service configuration. `nabsctl` reads them; keep the checkout. |
| Deployment directory | `.nabs/` inside the checkout        | Created by `nabsctl init`: every password, key and certificate. It is the only copy.                  |
| Data volumes         | Docker volumes named `nabs-<id>_…`  | Databases, documents, sign-in data and event streams.                                                 |

`images.lock` pins the images for Not Another Business System by digest. `nabsctl status` shows the installed release and any services running a different image.

## Requirements

- **Linux server** on amd64 (x86-64), with a user that may use Docker.
- **Docker Engine with the Compose plugin**, using the local daemon (`/var/run/docker.sock`). Use a current Compose release: `nabsctl` relies on `docker compose pull --policy` and `docker compose up --wait --wait-timeout`. `nabsctl doctor` checks that Compose and Docker are reachable.
- **Git and curl** on a Linux x86_64 server. `nabsctl` is a single prebuilt file to download; Rust is not needed.
- **Internet access** while installing and updating, to pull images from ghcr.io and Docker Hub.
- **A host name** that your users' computers resolve to the server, if anyone other than the server itself should use Not Another Business System.

### Size estimates

These are **estimates** from the service list in `compose.yaml`, not measurements. The only memory limit in `compose.yaml` is 1.5 GiB for the model gateway.

| Resource | Estimate                                                                                                  |
| -------- | --------------------------------------------------------------------------------------------------------- |
| Memory   | 8 GiB RAM. The core runs about 15 long-running containers; `--profile all` adds about 14 more.            |
| CPU      | 2 or more cores. Expect the first start to take several minutes.                                          |
| Disk     | 20 GB free for images and first data. Your data grows from there, mostly in MongoDB and the object store. |

Next: [Install](../install/).
