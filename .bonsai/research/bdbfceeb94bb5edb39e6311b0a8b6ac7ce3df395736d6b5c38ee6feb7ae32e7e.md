---
schema_version: 1
artifact_type: section
source_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html#extension-points
source_urls:
  - https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html#extension-points
normalized_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html
cache_key: bdbfceeb94bb5edb39e6311b0a8b6ac7ce3df395736d6b5c38ee6feb7ae32e7e
topic: 
tags:
  - app
  - string
  - commerce
  - storefront
  - entry
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-12-01T07:11:59.502Z
validated_at: 2026-12-01T07:11:59.502Z
stale_after: 2026-12-31T07:11:59.502Z
capture_method: route_markdown
extraction_status: extracted
extraction_confidence: high
quality_notes:
  - captured from public Markdown/MDX source: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.md
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: "4ca6a4ad246c419e343510f6b09f2403"
last_modified: Tue, 01 Dec 2026 01:45:44 GMT
content_hash: 30c82bf2106b4c1b02a02ad8b5213f0decc074d55cd01231c1655993659a94c3
token_estimate:
  compressed: 157
  detailed: 157
status: active
site_module_id: salesforce-developer
docs_engine: 
docs_framework: 
source_doc_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.md
search_provider: 
parent_cache_key: 4b3223c2fe8ac8a1db60e9a0899dcb3eb533c365ed4b7612c792b278e68dd617
section_anchor: extension-points
section_heading_path: Reference > Known Limitations > Extension points
---

## Summary

Reference > Known Limitations > Extension points

## Compressed

### Extension points

- Only **Tax** extension points (`sfcc.app.tax.calculate`, `sfcc.app.tax.commit`, `sfcc.app.tax.cancel`) are live in the initial release. Shipping, Fraud, and other adapter interface extension points arrive in the second half of 2026.
- Only one Commerce App can be the active provider for a given domain per site. Installing a second tax app on the same site overwrites the first.
- Legacy hooks (`dw.order.calculateTax`) and Commerce App extension points are mutually exclusive per site. When `TaxAppHooksEnabled` is active, the platform calls the registered Commerce App hook instead of the legacy hook.

## Detailed

### Extension points

- Only **Tax** extension points (`sfcc.app.tax.calculate`, `sfcc.app.tax.commit`, `sfcc.app.tax.cancel`) are live in the initial release. Shipping, Fraud, and other adapter interface extension points arrive in the second half of 2026.
- Only one Commerce App can be the active provider for a given domain per site. Installing a second tax app on the same site overwrites the first.
- Legacy hooks (`dw.order.calculateTax`) and Commerce App extension points are mutually exclusive per site. When `TaxAppHooksEnabled` is active, the platform calls the registered Commerce App hook instead of the legacy hook.

## Provenance

Section "Reference > Known Limitations > Extension points" of https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html (parent 4b3223c2fe8ac8a1db60e9a0899dcb3eb533c365ed4b7612c792b278e68dd617)