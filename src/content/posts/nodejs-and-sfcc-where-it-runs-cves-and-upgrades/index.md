---
title: "Node.js and SFCC: Where It Runs, and What to Do About CVEs"
description: >-
  Node isn't in the SFCC runtime. Learn where it does run, how to triage a Node CVE for SFRA and MRT, and what to test before you upgrade.
date: "2026-12-14T09:36:00.000Z"
lastmod: "2026-12-14T13:30:00.000Z"
url: "/nodejs-and-sfcc-where-it-runs-cves-and-upgrades/"
draft: false
heroImage: "nodejs-and-sfcc-where-it-runs-cves-and-upgrades-hero.jpg"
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
  - "Explains that Node.js never runs on the B2C Commerce instance and matters mainly for SFRA builds, tooling, Managed Runtime storefronts, and any Node services you run yourself"
  - "Shows how to read a Node CVE advisory against build-only tooling, shipped front-end packages, and MRT bundles"
  - "Provides an upgrade path from old Node versions and a checklist security and compliance teams can reuse"
---
A security scanner flags the project. The ticket lands with a bold headline: "Critical Node.js vulnerability, patch immediately." Somebody on the team asks whether the live SFRA storefront on Salesforce B2C Commerce Cloud (SFCC) is exposed, and somebody else asks whether we should move off Node 14 this sprint.

I've seen some version of that conversation after almost every Node security release. It also showed up in the community recently, where a developer asked what a Node vulnerability meant for an SFRA 6.3.0 project, and whether upgrading from Node 14 was the answer. The replies were short and correct: Node is a build and dev tool there, not part of the storefront runtime.

Correct, but not the whole story. So let's draw the full picture, because a few places do matter. And no, you don't need to panic.

## Node Is Not in the Runtime

Server-side JavaScript on a B2C Commerce instance does not run on Node. Your code lives in cartridges, the folders of controllers, scripts, and templates you upload to an instance. Salesforce's [Understanding Server-Side JavaScript](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/understandingserversidejavascript.html) page describes those scripts as `.ds` files (SFRA, the Storefront Reference Architecture, uses plain `.js`) that the application server interprets, but it never names the engine. Salesforce's [Script Programming](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/demandwarejavascript.html) guide does: the engine is Mozilla Rhino, a JavaScript engine written in Java, running inside a Java Virtual Machine (JVM). In practice, Node's built-in modules (such as `fs` or `http`) don't exist in your controllers, and neither do npm packages that depend on them.

You can see it on any sandbox, the development instances you build and test on. The error logs carry stack frames such as `script3.org.mozilla.javascript.EcmaError`, followed by `ScriptRuntime` and `Interpreter.interpretLoop`, with Tomcat (a Java web server) frames underneath. Even `require()` in your SFRA controllers is Rhino's CommonJS loader (`mozilla.javascript.commonjs.module.Require`), not Node's module system. Across every error, custom error, and job log on my sandbox, "Node.js" didn't appear once. The only hits for plain "node" were unrelated: `user-agent: node` headers from Node-based tools calling the instance, and Business Manager's own template and pipeline code.

The platform doesn't version this by Node release either. Business Manager, the instance's admin back office, shows `27.1 | Mode: 22.7` in its footer on my sandbox. Under **Administration > Site Development > Code Deployment**, every code version (a named set of uploaded cartridges, of which one is active at a time) shows a Compatibility Mode of `22.7 *`. Compatibility Mode is the platform API release your code is run against. It is a B2C Commerce version number, not a Node one. The asterisk means no mode was assigned explicitly, so the version follows the currently active mode.

{{< img-caption src="code-deployment-compatibility-mode.png" alt="A screenshot of the Business Manager Code Deployment page listing three code versions, each with Compatibility Mode 22.7 *" caption="The release and mode sit in the navigation footer. Nothing on the page mentions Node." link="code-deployment-compatibility-mode.png" >}}

So where do you set the Node version? Not in Business Manager. Node belongs to a different product: Managed Runtime (MRT), Salesforce's hosting for headless storefronts built with PWA Kit or Storefront Next. Its dashboard, **Runtime Admin**, sits in the App Launcher under **Other Apps** and opens in a new window. Newer instances also have **Administration > Sites > Storefronts**, where you can start a Storefront Next storefront with its own Managed Runtime project (the MRT container for that storefront's environments), or link an existing one. My sandbox had no storefronts there, so I can't tell you whether a storefront's detail page shows a Node version. Linked or not, the instance that serves your SFRA pages and the platform that runs Node ship separately, with their own releases, admin tools, and patching.

