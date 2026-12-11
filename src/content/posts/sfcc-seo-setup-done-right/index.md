---
title: "SFCC SEO Setup Done Right: Sitemaps, Hostnames, and SEO URLs"
description: >-
  Learn how the SFCC sitemap job picks hostnames, how aliases and alternate URLs fit in, and why Page Designer SEO URLs end up with a doubled path.
date: "2026-12-07T09:00:00.000Z"
lastmod: "2026-12-11T09:00:00.000Z"
url: /sfcc-seo-setup-done-right/
draft: false
heroImage: sfcc-seo-setup-done-right-hero.jpg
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
  - "Explains how hostname aliases, job hostnames and the sitemap Hostnames tab decide which hosts end up in sitemap_index.xml"
  - "Shows how the documented seo url prefix and content URL rule produce the doubled Page Designer path, and why the pageURL override does not remove it"
  - "Covers how Storefront Next and the Shopper SEO API change who owns the URL, and how eCDN routing rules decide which hostname reaches which origin"
---
You open `sitemap_index.xml` on a freshly configured French and English site. Between the neat CNAME URLs sits a line starting with the long, ugly instance hostname. A day later, someone from marketing asks why `/en/about-us` now lives at `/en/about-us/about-us.html` after they "fixed" the SEO URL of a Page Designer page.

Same platform, same week, two headaches. And in both, the platform adds something you never asked for: a hostname in one, a path segment in the other.

Neither is harmless. Per the Sitemap Protocol, URLs on a different host from the sitemap are dropped unless you prove ownership of that host (for example with a `Sitemap:` line in its `robots.txt`), and nobody does that for an instance hostname. So that stray hostname is noise at best and a Search Console error at worst. The doubled path breaks every link and bookmark to the old URL. The answers are spread over half a dozen help pages, so I have pulled them together here: the hostname side first, then the URL side.

For the base setup of the sitemap job (settings tab, scheduling, custom sitemaps through `dw.sitemap.SitemapMgr`), read [Mastering Sitemaps in Salesforce B2C Commerce](/mastering-sitemaps-in-sfcc/) first. This post is about what goes wrong after you have done that.

## A Few Terms First

- **CNAME and instance hostname:** your CNAME is the public domain shoppers use (for example `www.example.com`), pointed at the platform through a DNS record. The instance hostname is the long technical address of the B2C Commerce instance itself. Shoppers and search engines should only ever see the first one.
- **Hostname alias:** an entry in `Merchant Tools > Site > SEO & Discoverability > Aliases` that tells the platform which hostnames belong to a site. It is a JSON file stored per instance, so Staging and Production each have their own.
- **Sitemap index:** `sitemap_index.xml`, a file that points to `sitemap_0.xml`, `sitemap_1.xml` and so on. The platform splits files by your URLs-per-file setting (up to 50,000) or at 10 MB, whichever is reached first. That 10 MB is a B2C Commerce limit; the protocol itself allows 50 MB.
- **Alternate URLs (hreflang):** the option that adds a locale-based alternate link to every sitemap entry.
- **URL rules:** the patterns under `Merchant Tools > Site > SEO & Discoverability > URL Rules` that decide what product, category, folder and content URLs look like.

## How the Sitemap Job Picks a Hostname

