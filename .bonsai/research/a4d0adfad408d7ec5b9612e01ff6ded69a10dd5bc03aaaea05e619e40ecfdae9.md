---
schema_version: 1
artifact_type: section
source_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.catalog.Product.html#gettaxclassid
source_urls:
  - https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.catalog.Product.html#gettaxclassid
normalized_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.catalog.Product.html
cache_key: a4d0adfad408d7ec5b9612e01ff6ded69a10dd5bc03aaaea05e619e40ecfdae9
topic: 
tags:
  - product
  - commerce
  - b2c-commerce
  - b2c-script-api
  - docs
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-11-04T07:17:52.615Z
validated_at: 2026-11-04T07:17:52.615Z
stale_after: 2026-12-04T07:17:52.615Z
capture_method: route_markdown
extraction_status: extracted
extraction_confidence: high
quality_notes:
  - captured from public Markdown/MDX source: https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.catalog.Product.md
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: "a5f5f8b41edf84a60f944d759d12f455"
last_modified: Wed, 04 Nov 2026 01:12:42 GMT
content_hash: d1d1b38c43c56127612deadfc2790a5c036ec3cff76350c8d6f24c2fc93f22ee
token_estimate:
  compressed: 126
  detailed: 145
status: active
site_module_id: salesforce-developer
docs_engine: 
docs_framework: 
source_doc_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.catalog.Product.md
search_provider: 
parent_cache_key: a988dbe3d3cd732c38faefaa55b19ee1685f58f289ec3a1dd2a4a226b0b032d9
section_anchor: gettaxclassid
section_heading_path: Class Product > Method Details > getTaxClassID()
---

## Summary

Class Product > Method Details > getTaxClassID()

## Compressed

### getTaxClassID()

- getTaxClassID(): [String]
  - : Returns the ID of the product's tax class, by resolving
    the Global Preference setting selected. If the Localized
    Tax Class setting under Global Preferences -> Products is
    selected, the localizedTaxClassID attribute value will be
    returned, else the legacy taxClassID attribute value will
    be returned.

    **Returns:**

    - the ID of the product's tax class depending on the Global Preference setting selected for Products.

***

## Detailed

### getTaxClassID()

- getTaxClassID(): [String](/docs/commerce/b2c-commerce/references/b2c-script-api/TopLevel.String.md)
  - : Returns the ID of the product's tax class, by resolving
    the Global Preference setting selected. If the Localized
    Tax Class setting under Global Preferences -> Products is
    selected, the localizedTaxClassID attribute value will be
    returned, else the legacy taxClassID attribute value will
    be returned.

    **Returns:**

    - the ID of the product's tax class depending on the Global Preference setting selected for Products.

***

## Provenance

Section "Class Product > Method Details > getTaxClassID()" of https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.catalog.Product.html (parent a988dbe3d3cd732c38faefaa55b19ee1685f58f289ec3a1dd2a4a226b0b032d9)