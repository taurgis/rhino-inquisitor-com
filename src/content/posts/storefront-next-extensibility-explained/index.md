---
title: 'Storefront Next Extensibility Explained: Extensions, Apps, and UI Targets'
description: >-
  Decide where your Storefront Next integration code belongs, with Extensions, UI Targets, action hooks, and Commerce Apps in one clear model.
date: '2026-12-28T15:19:58.000Z'
lastmod: '2026-12-28T16:14:47.000Z'
url: /storefront-next-extensibility-explained/
draft: false
heroImage: storefront-next-extensibility-explained-hero.jpg
heroImageAlt: >-
  Cartoon rhino architect in front of a blueprint showing three layers:
  Extensions, UI Targets, and Commerce Apps.
categories:
  - Salesforce Commerce Cloud
  - Technical
tags:
  - sfcc
  - storefront next
  - composable storefront
  - pwa kit
  - scapi
author: Thomas Theunen
takeaways:
  - "Explains how Extensions, UI Targets, and Commerce Apps fit together and what each one can contain"
  - "Separates storefront action hooks from the cartridge hooks that run on the B2C Commerce instance"
  - "Shows how to decide where integration code belongs before you write or install anything"
---

You open your first Storefront Next repository, your habits come from PWA Kit (Salesforce's earlier React framework for headless storefronts), and you go looking for the `overrides/` folder. It isn't there. There's a `src/extensions/` folder instead, someone mentions UI Targets, someone else says "just make it a Commerce App", and you still only want to put a loyalty badge on the product page.

So where does that code go?

The short answer: **an Extension is how a reusable feature gets into the storefront, a UI Target is where it shows up, and a Commerce App is how you package a feature for installation, with a backend if it needs one**.

That backend runs somewhere else. Your storefront is a React application on its own server. The B2C Commerce instance is the Salesforce-hosted environment behind it, with the catalogue, the baskets, the orders, and Business Manager (the admin interface). Code that runs on the instance ships in a cartridge, the same kind you know from SFRA (the older Storefront Reference Architecture). The storefront talks to the instance through SCAPI, the Salesforce Commerce API.

## Is `src/extensions/` the New `overrides/`

Not quite.

In PWA Kit, `overrides/` is where you replace a template file with your own version. A Storefront Next Extension is built for adding features that you want to reuse or distribute. Salesforce's [customisation and upgrade guide](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-component-extend-upgrade.html) says the extension model isn't intended for customising individual built-in templates. The [extensions guide](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-extend.html) goes further: if you plan to use a customisation only once, change your storefront code. The trade-off is cost. An extension brings more files, more configuration and extra release steps, and it repays them when a second storefront or a customer needs the same feature.

So for the template's own components, you have other options:

- **Edit the file and merge upgrades with Git.** Fine for small changes.
- **Keep your own copies in a separate directory** and point Vite (the build tool) at them with a path alias. Better for heavy rewrites, but you now merge Salesforce's improvements into those copies by hand.

For the wider move away from PWA Kit (routing, data loading, styling), see [Storefront Next: Architecture and the PWA Kit Migration](/storefront-next-architecture-and-migration-from-pwa-kit/). On this narrower question, anyone who has spent time untangling [cartridge paths and overrides](/sfcc-cartridge-path-overrides-explained/) will recognise the trade-off: a copied file is yours forever.

## Extensions: A Folder With a Manifest

An extension folder can hold more than components. According to the [extensions README in the template](https://github.com/SalesforceCommerceCloud/storefront-next-template/tree/latest/src/extensions), it can also contain:

- `routes/`, where each file becomes a new route.
- `locales/<locale>/translations.json`, so each extension keeps its own translations.
- `config.ts` for defaults that reach the browser, and `server-config.ts` for defaults that must not.
- Context providers (injected into the application root) and action hooks.

> [!WARNING]
> **Secrets don't belong in either config file:** `config.ts` ends up in `window.__APP_CONFIG__`, where any shopper can read it. `server-config.ts` stays on the server, but it is a static file in your Git repository, and the build rejects a `process.env` lookup inside it. Read secrets from `process.env` in your server code.

Routes, translations, and config are picked up from where they sit in the folder. Components, context providers, and action hooks have to be registered in `target-config.json`. Here's the one from the template's demo Ratings & Reviews extension, trimmed to two entries:

```json
{
  "components": [
    {
      "targetId": "sfcc.pdp.reviews.section",
      "path": "extensions/ratings-reviews/components/target/reviews-section-target.tsx",
      "order": 0
    },
    {
      "targetId": "sfcc.pdp.reviews.rating",
      "path": "extensions/ratings-reviews/components/target/reviews-summary-target.tsx",
      "order": 0
    }
  ]
}
```

Each entry says: render this file in that slot. `order` only matters when two components share a slot: the lowest number renders first. These two can both be `0` because their slots differ.

The template ships with working examples: Store Locator, Buy Online Pickup In Store, Multiship, and a set of demo extensions that return mock data. Mind the dependencies. In the template's `config.json`, pickup in store depends on both Store Locator and Multiship. You add one with `pnpm sfnext extensions install` and take one out with `pnpm sfnext extensions remove` ([CLI reference](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/sfnext-cli.html)). In SDK `1.5.0`, `install` also stops if the Cursor CLI (`cursor-agent`) isn't on your machine, because some of the template's extensions ship their install steps as instructions for an AI agent.

But an extension isn't always sealed off from the core code. The folder holds only new files. When a feature needs a change elsewhere (a footer link, say), that edit lives in a template file between `@sfdc-extension` comment markers. Template `2026.11.0` has about 60 TypeScript files outside `src/extensions/` with such markers, not counting tests and stories. Those edits can still conflict when you upgrade.

## UI Targets: The Slots

A UI Target is a `<UITarget targetId="..." />` element in the storefront code. It holds no business logic. At build time, a Vite plugin reads every `target-config.json` and [puts the registered components in place](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/architecture.html). Nothing is injected at runtime, so **a change to a target means a new build**.

Platform targets are named `sfcc.{surface}.{domain}.{feature}`, although not every ID follows that to the letter (`sfcc.header.before.cart`, for one). Partners and customers can add targets of their own under a different prefix.

In that pattern, the surface is the area of the storefront, such as the product page (`pdp`) or the cart. Don't confuse it with a business domain such as tax or loyalty. Loyalty is one domain, yet one loyalty feature can register components on the product page, the cart, My Account, and the registration form, all from one `target-config.json`.

Which target you pick on a surface matters too. Some targets wrap the template's default markup, and some have `.before` and `.after` siblings. When you register on a wrapping target, the build plugin (`@salesforce/storefront-next-dev`, checked at version `1.5.0`) passes that default markup to your component as `children`. Don't render `children` and the default is gone. So if you only want to add something next to the order subtotal, `sfcc.orderSummary.subtotal.after` is a safer pick than `sfcc.orderSummary.subtotal`.

Don't work from a list in a blog post, this one included. Run `pnpm extensions:list` in your own project (with a colon: `pnpm sfnext extensions list` shows your installed extensions instead). In template `2026.11.0` it reports more than 140 targets. Checkout, order summary, My Account, and the product page take the largest share. The published documentation can drift from the code: the [Supported Domains](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/supported-domains.html) page lists `sfcc.pdp.reviews.summary` and `sfcc.pdp.reviews.list`, and template `2026.11.0` has a `<UITarget>` for neither. Register a component on an ID that isn't there and the build fails. Your repository wins.

## Two Kinds of Hooks

A hook is a named moment at which your function gets called, so you can add logic without editing the code that calls it. React's `use...` hooks aside, the word now means two different things, running on two different machines.

**Action hooks** ship in the extension folder and run in the storefront server while a checkout action is being processed. **SCAPI hooks and app extension points** (the Commerce App kind, covered in the next section) ship in a cartridge and run on the B2C Commerce instance.

Action hooks are declared next to your components:

```json
{
  "components": [],
  "actionHooks": [
    {
      "hookId": "sfcc.checkout.fraud.beforePlace",
      "handler": "extensions/my-extension/hooks/fraud-check.ts",
      "order": 0
    }
  ]
}
```

In template `2026.11.0` there are [eight hook IDs](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/building-your-app.html), and all of them sit in checkout:

| Hook ID (after `sfcc.checkout.`) | Runs | If your handler crashes |
| --- | --- | --- |
| `fraud.afterSubmitContactInfo` | After contact info is saved | Checkout continues |
| `addressVerification.afterSubmitShippingAddress` | After the shipping address is saved | Checkout continues |
| `shipping.afterMethodsFetch` | After shipping methods are fetched | Checkout continues |
| `shipping.afterMethodSelect` | After a shipping method is chosen | Checkout continues |
| `payments.afterSubmitPayment` | After payment details are added | Checkout continues |
| `fraud.beforePlace` | Before the order is created | The order stops |
| `payments.beforePlaceOrder` | Before the order is created | The order stops |
| `payments.afterPlaceOrder` | After the order is created | Checkout continues |

The handlers for one ID run one after the other in ascending `order`, each with a five-second limit. A timeout counts as a crash.

Not every order passes all eight. A payment extension that brings its own place-order flow skips the last three. Zero-total orders skip the two `before` hooks, if you switch on `checkout.allowZeroTotalOrders` (off by default).

A handler is the default export of the file named in `handler`. It receives a context object with `data` (here, the basket) and `actionContext` (what you need to call APIs from the storefront server). This `fraud-check.ts` uses a made-up order limit where your fraud service call would go:

```ts
import { ActionHookError, type ActionHookContext } from '@/targets/action-hook.server';

export default async function fraudCheck(context: ActionHookContext<{ basket: { orderTotal?: number } }>) {
  if ((context.data.basket.orderTotal ?? 0) > 5000) {
    throw new ActionHookError(
      'We could not place this order. Please contact support.', // the shopper sees this
      'sfcc.checkout.fraud.beforePlace',
      'placeOrder',
    );
  }

  return context;
}
```

A handler returns the context, changed or not. To stop the shopper, it throws `ActionHookError` (too late on `payments.afterPlaceOrder`: the order already exists, and the template only logs a warning). The last column of the table covers everything you didn't plan for. So a fraud check that times out on `fraud.beforePlace` stops the order, even if nothing was wrong with it.

The template's README has a good rule of thumb. If the logic belongs to this storefront's checkout flow, write an action hook. If it must apply to every client calling the API, put it in a [SCAPI hook](/how-to-use-ocapi-scapi-hooks/), because another client never runs your storefront's action hooks.

## Commerce Apps: The Package

A Commerce App Package (CAP) is a zip with a manifest (`commerce-app.json`), a post-install task list, `README.md`, translations, an icon, and then whatever the feature needs. Salesforce [describes three shapes](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/architecture.html): storefront only, backend only, or both.

So it doesn't have to contain both halves. In the [public app registry](https://github.com/SalesforceCommerceCloud/commerce-apps), the Avalara Tax package is backend only. It has a site cartridge for the shops on the instance (Business Manager calls them sites), a Business Manager cartridge that extends the admin interface, and import data. Salesforce's documentation calls that last part IMPEX: XML files with services, jobs, and preferences. The Noibu `1.0.0` package is the opposite: a storefront extension and no cartridge.

Every app belongs to a domain, such as tax, shipping, or loyalty. For a few of them, Salesforce defines an **extension point**: a hook with a fixed name, input, and expected result, which the platform calls at a set moment. A classic cartridge integration can't register one. And despite the name, it has little to do with a storefront extension: an extension is a folder in your storefront, an extension point is a hook on the instance. A cartridge lists its hooks in a `hooks.json` file. For a tax app it looks like this:

```json
{
  "hooks": [
    { "name": "sfcc.app.tax.calculate", "script": "./hooks/taxCalculate" },
    { "name": "sfcc.app.tax.commit", "script": "./hooks/taxCommit" },
    { "name": "sfcc.app.tax.cancel", "script": "./hooks/taxCancel" }
  ]
}
```

Each script exports a function named after the last segment (`calculate`, `commit`, `cancel`). The platform [routes these through the Extension Registry](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/building-your-app.html) rather than the cartridge path (the ordered list of cartridges a site uses). That registry lives on the instance and has nothing to do with your `src/extensions/` folder. It keeps track of which app provides a domain, and the platform calls only that one.

One naming trap: Salesforce calls these domain contracts "adapter interfaces", but `adapter` is also an ordinary code pattern (the Noibu package has an `adapters/noibu-adapter.ts` file). The first is a server-side contract that the Extension Registry resolves. The second is TypeScript in your storefront. Ask which one a colleague means before you estimate anything.

Those three tax hooks don't fail alike, so read the contract:

- **`calculate`** runs on every basket change. Returning an error status (`Status.ERROR`, from `dw.system.Status`) and throwing an exception both block the basket operation.
- **`commit`** runs right after the order is created, **`cancel`** when an order fails or is cancelled. These two only block when you throw. `Status.ERROR` is logged as a warning.

> [!WARNING]
> **An old calculate hook can bypass your tax app:** SFRA's default `calculate.js` (the script behind the `dw.order.calculate` hook) calls the old tax and shipping hooks itself, so the platform never gets to your app's hook. SiteGenesis, the storefront before SFRA, and custom `dw.order.calculate` hooks can do the same. The install shows a warning but continues, so [update `calculate.js`](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html) to use `TaxMgr.applyTax` and `ShippingMgr.applyShipping`.

A SCAPI-based storefront also needs hook execution switched on, or app hooks won't run. Go to **Administration > Global Preferences > Feature Switches** and check **Enable Salesforce Commerce API Hook Execution**, which is off by default.

{{< img-caption src="scapi-hook-execution-feature-switch.png" alt="A screenshot of the Enable Salesforce Commerce API Hook Execution switch, unchecked, with Default Value: false." caption="The checkbox shows the current state and the text beside it the default, so check both on each instance." link="scapi-hook-execution-feature-switch.png" >}}

## Which Domains Can You Build For

Tax, shipping, payment, fraud, and gift card allow one installed app per site; the other domains allow several. Only a handful have an extension point for your cartridge to implement, and Salesforce's own pages disagree on which of those are live. This is where things stood on 28 December 2026:

- **Tax:** live.
- **Order management:** live according to the [architecture page](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/architecture.html), while the [reference page](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html) still says only tax is. It's [all or nothing](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/connect-third-party-oms.html): leave out one of the four core hooks (`retrieve`, `list`, `cancel`, `return`) and the platform ignores the other three.
- **[Payment](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/payment.html), [fraud](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/fraud.html), and [gift card](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/giftcard.html):** [announced as Beta](https://help.salesforce.com/s/articleView?id=release-notes.rn_b2c_payment_gift_cards_fraud.htm&release=264&type=5), behind a toggle that Salesforce has to enable for you.
- **Shipping:** unclear. The Script API [documents the hooks](https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.hooks.ShippingHooks.html), with `sfcc.app.shipping.calculate` behind a `ShippingAppHooksEnabled` toggle, but the architecture page doesn't list shipping as live. Ask Salesforce before you build against it.
- **Everything else:** no extension point. You have storefront components, plus your own custom SCAPI (an API endpoint you write yourself, in a cartridge) if you need data.

What you can install is a separate question. Look at your own instance under **Merchant Tools > (site) > Commerce Apps > App Catalog**, then **Browse All Apps**. On a version 27.1 sandbox, the catalogue had shipping and payment apps but no loyalty domain.

{{< img-caption src="app-catalog-discover-new-apps.png" alt="A screenshot of Discover New Apps with domain and publisher filters and tax and shipping app tiles." caption="A tile is no guarantee that every extension point in its domain is live. The Custom ones are placeholders for your own APIs." link="app-catalog-discover-new-apps.png" >}}

## Path A or Path B

Two labels make planning easier (they aren't Salesforce terms). **Path A** stays entirely in the storefront. **Path B** needs server-side code on the instance. Settle this first, because Path B adds a cartridge, a code version (a folder of cartridges, of which the instance runs the active one), and a second deployment to your plan. It can also add jobs, the scheduled tasks that run on the instance.

```mermaid
flowchart TD
    Q{"Does the feature need code\non the B2C Commerce instance?"}
    Q -->|"no: Path A"| R{"Reused across projects\nor shipped to customers?"}
    R -->|"no"| S["Change the storefront code"]
    R -->|"yes"| T["Extension\nUI Targets and action hooks"]
    Q -->|"yes: Path B"| U{"Is there an app extension point\nfor this job?"}
    U -->|"yes"| V["Cartridge with sfcc.app hooks\nonly runs inside a Commerce App"]
    U -->|"no"| W["Cartridge\ncustom SCAPI, SCAPI hooks, jobs"]
    T --> X{"Should it be installable\nas one package?"}
    W --> X
    X -->|"yes"| Y["Package it as a Commerce App"]
    X -->|"no"| Z["Deploy it yourself"]
    V --> Y
```

Where the code runs and how you ship it are separate questions. A Commerce App can sit at the end of either path, and Path B often comes with a storefront extension of its own. Only an `sfcc.app` hook leaves you no choice, because it runs nowhere else.

One wrinkle: action hooks are registered in a `target-config.json` under `src/extensions/`. A one-off checkout rule that uses one still gets a small extension folder, even though nobody will ever reuse it.

A reviews carousel fed by an API you already have is Path A. A tax provider is Path B with an extension point. A loyalty integration that needs its own points endpoint on the instance is Path B with a custom SCAPI. You can package it as a Commerce App, but [click-to-install in Business Manager needs a registry listing](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/private-commerce-apps.html); a private app goes in through the CLI or the job API.

For the rest of what stays on the instance (jobs, preferences, services), see [What Still Runs on the SFCC Backend in Storefront Next](/what-still-runs-on-the-sfcc-backend-in-storefront-next/).

## What Happens When You Click Install

Clicking Install changes your instance straight away. Your storefront code changes only after a developer merges and deploys.

```mermaid
sequenceDiagram
    participant M as Merchant
    participant P as B2C Commerce install job
    participant R as Storefront repository
    participant D as Developer
    participant S as Storefront environment

    M->>P: Install the app for a site
    P->>P: Deploy cartridges and update cartridge paths
    P->>P: Run import data
    P->>R: Open a pull request, when requested
    D->>R: Review, test and merge
    R->>S: Build and deploy
    M->>P: Complete the configuration tasks
```

The job deploys cartridges to the active code version, adds them to the cartridge paths, and runs the import data, so all of it lands on the instance before anyone has reviewed the storefront code. That code arrives on a branch named `commerce-app-install/{app-name}/{version}/{site-id}`. The app only becomes `CONFIGURED` once the merchant finishes its task list, and that is when its extension point hooks start running.

How you install changes who asks for the pull request:

- **Business Manager:** [Salesforce creates the pull request](https://help.salesforce.com/s/articleView?id=cc.b2c_install_commerce_app.htm&type=5) for you. If you created the storefront with local code, [connect it to a GitHub repository](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-github-connect.html) first. Salesforce lists that as a prerequisite for installing Commerce Apps.
- **CLI:** run `b2c cap validate`, `b2c cap package`, and `b2c cap install`. The pull request is opt-in with `--create-pr`.

No GitHub connection? `b2c cap pull` downloads the installed package so you can commit the files yourself.

Four things to put in your release plan:

- **Production needs two deployments.** Replication, the way B2C Commerce copies code and data from staging to production, moves the cartridges but [not your storefront repository](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/post-publication.html). Deploy that one separately. Replication also skips service configurations and credentials (the API keys and passwords for external systems), so set those up on production yourself. The order matters: replicate code before data, or the cartridge path points at cartridges that aren't there yet.
- **A new code version doesn't include the app.** The install job copies the cartridges to the code version that is active at that moment. If they're missing after a switch, [run the install again](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html): it copies the cartridges back without repeating the data import.
- **Uninstall leaves the storefront code behind.** You [remove the extension files by hand](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html).
- **There are no in-place upgrades yet.** You uninstall the old version and install the new one.

Merchants can also [turn components on and off per surface](https://help.salesforce.com/s/articleView?id=cc.b2c_commerce_app_storefront_display.htm&type=5) in the App Catalog, for apps that support it. For Storefront Next, that isn't live switching: the toggle opens a pull request against `target-config.json` that you have to merge and deploy (Salesforce Payments is the documented exception). Under the hood, each toggle controls one UI Target, and the app declares them in `adminComponents.json`. Toggle changes aren't allowed on production instances.

## Following a Request Across Both Sides

With code on two machines, you need an ID that you can search for on both.

On the API side, send a `correlation-id` header to SCAPI and [it comes back on the response](https://developer.salesforce.com/docs/commerce/commerce-api/guide/scapi-logs-request-tracking.html), next to SCAPI's own `sfdc_correlation_id`. Keep both. You look them up in Log Center, Salesforce's search tool for logs, where either ID is found with a query on the `externalID` field: `externalID:(your-id)`.

If the log entry says too little, repeat the request with the header `sfdc_verbose: true` (it's rate limited). Since 26.6, B2C Commerce can also log that extra detail by itself when a remote service call errors or a hook causes a 4xx or 5xx response. Salesforce enables this with a toggle during rollout.

On the storefront side, [logs are structured JSON with a `correlationId`](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-logging.html), taken from an incoming `x-correlation-id` or generated. And the two sides are already connected: in template `2026.11.0`, [the API clients send that same value to SCAPI](https://github.com/SalesforceCommerceCloud/storefront-next-template/blob/latest/src/lib/api-clients.server.ts) as `correlation-id`. So take the `correlationId` from the storefront log line and search for it on `externalID`. For most endpoints your cartridge hook doesn't have to log the ID itself, because its `Logger` messages are tagged with it automatically. A `fetch` you write yourself doesn't get the header.

Nothing there yet? SCAPI logs can take five minutes to show up in Log Center, and [storefront logs up to fifteen](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-debug-log-center.html). Some API groups, such as Shopper Context, don't log their requests there at all.

## Conclusion: So Where Does the Badge Go

Back to that loyalty badge. If it's one badge on one storefront, edit the storefront. If you'll reuse it, give it an extension folder and a line in `target-config.json`. If the points come from logic on the instance, add a cartridge. And if merchants should be able to install the result, with or without that cartridge, make it a Commerce App.

The product page even has a slot waiting for it: `sfcc.pdp.loyalty.points`. But run `pnpm extensions:list` in your own repository before you promise it to anyone!
