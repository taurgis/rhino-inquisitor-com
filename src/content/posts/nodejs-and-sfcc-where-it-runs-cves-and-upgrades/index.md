---
title: "Node.js and SFCC: Where It Runs, and What to Do About CVEs"
description: >-
  Node isn't in the SFCC runtime. Learn where it does run, how to triage a Node CVE for SFRA and MRT, and what to test before you upgrade.
date: "2026-12-14T08:00:00.000Z"
lastmod: "2026-12-14T08:00:00.000Z"
url: "/nodejs-and-sfcc-where-it-runs-cves-and-upgrades/"
draft: true
heroImage: "nodejs-and-sfcc-where-it-runs-cves-and-upgrades-hero.png"
heroImageAlt: "A cartoon rhino developer calmly sorting security advisories into a build-tools tray and a production-servers tray"
categories:
  - Salesforce Commerce Cloud
  - Technical
tags:
  - sfcc
  - sfra
  - security
  - pwa kit
  - managed runtime
author: "Thomas Theunen"
takeaways:
  - "Explains that Node.js never runs on the B2C Commerce instance and only matters for SFRA builds, tooling, and Managed Runtime storefronts"
  - "Shows how to read a Node CVE advisory against build-only tooling, shipped front-end packages, and MRT bundles"
  - "Provides an upgrade path from old Node versions and a checklist security and compliance teams can reuse"
---
A security scanner flags the project. The ticket lands with a bold headline: "Critical Node.js vulnerability, patch immediately." Somebody on the team asks whether the live SFRA storefront is exposed, and somebody else asks whether we should move off Node 14 this sprint.

I've seen some version of that conversation after almost every Node security release. It also showed up in the community recently, where a developer asked what a Node vulnerability meant for an SFRA 6.3.0 project, and whether upgrading from Node 14 was the answer. The replies were short and correct: Node is a build and dev tool there, not part of the storefront runtime.

Correct, but not the whole story. So let's draw the full picture, because a few places do matter. And no, you don't need to panic.

A few terms first, since they come back throughout:

- **SFRA** (Storefront Reference Architecture) is Salesforce's server-rendered reference storefront for B2C Commerce.
- **CVE** (Common Vulnerabilities and Exposures) is the public ID for a known security flaw, such as the ones in a Node.js security release. Scanners flag a project when a version it uses appears in one.
- **Managed Runtime (MRT)** is Salesforce's hosting service for headless storefronts, built with **PWA Kit** or **Storefront Next**. Its admin dashboard is **Runtime Admin**.

## Node Is Not in the Runtime

Server-side JavaScript on a B2C Commerce instance does not run on Node. Salesforce's [Understanding Server-Side JavaScript](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/understandingserversidejavascript.html) page describes scripts living as `.ds` files in cartridges and being interpreted by the application server, but it never names the engine. The engine is Rhino, a JavaScript engine written in Java by Mozilla, running inside a Java Virtual Machine (JVM). In practice, Node's built-in modules (such as `fs` or `http`) don't exist in your controllers, and neither do npm packages that depend on them.

I checked that on a sandbox rather than trusting memory. The instance error logs carry stack frames such as `script3.org.mozilla.javascript.EcmaError`, followed by `ScriptRuntime` and `Interpreter.interpretLoop`, with Tomcat (a Java web server) frames underneath. Even `require()` in your SFRA controllers is Rhino's CommonJS loader (`mozilla.javascript.commonjs.module.Require`), not Node's module system. Across three recent error log files, there were zero mentions of Node.

The platform doesn't version this by Node release either. Business Manager's footer on my sandbox reads `Version: 27.1 | Mode: 22.7`, and under **Administration > Site Development > Code Deployment** every code version shows a Compatibility Mode of `22.7 *`. Compatibility Mode is the platform API release your code is run against. It is a B2C Commerce version number, not a Node one. The asterisk means no mode was assigned explicitly, so the version follows the currently active mode.

{{< img-caption src="code-deployment-compatibility-mode.png" alt="A screenshot of the Business Manager Code Deployment page listing three code versions, each with Compatibility Mode 22.7 *" caption="The release and mode sit in the navigation footer. Nothing on the page mentions Node." link="code-deployment-compatibility-mode.png" >}}

There is no Node setting anywhere in Business Manager. The only Managed Runtime entry point is the App Launcher, under **Other Apps**, where **Runtime Admin** opens in a new window. That separation is the point: the platform that serves SFRA pages and the platform that runs Node are separate products, with separate admin tools and separate patching.

## So Where Does Node Actually Run?

Three places, and only one of them is production.