The sitemap job does not guess hostnames; it takes them from configuration. According to the [Business Manager help on generating sitemaps](https://help.salesforce.com/s/articleView?id=cc.b2c_generating_sitemaps.htm&type=5), the `Hostnames` tab sets the default host used in the URLs, and the hostnames are read from the URL rules module and the alias file. If you leave the hostname out, Google returns a 404 on submission and an IP address shows up in the URLs inside `sitemap_index.xml`. No hostname, no domain: the platform falls back to an IP address.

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

### Keeping the Instance Hostname Out of the Sitemap

With alternate URLs switched on, every entry lists all allowed site locales as alternate links, so each locale needs a hostname the job can use. How the job picks that host per locale is not spelled out anywhere I could find. Where it can get a hostname from, however, is. The Hostnames tab sets the default hostname for URL generation in the sitemap. The alias file can also define job hostnames, which are used when no request context is available and no HTTP or HTTPS hostname is defined for the site. The [hostname alias documentation](https://help.salesforce.com/s/articleView?id=cc.b2c_hostname_aliases.htm&type=5) is also clear that shoppers should not use the production instance hostname, because it isn't best practice for SEO.

Work through this checklist on each instance:

1. Open `Merchant Tools > Site > SEO & Discoverability > Aliases` and confirm every real storefront hostname (one per locale, if you use one) is listed, together with the instance hostname that the platform needs for itself.
2. Open the sitemap settings (`Merchant Tools > Site > SEO > Sitemaps`) and set the `Hostnames` tab explicitly. Do not rely on the default.
3. Check whether your alias file has a `settings` block with `job-hostnames`. The hostname alias documentation says these are used for URL generation within the job context, only if the HTTP or HTTPS hostnames are not defined for the same site. They can be locale-specific, with a fallback from country to language to default locale, and they may only contain hostnames that point to the site. The same page says `settings` only works when the site has one primary domain. A complete alias file with job hostnames follows the list.
4. Enter the ISO code of your default locale under the alternate URLs (hreflang) section.
5. Rerun the job and read the output, not just the job log. A finished job tells you the files were written, not which hosts went into them, so search the generated index and the first sitemap file for the instance hostname.
6. Repeat on every instance. Alias files are instance-specific and excluded from data replication, and sitemap settings cannot be replicated between Staging, Production and Development either.

This is the alias file for step 3, built from the examples in the hostname alias documentation: the `__version` and `settings` wrapper, the `job-hostnames` mapping with a host per locale, and an entry for each host. Replace the example hostnames with your own, and keep the instance hostname in the file as well.

```json
{
  "__version": "1",
  "settings": {
    "job-hostnames": {
      "default": "www.my-default-host.com",
      "de": "www.my-de-host.com",
      "en": "www.my-en-host.com"
    }
  },
  "www.my-default-host.com": [{}],
  "www.my-de-host.com": [{}],
  "www.my-en-host.com": [{}]
}
```

> [!WARNING]
> Fixing this on Staging does nothing for Production. Both the alias file and the sitemap settings are edited separately on each instance, so "it worked on Staging" tells you very little on go-live day. Put the sitemap on the go-live checklist, next to the redirect checks: after the first job run on Production, search `sitemap_index.xml` and a sitemap file for the instance hostname before you submit anything. Nobody opens the sitemap during a launch, so otherwise Search Console tends to be the first to notice.

If you are on eCDN, the hostname-to-site routing is covered in [Let's GO-LIVE: eCDN](/lets-go-live-ecdn/), so I will not repeat the zone setup here.

### Sites Sharing a Catalog

Sites that share the same product catalog, even with different locales, can share a sitemap. Sites with different catalogs need separate sitemaps, registered and generated separately. If you are seeing the wrong host in a multi-site setup, it is worth checking that you are not reading the sitemap of a different site than you think.

## Why Your Sitemap Shows as Plain Text in the Browser

You open the sitemap and get a wall of text instead of a tidy XML tree. Should you panic?

No. B2C Commerce generates sitemaps that follow [Sitemap Protocol 0.9](https://www.sitemaps.org/protocol.html), and that protocol defines the file as XML tags, nothing more. Neither it nor the Salesforce documentation says a word about how a browser should display the file, so the browser view is the wrong thing to test.

Test what the protocol cares about instead. Request the file with `curl -sD - https://www.example.com/sitemap_index.xml | head -n 20` (`-s` hides the progress bar, `-D -` prints the response headers above the body), confirm a 200 status, and check that the `Content-Type` is XML and the body opens with an XML declaration, not an HTML error page. A plain `curl -I` sends a HEAD request, which can behave differently from the GET that Googlebot makes.

## Serving Sitemap Files Publicly

"The XML files generate, but the public URL isn't accessible." I have seen this question several times, and the cause is usually the same: generating the files and serving them are two separate things. The storefront has to do the serving.

The [Business Manager help](https://help.salesforce.com/s/articleView?id=cc.b2c_using_the_site_map_pipeline_and_send_google_site_map_pipelet.htm&type=5) describes the `SiteMap` pipeline, with requests such as `SiteMap-Google`, and the `SendGoogleSiteMap` pipelet that reads the sitemap and writes it to the response. For SFRA, the optional `plugin_sitemap` cartridge handles those requests. [Salesforce's Trailhead module](https://trailhead.salesforce.com/content/learn/modules/b2c-xml-sitemaps/b2c-xml-sitemaps-notify-search-engines) says it renders an `http_200` template when it can read the sitemap and an `http_404` template when it cannot. So the first check is whether that cartridge is on your site's cartridge path at all.

Then check the host: the [sitemap output help page](https://help.salesforce.com/s/articleView?id=cc.b2c_sitemap_output.htm&type=5) says that if you cannot see `sitemap_index.xml`, you should confirm you are requesting a hostname from the alias list, and the full hostname rather than the store name.

To get the files themselves, use the `Files` tab of the sitemap settings, which lists the generated files for download. The documentation does not name a WebDAV folder for them or describe how `SiteMap-Google` responses are cached.

## Custom Sitemaps

Custom sitemaps add to the system sitemaps; they do not override them. When you use them, the platform creates `sitemap_index.xml` linking to `sitemap_0.xml`, and puts the site home URLs in `sitemap_0.xml`. Only valid sitemap XML can be uploaded, and only files from the last run stay available for download.

If your real sitemap lives on another origin, keep the protocol in mind: a sitemap index can only point to sitemaps on the same site as the index, so an external file has to be served from your own domain to count.

When the routes are not configured in Business Manager, the [SEO API](https://developer.salesforce.com/docs/commerce/commerce-api/references/seo?meta=uploadCustomSitemapAndTriggerSitemapGeneration) offers `uploadCustomSitemapAndTriggerSitemapGeneration`:

- It is a `PUT` to `/site/seo/v1/organizations/{organizationId}/sitemap` and needs the `sfcc.seo.rw` scope.
- The body carries `customSitemapFile` and a `hostname`, and that hostname must be in the Business Manager aliases file. Yes, the alias file again.
- The file name must not start with `sitemap` or contain slashes, it needs an `.xml` extension, and it is capped at 4,000 characters.
- It returns a `202`; generation is asynchronous and the result location is in the `Location` header.

## Page Designer SEO URLs: When the Path Gets Prepended

Now to the second headache. Page Designer pages are stored as content assets, so their URLs come from the content URL rules you met above. You change the SEO URL of a Page Designer page to `about-us`, expecting `/en/about-us`, and get `/en/about-us/about-us.html`.

Start with the [Catalog and Content URL rules](https://help.salesforce.com/s/articleView?id=cc.b2c_creating_catalog_content_urls.htm&type=5). The ID is always appended automatically, so you never add it to the rule yourself. You can swap the `/` before the ID for a dash, but the same page warns that IDs containing dashes, like `about-us`, can then fail to resolve. (The trailing-slash option only covers category and folder URLs.)

The [Page Designer developer guide](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/b2c-dev-for-page-designer.html#page-and-component-content-asset-attributes) adds the missing piece: the content asset `page url` attribute is what Page Designer shows as the `seo url prefix` of a page, the Page Address (URL) field. What you type there is the name part of the URL, not the finished URL. The content URL rule then appends the ID, following the documented `/product-or-content-name/12345.html` shape. A Page Address of `about-us` on a page with the ID `about-us` therefore gives `about-us/about-us.html`, the doubled path from the example.

So the field did exactly what it was built to do. The `Enable override with pageURL product|content attribute (if set)` checkbox on the Product|Content rule (`Merchant Tools > Site > SEO & Discoverability > URL Rules`) looks like the way out, because the help page says it overrides "specific endpoints". It does not remove the doubling. I tested it on a RefArch sandbox with the Content URL rule set to `[ folder ]` and the override on. All paths below sit under `/s/RefArch/`:

| Page ID | Page Address (URL) | Storefront URL |
| --- | --- | --- |
| `rhino-seo-test` | `rhino-seo-test` | `rhino-seo-test/rhino-seo-test.html` |
| `rhino-test-a` | (empty) | `rhino-test-a.html` |
| `rhino-test-b` | `my-nice-url` | `my-nice-url/rhino-test-b.html` |

With the override on, the Page Address only replaces the generated name part. The ID still follows it, because the ID "is required and always added automatically", in the words of the Catalog and Content URL rules page. So a Page Address that equals the page ID always produces the doubled path. The Page Address is never the whole address either: `my-nice-url.html` returns a 404. With the override off, the first page came out as `/rhino-seo-test.html`, but only because the rule then ignores your Page Address altogether.

The fix is in the values you enter:

- Do not set the Page Address to the same value as the page ID. Leave it empty, or give it a value that differs from the ID. A Page Address of `company` on the page `about-us` reads as `company/about-us.html`, not as a stutter. Just don't expect `company.html` to work on its own.
- Pick a meaningful page ID when you create the page. That ID ends up in the URL no matter what you do with the Page Address, so `about-us` serves you better than `page-12`.

> [!NOTE]
> If you change URL mappings on Production, pair the change with redirects. The URL archive on Staging and Production redirects outdated category, folder and pipeline mappings, but product and content URLs are not in the directory (see [URL generation and conflict resolution](https://help.salesforce.com/s/articleView?id=cc.b2c_url_generation_and_conflict_resolution.htm&type=5) and [Configure SEO URLs](https://help.salesforce.com/s/articleView?id=cc.b2c_configuring_seo_urls.htm&type=5)). A changed Page Designer URL therefore gets no documented automatic redirect; add it yourself. That includes a live page whose URL changes because you cleared or changed a doubled Page Address. In my sandbox test, SFCC did send the other shapes that still carry the page ID to the canonical URL with a `301`: `rhino-test-a/rhino-test-a.html` and `rhino-test-b.html` both landed on the right address. The same happened to the RefArch About Us page, where `about-us.html` and `about-us/about-us.html` both redirect to `about%20salesforce/about-us.html?lang=en_US`, which returns a `200`. The help pages don't describe that behaviour, though. An address without the ID, like `my-nice-url.html`, still returned a 404, so expect an old URL such as `/en/about-us` to need its own redirect. Check on your own instance before you rely on any of it. The Catalog and Content URLs page also advises against customising folder URLs because of global conflicts with category URLs.

### Two URLs, One Page

A recent request: serve a page at both `/en/about-us.html` and `/en/about-us` without touching the Content URL Rules. I could not find an official page that describes a way to give one Page Designer page two URLs. The documented building blocks are the pageURL override above and folder URLs: [`URLUtils`](https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.web.URLUtils.html) lists `Search-ShowContent` with an `fdid` parameter as the search-friendly URL for a folder, although the Catalog and Content URL rules page notes that for most sites folders don't have a storefront URL.

Whatever you build, pick one preferred URL. The [Storefront Next SEO URL guidance](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/sfnext-seo-url-rules-best-practices.html) puts it as keeping the redirect target, canonical URL, sitemap entry and internal links aligned on one preferred URL, and that advice holds for any storefront.

## What Changes With Storefront Next and eCDN Routing

Storefront Next is Salesforce's newer headless storefront, where a separate frontend app renders the pages instead of server-side templates in your cartridges. Does that make everything above obsolete? Not quite. The jobs stay. As explained in [What Still Runs on the SFCC Backend in Storefront Next](/what-still-runs-on-the-sfcc-backend-in-storefront-next/), the instance remains the backend, so the alias file still matters (routing rules need it) and the sitemap job is still the documented route for headless sites. The [headless sitemap guide](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/create-a-sitemap.html) says to set up an eCDN vanity domain, create a matching hostname alias, generate the sitemap, and find it at `example.com/sitemap_index.xml`, then add it to `robots.txt`. If traffic is not routed through eCDN, use a subdomain such as `seo.example.com`.

Salesforce publishes the same guide in the [Storefront Next documentation](https://developer.salesforce.com/docs/commerce/sfnext/guide/create-a-sitemap.html), but it still lists Composable Storefront (PWA Kit), hybrid and bespoke headless builds, and its code for serving the file from the domain root is PWA Kit code. There are no Storefront Next-specific steps yet.

The URL ownership does change. In Storefront Next, [`seoRoutes` in `config.server.ts`](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/sfnext-seo-url-rules-best-practices.html) sets the product, category and content prefixes. It has to cover every active site, through site-specific entries, a `'*'` wildcard, or both, and the prefixes are path segments without leading or trailing slashes. The build rejects invalid, shared, reserved or colliding prefixes. For categories, the docs recommend `id-suffix` mode; `slug-path` needs at least Shopper Products 1.13 and Shopper Search 1.15. With a content prefix, Page Designer pages use `/{content-prefix}/page/{slug}/{page-id}`, and the docs describe no path prepending. The catch: Business Manager and `config.server.ts` must match, and a change needs a rebuild and redeploy because nothing syncs automatically. A Commerce-generated terminal `.html` suffix is redirected to the suffix-free canonical URL, but the documented example is a product URL. If you came from the `/en/about-us.html` world above, do not assume the old content URL keeps working: the docs ask you to redirect indexed legacy URLs yourself, with a Business Manager mapping, an edge redirect or a hybrid handoff.

On the routing side, [eCDN routing rules](https://developer.salesforce.com/docs/commerce/sfnext/guide/sfnext-mrt-routing-bm.html) decide which hostname reaches Managed Runtime (MRT, the Salesforce-hosted environment that runs the Storefront Next frontend). Default domains get a routing rule automatically; vanity domains need one you configure yourself, per zone: go to `Administration > Sites > Embedded CDN Settings`, open the zone's dropdown and choose `Configure Routing Rules`. The hostname must already be in the alias file, and you leave `http.host` out of the rule expression, because Business Manager adds the hostnames you select to the start of it. The `Recommended Fully Composable` template, or a hostname-only rule, sends all traffic to MRT, so `/on/demandware.static/*`, `/on/demandware.image/*` and `/on/demandware.store/*` need to bypass it and go to the B2C origin. All traffic includes `/sitemap_index.xml`, so with that setup the request lands on MRT, not on the B2C origin that generated the file. The headless sitemap guide above covers both ways out: serve the file from the frontend at the domain root, or serve the sitemap from a separate subdomain such as `seo.example.com`. If a sitemap lists a host that routes to the wrong origin, this is also where you look.

### Keeping SFCC and the Frontend in Agreement

For headless builds, the Shopper SEO API's [`getUrlMapping`](https://developer.salesforce.com/docs/commerce/sfnext/guide/url-resolution.html) resolves product, category and content asset URLs from Business Manager URL rules and redirects, so marketers keep control of the URLs. Treat it as a fallback, not a router: each call adds another database lookup, and the docs say to use it only after your routing engine has tried to resolve the URL. It needs the `sfcc.shopper-seo` scope on a SLAS client (the Shopper Login and API Access Service, whose API client you register for your storefront), caches for 12 hours by default, and redirects take precedence over URL rules. In Storefront Next, normal product, category and configured content routes resolve from the path and make no mapping call; only an otherwise unmatched `GET` or `HEAD` request gets one, at most.

The rule of thumb for aligned URLs: whatever the sitemap job writes must be a URL your frontend can resolve to a 200. Crawl a sample of the sitemap after every change to `seoRoutes` or to the URL rules, and you will catch the drift before Google does.
