---
title: "B2C Commerce 27.1: Fraud Constants, Stock, and Replication"
description: >-
  Covers B2C Commerce 27.1's breaking fraud constant rename, availability boost and bury, code replication job step, Business Manager changes, and dates.
date: "2026-12-12T08:00:00.000Z"
lastmod: "2026-12-12T10:00:00.000Z"
url: /b2c-commerce-cloud-27-1-release/
draft: false
heroImage: b2c-commerce-cloud-27-1-release-hero.jpg
heroImageAlt: >-
  A rhino developer holding a renamed fraud-decision label beside a stockroom shelf and a calendar with four rollout dates
categories:
  - Release Notes
  - Salesforce Commerce Cloud
  - Technical
tags:
  - sfcc
  - release notes
  - "27.1"
author: "Thomas Theunen"
takeaways:
  - "Warns that 27.1 removes the PaymentTransaction fraud decision constants GUARANTEED and NOT_GUARANTEED with no alias, which breaks afterPayment hooks in fraud apps"
  - "Explains the headline 27.1 features: availability boost and bury, the ExecuteCodeReplication job step, richer card transaction details, and job history in Replace mode"
  - "Reports what a 27.1 sandbox actually shows in Business Manager, including the switches and settings the sandbox build doesn't show yet"
---

The most important line in the 27.1 release notes isn't in the one-line summaries on the list. It sits in a note inside the fraud and payment article, and it says that two constants on `PaymentTransaction` were renamed with no alias, so any `afterPayment` hook that still uses the old names breaks the moment you move to 27.1. Almost everything else in this release is an addition. This one is a removal, and the only other one, the legacy A/B Tests and Campaigns pages, comes with a date.

Your deadline for that rename is the day your POD (point of delivery, the Salesforce cluster your instances run on) takes the build, so the calendar comes first. The release is part of the Salesforce Winter '27 release, and its B2C window runs from December 8, 2026 to January 21, 2027. As I write this (December 12), 27.1 is in Preview, and the Preview Update lands on December 17. No production instance has it yet.

If you want the previous instalments first, [26.9](/b2c-commerce-cloud-26-9-release/) covers the SLAS enforcement deadlines and [26.8](/b2c-commerce-cloud-26-8-release/) the Managed Runtime ones.

## The Rollout Calendar

Preview is for sandboxes and on-demand sandboxes, so you can test custom code against the new build. The Preview Update on December 17 delivers the fixes needed before general availability (GA), and that same build goes to production in four waves. Salesforce's rule of thumb is about two weeks from preview to production, but for 27.1 the first wave lands four weeks after Preview and the last one more than six weeks after:

- **Phase 0, Australia:** January 5, 2027 (Tuesday)
- **Phase 1, Japan and India:** January 7, 2027 (Thursday)
- **Phase 2, EMEA:** January 14, 2027 (Thursday)
- **Phase 3, AMER:** January 21, 2027 (Thursday)

Production releases run between 2:00 AM and 7:00 AM local POD time, and Salesforce says the dates are subject to change, with deployment typically landing within one to two weeks of the published date. Account Manager and SLAS follow their own deployment schedules, so don't assume one calendar covers all three.

One practical note: starting with 26.3, the B2C release notes live inside the main Salesforce Release Notes. The old B2C release notes index still lists 26.3 as its newest entry, so a search that starts there can leave you thinking nothing has shipped since. It has.

## The Fraud Constant Rename

**Have the rename from `POST_AUTH_FRAUD_DECISION_GUARANTEED` to `POST_AUTH_FRAUD_DECISION_APPROVED`, and from `POST_AUTH_FRAUD_DECISION_NOT_GUARANTEED` to `POST_AUTH_FRAUD_DECISION_DECLINED`, ready for the day you move to 27.1.**

Does this touch you at all? These constants belong to the payment and fraud Commerce Apps hooks, which are still beta. If your fraud screening runs through a classic LINK cartridge that never references `PaymentTransaction.POST_AUTH_FRAUD_DECISION_*`, the rename passes you by. If you run a fraud Commerce App, or any code that sets those decisions, read on.

The old constants were removed without an alias, and the release note is explicit that an `afterPayment` hook breaks unless the fraud app is updated first. The check is a text search across your cartridges and any fraud app code. Fraud integrations tend to be code that nobody reopens once it has shipped, so run it even when you're sure:

```bash
git grep -nE "POST_AUTH_FRAUD_DECISION_(NOT_)?GUARANTEED|'(NOT_)?GUARANTEED'"
```

The second half of the pattern catches a decision someone hard-coded as a string.

