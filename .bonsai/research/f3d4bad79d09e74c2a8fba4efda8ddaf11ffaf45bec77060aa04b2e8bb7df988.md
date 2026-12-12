---
schema_version: 1
artifact_type: section
source_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.Order.html#invoiceno
source_urls:
  - https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.Order.html#invoiceno
normalized_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.Order.html
cache_key: f3d4bad79d09e74c2a8fba4efda8ddaf11ffaf45bec77060aa04b2e8bb7df988
topic: 
tags:
  - commerce
  - b2c-commerce
  - b2c-script-api
  - docs
  - references
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-12-12T07:36:33.747Z
validated_at: 2026-12-12T07:36:33.747Z
stale_after: 2027-01-11T07:36:33.747Z
capture_method: route_markdown
extraction_status: extracted
extraction_confidence: high
quality_notes:
  - captured from public Markdown/MDX source: https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.Order.md
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: "74e79cc61dd6f6c2ebd96b48b22d86ae"
last_modified: Fri, 11 Dec 2026 01:26:18 GMT
content_hash: 54518596d2fb558de7a00a826d8be5f2302ebb6d5fc669b816470100555d2d59
token_estimate:
  compressed: 78
  detailed: 143
status: active
site_module_id: salesforce-developer
docs_engine: 
docs_framework: 
source_doc_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.Order.md
search_provider: 
parent_cache_key: 91f1a225c141e3938aecfc7a1a100181de1519f086ad960b387b6d6ca543e7d6
section_anchor: invoiceno
section_heading_path: Class Order > Property Details > invoiceNo
---

## Summary

Class Order > Property Details > invoiceNo

## Compressed

### invoiceNo

- invoiceNo: [String]
  - : Returns the invoice number for this Order.

    When an order is placed (e.g. with [OrderMgr.placeOrder(Order)]) invoice number will be filled
    using a sequence. Before order was placed `null` will be returned unless it was set with
    [setInvoiceNo(String)].

***

## Detailed

### invoiceNo

- invoiceNo: [String](/docs/commerce/b2c-commerce/references/b2c-script-api/TopLevel.String.md)
  - : Returns the invoice number for this Order.

    When an order is placed (e.g. with [OrderMgr.placeOrder(Order)](/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.OrderMgr.md#placeorderorder)) invoice number will be filled
    using a sequence. Before order was placed `null` will be returned unless it was set with
    [setInvoiceNo(String)](/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.Order.md#setinvoicenostring).

***

## Provenance

Section "Class Order > Property Details > invoiceNo" of https://developer.salesforce.com/docs/commerce/b2c-commerce/references/b2c-script-api/dw.order.Order.html (parent 91f1a225c141e3938aecfc7a1a100181de1519f086ad960b387b6d6ca543e7d6)