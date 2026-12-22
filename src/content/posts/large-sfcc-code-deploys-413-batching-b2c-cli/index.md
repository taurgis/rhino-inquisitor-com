---
title: "Large SFCC Code Deploys: 413s, Batching, and the b2c CLI"
description: >-
  Fix 413 errors and dropped uploads on large SFCC code versions, and see how the b2c CLI splits archives, retries unzips, and why fresh versions win.
date: "2026-12-22T10:09:12.000Z"
lastmod: "2026-12-22T15:11:46.000Z"
url: "/large-sfcc-code-deploys-413-batching-b2c-cli/"
draft: false
heroImage: large-sfcc-code-deploys-hero.jpg
heroImageAlt: >-
  A cartoon rhino loads small crates onto a conveyor that slide under one oversized crate jammed in a warehouse hatch
categories:
  - Salesforce Commerce Cloud
  - Technical
tags:
  - sfcc
  - technical
  - webdav
  - cartridge
  - cli
author: "Thomas Theunen"
takeaways:
  - "Explains why a single oversized cartridge archive fails with a 413 or a dropped upload, and how to tell the failure steps apart"
  - "Covers how the b2c CLI now splits, uploads, and unzips large code versions in parts, and which flags and defaults control it"
  - "Shows why a fresh code version per deploy is the safer CI pattern than diffing, and what to change when migrating from sfcc-ci"
---
Your pipeline zips every cartridge, starts the upload, and the log ends with `413 (Payload Too Large)`, the status code a server sends when it refuses a request because the body is too big. Or it ends with nothing at all: the upload simply dies after several minutes, or the unzip step gives up while the server is still busy extracting.

Those are usually the symptoms of a code version that has outgrown a single archive. This post explains where the limits come from, what the b2c CLI does about them today, and how to set up CI so a large deploy stops being an event. If your failure is a locked ZIP or a `Could not unzip` message rather than a size problem, start with [the post on WebDAV deploy failures](/sfcc-webdav-deployment-failures-explained/) instead.

## What a Deploy Does Under the Hood

A code version is a folder under `Sites/Cartridges` that holds your cartridges, the folders of scripts, templates, and static files that make up the storefront. Only one version is active at a time, and the active one is what the storefront runs.

`b2c code deploy --code-version build-1234` (or `-v` for short) fills that code version in a fixed sequence:

1. Find the cartridges.
2. Build a ZIP with the code version as its top-level folder.
3. Upload it with a WebDAV `PUT` to the `Cartridges` folder.
4. Ask the server to extract it.
5. Remove the uploaded ZIP.
6. Optionally activate the version.