I checked the renamed constants against the Script API reference bundled with the B2C tooling, and it lists `POST_AUTH_FRAUD_DECISION_APPROVED`, `_DECLINED`, `_NOT_REVIEWED`, `_PENDING` and `_REVIEW`, with no `_GUARANTEED` variants. The 27.1 sandbox agrees. In the script debugger those five resolve to the strings `APPROVED`, `DECLINED`, `NOT_REVIEWED`, `PENDING` and `REVIEW`, and reading either old name throws `Java class "dw.order.PaymentTransaction" has no public instance field or method named "POST_AUTH_FRAUD_DECISION_GUARANTEED"`. At least it fails loudly: you get an exception, not a quiet `undefined`. That's a constant lookup, not a full payment, so still run your own `afterPayment` flow on a Preview sandbox. The Fraud Commerce Apps developer guide also still used the old names in its examples when I checked, so don't copy from it without renaming.

```mermaid
flowchart TD
    Start["Moving to 27.1"] --> Q1{"Do you run a fraud or payment app?"}
    Q1 -- No --> A1["No action for the rename"]
    Q1 -- Yes --> Q2{"Does any code reference\nPOST_AUTH_FRAUD_DECISION_GUARANTEED\nor _NOT_GUARANTEED?"}
    Q2 -- No --> A2["Safe, but test afterPayment on Preview"]
    Q2 -- Yes --> A3["Prepare the rename to _APPROVED / _DECLINED\nand ship it when your POD gets 27.1"]
```

The same section of the release notes brings some good news:

- **A new `afterOrderFailed` notification** (`sfcc.app.fraud.afterOrderFailed` in a fraud app, `dw.order.afterOrderFailed` in merchant code). It is asynchronous and best-effort, it isn't retried, and its return value is ignored. The merchant hook runs after the fraud app hook. Treat it as a signal, not a guarantee.
- **A longer default timeout.** Pre-auth and post-auth fraud hooks now default to 2 seconds instead of 1, which gives a slow fraud provider more room before the hook gives up.
- **`Order.getBasketId()`**, which returns null for imported orders.
- **Richer `SalesforceCardTransactionDetails`:** `reasonCode` (20 `REASON_CODE_*` constants), `threeDSFlow` for 3-D Secure (frictionless, challenge, or decoupled), `gatewayFraudDecision` (approved, declined, or review), Strong Customer Authentication (SCA) exemption fields, and expanded address verification (AVS) codes with helper methods.

Those new properties are null until the payment adapter fills them in. The Salesforce Payments adapters for Adyen and Stripe start populating them in 27.1, but a third-party adapter populates them on its own schedule, so ask your vendor. The payment and fraud Commerce Apps hooks are also still beta.

## Stock-Aware Merchandising

Availability boost and bury lets merchandising rules target stock signals, so out-of-stock and low-stock products move down search results and well-stocked ones move up. Don't confuse it with the older **Availability Settings** block under Search > Search Preferences ("Show Orderable Products Only", "Availability Low Ranking Threshold"). Those are the long-standing ranking controls, and the new rule attributes sit alongside them.

The attributes you can target are ATS (available to sell), Availability, Orderable, SKU Coverage, and Time to Out of Stock. A variation master counts as orderable when at least one of its variants is orderable, which is the behaviour you'd hope for and the one you'd otherwise end up testing by hand.