```mermaid
flowchart LR
    subgraph "Your machine and CI"
        A["Node.js\n(webpack, Sass, linting, tests)"] --> B["Build output\n(static JS and CSS)"]
    end
    B --> C["Cartridge upload"]
    C --> D["B2C instance\n(Rhino, no Node)"]
    subgraph "Managed Runtime"
        E["PWA Kit or Storefront Next bundle"] --> F["Node.js SSR runtime"]
    end
    D -. "SCAPI" .-> F
```

The dotted line is SCAPI (the Salesforce Commerce API). A headless storefront on MRT calls it to fetch products, baskets, and other data from the B2C instance.

- **Developer machines and CI:** SFRA's front-end build (webpack bundles your JavaScript into one file, Sass compiles stylesheets into CSS, and minification shrinks both) plus linting and test runners. This is where the Node version in your `package.json` matters.
- **Managed Runtime:** PWA Kit and Storefront Next execute server-side rendering (SSR, where a server builds the page HTML before sending it to the browser) on Node. You deploy your code there as a bundle, the built package of your storefront that MRT runs. This is the one place where Node serves shoppers.
- **Anything else you built:** a Node microservice, a middleware, a serverless function. That's your own infrastructure, and your own patching duty.

On the sandbox, the active SFRA code version (an 8.0.0 build) proves the first point nicely. A search in the code version's File Filter for `node_modules` or `webpack*` returns "No files could be found." The only `package.json` is the 31-byte one inside `app_storefront_base`, containing just `{ "hooks": "./hooks.json" }`. That's the hook registration, not the npm manifest.

{{< img-caption src="code-version-file-filter-no-node-modules.png" alt="A screenshot of a code version summary in Business Manager where a File Filter search for node_modules finds no files" caption="The active code version weighs 11.60 MB without a single node_modules folder in it." link="code-version-file-filter-no-node-modules.png" >}}

What does reach the instance is the build output: `static/default/js/main.js` (webpack-compressed, about 218 KB here) and `static/default/css/global.css`. The raw `client/default` sources are uploaded too, but the server never compiles them.

> [!NOTE]
> This is one instance's deployed state, not a platform rule. A team can upload `node_modules` by mistake. It still would not make Node run, but it would bloat the code version.

## Reading a Node CVE Against Your Project

Take the Node.js December 2026 security releases as an example. The [official advisory](https://nodejs.org/blog/vulnerability/december-2026-security-releases) covers the 22.x, 24.x, and 26.x lines. The high-severity issues include an HTTP/2 use-after-free (a memory-handling bug) that lets a remote client crash a server, a TLS client-certificate flag that isn't reset on renegotiation, incomplete hostname verification for bracketed IPv6 addresses, and a PEM key with certain headers that blocks the event loop reading standard input.

Read those again. Every one describes a Node process that is a server, a TLS endpoint, or a consumer of key material from outside. webpack compiling your Sass on a laptop is none of those. (I'd check each CVE identifier against the advisory or NVD before pasting it into a compliance ticket; I'm deliberately not repeating them here.)

So the question for every advisory is the same: which of my Node processes does the vulnerable code path touch?

```mermaid
flowchart TD
    Start["New Node.js advisory"] --> Q1{"Does the affected line\nmatch a Node version you run?"}
    Q1 -- No --> A1["Record it and move on"]
    Q1 -- Yes --> Q2{"Is that Node a build or\ndev tool only?"}
    Q2 -- Yes --> Q3{"Does policy require patching\nregardless of exposure?"}
    Q3 -- Yes --> A2["Schedule the patch with the next maintenance window"]
    Q3 -- No --> A3["Document why it is not exploitable"]
    Q2 -- No --> Q4{"Is it Managed Runtime or\nyour own Node service?"}
    Q4 -- Managed Runtime --> A4["Check the bundle's Node line,\nredeploy a new bundle if needed"]
    Q4 -- Own service --> A5["Patch it. This is yours."]
```

Three things still deserve attention even when the answer is "build tool only".

- **Packages that ship with cartridges.** Third-party npm code doesn't stop at the build. On the sandbox, `main.js.LICENSE.txt` (webpack's extracted licence banner) says the bundle contains jQuery 3.7.1, and `client/default/js/thirdParty` ships a Bootstrap build. A CVE in jQuery or Bootstrap reaches shoppers' browsers even though Node never runs on the server. That's a front-end dependency problem, and `npm audit` (which checks the packages in your lock file against known advisories) is the right tool for it, not a Node upgrade.
- **Supply-chain risk in the build itself.** A compromised package runs on your CI with your credentials, whatever the Node version. I covered that angle in [When the Attacker Reads the Docs](/when-the-attacker-reads-the-docs-ai-and-framework-exploits/).
- **Compliance teams that patch anyway.** Some policies say "no end-of-life software anywhere", and Node 14 fails that on a laptop as well as on a server. It is not a technical risk argument, but it's a legitimate one. Argue it on the policy, not on the CVE.