The extraction is a WebDAV `POST` with the form field `method=UNZIP`. The server unpacks the archive where it sits, so the files land in the code version folder. If WebDAV is new to you, [the beginner's guide](/a-beginners-guide-to-webdav-in-sfcc/) covers the folder map.

Each of those steps has its own way to fail, and the old behaviour put everything into one archive.

Direct uploads work on Staging, on sandboxes (the on-demand developer instances), and on Development. Production is the exception: it receives code by replication, a copy you start from Staging in Business Manager, the instance's admin UI, so what reaches it is what you prepared on Staging. Watch out, though, because the [official code deployment guide](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/b2c-code-deployment.html) puts Development in the same box as Production and says it blocks all writes to code folders. In my experience that is simply not true: you can upload code and files to Development directly over WebDAV, and without the client certificate that Staging asks for. On a sandbox, the page under `Administration > Replication > Code Replication` is a dead end: `No valid target system configuration could be found. The create functionality is disabled.`

## Three Ways a Large Archive Fails

So which step broke? The deploy log usually tells you.

| Symptom | Where you see it | Step that failed | First check |
|---|---|---|---|
| `413 Payload Too Large` | Deploy log; in my test, only after the whole body was sent | Upload | Archive size; at 50 MiB or less, whether the sandbox is running |
| Upload dies after minutes, no status | Deploy log, a network error | Upload | Part size and network; the CLI already tried each part three times |
| Unzip request times out or drops | Deploy log on the unzip request | Extraction | Whether the server is still extracting (a `423 Locked` means yes) |

### The 413: A Size Limit You Can Measure

Salesforce [documents a 500 MB limit](https://help.salesforce.com/s/articleView?language=en_US&id=cc.b2c_import_export_transaction_handling_and_feed_size.htm) for a WebDAV push into an instance, and warns that a slow connection can time out before it gets there. The b2c CLI documentation repeats the figure. The Help page belongs to an import and export article, not the code deployment guide, and it names no separate limit for the Cartridges folder, for each environment, or for the server-side unzip. So I treat 500 MB as the general ceiling.

I tested it on a running sandbox. A plain `PUT` to `Sites/Temp` with a random-data file succeeded at 502 MiB (526,385,152 bytes; a MiB counts in 1,024s, so it is about 5% more than an MB) and every smaller size I tried, and returned 413 from 503 MiB (527,433,728 bytes) up to 600 MiB. Watch out: the 413 only arrived after the whole body was sent, 17 to 24 seconds for 600 MiB, so you pay for the full upload before you learn it was too big.

That is one sandbox and the Temp folder only. I could not test the Cartridges folder, Staging, or Development, so read 502 MiB as a measurement, not a platform-wide limit.

### The Stopped Sandbox 413

But a 413 does not always mean your archive is big. The CLI documentation says a 413 on a small archive usually means the sandbox is stopped.

The CLI cannot tell the two apart from the response either. `b2c code deploy` picks its message from the archive size alone, with a cutoff at 50 MiB. Over that, it tells you to lower the archive size limit. At 50 MiB or less, far below the 500 MB ceiling, it says the sandbox may be stopped or unavailable. The generic `b2c webdav put` command does not guess at all: it appends `(sandbox may be stopped or unavailable)` to every 413, even when the sandbox is running and the file is simply too big.

On my running sandbox, the size 413 came back as a bare `Request Entity Too Large` page. I could not capture a 413 from a stopped sandbox to compare.

### The Dropped Upload and the Slow Unzip

The CLI documentation also notes that some instances drop uploads that take longer than about a minute. My sandbox did not: a throttled `PUT` to `Sites/Temp` that ran for over ten minutes still came back `201`. So it depends on the instance and whatever sits in between, and a single multi-gigabyte `PUT` remains the worst case.

Extraction is the other long step. While the server extracts, it holds a lock on the archive, and a second unzip request for the same file gets `423 Locked` until the first one finishes. A very large archive can outlast the client's unzip timeout. A client that gives up and redeploys may then start a second extraction into the same code version while the first is still running, which is why the CLI's error message tells you to verify the code version before redeploying.

Is that what causes the locked-ZIP error from [the earlier WebDAV post](/sfcc-webdav-deployment-failures-explained/#locked-upload-zips)? I do not know. The logs there showed a different ZIP name every time, so they do not settle it either way.

## Why Code Versions Get Large

Most code versions I have seen are small. The active version on my sandbox, built on SFRA (the Storefront Reference Architecture, Salesforce's reference storefront code) with 7 cartridges, shows `Total Size: 28.77 MB` and 2,389 items on its detail page under `Administration > Site Development > Code Deployment`. A WebDAV listing suggests that MB is really MiB, and it is the unpacked size, so the ZIP is smaller still. That is peanuts: about 6% of the 500 MB ceiling and a single archive at the CLI's default part size, with room to spare.

{{< img-caption src="code-version-detail-total-size.png" alt="A screenshot of the Business Manager Version Summary page showing Total Size, the WebDAV path, cartridges, and File Filter." caption="Total Size is the number to check first. The File Filter accepts wildcards, so a search like *.map lists any source maps that ended up in the version." link="code-version-detail-total-size.png" >}}

So what if yours is in the gigabytes? Then something other than plain cartridge source has probably crept in. I have not verified the cause on any specific project, so treat these as suspects to check rather than findings:

- **Bundled dependencies:** A `node_modules` folder inside a cartridge folder. The CLI skips `node_modules`, `.git`, `coverage`, `.cache`, `tmp`, and `temp` at any depth by default (`--cartridge-ignore-dirs`), so this one only bites if you override that list or build the archive with other tooling.
- **Compiled assets and source maps:** Build output committed or copied into the cartridge.
- **Media or data files:** Images, exports, or fixtures that belong in a catalogue or a CDN, not in code.
- **Duplicated cartridges:** The same cartridge copied per site or per layer.

The version detail page has a `File Filter` box with `*` and `?` wildcards that lists files recursively with their size, grouped under their folder path. It cannot sort by size, shows no folder totals, and pages ten rows at a time, so search for a likely suspect (`*.map`, `*.zip`) rather than scrolling through every file. And if you pass your own value to `--cartridge-ignore-dirs`, it replaces the default list, so name `node_modules` again.

Shrinking the archive is the cheapest fix. It beats any amount of clever uploading.

## What the b2c CLI Does Now

Since version 2.13.0, `b2c code deploy` copes with size by itself. The change came in [a pull request titled "Reliable code deploy for very large code versions"](https://github.com/SalesforceCommerceCloud/b2c-developer-tooling/pull/849). The behaviour below comes from that PR, the [code commands reference](https://salesforcecommercecloud.github.io/b2c-developer-tooling/cli/code.html), and my reading of the source, checked against CLI 2.18.0.

- **Automatic splitting.** When the compressed cartridges exceed the archive limit, the deploy plans several archives, then builds, uploads, and unzips them one at a time into the same code version. Cartridges stay whole where they fit. A cartridge that is over the limit on its own is split at file boundaries. A single file larger than the limit stops the deploy before anything is uploaded.
- **A configurable limit.** The default is 200 MiB per archive. Change it with `--max-archive-size` (`200mb`, `1gb`; a bare number means MiB), the `max-archive-size` key in `dw.json`, or `SFCC_MAX_ARCHIVE_SIZE`.
- **Retries on the upload.** Each part gets three upload attempts, back to back with no pause, but only when the connection drops. An HTTP error such as a 413 is not retried.
- **Unzip recovery.** Each unzip request waits 60 seconds or the part size divided by 4 MiB per second, whichever is longer, so a 400 MiB part gets 100 seconds. If the request times out or the connection drops, the server carries on extracting, so the CLI asks again every 10 seconds for up to 30 minutes. A `423 Locked` reply means the extraction is still running. The CLI tolerates two more dropped requests after that; a third ends the deploy.
- **Hard caps per part.** JSZip, the library the CLI uses to build archives, does not write zip64 (the ZIP extension for very large archives), so a part holds at most 65,535 files and stays under 4 GiB.

If this sounds familiar, `job import --split` applies the same idea to oversized impex imports, SFCC's site data imports.

So you no longer batch by hand. Run the normal command and let the tool cut the parts:

```bash
b2c code deploy --code-version build-1234
```

Lower the part size only if something in between drops long uploads. The tool documentation says some instances do, and I measured a hard cutoff just above 500 MiB on one sandbox, so the 200 MiB default already leaves a wide margin. A smaller part costs a few extra requests; a bigger one costs a longer re-upload on every retry.

```bash
b2c code deploy --code-version build-1234 --max-archive-size 100mb
```

## The Manual Fallback: Batching With -c

Before the CLI did this, the workaround was deploying subsets of cartridges into the same code version. `-c` takes a comma-separated list of the cartridges to include, and `--activate` goes on the last batch only, because activating earlier would put a half-uploaded version live:

```bash
b2c code deploy --code-version build-1234 -c app_storefront_base,plugin_a,plugin_b
b2c code deploy --code-version build-1234 -c plugin_c,plugin_d --activate
```

The CLI does the same thing internally now. I could not find Salesforce documenting this as a procedure, so I would treat it as a legacy trick for when you cannot upgrade.

## Diff Deploys or Fresh Code Versions

My take, and it is an opinion: deploy into a fresh code version every time.

The platform already plans for that. Every fresh deploy creates a version, and the retention setting decides how many you keep: between 3 and 20 according to the [official code deployment guide](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/b2c-code-deployment.html), with 10 on newly provisioned instances. The oldest are removed asynchronously, never the active or previously active one. On older instances the initial value is 0, which turns the clean-up off, so check yours and delete old versions in the pipeline if needed. The setting sits at the bottom of `Administration > Site Development > Code Deployment`.

{{< img-caption src="code-deployment-manage-versions-retention.png" alt="A screenshot of the Business Manager Manage Code Versions table with Roll Back, Delete, Add, and Code Version Retention." caption="Number of Code Versions is set to 10 on this sandbox. The active version's checkbox is greyed out, so Delete cannot select it." link="code-deployment-manage-versions-retention.png" >}}

Why not diff? sfcc-ci, the older deploy CLI that b2c replaces, had `code:compare`, which reported the difference between your local files and a code version, and `code:deploy:diff`. The latter copied the active version into a new folder and uploaded only the changed files into the copy. The live version stayed untouched, but the result was the old version plus a patch: anything stale in the base carried forward, and the command stopped if the base version had no manifest file.

The [migration guide](https://salesforcecommercecloud.github.io/b2c-developer-tooling/guide/sfcc-ci-migration.html) maps `code:deploy`, `code:activate`, and `code:delete` to b2c commands and lists neither diff command. I found no equivalent in the CLI, so treat it as gone.

A version built in full from source comes out the same on every run, which makes the deploy idempotent: the same result however often you run it. If it fails, delete it and run it again. Nothing active was touched.

Separating the upload from the activation helps too: deploy without `--activate`, run your checks, then activate with `b2c code activate <name>`. Running `--activate` on an already active version changes nothing, and `--reload` forces a cache reload by toggling activation.

## Migrating CI From sfcc-ci

sfcc-ci is deprecated, and `@salesforce/b2c-cli` replaces it. Three changes matter in a pipeline:

1. **Deploy from source, not an archive.** `sfcc-ci code:deploy <archive>` took your ZIP. `b2c code deploy` builds the archive from local cartridge source itself, which is what makes the splitting possible. It also means the archive name no longer decides the code version: pass `-v`/`--code-version` (or set `SFCC_CODE_VERSION`), because without one the upload goes into the active code version.
2. **Authenticate with environment variables.** Set `SFCC_SERVER`, `SFCC_CLIENT_ID`, and `SFCC_CLIENT_SECRET` instead of running `client:auth` first. `--activate` and `--reload` also need the short code and tenant ID (`SFCC_SHORTCODE`, `SFCC_TENANT_ID`). The API client needs the `sfcc.scripts.rw` scope and the tenant scope (`SALESFORCE_COMMERCE_API:<tenant_id>`) for `--activate`, and an entry under `Administration > Organization > WebDAV Client Permissions` if it also does the WebDAV upload. A pipeline that only uploads can skip the API client and use a Business Manager username with a WebDAV access key (`SFCC_USERNAME`, `SFCC_PASSWORD`) instead. If your pipeline still logs in with an Account Manager username and password, [the MFA post](/account-manager-mfa-broke-sfcc-cicd/) explains why that stopped working.
3. **Send staging uploads to the new host with a certificate.** On current Hyperforce staging (Hyperforce being Salesforce's newer cloud infrastructure), a code upload needs an mTLS client certificate, a `.p12` file that proves which client is connecting, on top of your API credentials. It goes to the `staging-<realm>-<customer>.demandware.net` host, because the old `cert.staging` hostname is deactivated, and `--selfsigned` is no longer needed. The GitHub Action takes the certificate through a `certificate-base64` input from v2.2.0, and the [Hyperforce guide](https://salesforcecommercecloud.github.io/b2c-developer-tooling/guide/hyperforce.html) covers the setup. `NODE_OPTIONS=--openssl-legacy-provider` was a workaround for sfcc-ci on the old setup, and I have not tested whether it still matters.

Put together, a minimal pipeline step looks like this. Run it from the repository root, where the CLI looks for your cartridges by default, and keep the values in your CI system's secrets:

```bash
# The CLI needs Node.js 22.19.0 or higher
npm install -g @salesforce/b2c-cli

# Connection and credentials (from CI secrets, never committed)
export SFCC_SERVER="<your-instance-hostname>"
export SFCC_CLIENT_ID="<api-client-id>"
export SFCC_CLIENT_SECRET="<api-client-secret>"
export SFCC_SHORTCODE="<short-code>"
export SFCC_TENANT_ID="<tenant-id>"

# 1. Upload into a fresh code version; large ones are split into parts
b2c code deploy --code-version "build-$BUILD_NUMBER"

# 2. Run your checks here

# 3. Activate only once the whole version is there
b2c code activate "build-$BUILD_NUMBER"
```

`$BUILD_NUMBER` stands for whatever unique run number your CI system provides. On a Hyperforce staging instance, add the client certificate from point 3.

For the history of the tools, [the CLI roundup](/helpful-salesforce-b2c-commerce-cloud-cli-tools/) gives the 2023 picture.

## Back to That 413

So, that log ending in `413 (Payload Too Large)`. On a current b2c CLI with the default 200 MiB parts, your code being big should no longer be the reason: each part stays far below the ceiling I measured. If you still see one, check whether the sandbox is even running, then look hard at what turned a 30 MB code version into a multi-gigabyte one.

What I still cannot tell you is whether the 500 MB figure holds for the Cartridges folder on every environment, or what a stopped sandbox's 413 looks like on the wire. Until Salesforce writes that down, I will keep my parts small and my code versions disposable!