## So Where Does Node Actually Run

Three places, and only one of them is a production Node runtime that Salesforce hosts for you. In the diagram, Node does its work on your machine and in CI (continuous integration, the server that builds your code automatically), and only its static output travels to the instance inside a cartridge upload. Managed Runtime is the separate box on the right, where Node renders pages for shoppers.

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
    F -. "SCAPI" .-> D
```

The dotted line is SCAPI (the Salesforce Commerce API). A headless storefront on MRT calls it to fetch products, baskets, and other data from the B2C instance.

- **Developer machines and CI:** SFRA's front-end build (webpack bundles your JavaScript into a main bundle plus one per page type, Sass compiles stylesheets into CSS, and minification shrinks both) plus linting and test runners. This is where the Node version in your `package.json` matters.
- **Managed Runtime:** PWA Kit and Storefront Next execute server-side rendering (SSR, where a server builds the page HTML before sending it to the browser) on Node. You deploy your code there as a bundle, the built package of your storefront that MRT runs. This is the one place where Salesforce runs Node in front of shoppers for you.
- **Anything else you built:** a Node microservice, a middleware, a serverless function. That's your own infrastructure, and your own patching duty.

One case blurs the line. A [hybrid storefront](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-hybrid.html) routes some pages to Storefront Next on MRT and the rest to SFRA, often during a phased move to headless. If your shop runs that way, the Managed Runtime bullet applies to you, even if everyone still calls it an SFRA project.

On the sandbox, the active SFRA code version (an 8.0.0 build) proves the first point nicely. A search in the code version's File Filter for `node_modules` or `webpack*` returns "No files could be found." The only `package.json` is a 31-byte file inside `app_storefront_base`, SFRA's base cartridge. It holds a single `hooks` entry pointing at `./hooks.json`, which is how a cartridge registers its hooks with B2C Commerce. There's no room in 31 bytes for a dependency list, and npm never reads that file.

{{< img-caption src="code-version-file-filter-no-node-modules.png" alt="A screenshot of a code version summary in Business Manager where a File Filter search for node_modules finds no files" caption="The active code version weighs 11.60 MB without a single node_modules folder in it." link="code-version-file-filter-no-node-modules.png" >}}

What should reach the instance is the build output: `static/default/js/main.js`, a bundle per page type (`cart.js`, `checkout.js`, `productDetail.js` and friends), and `static/default/css/global.css`. An older SFRA code version on the same sandbox has them, with `main.js` at about 218 KB. The active one doesn't, and that makes it a handy example of a skipped build. It was uploaded with only the raw `client/default` sources, so the storefront's requests for `main.js` and `global.css` come back 404 and the pages render without their scripts and styles. The instance never compiles those sources for you. The Node build has to run before the upload, or the shopper gets a broken page.

> [!NOTE]
> This is one instance's deployed state, not a platform rule. A team can upload `node_modules` by mistake. It still would not make Node run, but it would bloat the code version.

## Reading a Node CVE Against Your Project

Take the Node.js December 2026 security releases as an example. The [official advisory](https://nodejs.org/blog/vulnerability/december-2026-security-releases) covers the 22.x, 24.x, and 26.x lines, lists 17 CVEs, and points to the fixed releases: 22.24.0, 24.24.0, and 26.15.0, out since 9 December 2026. A CVE (Common Vulnerabilities and Exposures entry) is the public ID for one known flaw, and it's what your scanner matches against. Four of them are rated high:

- **CVE-2026-143941:** an HTTP/2 use-after-free (memory freed while still in use) that lets a remote client crash a Node server.
- **CVE-2026-143942:** after a TLS (the encryption behind HTTPS) renegotiation, a server can keep treating a client as authorised even though it switched to a certificate the server doesn't trust.
- **CVE-2026-143943:** a TLS client connecting to a bracketed IPv6 address such as `[::1]` can accept a certificate issued for a host name instead.
- **CVE-2026-143948:** a public key file with certain PEM headers (PEM is the text format for keys and certificates) makes Node wait for a pass phrase on the terminal, which freezes the process.

The other 13, rated medium and low, sit in the same areas: HTTP/2, TLS and certificate checks, proxy settings, server access lists, and the Permission Model.

Read those again. All four high-severity issues need a Node process that is a server, a TLS client or server, or a reader of key material from outside. webpack compiling your Sass on a laptop is none of those.

The medium and low ones are where the exceptions hide. CVE-2026-144275 can print proxy credentials to standard error when Node is told to use the proxy from its environment (`NODE_USE_ENV_PROXY`) and rejects the proxy URL. On a CI runner behind an authenticated corporate proxy, standard error ends up in your build log. Two others, CVE-2026-143946 and CVE-2026-123873, bypass Node's Permission Model, an opt-in sandbox that a standard SFRA build doesn't switch on. So "build tool only" shortens the list a lot, but it doesn't always empty it.

So the question for every advisory is the same: which of my Node processes does the vulnerable code path touch? The flowchart starts with the version check. End-of-life lines get no fixes at all, so an advisory that doesn't list them doesn't make them safe. It means no patch is coming, and you should assume they are affected. `node --version` on each machine and CI runner tells you which line you're on.

```mermaid
flowchart TD
    Start["New Node.js advisory"] --> Q1{"Is a Node version you run affected?\n(end-of-life lines always are)"}
    Q1 -- No --> A1["Record it and move on"]
    Q1 -- Yes --> Q2{"Is that Node a build or\ndev tool only?"}
    Q2 -- Yes --> Q3{"Does policy require patching\nregardless of exposure?"}
    Q3 -- Yes --> A2["Schedule the patch in the next maintenance window"]
    Q3 -- No --> A3["Document why it is not exploitable"]
    Q2 -- No --> Q4{"Is it Managed Runtime or\nyour own Node service?"}
    Q4 -- Managed Runtime --> A4["Check the bundle's Node line,\nredeploy a new bundle if needed"]
    Q4 -- Own service --> A5["Patch it. This is yours."]
