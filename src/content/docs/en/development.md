---
title: Trace a receipt across services
description: Follow a purchase order from the API contract to the warehouse view.
locale: en
slug: development
translationKey: development
order: 10
audience: developer
---

1. Start with the [API contracts](https://github.com/erp4us-org/erp4us/tree/015138e64a17cde1e74ca875eec5044a0033ef6a/contracts/openapi). Procurement owns the purchase order. Inventory owns the receipts. Use each service's API rather than querying another service's database.
2. Follow the [event contracts](https://github.com/erp4us-org/erp4us/blob/015138e64a17cde1e74ca875eec5044a0033ef6a/docs/specifications/nats-messaging.md). A repeated delivery of the same event must not book stock twice. The [SDK](https://github.com/erp4us-org/erp4us-sdk) provides messaging and identity helpers.
3. For an assistant tool, verify company, organization and permissions at the owning service. Keep reading the [open quantity](../goods-receipt/#open-quantity) separate from confirming a booking.

Before [contributing](https://github.com/erp4us-org/erp4us/blob/main/CONTRIBUTING.md), try a synthetic partial delivery and check that another organization cannot read it.
