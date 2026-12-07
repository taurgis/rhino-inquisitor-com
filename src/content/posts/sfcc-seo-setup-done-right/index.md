---
title: "SFCC SEO Setup Done Right: Sitemaps, Hostnames, and SEO URLs"
description: >-
  Find out why SFCC instance hostnames can appear in your sitemap, how aliases and alternate URLs fit in, and why Page Designer SEO URLs get a doubled path.
date: "2026-12-07T09:00:00.000Z"
lastmod: "2026-12-07T09:00:00.000Z"
url: /sfcc-seo-setup-done-right/
draft: true
heroImage: sfcc-seo-setup-done-right-hero.png
heroImageAlt: >-
  A cartoon rhino detective in a trench coat inspecting a long scroll of URLs with a magnifying glass, one URL circled in amber.
categories:
  - Salesforce Commerce Cloud
  - Technical
tags:
  - sfcc
  - technical
  - headless
  - storefront next
  - composable storefront
author: Thomas Theunen
takeaways:
  - "Explains how hostname aliases and the sitemap Hostnames tab decide which hosts end up in sitemap_index.xml, and where the docs say nothing about alternate URLs"
  - "Shows how the documented seo url prefix explains the doubled Page Designer path, and which two-URLs-one-page workarounds need a sandbox test"
  - "Covers how Storefront Next and the Shopper SEO API change who owns the URL, and how eCDN routing rules decide which hostname reaches which origin"
---
You open `sitemap_index.xml` on a freshly configured French and English site, and between the neat CNAME URLs you spot a line starting with the long, ugly instance hostname. Per the Sitemap Protocol, URLs on a different host from the sitemap are not valid and get dropped unless ownership is proven, so at best it is noise and at worst it is a Search Console error to explain. A day later someone from marketing asks why `/en/about-us` shows up as `/en/about-us/about-us.html` after they "fixed" the SEO URL of a Page Designer page. Same platform, same week, two separate headaches.

The short answer: **in both cases something turns up that you did not ask for, a hostname in one and a path segment in the other, and the platform's reasons are only partly documented**. This post walks through the hostname side first, then the URL side, and marks where the official documentation stops and my own sandbox-testing advice begins.

For the base setup of the sitemap job (settings tab, scheduling, custom sitemaps through `dw.sitemap.SitemapMgr`), read [Mastering Sitemaps in Salesforce B2C Commerce](/mastering-sitemaps-in-sfcc/) first. This post is about what goes wrong after you have done that.

## A Few Terms Before We Dive In

- **CNAME and instance hostname:** your CNAME is the public domain shoppers use (for example `www.example.com`), pointed at the platform through a DNS record. The instance hostname is the long technical address of the B2C Commerce instance itself. Shoppers and search engines should only ever see the first one.
- **Hostname alias:** an entry in `Merchant Tools > Site > SEO & Discoverability > Aliases` that tells the platform which hostnames belong to a site. It is a JSON file stored per instance, so Staging and Production each have their own.
- **Sitemap index:** `sitemap_index.xml`, a file that points to `sitemap_0.xml`, `sitemap_1.xml` and so on. The platform splits files by your URLs-per-file setting or at 10 MB, whichever is reached first.
- **Alternate URLs (hreflang):** the option that adds a locale-based alternate link to every sitemap entry.
- **eCDN:** the embedded content delivery network, Salesforce's CDN layer that sits in front of your storefront and receives traffic for your public domains.
- **Page Designer:** the Business Manager tool that lets merchants build content pages from components, without a developer editing templates.
- **URL rules:** the patterns under `Merchant Tools > Site > SEO & Discoverability > URL Rules` that decide what product, category, folder and content URLs look like.

## How the Sitemap Job Picks a Hostname

