---
title: Overview and requirements
description: What erp4us is, which services run, what an installation contains and what your server needs.
locale: en
slug: overview
translationKey: overview
order: 1
---

> **Early development.** There is no production release yet. Install erp4us to try it with synthetic data, not to run your business.

## What erp4us is

erp4us is a free ERP for small businesses that you host yourself. It runs as a set of containers with Docker Compose on one Linux server. People sign in through [Keycloak](https://www.keycloak.org/) and work in the Workspace in their browser.

You install and operate it with `erpctl`, the command-line tool from the [erp4us-platform](https://github.com/erp4us-org/erp4us-platform) repository. `erpctl init` creates the passwords, keys and certificates. `erpctl up` starts the services.

## The services at a glance

The **core** always runs. **Profiles** add business areas when you need them.

| Area            | Services                                                                                         | Started by                |
| --------------- | ------------------------------------------------------------------------------------------------ | ------------------------- |
| Entry point     | Caddy, the TLS proxy and the only service with a port on your server; the Workspace UI behind it | core                      |
| Sign-in         | Keycloak with its PostgreSQL database                                                            | core                      |
| Data and events | MongoDB (one database per business service) and NATS JetStream                                   | core                      |
| Master data     | Articles, partners and article images                                                            | core                      |
| Documents       | Document upload and download, stored in Garage, a built-in S3-compatible object store            | core                      |
| Assistant       | Registry behind a LiteLLM model gateway; a built-in test model until you connect a real one      | core                      |
| Sales           | Quotations and orders                                                                            | `--profile sales`         |
| Purchasing      | Purchase proposals, purchase orders and supplier quotes                                          | `--profile purchasing`    |
| Inventory       | Stock, reservations, goods receipts and shipments                                                | `--profile inventory`     |
| Manufacturing   | Products, bills of materials and production runs                                                 | `--profile manufacturing` |
| Diagnostics     | Health and runtime information for administrators                                                | `--profile diagnostics`   |

`--profile all` selects every profile. All services except Caddy stay on private Docker networks.

## What an installation contains

| Part                 | Where                                      | What it is                                                                                           |
| -------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Platform checkout    | the `erp4us-platform` directory you cloned | `compose.yaml`, `images.lock` and the service configuration. `erpctl` reads them; keep the checkout. |
| Deployment directory | `.erp4us/` inside the checkout             | Created by `erpctl init`: every password, key and certificate. It is the only copy.                  |
| Data volumes         | Docker volumes named `erp4us-<id>_…`       | Databases, documents, sign-in data and event streams.                                                |

`images.lock` pins each erp4us image by digest, and `compose.yaml` pins the third-party images. Everyone who runs the same checkout runs the same images.

## Requirements

- **Linux server** on amd64 (x86-64), with a user that may use Docker.
- **Docker Engine with the Compose plugin**, using the local daemon (`/var/run/docker.sock`). Use a current Compose release: `erpctl` relies on `docker compose pull --policy` and `docker compose up --wait --wait-timeout`. `erpctl doctor` checks that Compose and Docker are reachable.
- **Git and a Rust toolchain** to build `erpctl`. There is no prebuilt `erpctl` download yet.
- **A checkout of [erp4us-ui](https://github.com/erp4us-org/erp4us-ui)** for now, because the Workspace UI image is not published yet ([erp4us-ui#328](https://github.com/erp4us-org/erp4us-ui/issues/328)). `erpctl up` builds it from the checkout; see [Install](../install/).
- **Internet access** while installing and updating, to pull images from ghcr.io and Docker Hub and to build the UI.
- **A host name** that your users' computers resolve to the server, if anyone other than the server itself should use erp4us.

### Size estimates

These are **estimates** from the service list in `compose.yaml`, not measurements. The only memory limit in `compose.yaml` is 1.5 GiB for the model gateway.

| Resource | Estimate                                                                                                                |
| -------- | ----------------------------------------------------------------------------------------------------------------------- |
| Memory   | 8 GiB RAM. The core runs about 15 long-running containers; `--profile all` adds about 14 more.                          |
| CPU      | 2 or more cores. Expect the first start to take several minutes.                                                        |
| Disk     | 20 GB free for images, the UI build and first data. Your data grows from there, mostly in MongoDB and the object store. |

Next: [Install](../install/).