## Upgrading an Older SFRA Project

The SFRA side of this has its own history. The SFRA README originally recommended Node 12.21.0, and the old toolchain (node-sass, webpack 3 or 4) fights newer Node majors. I covered the mechanics in [Using Node 18 with SFRA](/how-to-use-node-18-with-sfra/), including the removal of `node-sass` in SFRA 6.2.0 and the OpenSSL legacy-provider workaround older webpack setups need. I won't repeat those steps here.

Since the original question was about SFRA 6.3.0: I haven't verified what Node versions its `package.json` declares, so check the `engines` field in the repository before you quote one.

What I'd add is the order of operations, which is my own opinion and not Salesforce guidance. LTS (long-term support) lines are the Node versions the project supports with security fixes for an extended period. Moving from Node 14 to a current LTS in a single jump is possible. Moving in two hops (14 to 18 or 20, then to 22 or 24) isolates failures: if the build breaks, you know which step broke it.

1. **Pin the starting point.** Record `node --version`, `npm --version`, and commit your `package-lock.json`. A reproducible baseline beats a clever fix.
2. **Switch Node, delete `node_modules`, reinstall.** Some npm packages contain compiled code (native modules) built for one specific Node version, and stale binaries from the old version cause the weirdest errors.
3. **Run the build scripts your project defines.** SFRA ships compile scripts for JavaScript and Sass in `package.json`; run all of them, plus the font and linting scripts if you use them.
4. **Diff the output.** Compare the new `static/default/js` and `css` bundles against the old ones. A different compressor version can change bundle sizes, and a sudden large drop deserves a look, because it can mean part of the code silently stopped being bundled.
5. **Run unit tests, then smoke tests on a sandbox.** Walk home, PLP, PDP, cart, checkout, and the account pages. Client-side JavaScript is where a half-broken bundle hides.
6. **Review `package.json` changes.** Check `engines`, major bumps of webpack, Sass, ESLint, and your test runner. Read the release notes for each major.
7. **Update CI and every developer machine.** A pipeline that still runs Node 14 will happily rebuild the old output over your fix.

## Where Node Runs in Production: Managed Runtime

For PWA Kit and Storefront Next, the Node version is a deployment property, and Salesforce does enforce it. The [Managed Runtime upgrade guide](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/guide/upgrade-node-version.html) states that you must upgrade to Node.js 20 or higher or you won't be able to deploy. That floor has since moved: per the [Feature Retirement](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/references/about-pwa-kit-managed-runtime/feature-retirement.html) page, Node 20.x retired on 30 April 2026.

Here is the current picture as of 14 December 2026. "Upstream" in the table means the Node.js project itself, which sets its own end-of-support dates.

| Node line | Salesforce (MRT) | Upstream security support |
| --- | --- | --- |
| 24.x | Recommended | Until 30 April 2028 |
| 22.x | Deprecated since 1 October 2026, retires 1 June 2027 | Until 30 April 2027 |
| 20.x | Retired 30 April 2026 | Ended 30 April 2026 |
| 18.x | Retired 1 September 2025 | Out of support |
| 16.x and 14.x | Retired 13 September 2023 | Out of support |

Notice the gap on Node 22: Salesforce retires it a month after upstream stops issuing security fixes. Salesforce's date decides whether you can deploy. The Node.js date decides whether a fix exists at all. Don't mix them up in an audit.

Node 26 is an LTS line upstream, but the Salesforce tables I read don't list it. Stick with 24.x on MRT until they do.

### Setting and Changing the Version

The version is set in your project via `ssrParameters.ssrFunctionNodeVersion`, and the documented upgrade flow is: update `package.json`, move to the latest PWA Kit 2.x or 3.x minor (check the [PWA compatibility matrix](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/compatibility-matrix.html) first), set the Node version, reinstall under the new Node locally and in CI, test, push a bundle to a non-production environment, confirm, and then deploy the same bundle to production.

```js
// config/default.js (excerpt)
module.exports = {
  ssrParameters: {
    // The Node.js version Managed Runtime uses for this bundle's SSR
    ssrFunctionNodeVersion: '24.x'
  }
}
```

