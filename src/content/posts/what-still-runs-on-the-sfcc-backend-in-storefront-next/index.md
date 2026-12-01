---
title: "What Still Runs on the SFCC Backend in Storefront Next"
description: >-
  Find out which cartridges, script hooks, jobs, and site preferences still live on the SFCC instance in Storefront Next and how each reaches the storefront.
date: "2026-11-30T09:00:00.000Z"
lastmod: "2026-12-01T10:00:00.000Z"
url: "/what-still-runs-on-the-sfcc-backend-in-storefront-next/"
draft: false
heroImage: "what-still-runs-on-the-sfcc-backend-in-storefront-next-hero.jpg"
heroImageAlt: "A cartoon rhino in work clothes stands on a wooden bridge holding a rolled blueprint, between a glass building showing a page layout and a brick factory with gears, a clock, and crates."
categories:
  - Salesforce Commerce Cloud
  - Technical
tags:
  - storefront next
  - sfcc
  - composable storefront
  - sfra
  - scapi
author: "Thomas Theunen"
takeaways:
  - "Explains which cartridges, script hooks, and jobs stay on the SFCC instance when you move to Storefront Next"
  - "Shows how custom site preferences travel from Business Manager to the storefront through the MRT data store"
  - "Gives a what-lives-where table for deciding if logic belongs in the React app or on the backend"
---

You've moved a project to Storefront Next. The React app renders, the product pages load, and then someone in the team chat asks the awkward question: "Is our `calculate` hook still running, or did we just migrate it into the void?" Nobody is sure. Somebody remembers a cartridge that nobody wants to touch, and a nightly job that sends orders to the ERP. Do they still work? Where do they even live now?

The short answer: **the SFCC instance is still the backend**. Storefront Next is a separate frontend that talks to it over APIs. Most of what you built on the server side stays exactly where it is. This post walks through what stays, what is new, and how the bridge between the two works.

A few definitions first, because I'll use them throughout:

