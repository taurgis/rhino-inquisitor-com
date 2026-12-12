---
schema_version: 1
artifact_type: section
source_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/fraud.html#testing-your-app
source_urls:
  - https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/fraud.html#testing-your-app
normalized_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/fraud.html
cache_key: fa8fd5f37a76f0abe7fce6ebadc960cc35bd2fbc9e32a96d0300a868a94bdb80
topic: 
tags:
  - order
  - app
  - decision
  - payment
  - commerce
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-12-12T07:36:02.518Z
validated_at: 2026-12-12T07:36:02.518Z
stale_after: 2027-01-11T07:36:02.518Z
capture_method: route_markdown
extraction_status: extracted
extraction_confidence: high
quality_notes:
  - captured from public Markdown/MDX source: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/fraud.md
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: "7b1fc612cc2d962977018fd0a11faed8"
last_modified: Fri, 11 Dec 2026 01:26:15 GMT
content_hash: 8a719e3af3a383b3f1afb1da41adaedc486e4905fc225d86495592998eea556a
token_estimate:
  compressed: 209
  detailed: 289
status: active
site_module_id: salesforce-developer
docs_engine: 
docs_framework: 
source_doc_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/fraud.md
search_provider: 
parent_cache_key: a0d6dcec2471a5ae217f660bd72aff51a1593dcd9500e4b5e9de1869cfc2ee67
section_anchor: testing-your-app
section_heading_path: Fraud Commerce Apps (Beta) > Testing Your App
---

## Summary

Fraud Commerce Apps (Beta) > Testing Your App

## Compressed

## Testing Your App

Install your app on a sandbox with the [prerequisites] met.

- **Pre-auth outcomes:** approve, challenge, and decline.
- **Vendor down:** fail closed, and fail open if you offer it.
- **Async outcomes:** approval and rejection.
- **Duplicate callback:** a repeated callback, and a callback that arrives before `afterPayment` returns.
- **Order auto-failed:** the order fails while a decision is pending.

Decisions appear on the order's payment transactions and in the order export.

**Testing without a payment app.** `beforePayment` runs on every order creation, so you can test it on any sandbox checkout. `afterPayment` runs only inside `attemptOrderTransition`, which a payment app calls.

See [Testing and Validation] for installation, uninstallation, and storefront checks that apply to every Commerce App.

## Detailed

## Testing Your App

Install your app on a sandbox with the [prerequisites](#prerequisites) met. Cover at least these scenarios:

- **Pre-auth outcomes:** approve, challenge, and decline.
- **Vendor down:** fail closed, and fail open if you offer it.
- **Async outcomes:** approval and rejection.
- **Duplicate callback:** a repeated callback, and a callback that arrives before `afterPayment` returns.
- **Order auto-failed:** the order fails while a decision is pending.

Decisions appear on the order's payment transactions and in the order export.

**Testing without a payment app.** `beforePayment` runs on every order creation, so you can test it on any sandbox checkout. `afterPayment` runs only inside `attemptOrderTransition`, which a payment app calls. Without a payment app installed, call it from a test script: set each instrument's transaction to `STATUS_AUTHORIZED` with amounts that cover the order total, and then call `OrderMgr.attemptOrderTransition(order)`.

See [Testing and Validation](/docs/commerce/b2c-commerce/guide/testing-validation.md) for installation, uninstallation, and storefront checks that apply to every Commerce App.

## Provenance

Section "Fraud Commerce Apps (Beta) > Testing Your App" of https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/fraud.html (parent a0d6dcec2471a5ae217f660bd72aff51a1593dcd9500e4b5e9de1869cfc2ee67)