```

Three things still deserve attention even when the answer is "build tool only".

- **Packages that ship with cartridges.** Third-party npm code doesn't stop at the build. On the sandbox, `main.js.LICENSE.txt` (webpack's extracted licence banner) says the bundle contains jQuery 3.7.1, and `client/default/js/thirdParty/bootstrap-v5.js` imports Bootstrap 5's modules straight from the npm package (`bootstrap/js/src/...`). A CVE in jQuery or Bootstrap reaches shoppers' browsers even though Node never runs on the server. That code runs in the browser, so the fix is updating the package and rebuilding, whichever Node version does the build. `npm audit`, which checks the packages in your lock file against known advisories, finds these. A Node upgrade won't.
- **Supply-chain risk in the build itself.** A compromised package can run on your CI with your credentials, whatever the Node version. I covered that angle in [When the Attacker Reads the Docs](/when-the-attacker-reads-the-docs-ai-and-framework-exploits/).
- **Compliance teams that patch anyway.** Some policies say "no end-of-life software anywhere", and Node 14 fails that on a laptop as well as on a server. It is not a technical risk argument, but it's a legitimate one. Argue it on the policy, not on the CVE.

## Upgrading an Older SFRA Project

The SFRA side of this has its own history. Until SFRA 7.0.0, the README recommended Node 12.21.0 (a February 2021 release), and the old toolchain fights newer Node majors. That toolchain is `node-sass`, a Sass compiler that ships native binaries built for specific Node versions, and webpack 4, pulled in by older releases of `sgmf-scripts`, the package that holds SFRA's build scripts. I covered the mechanics in [Using Node 18 with SFRA](/how-to-use-node-18-with-sfra/), including the removal of `node-sass` in SFRA 6.2.0 and the OpenSSL legacy-provider workaround older webpack setups need. I won't repeat those steps here. Salesforce's own [Get Started with SFRA](https://developer.salesforce.com/docs/commerce/sfra/guide/b2c-build-sfra.html) page names Node 18 as the version tested with SFRA, so treat anything newer as your own verification job.

Since the original question was about SFRA 6.3.0, I went through the tags. Its `package.json` declares `"node": ">=4.0"`, which tells you nothing, and its README still says SFRA was tested with Node 12.21.0. The good news is that 6.3.0 already compiles with `sass` instead of `node-sass`. What's left is webpack 4, which `sgmf-scripts` 2.4.2 depends on, and that's the part that needs the OpenSSL workaround from the Node 18 post. SFRA 7.0.0 changed the README to Node 18.19, and 7.1.0 set `engines` to `>=18.0.0` and moved to `sgmf-scripts` 3.1.0 with webpack 5. If an SFRA upgrade is on the table anyway, doing it together with the Node upgrade is the cleaner route.

What I'd add is the order of operations. Salesforce doesn't prescribe one, so this is my own. LTS (long-term support) lines are the Node versions that get critical bug fixes, security fixes included, for 30 months after they enter LTS, which comes to about 36 months from first release to end of life. From Node 14, I'd go in two hops: first to 18, the version Salesforce tests SFRA with, then to 24. A single jump can work, but two hops isolate failures. If the build breaks, you know which step broke it. Run the list below once per hop.

1. **Pin the starting point.** Record `node --version`, `npm --version`, and commit your `package-lock.json`. A reproducible baseline beats a clever fix.
2. **Switch Node, delete `node_modules`, reinstall.** Some npm packages contain native modules, compiled code built for one Node version. Packages built on Node-API, Node's stable interface for compiled extensions, survive the switch. The rest need a fresh install, and stale binaries from the old version cause the weirdest errors.
3. **Run the build scripts your project defines.** They live in the `scripts` block of `package.json`. In SFRA that means `npm run compile:js`, `npm run compile:scss`, and `npm run compile:fonts`, plus `npm run lint:js` and `npm run lint:css` if you lint. Your project may add or rename some.
4. **Diff the output.** The compile scripts write their bundles into `cartridge/static/default/js` and `css` inside each cartridge that has a `client` folder. Compare the new files against the old ones. A different compressor version can change bundle sizes, and a sudden large drop deserves a look, because it can mean part of the code silently stopped being bundled.
5. **Run unit tests, then smoke tests on a sandbox.** Walk the home page, a product listing page (PLP), a product detail page (PDP), cart, checkout, and the account pages. Client-side JavaScript is where a half-broken bundle hides.
6. **Review `package.json` changes.** Check `engines`, major bumps of webpack, Sass, ESLint, and your test runner. Read the release notes for each major.
7. **Update CI and every developer machine.** A pipeline that still runs Node 14 will happily rebuild the old output over your fix. If your pipeline uploads code with Salesforce's `b2c` command-line tool (`@salesforce/b2c-cli`), note that it needs Node 22.19.0 or later, so a Node 18 runner can build SFRA but can't run the tool.

## Where Node Runs in Production: Managed Runtime

So what about the one place where Node does face shoppers? For PWA Kit and Storefront Next, the Node version is a deployment property, and Salesforce does enforce it. The [Managed Runtime upgrade guide](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/guide/upgrade-node-version.html) states that you must upgrade to Node.js 20 or higher or you won't be able to deploy. That floor has since moved: per the [Feature Retirement](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/references/about-pwa-kit-managed-runtime/feature-retirement.html) page, Node 20.x retired on 30 April 2026.

Here is the current picture as of 14 December 2026. "Upstream" in the table means the Node.js project itself, which sets its own end-of-support dates (see the [Node.js release schedule](https://nodejs.org/en/about/releases/)). The 22.x and older rows apply to PWA Kit. Storefront Next's [Node version page](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-mrt-node-version.html) lists 24.x only, with an availability date of 9 June 2026. MRT itself gained Node 24 on 12 March 2026, according to the [Managed Runtime release notes](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/references/about-pwa-kit-managed-runtime/about.html), starting with PWA Kit 3.17.0 and 2.11.0. Either way, 24.x is available now. The [Storefront Next migration post](/storefront-next-architecture-and-migration-from-pwa-kit/) covers the runtime deadlines that push teams there.

| Node line | Salesforce (MRT) | Upstream security support |
| --- | --- | --- |
| 26.x | Not listed yet | Until 30 April 2029 |
| 24.x | Recommended | Until 30 April 2028 |
| 22.x | Deprecated since 1 October 2026, retires 1 June 2027 | Until 30 April 2027 |
| 20.x | Retired 30 April 2026 | Ended 30 April 2026 |
| 18.x | Retired 1 September 2025 | Out of support |
| 16.x and 14.x | Retired 13 September 2023 | Out of support |

Notice the gap on Node 22: Salesforce retires it a month after upstream stops issuing security fixes. Salesforce's date decides whether you can deploy. The Node.js date decides whether a fix exists at all. Don't mix them up in an audit.

Node 26 became the active LTS line upstream in October 2026, but Salesforce doesn't offer it on MRT yet. Stick with 24.x until it does. From Node 27 on, the Node.js project [ships one major release a year](https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule) and every release becomes LTS, so expect one new row here each year.

### Setting and Changing the Version

On PWA Kit, you set the version in your project with `ssrParameters.ssrFunctionNodeVersion`. The upgrade guide's flow, in order:

1. **Upgrade PWA Kit** to the latest 2.x or 3.x minor. Node 24 needs at least 3.17.0 or 2.11.0, and the [PWA compatibility matrix](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/compatibility-matrix.html) helps with the other package versions in `package.json`.
2. **Set the Node version** in `ssrFunctionNodeVersion`.
3. **Switch Node locally and in CI**, then reinstall your packages under it.
4. **Test locally.**
5. **Push a bundle to a non-production environment** and confirm it works. Pushing uploads a new bundle to MRT, and you can deploy it to a target environment in the same step.
6. **Deploy that same bundle to production.**

In the PWA Kit retail app template, the setting lives in `config/default.js`, the project's main config file. It's read when the bundle is built, and Managed Runtime uses it for that bundle's server-side rendering. The excerpt shows only the relevant key:

```js
// config/default.js (excerpt)
module.exports = {
  ssrParameters: {
    // The Node.js version Managed Runtime uses for this bundle's SSR
    ssrFunctionNodeVersion: '24.x'
  }
}
```

Storefront Next uses the same key, under `runtime.ssrParameters` in `config.server.ts`, as its [project configuration page](https://developer.salesforce.com/docs/commerce/commerce-api/guide/sfnext-project-config.html) shows. `pnpm sfnext push`, the command that uploads a Storefront Next bundle to MRT, falls back to `24.x` when you don't set it. Run `pnpm build` before it: the [CLI reference](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-cli.html) says push packages your existing production build. That default comes from the `@salesforce/storefront-next-dev` package source; the docs don't state it.

In Runtime Admin, the Node version belongs to the bundle, not the environment. The **Deployments** tab lists each bundle as `<n> / PWA Kit Bundle / NodeJS 18.x`, with a **Redeploy** button on the deployed one. Environment Settings has no Node field at all.

That has a consequence: redeploying an old bundle keeps that bundle's Node major version. Salesforce's `b2c` command-line tool behaves the same way. `b2c mrt bundle deploy` takes a bundle ID to redeploy an existing one, and its `--node-version` flag only applies when it builds a new one. To move to a different Node line, you push a new bundle.

### What Happens Automatically

Short answer: warning emails are automatic, major upgrades are your job, and patch releases within a major have so far been rolled out by Salesforce. Major and patch are separate. You choose the major (`24.x`) per bundle, and Salesforce can swap the patch build underneath it without your bundle changing. The upgrade guides don't mention that patching, but the Managed Runtime release notes do:

- **Emails are automatic.** Notifications for deprecated or end-of-life Node versions are on by default and live under Runtime Admin's account menu, **Account Settings > Email Notifications**, as a toggle called **Node.js End of Life** (next to **Certificate Status** and **x86 Server Architecture End of Life**). Salesforce recommends keeping them on, since opting out "may result in unexpected deployment failures when Node.js versions reach end of life".
- **Major-version migration is not automatic.** Salesforce's guide says customers control which Node.js version an environment runs, and a sample PWA Kit environment on my org, last deployed in July 2024, still shows a NodeJS 18.x bundle as deployed, well past the September 2025 retirement. Runtime Admin shows no Node warning anywhere on that environment, and the site still answers with an HTTP 200.
- **Patch releases inside a major have been applied for you.** The Managed Runtime release notes for 4 November 2026 say patched Node.js builds for recent CVEs were rolled out: environments redeployed after 28 October 2026 got the patch immediately, and Salesforce updated all other environments automatically on 30 October 2026. The note covers Node 24 (Storefront Next and PWA Kit) and Node 22 (PWA Kit only), and says patches for further vulnerabilities were still pending a date. It names two earlier CVEs, not the December ones. The first, CVE-2026-111497 (Node2Shell), is a flaw in the Brotli decoder bundled with Node that [CISA lists as actively exploited](https://www.cisa.gov/known-exploited-vulnerabilities-catalog). The second, CVE-2026-119443, is an Erlang/OTP bug according to [its CVE record](https://www.cve.org/CVERecord?id=CVE-2026-119443), not a Node one, so don't copy that ID into a Node ticket. Runtime Admin shows only the major per bundle, so it won't tell you the patch level.

That doesn't make the redeploy pointless, but it changes what a redeploy can do. The release note doesn't spell out the mechanism. My reading of it is that a redeploy picks up whatever patched build Salesforce has already made available: environments redeployed after 28 October got the patch two days before the automatic update, and a bundle pushed before that date would have kept the old build. You can't get ahead of Salesforce, and Salesforce doesn't publish a patch deadline. For Node2Shell, the gap between the Node.js fix on 21 October and the patched MRT build on 28 October was a week. No release note covers the December 2026 Node.js releases yet. So after a Node security release, watch the [Managed Runtime release notes](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-mrt-release-notes.html). Once a patch is announced, push a fresh bundle and take it through staging to production rather than waiting for the automatic rollout.

{{< img-caption src="runtime-admin-nodejs-end-of-life-notification.png" alt="A screenshot of Runtime Admin Email Notifications with the Node.js End of Life, Certificate Status and x86 toggles enabled" caption="These toggles live on your personal Account Settings page, not on a project or environment." link="runtime-admin-nodejs-end-of-life-notification.png" >}}

> [!WARNING]
> The x86 server architecture retires on 31 January 2027 as well. An environment still on x86 shows a banner in Environment Settings, and the switch to ARM is done in Runtime Admin (the change triggers a redeploy). Treat it as part of the same maintenance window.

{{< when-unpublished target="/managed-runtime-explained-architecture-deployment-ssr/" >}}
For how a bundle becomes a running environment, Salesforce's [Managed Runtime Overview](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/guide/mrt-overview.html) covers projects, environments, and bundles. I'll write that part up separately.
{{< /when-unpublished >}}

{{< when-published target="/managed-runtime-explained-architecture-deployment-ssr/" >}}
For the full picture of how a bundle becomes a running environment, see [MRT Explained](/managed-runtime-explained-architecture-deployment-ssr/).
{{< /when-published >}}

## A Checklist for Security and Compliance Teams

Hand this to whoever sends the scanner report. Keep a dated copy in the ticket.

1. **Inventory.** List every place Node runs: developer laptops, CI runners, MRT environments, and any custom services.
2. **Record versions.** Note the Node major in each place, and for MRT, the Node version of the deployed bundle in Runtime Admin.
3. **Map the advisory.** Does the affected line match? Does the vulnerable component (HTTP/2, TLS, a crypto API) run in that process?
4. **Classify exposure.** Build-only, shopper-facing on MRT, or your own service. A build-only process that never handles outside input (no incoming requests, no third-party key material) takes the "Document why it is not exploitable" branch of the flowchart: record the advisory, the Node process, and why the vulnerable code path isn't reached. Read the medium-severity entries too: a proxy-credential leak like CVE-2026-144275 can reach a build log without any server involved.
5. **Audit shipped packages.** Run `npm audit` on the front-end dependencies that end up in `static/`, such as jQuery and Bootstrap, and on anything bundled into cartridges.
6. **Check support dates.** Use both the Salesforce date (deploy ability) and the upstream date (security fixes).
7. **Patch or document.** Upgrade where exposed or required by policy, and write down the reasoning where not.
8. **Test.** Build, regression, and smoke tests on a sandbox, then staging for MRT, before production.
9. **Redeploy.** On MRT, once the Managed Runtime release notes announce a patched Node build, push a new bundle and deploy it through staging to production instead of waiting for the automatic update. Record the date of both events.
10. **Keep notifications on.** Ask everyone on the project to leave **Node.js End of Life** enabled in their own Runtime Admin Account Settings. It's a per-user toggle; the project's **Notifications** tab only covers deploy emails.

Node CVEs will keep arriving several times a year. The support table is the part of this post that ages, so check its dates against the sources when the next LTS line lands. The question you ask of each advisory doesn't change: which of your Node processes does the vulnerable code path actually touch?