The sitemap job takes its hostnames from configuration. According to the [Business Manager help on generating sitemaps](https://help.salesforce.com/s/articleView?id=cc.b2c_generating_sitemaps.htm&type=5), the `Hostnames` tab sets the default host used in the URLs, and the hostnames are read from the URL rules module and the alias file. If you leave the hostname out, Google returns a 404 on submission and an IP address shows up in the URLs inside `sitemap_index.xml`. That is the documented failure: no hostname configured means the platform falls back to an IP address.

The alias side has its own trap. Per the [hostname alias documentation](https://help.salesforce.com/s/articleView?id=cc.b2c_configuring_hostname_alias.htm&type=5), at least one alias must equal the current hostname of the instance. Without any alias, enabling search-friendly URLs makes every URL except the Welcome page return a 404. So the instance hostname is *supposed* to be in the alias file, and that is exactly the hostname you do not want search engines to see. The alias file is where the platform learns which hosts exist, and the sitemap job reads from it.

```mermaid
flowchart TD
    A["Alias file\n(Merchant Tools > Site > SEO & Discoverability > Aliases)"] --> C["Sitemap job"]
    B["Sitemap settings\n(Hostnames tab)"] --> C
    D["Site locales and URL rules"] --> C
    C --> E["sitemap_index.xml\nsitemap_0.xml ..."]
    E --> F{"Any host in there\nthat is not a CNAME?"}
    F -- Yes --> G["Fix aliases or Hostnames tab, rerun the job"]
    F -- No --> H["Submit to Search Console"]
```

### Why the Instance Hostname Shows Up Next to Your CNAMEs

No official page I could find says "with alternate URLs enabled, the instance hostname is emitted." The documentation says that sitemap files include URLs for all allowed site locales, and that alias files list valid hosts. My working explanation is that the instance hostname is a legitimate alias (it has to be), and the job resolves a host per locale from the alias and URL rule data. When a locale has no host mapped to it, my guess is that the job falls back to whatever host it can find, which could well be the instance host. The documented fallback for a missing hostname is an IP address, so treat this as an informed hypothesis, not a documented behaviour.

The practical checklist is less speculative:

1. Open `Merchant Tools > Site > SEO & Discoverability > Aliases` and confirm every real storefront hostname (one per locale, if you use one) is listed, together with the instance hostname that the platform needs for itself.
2. Open the sitemap settings and set the `Hostnames` tab explicitly. Do not rely on the default.
3. Check whether your alias file has a `settings` block with `job-hostnames`. The [hostname alias documentation](https://help.salesforce.com/s/articleView?id=cc.b2c_hostname_aliases.htm&type=5) says these are used for URL generation within the job context, only if the HTTP or HTTPS hostnames are not defined for the same site, and can be locale-specific with a fallback from country to language to default. A sitemap job is a job, so I would check it, but the docs do not mention sitemaps there. The same page says `settings` only works when the site has one primary domain.
4. Enter the ISO code of your default locale under the alternate URLs (hreflang) section.
5. Rerun the job and read the output, not just the job log. A finished job tells you the files were written, not which hosts went into them, so search the generated index and the first sitemap file for the instance hostname.
6. Repeat on every instance. Alias files are instance-specific and excluded from data replication, and sitemap settings cannot be replicated between Staging, Production and Development either.

> [!WARNING]
> **Per-Instance Configuration:** Fixing this on Staging does nothing for Production. Both the alias file and the sitemap settings are edited separately on each instance, so "it worked on Staging" tells you very little on go-live day.

If you are on eCDN, the hostname-to-site routing is covered in [Let's GO-LIVE: eCDN](/lets-go-live-ecdn/), so I will not repeat the zone setup here.

### Sites Sharing a Catalog

Sites that share the same product catalog, even with different locales, can share a sitemap. Sites with different catalogs need separate sitemaps, registered and generated separately. If you are seeing the wrong host in a multi-site setup, it is worth checking that you are not reading the sitemap of a different site than you think.

## Why Your Sitemap Shows as Plain Text in the Browser

You open the sitemap and see a wall of text instead of a tidy rendered table. Does that matter?

Almost certainly not for crawlers. Google reads sitemaps by their XML content, and the protocol B2C Commerce generates follows [Sitemap Protocol 0.9](https://www.sitemaps.org/protocol.html). A pretty view in a browser is a convenience, not a requirement. I could not find an official statement on why the output has no stylesheet or which content type it uses, so I will not guess at the internals.

What a sitemap cannot do is override `robots.txt`: disallow rules still block crawling for URLs listed in it. A URL in the sitemap is a suggestion, not a permission.

So skip the browser rendering and verify what does matter. Request the file with `curl -sD - https://www.example.com/sitemap_index.xml | head -n 20`, confirm a 200 status, and check that the `Content-Type` is XML and the body opens with an XML declaration, not an HTML error page. A plain `curl -I` sends a HEAD request, which can behave differently from the GET that Googlebot makes.

## Serving Sitemap Files Publicly

"The XML files generate, but the public URL isn't accessible." I have seen this question several times. The documentation describes the sitemap being served through the `SiteMap` pipeline (the older, visual way of defining request handling in SFCC), using the `SendGoogleSiteMap` pipelet (see the [sitemap topology help](https://help.salesforce.com/s/articleView?id=cc.b2c_sitemap_topology.htm&type=5); a single processing step inside a pipeline). In a controller-based storefront (the newer, script-based equivalent of pipelines), the first thing I check is whether a `SiteMap` controller exists at all. SFRA's optional `plugin_sitemap` provides one, and [Salesforce's Trailhead module](https://trailhead.salesforce.com/content/learn/modules/b2c-xml-sitemaps/b2c-xml-sitemaps-notify-search-engines) describes it as rendering a 404 template when it cannot read the sitemap. Check that the controller sits in a cartridge on your site's cartridge path. Then check the host: the [sitemap output help page](https://help.salesforce.com/s/articleView?id=cc.b2c_sitemap_output.htm&type=5) says that if you cannot see `sitemap_index.xml`, you should confirm you are requesting a hostname from the alias list, and the full hostname rather than the store name.

Two things I could not confirm from official sources, so test them yourself:

- **WebDAV location:** whether the generated files sit in a folder you can browse through WebDAV. See [A Beginner's Guide to WebDAV in SFCC](/a-beginners-guide-to-webdav-in-sfcc/) for the file areas that exist, and look there before assuming.
- **Caching:** how to prove that `SiteMap-Google` is cached when using the standard `plugin_sitemap` cartridge (the code package that ships the sitemap controller). Compare the `Cache-Control` header, and the `Age` header if a CDN in front adds one, across two requests, and show your client those headers. That is evidence rather than documentation.

Start with the controller and the hostname. The documentation backs those two; the WebDAV location and caching are still unconfirmed.

## Custom Sitemaps and the `lastmod` Surprise

Custom sitemaps add to the system sitemaps; they do not override them. When you use them, the platform creates `sitemap_index.xml` linking to `sitemap_0.xml`, and puts the site home URLs in `sitemap_0.xml`. Only valid sitemap XML can be uploaded, and only files from the last run stay available for download.

For setups where the real sitemap lives on another origin, one pattern I have heard about intercepts `SiteMap-Google` to serve the external file from your own domain, and uses a placeholder custom sitemap file to get an entry into the index. Reportedly it works, but there is a catch from the people who tried it: the `<lastmod>` in the index appears to reflect the last job run, not the last change to your custom file. I have not seen this documented, so verify it on your own instance before you promise a client anything about freshness signals.

When the routes are not configured in Business Manager, the [SEO API](https://developer.salesforce.com/docs/commerce/commerce-api/references/seo?meta=uploadCustomSitemapAndTriggerSitemapGeneration) offers `uploadCustomSitemapAndTriggerSitemapGeneration`:

- It is a `PUT` to `/site/seo/v1/organizations/{organizationId}/sitemap` and needs the `sfcc.seo.rw` scope.
- The body carries `customSitemapFile` and a `hostname`, and that hostname must be in the Business Manager aliases file. Yes, the alias file again.
- The file name must not start with `sitemap` or contain slashes, it needs an `.xml` extension, and it is capped at 4,000 characters.
- It returns a `202`; generation is asynchronous and the result location is in the `Location` header.

## Page Designer SEO URLs: When the Path Gets Prepended

Now to the second headache. Page Designer pages are stored as content assets, so their URLs appear to come from the content URL rules you met above. You change the SEO URL of a Page Designer page to `about-us`, expecting `/en/about-us`, and get `/en/about-us/about-us.html`.

What the documentation says: the [Catalog and Content URL rules](https://help.salesforce.com/s/articleView?id=cc.b2c_creating_catalog_content_urls.htm&type=5) always append the ID automatically, there is an `Enable override with pageURL attribute` option, and there is an option to use a dash instead of `/` before the ID (the trailing-slash option only covers category and folder URLs). The same page warns that IDs containing dashes, like `about-us`, can fail to resolve once the dash separator is on. Category and folder URLs live in a URL directory generated by a system job, which runs on Staging and Sandboxes only and gets replicated to Production. Duplicates receive an index suffix, and a category URL that clashes with a pipeline URL creates a global conflict.

What it hints at: the [Page Designer developer guide](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/b2c-dev-for-page-designer.html) maps the content asset `page url` attribute to the `seo url prefix` of a Page Designer page. What you type there is a prefix, not the finished URL, and the content URL rule always appends the page ID to it. With the default `/` separator, a prefix of `about-us` on a page with the ID `about-us` gives `about-us/about-us.html`, which is the doubled path from the example. The docs do not walk through this exact case, so read it as my interpretation rather than a documented guarantee. Reproduce it on a sandbox, change one setting at a time (the ID separator, the override option, the rule itself), and write down which combination gives you which URL.

> [!NOTE]
> **Production Redirects:** If you change URL mappings on Production, pair the change with redirects. The URL archive on Staging and Production redirects outdated category, folder and pipeline mappings, but product and content URLs are not in the directory (see [URL generation and conflict resolution](https://help.salesforce.com/s/articleView?id=cc.b2c_url_generation_and_conflict_resolution.htm&type=5) and [Configure SEO URLs](https://help.salesforce.com/s/articleView?id=cc.b2c_configuring_seo_urls.htm&type=5)). That also means a changed Page Designer prefix probably gets no automatic archive redirect, so add one yourself. The Catalog and Content URLs page also advises against customising folder URLs because of global conflicts with category URLs.

### Two URLs, One Page

The recent request behind this section: serve a page at both `/en/about-us.html` and `/en/about-us` without touching the Content URL Rules. The SEO URL setting and static mappings both fall short here. These are the workarounds people mention, and none is documented in the official sources I checked:

- **A category with an alternate URL:** create a category with the id `about-us` and an alternate URL. It gives you the second URL, at the cost of a category that exists only for routing.
- **The folder trick:** an older 2022 tip uses `Search-ShowContent?fdid=` with a folder that has the same id as the page. You get control over the URL and the page meta tags, within the limits of folders.
- **Static mappings and the SEO URL setting:** worth trying first, but in the reported case neither delivered.

Whatever you pick, serve one canonical version and let the other redirect or carry a canonical tag. Two indexable URLs for one page is a duplicate-content problem you created on purpose.

## What Changes With Storefront Next and eCDN Routing

Storefront Next is Salesforce's newer headless storefront, where a separate frontend app renders the pages instead of server-side templates in your cartridges. The jobs stay. As explained in [What Still Runs on the SFCC Backend in Storefront Next](/what-still-runs-on-the-sfcc-backend-in-storefront-next/), the instance remains the backend, so the alias file still matters (routing rules need it) and the sitemap job is still the documented route for headless sites. The [headless sitemap guide](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/create-a-sitemap.html) says to set up an eCDN vanity domain, create a matching hostname alias, generate the sitemap, and find it at `example.com/sitemap_index.xml`, then add it to `robots.txt`. If traffic is not routed through eCDN, use a subdomain such as `seo.example.com`. That guide lists Composable Storefront (PWA Kit), hybrid and bespoke headless builds and does not name Storefront Next, and its steps for serving the file from the domain root are PWA Kit code, so treat it as the nearest documented path and not a Storefront Next recipe.

The URL ownership does change. In Storefront Next, [`seoRoutes` in `config.server.ts`](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/sfnext-seo-url-rules-best-practices.html) sets the product, category and content prefixes. With a content prefix, Page Designer pages use `/{content-prefix}/page/{slug}/{page-id}`, and the docs describe no path prepending. The catch: Business Manager and `config.server.ts` must match, and a change needs a rebuild and redeploy because nothing syncs automatically. A Commerce-generated terminal `.html` suffix is redirected to the suffix-free canonical URL, but the documented example is a product URL. If you came from the `/en/about-us.html` world above, do not assume the old content URL keeps working: the docs ask you to redirect indexed legacy URLs yourself, with a Business Manager mapping, an edge redirect or a hybrid handoff.

On the routing side, [eCDN routing rules](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-mrt-routing-bm.html) decide which hostname reaches Managed Runtime (MRT, the Salesforce-hosted environment that runs the Storefront Next frontend). Vanity domains need a routing rule, and rules are configured per zone: go to `Administration > Sites > Embedded CDN Settings`, open the zone's dropdown and choose `Configure Routing Rules`. The hostname must already be in the alias file. A hostname-only rule sends all traffic to MRT, so `/on/demandware.static/*`, `/on/demandware.image/*` and `/on/demandware.store/*` need to bypass it and go to the B2C origin. If a sitemap lists a host that routes to the wrong origin, this is where you look.

### Keeping SFCC and the Frontend in Agreement

For headless builds, the Shopper SEO API's [`getUrlMapping`](https://developer.salesforce.com/docs/commerce/sfnext/guide/url-resolution.html) resolves product, category and content asset URLs from Business Manager URL rules and redirects, so marketers keep control of the URLs. It needs the `sfcc.shopper-seo` scope on a SLAS client (the Shopper Login and API Access Service, whose API client you register for your storefront), caches for 12 hours by default, and redirects take precedence over URL rules. Use it as the last step of your routes flow. Well-formed product and category URLs resolve from the path without it.

The rule of thumb for aligned URLs: whatever the sitemap job writes must be a URL your frontend can resolve to a 200. Crawl a sample of the sitemap after every change to `seoRoutes` or to the URL rules, and you will catch the drift before Google does.