The documented setup, per the [27.1 release note](https://help.salesforce.com/s/articleView?id=release-notes.rn_b2c_availability_boost_bury.htm&language=en_US&type=5), has several steps:

1. Turn on the feature switches **Enable Boost and Bury for Search** and **Enable Availability for Boost and Bury**.
2. Add the attributes under Visual Merchandising, in the Preferences view on the Rule Attributes tab.
3. Rebuild the Availability index. Rules can only use the attributes after you do.
4. Use the attributes in your rules, with a factor between 1 and 100.
5. For bulk loading, use Search > Import & Export and define each availability attribute in the import file as a boostable attribute with the `ProductAvailability` object type.

Most of that path matches the notes on a 27.1 sandbox (build 27.1.0.166). Merchant Tools > Products and Catalogs > Visual Merchandising has a **Preferences** button, which opens tabs for Rule Attributes, All Rules, and Product Card Display. The Rule Attributes tab starts with "No boostable attributes configured." and an **Add Attribute** button.

{{< img-caption src="visual-merchandising-rule-attributes-auto-saved.png" alt="A screenshot of the Visual Merchandising Preferences view on the empty Rule Attributes tab with an Add Attribute link." caption="The auto-save notice sits beside the Preferences title, and Add Attribute is the only action on the tab." link="visual-merchandising-rule-attributes-auto-saved.png" >}}

Watch out for the banner on that view: "All changes are auto-saved". The docs tell you to save your changes, but the tab has no Apply button, so adding an attribute changes the configuration the moment you click it.

Under Merchant Tools > Search > Search Indexes, the **Availability Index** sits in a separate "Shared Index Type" table with a **Rebuild** button. On a sandbox, scheduled index jobs don't run, so you trigger the rebuild yourself.

The first step is where the sandbox disagrees with the notes. Neither feature switch appears under Administration > Global Preferences > Feature Switches; the only "boost" there is the older **Enable Synonym Original Term Boost**. And yet the rest of the path works without them. **Add Attribute** opens a Select Attributes picker that lists ATS, Availability, Orderable, SKU Coverage, and Time to Out of Stock under the object type `ProductAvailability`, and the **New Rule** editor on All Rules has a Boost action, a value field limited to 1 to 100, and an **Apply Rule** button. I didn't add an attribute or save a rule, so I can't tell you whether ranking actually changes without the switches. Help says the related **Enable Active Data for Boost and Bury** switch is rolled out to realms in phases and to contact Salesforce when it isn't visible, so the switches may be support-enabled. If you plan to test this in the Preview window, ask support about them early.

## Code Replication Without Clicking

The new **ExecuteCodeReplication** job step takes a `ReplicationConfiguration` JSON parameter. It supports four operations: `transfer`, `activation`, `transfer_and_activation`, and `undo`. For transfers you either pick the active code version or name one in `code_version`, and you leave it out for `activation` and `undo`. The target is a production or development instance. You run it on a staging instance, and invalid JSON fails the step with an error in the job log.

If your release process currently has someone opening Administration > Replication > Code Replication on release night, this is the part that gets scripted. It isn't the first route: the `ExecutePreconfiguredCodeReplicationProcess` and `UndoPreconfiguredCodeReplicationProcess` job steps already run a process you created in Business Manager beforehand, with its activation set to Job Step. What 27.1 adds is skipping that pre-created process and describing the whole run in JSON.

On the sandbox, that page is titled **Code Replication Processes**, and its Activation filter offers All, Manual, Automatic, and Job Step. In the job step picker, **ExecuteCodeReplication** sits next to the two older steps, organisation scope only, with one required `ReplicationConfiguration` parameter of type JSON and status codes such as `NO_STAGING_INSTANCE` and `ERROR_REPLICATION_IN_PROGRESS`. The release note says the new step needs no process created in Business Manager, so I can't tell you whether its runs appear in that list. A sandbox has no valid target system, so the create function is disabled and I couldn't run the job step. The `ReplicationConfiguration` schema beyond what the release note describes needs checking against the developer docs before you build on it.

Related and smaller: importing a custom job in Replace mode now keeps the existing job history when the job ID already exists. Only Delete mode removes it. Successful runs are still purged after 5 days and failed runs after 25.

## Business Manager, Still Redesigning Itself

The Business Manager list in 27.1 is long, and a single sandbox only proves part of it.

- **Customisable navigation.** It's delivered through custom BM apps. On my sandbox there's no Manage Navigation button in the stock Administration or Merchant Tools navigation. The App Launcher (the waffle button, also Ctrl+K or Cmd+K) has a "BM Apps" group with Administration, Merchant Tools, and **New Custom App**. The release note says to select **Manage Navigation** in the left navigation to enter edit mode, where you create sections and move several modules between them at once. [Help](https://help.salesforce.com/s/articleView?id=cc.b2c_manage_sections_and_modules_in_business_manager_app.htm&type=5) describes the same in a custom app, and says the changes apply only to your own user account and can't be made inside the stock Merchant Tools or Administration apps.
- **Email alerts.** These live at Administration > Operations > Notification Settings, with Settings, Slack, and Email tabs. You create an email channel on the Email tab with **Add Email Channel**, then assign it to events on the Settings tab. On my sandbox there were no email channels and no Slack workspaces yet.
- **Time zone labels.** The header and the Instance Time Zone page now show the GMT offset and the abbreviation. Mine reads "(EST GMT-05:00)", while the release note writes its example as "GMT-06:00 (MST)".
- **Colour themes by instance type.** I found no setting for this, and the release note says none is needed: sandbox is light blue, development light green, staging light grey, and production light red. My sandbox shows a "Sandbox" badge, a page title that starts with "Sandbox", and the light blue background. I can't compare it against staging or production from here.
- **Faster page loads for users with many roles.** Not something one session can measure.

{{< img-caption src="notification-settings-email-channels.png" alt="A screenshot of the Notification Settings Email tab showing the Email Channels section and the Add Email Channel button." caption="The menu item reads Notification Settings, but the page breadcrumb calls it Notifications." link="notification-settings-email-channels.png" >}}

The Operations menu still lists Jobs and Job History alongside "Jobs (Deprecated)" and "Job History (Deprecated)". Nobody will be surprised that Business Manager is carrying two generations of the same menu at once.

## Retirements and Missing Pieces

**The legacy A/B Tests and Campaigns pages in Business Manager retire on March 1, 2027.** Existing data is available on the redesigned pages afterwards, and you can't switch back to the legacy version of either page. I couldn't find an in-product banner for this. Help says the redesigned pages have been the default since 26.7 and documents two feature switches for falling back to the legacy screens, **Enable New A/B Tests Screen** and **Enable New Campaigns Screen**. My 27.1 sandbox doesn't match that. Feature Switches lists neither switch (I checked twice), neither page has a toggle between views, and while Campaigns opens a redesigned single-page list, A/B Tests still opens the classic "A/B Testing Dashboard". Confirm which screen your users are on before you plan a training session around the retirement.

Two more 27.1 items I couldn't see on the sandbox:

- **Store URLs in the XML sitemap.** The notes say they can be included from the Sitemaps settings page, with change frequency, priority, and separate-file options. Under Merchant Tools > SEO & Discoverability > Sitemaps, the Settings tab's "Includes & Updates" table has rows for Products, Product Images, Categories, Content, Folder, Pipelines, and Custom Sitemaps. There is no Stores row, even though the site has 15 stores and all of them have store locator enabled. Help says to contact Salesforce Support if you don't see it.
- **Shopper Profile Sync.** It creates a person account in near real time at SFRA registration, and more shopper attribute types map to person account fields (Currency, Date, DateTime, Email, Percent, Phone, Picklist, Time, URL). Help puts the setup under Administration > Global Preferences > Salesforce Connection, which on my sandbox only offers a **Connect** button because it isn't linked to a Salesforce org. The Cross Cloud page next to it just says to contact Support. So I couldn't reach any settings. Help's configure page also still says real-time creation isn't supported on SFRA, which contradicts the release note, so test it before you rely on it.

One developer item sits outside the official list. The [B2C developer tooling docs](https://salesforcecommercecloud.github.io/b2c-developer-tooling/cli/logs.html) say the Logs API releases in B2C Commerce 27.1: it searches an instance's application logs on the server, up to 15 days back, and the `b2c` CLI can already use it behind `SFCC_LOGS_API=1`. It needs an API client, which my sandbox doesn't have, so I couldn't try it.

One claim you may see elsewhere: that 27.1 ships a Storefront Next React storefront template. The official 27.1 list doesn't mention one. The Winter '27 Commerce page lists its Storefront Next news, such as the Contentful integration, as added in November 2026, and its Content Block Editor and Page Designer page list as added in December. If Page Designer is where your team lives, [the Storefront Next and Page Designer troubleshooting guide](/storefront-next-page-designer-troubleshooting-guide/) is the more useful read.

## What Actually Needs a Ticket

Three tickets, in this order:

1. **Grep for the old fraud constants this week,** with the `git grep` from the fraud section. If anything matches, the fix has to be ready before your POD takes 27.1. On the published schedule that is January 5 at the earliest (Australia) and January 21 for AMER, and Salesforce says deployment typically lands within one to two weeks of those dates. Don't deploy the rename early, though. The constants table in the Fraud Commerce Apps guide, still written for the current production build, lists only the `_GUARANTEED` names, so the new names most likely don't exist there yet, and a renamed hook would throw on 26.x exactly the way the old names throw on 27.1. Either ship the change right after your POD takes 27.1, or test the lookup on both builds before relying on it.
2. **Test `afterPayment` and your fraud hooks on a Preview sandbox,** and recheck any service timeout you set to fit inside the old 1 second budget. While you're in there, check that the hook is idempotent: the Fraud Commerce Apps guide warns that a payment webhook and a shopper `PATCH` can both reach `afterPayment` for the same order, and tells you to use `orderNo` as the idempotency key. On my sandbox, **Enable Salesforce Commerce API Hook Execution** is on the Feature Switches page (and off), but there's no fraud orchestration switch, so that part may need a ticket of its own.
3. **Put March 1, 2027 on the calendar** for the A/B Tests and Campaigns retirement. Salesforce says no configuration is necessary, so this is a heads-up for whoever runs those pages rather than a build task.

Everything else is optional. Code replication as a job step is worth a staging experiment, and the stock-aware rules are worth a conversation with merchandising once you know whether they work in your environment without the switches.