In Runtime Admin, the Node version belongs to the bundle, not the environment. The **Deployments** tab lists each bundle as `<n> / PWA Kit Bundle / NodeJS 18.x`, with a **Redeploy** button on the deployed one. Environment Settings has no Node field at all.

That has a consequence worth stating plainly: redeploying an old bundle keeps that bundle's Node version. The `b2c` CLI says the same thing: `b2c mrt bundle deploy` takes a bundle ID to redeploy an existing one, and `--node-version` only applies when it builds a new one. To pick up a different Node line, you push a new bundle.

### What Is Automatic?

I'd love to give you a tidy answer on automatic patching, but the official pages I read don't give one. What I can say:

- **Emails are automatic.** Notifications for deprecated or end-of-life Node versions are on by default and live under Runtime Admin's account menu, **Account Settings > Email Notifications**, as a toggle called **Node.js End of Life** (next to **Certificate Status** and **x86 Server Architecture End of Life**). Salesforce recommends keeping them on, since opting out "may result in unexpected deployment failures when Node.js versions reach end of life".
- **Major-version migration is not automatic.** A sample PWA Kit environment on my org, last deployed in July 2024, still shows a NodeJS 18.x bundle as deployed, well past the September 2025 retirement.
- **Patch releases inside a major are unverified.** Runtime Admin shows only the major per bundle. Whether a 22.x or 24.x security patch reaches an existing deployment without a redeploy isn't something I could confirm.

<!-- TODO: confirm with Salesforce or the MRT release notes whether Node patch releases within a major are applied to existing deployments without a redeploy -->

Until that's confirmed, the safe operating assumption is the boring one: after a Node security release, push a fresh bundle and deploy it through staging to production. It's the same flow as any other release, so it costs one deployment and leaves nothing to second-guess.

{{< img-caption src="runtime-admin-nodejs-end-of-life-notification.png" alt="A screenshot of Runtime Admin Email Notifications with the Node.js End of Life, Certificate Status and x86 toggles enabled" caption="These toggles live on your personal Account Settings page, not on a project or environment." link="runtime-admin-nodejs-end-of-life-notification.png" >}}

> [!WARNING]
> The x86 server architecture retires on 31 January 2027 as well. An environment still on x86 shows a banner in Environment Settings, and the switch to ARM is done in Runtime Admin. Treat it as part of the same maintenance window.

{{< when-published target="/managed-runtime-explained-architecture-deployment-ssr/" >}}
For the full picture of how a bundle becomes a running environment, see [MRT Explained](/managed-runtime-explained-architecture-deployment-ssr/).
{{< /when-published >}}

If you're weighing Storefront Next, its [Node version page](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-mrt-node-version.html) lists 24.x only. The [Storefront Next migration post](/storefront-next-architecture-and-migration-from-pwa-kit/) covers the runtime deadlines that push teams there. One oddity: that page gives 9 June 2026 as the 24.x availability date, while the PWA Kit and SFRA pages say 12 March 2026.

<!-- TODO: resolve the 24.x availability date conflict between the Storefront Next page (9 June 2026) and the PWA Kit/SFRA pages (12 March 2026) -->

I'm not quoting either date as fact. The practical answer is the same: 24.x is available now.

## A Checklist for Security and Compliance Teams

Hand this to whoever sends the scanner report. Keep a dated copy in the ticket.

1. **Inventory.** List every place Node runs: developer laptops, CI runners, MRT environments, and any custom services.
2. **Record versions.** Note the Node major in each place, and for MRT, the Node version of the deployed bundle in Runtime Admin.
3. **Map the advisory.** Does the affected line match? Does the vulnerable component (HTTP/2, TLS, a crypto API) run in that process?
4. **Classify exposure.** Build-only, shopper-facing on MRT, or your own service. Build-only with no outside input is documented, not panicked over.
5. **Audit shipped packages.** Run `npm audit` on the front-end dependencies that end up in `static/`, such as jQuery and Bootstrap, and on anything bundled into cartridges.
6. **Check support dates.** Use both the Salesforce date (deploy ability) and the upstream date (security fixes).
7. **Patch or document.** Upgrade where exposed or required by policy, and write down the reasoning where not.
8. **Test.** Build, regression, and smoke tests on a sandbox, then staging for MRT, before production.
9. **Redeploy.** On MRT, push a new bundle and promote it.
10. **Keep notifications on.** Leave **Node.js End of Life** enabled for the team.

Node CVEs will keep arriving several times a year, so bookmark the dates above and refresh the table when the next LTS lands. When the next advisory arrives, you'll know which tray it goes in.