- **Cartridge:** SFCC's packaging unit for code, templates, and metadata. A site only uses a cartridge if it is listed on that site's **cartridge path**, an ordered list of cartridge names set in Business Manager.
- **Script hook:** a function registered through `hooks.json` (the cartridge's `package.json` points to it) that the platform calls at a defined extension point, for example when a basket is calculated.
- **Job:** a scheduled or manually started process in Business Manager, built from job steps.
- **Site preference:** a configurable value, defined as a custom attribute on the `SitePreferences` system object type and edited per site in Business Manager.
- **SCAPI and OCAPI:** the Salesforce Commerce API and the older Open Commerce API. Both are HTTP APIs that expose shopper and admin data from the instance. Storefront Next calls SCAPI.
- **MRT (Managed Runtime):** Salesforce's hosting environment where the Storefront Next app runs, separate from the SFCC instance. "Frontend" doesn't mean browser-only here: the app's loaders and middleware run server-side on MRT before any HTML reaches the browser.
- **SFRA and SiteGenesis:** the two server-rendered storefront frameworks that came before. Both run as cartridges on the instance.
- **Commerce App:** a packaged integration (tax, shipping, payments and so on) that plugs into named extension points. The platform finds the one active provider per domain through the **Extension Registry**, not by scanning your cartridge path.
- **Page Designer:** the visual page editor merchandisers use in Business Manager. Storefront Next renders the pages they build there.

> [!NOTE]
> **Scope:** This post covers the backend boundary. For the bigger picture of the move away from PWA Kit, see [Storefront Next: Architecture and the PWA Kit Migration](/storefront-next-architecture-and-migration-from-pwa-kit/).

{{< when-published target="/storefront-next-extensibility-explained/" >}}
The extensibility post is live now: [Storefront Next Extensibility Explained](/storefront-next-extensibility-explained/) covers the Commerce App side of things.
{{< /when-published >}}

## Two Halves, One Instance

The frontend has moved out of the instance; everything behind the API stays put. The storefront talks to SCAPI; SCAPI talks to the platform; the platform runs your cartridges, hooks, and jobs.

```mermaid
flowchart TB
    UI["Browser: React UI"] <--> CDN{"eCDN"}
    CDN --> SSR
    CDN -. "hybrid legacy routes" .-> Legacy
    subgraph MRT["Managed Runtime (server-side)"]
        SSR["Loaders and middleware"] --> Store[("MRT data store")]
    end
    SSR == SCAPI ==> API
    subgraph SFCC["SFCC instance"]
        API["SCAPI and Custom APIs"] --> Code["Cartridges and script hooks"]
        API --> Reg["Extension Registry (Commerce Apps)"]
        Jobs["Jobs and services"]
        BM["Business Manager and Page Designer"]
        Legacy["SFRA / SiteGenesis"]
    end
    BM -. "preferences and page manifests" .-> Store
```

Nothing about your Business Manager, your catalogue, your promotions, or your order management has moved. What went away, for every route Storefront Next serves, is the controller-and-ISML rendering layer (controllers handled requests, and ISML templates produced the HTML in SFRA). In a [hybrid setup](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-hybrid.html), some routes, such as `/cart` and `/checkout`, still render through SFRA or SiteGenesis. The CDN decides that: eCDN origin rules in production, and the routing rules of the local proxy during development. The app's `legacyRoutes` setting only lists those routes for React Router, so a link to one of them [forces a full page load](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/sfnext-hybrid-proxy-local-dev.html) instead of ending in a client-side 404. Everything that was never about rendering stays where it was, although how the storefront reaches it has changed.

## The `app_storefrontnext_base` Cartridge

The Storefront Next project carries one cartridge of its own: `cartridges/app_storefrontnext_base`. Per the [Page Designer deployment guide](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-pd-deploy-cartridge.html), its documented job is to carry the Page Designer metadata to the instance. You generate and deploy it with `pnpm cartridge:generate` and `pnpm cartridge:deploy`, and the GitHub action deploys it during the initial storefront setup. After that it's on you: every time you change Page Designer components or add pages, deploy it again with `pnpm cartridge:deploy` (or `pnpm push`, which can generate and deploy it alongside the MRT bundle). Page Designer setup is a classic source of confusion (missing roles and scopes, plus a separate Local Dev cartridge that is a downloadable ZIP and not this one); the [Page Designer troubleshooting guide](/storefront-next-page-designer-troubleshooting-guide/) covers those.

Think of it as a metadata cartridge, not as a new SFRA. The generated output is JSON under `cartridge/experience/` (components, pages, aspects), and nothing I found describes it as holding hook scripts or controllers. Like any cartridge, it only counts once it is on the site's cartridge path: the [Page Designer integration guide](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-page-designer.html) tells you to add `app_storefrontnext_base` under **Administration > Sites > Manage Sites > [your site] > Settings**. If you need server-side logic, that is what your own cartridges are for.

## Which Script Hooks Still Run

A hook is a function in your cartridge that the platform calls before or after an API operation, so you can validate, change, or extend what happens. Hooks keep running because SCAPI and OCAPI [share the same hooks](https://developer.salesforce.com/docs/commerce/sfnext/guide/extensibility_via_hooks.html). The storefront calls SCAPI, SCAPI fires the hook, and your cartridge code answers. That holds only for the Shopper APIs that support hooks: the docs list Shopper Experience, Shopper Login (SLAS), Shopper Payments, Shopper Custom Objects and Shopper Consents as having none (SLAS authentication has its own `dw.ocapi.shop.auth.*` hooks). Caching matters too: when an endpoint's response is cached, neither the platform logic nor your hook runs again until the object expires from the cache. Hooks for the Shopper APIs that came from OCAPI keep the historical `dw.ocapi.shop.*` names even when the caller is SCAPI, so an existing OCAPI hook needs no renaming. Not every name follows that pattern, though: platform hooks such as `dw.order.calculate` sit under `dw.order.*`, and Commerce App extension points under `sfcc.app.*`. The mechanics haven't changed, so I won't repeat them here; [Using OCAPI and SCAPI Hooks in SFCC](/how-to-use-ocapi-scapi-hooks/) has the `hooks.json` details.

Three rules from the docs matter in practice:

- **SCAPI needs a switch.** Hook execution for the Commerce APIs is enabled in Business Manager under Administration > Global Preferences > Feature Switches. You need the Account Manager role Business Manager Administrator to flip it. If hooks silently don't fire, check this before anything else, and then check the `siteId`: site-specific hooks are skipped without an error when the request doesn't send one.
- **Names must match.** The exported function name must match the hook name without the package qualification, so `dw.ocapi.shop.basket.billing_address.beforePUT` is exported as `beforePUT`.
- **Errors have consequences.** In a Shopper API hook, returning `Status.ERROR` rolls back and returns HTTP 400, and an uncaught exception returns HTTP 500. Commerce App extension points set their own rules, and `sfcc.app.tax.calculate` blocks on both.

### The Calculate Hook

"Calculating" a basket means recomputing its totals: product prices, promotions, shipping, and tax. `dw.order.calculate` is the extension point for that work, and it has a default implementation that you can override. The storefront never calls it directly. The platform runs it as a side effect of many basket and order operations, which is why it feels automatic. Server-side code can also call it explicitly, and the documented sample does so inside an `afterPUT` hook like this:

```js
var HookMgr = require('dw/system/HookMgr');
HookMgr.callHook('dw.order.calculate', 'calculate', basket);
```

The calling code passes the hook name, the function name, and the basket. Nothing else is needed.

Three things to watch around that hook:

- **Return values:** if a Shopper API hook returns a value, it skips the system implementation of that hook and any hooks registered after it. The docs recommend returning nothing so that important functions like the cart calculate hook still run.
- **Transactions:** state-changing SCAPI calls already run your hooks inside the platform's own transaction (that is what a `Status.ERROR` rolls back). If your calculate hook is shared with controllers and opens its own transaction, that breaks SCAPI, so branch with `request.isSCAPI()` where the behaviour has to differ.
- **Commerce Apps:** if your calculation comes from SFRA's `app_storefront_base`, SiteGenesis, or a custom `dw.order.calculate` hook, it [can bypass the Commerce App extension points](https://developer.salesforce.com/docs/commerce/sfnext/guide/building-your-app.html), because that `calculate.js` calls the legacy tax and shipping hooks directly. The documented fix is to call `TaxMgr.applyTax(basket)` and `ShippingMgr.applyShipping(basket)` instead of the `dw.order.calculateTax` and `dw.order.calculateShipping` hooks. This only matters once you install a tax or shipping Commerce App. The install shows a warning that doesn't block anything, and the [Storefront compatibility notes](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html) say outright that you don't need to remove the SFRA or SiteGenesis cartridges from the path. App hooks also need the same SCAPI hook execution switch as your own hooks. I'd still test the `calculate.js` change on a sandbox before it goes near production.

> [!WARNING]
> **Which script version does the calculate hook run?** Two hook names are in play. The [Script API reference for `CalculateHooks`](https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.hooks.CalculateHooks.html) says the default `dw.order.calculate` implementation falls back to the older `dw.ocapi.shop.basket.calculate` hook, which is deprecated and writes to the deprecated API usage logs, and it tells you to override `dw.order.calculate` instead. So if your cartridge registers `dw.order.calculate`, that is the version that runs; if it only registers the old name, the default implementation calls that. Registered hooks run in cartridge-path order, so a second cartridge registering the same hook changes the outcome, and Commerce App tax providers sit outside that ordering. I found nothing that says Storefront Next picks a different script, but log from the hook on your own instance before you rely on it.

## Cartridges and Jobs Must Stay on the Path

Hooks and custom job steps are registered through cartridges ([`hooks.json`](https://developer.salesforce.com/docs/commerce/sfnext/guide/extensibility_via_hooks.html) and [`steptypes.json`](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/b2c-custom-job-steps.html)), and the code behind your services lives there too, so a cartridge only counts when it is on the site's cartridge path (or the Business Manager site's path, for organisation-level resources). Services (the wrappers SFCC uses for calls to external systems) are configured in Business Manager, but the code that calls them is not. The path is searched left to right, and for files the first match wins; the [cartridge path post](/sfcc-cartridge-path-overrides-explained/) shows what that means for overrides. Hooks are the exception: every module registered for an extension point runs, in cartridge-path order. For Shopper API extension points that comes with the catch from earlier: a module that returns a value stops the chain. Hooks for custom extension points (the ones you call yourself through `HookMgr`) always run every registered module. The [Cartridges guide](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/b2c-cartridges.html) covers the left-to-right precedence, and the Storefront Next Page Designer guide still has you add `app_storefrontnext_base` to the path.

Don't remove a cartridge because "the frontend is React now". A job is configured in Business Manager, but any custom step it uses comes from a `steptypes.json` in a cartridge, so a nightly export built on custom steps stops working once that cartridge leaves the path or its code version is no longer active. The same goes for hooks, and for the code behind your services; the service configurations themselves stay in Business Manager.

Custom SCAPI endpoints follow the same rule. A [Custom API](https://developer.salesforce.com/docs/commerce/commerce-api/guide/custom-apis.html) is a `rest-apis` folder in one of your cartridges, and it only registers when you activate the code version that contains it. A Shopper Custom API needs its cartridge on the site's cartridge path (otherwise requests with that `siteId` get a 404), while an Admin Custom API needs it on the Business Manager site's path. Take the cartridge off the path and the endpoint the storefront calls disappears with it.

## How Site Preferences Reach the Storefront

Here is the most useful new bridge. The storefront doesn't run on the instance, so it can't call `Site.getCurrent().getCustomPreferenceValue()`. Instead, preferences are synced into the Managed Runtime (MRT) data store, and the app reads them from there. The [data store guide](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-mrt-data-store.html) describes the setup:

1. Register `dataStoreMiddlewareLazy` in `src/root.tsx`, after `siteContextMiddleware`. Middleware is code that runs on every request before the page loader, and this one prepares the preference lookup. It's an array of middleware functions, not a single function, so you spread it into the list. It must come after `siteContextMiddleware` because the site ID has to resolve first. The retail template already does this.
2. Site preferences land under the key `<siteId>-custom-site-preferences`, and global ones under `custom-global-preferences`.
3. In a loader (the React Router function that fetches data on the server for a route) or an action, call `getSitePreferencesLazy(context)` or `getCustomGlobalPreferencesLazy(context)`. Both return a promise of a key-value record, or `null` when the entry is missing, so add a fallback like `?? {}`.
4. Pass the values to components through `useLoaderData`. There's no client-side hook.

Put together, it looks like this (adapted from the data store guide):

```ts
// src/root.tsx
import { dataStoreMiddlewareLazy } from "@salesforce/storefront-next-runtime/data-store";

export const middleware: MiddlewareFunction[] = [
  siteContextMiddleware,
  ...dataStoreMiddlewareLazy, // spread: it's an array
  // ... rest of middleware
];
```

```ts
// src/routes/home.tsx
import {
  getCustomGlobalPreferencesLazy,
  getSitePreferencesLazy,
} from "@salesforce/storefront-next-runtime/data-store";

export async function loader({ context }: Route.LoaderArgs) {
  const sitePrefs = (await getSitePreferencesLazy(context)) ?? {};
  const globalPrefs = (await getCustomGlobalPreferencesLazy(context)) ?? {};

  return {
    showBanner: Boolean(sitePrefs.showBanner),
    enableChat: Boolean(globalPrefs.enableChat),
  };
}
```

`showBanner` and `enableChat` stand in for your own custom attribute IDs. The values arrive as plain JSON, so cast or validate them before you trust their type.

Sensitive values such as passwords are masked in the store and come back masked. A single preference can't exceed 380 KiB, and larger values don't sync. If the store is unreachable, `SFNEXT_DATA_STORE_UNAVAILABLE_MODE` defaults to `fallback` and returns an empty object, so set it to `throw` if you'd rather fail loudly. For local development, seed values with `MRT_DATA_STORE_DEFAULTS`.

### The Five-Minute Wait, and Its Replacement

Until October 2026, site preferences synced to Managed Runtime periodically, so a change could take several minutes to show up. The data store page says the sync is based on the B2C Target Info and Site IDs configured for your Managed Runtime environment, but it doesn't name a job, and neither does anything else I found. Don't confuse it with `sfcc-push-page-manifests`, which is the Page Designer manifest job and runs every five minutes on production after replication.

That delay is gone. The [MRT release notes](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-mrt-release-notes.html) say that since B2C Commerce 26.10 (enabled for all customers on 30 October 2026) preference changes reach the storefront shortly after you save them, with no action on your side. So if a preference still looks stale, I'd check the key name, the site ID, the middleware order, the 380 KiB limit, and the B2C Target Info and Site IDs on the environment before blaming the sync timing.

One more suspect lives on the storefront side. Since version 1.1.0, the `@salesforce/storefront-next-runtime` package can keep preference entries in memory per warm server container, to spare the data store from repeat reads. It's off by default and switched on with `MRT_DATA_STORE_CACHE_ENABLED=true`. When it's on, entries live for `MRT_DATA_STORE_CACHE_TTL` milliseconds, 300000 by default. So with the cache enabled, a few minutes of stale preferences is by design: the platform delivered the change, and your own cache is still serving the old value.

## What Lives Where

| Concern | Where it lives | How the storefront reaches it |
| --- | --- | --- |
| Rendering, routing, components | Storefront Next on MRT (hybrid: SFRA or SiteGenesis for the routes the CDN sends there) | Runs in the React app |
| Page Designer metadata | `app_storefrontnext_base` cartridge, plus page manifests built by the platform | Cartridge deployed to the instance; system jobs push the manifests to the MRT data store |
| Basket and order calculation | Default `dw.order.calculate` hook, that your cartridge can override | Triggered implicitly by SCAPI basket and order calls |
| Custom OCAPI/SCAPI hooks | Your cartridges | SCAPI, with hook execution enabled |
| Custom SCAPI endpoints | Custom API in your cartridge: site path for Shopper APIs, Business Manager site path for Admin APIs | The storefront calls the Shopper ones like any other SCAPI endpoint |
| Scheduled jobs, services | Cartridges on the instance | Not called by the storefront; run by the platform, or called from hooks and custom APIs |
| Custom site preferences | Business Manager | MRT data store, read in loaders and actions |
| Tax and other Commerce App providers (shipping, payment, fraud, gift cards, OMS) | Commerce App extension points (`sfcc.app.*`) | The platform calls the one registered provider per domain through the Extension Registry |

If a row feels ambiguous, ask one question: does it render something, or does it decide something every channel has to agree on? Rendering moved to React. Those decisions stayed behind the API, and the cartridge that holds that logic stays on the path.
