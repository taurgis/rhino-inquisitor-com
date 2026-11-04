---
schema_version: 1
artifact_type: source
source_url: https://sfcclearning.com/infocenter/OCAPI/current/data/Documents/VariationGroup.php
source_urls:
  - https://sfcclearning.com/infocenter/OCAPI/current/data/Documents/VariationGroup.php
normalized_url: https://sfcclearning.com/infocenter/OCAPI/current/data/Documents/VariationGroup.php
cache_key: 0d6d1dbfbb3bef6f5a769338ab21a0cb0a49933be7b94bcac7ac05ab8bc6cf91
topic: 
tags:
  - variation
  - group
  - price
  - string
  - infocenter
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-11-04T08:20:28.048Z
validated_at: 2026-11-04T08:20:28.048Z
stale_after: 2026-12-04T08:20:28.048Z
capture_method: static_fetch
extraction_status: extracted
extraction_confidence: medium
quality_notes:
  - readability extracted main article
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: 
last_modified: 
content_hash: 4039f073713e24fe686ac54129dfb72d2a627e2f2a87f131a27f8d02b4ee3ff2
token_estimate:
  compressed: 216
  detailed: 298
status: active
site_module_id: 
docs_engine: 
docs_framework: 
source_doc_url: 
search_provider: 
parent_cache_key: 
section_anchor: 
section_heading_path: 
---

## Summary

VariationGroup document (Data API 23.2) | Infocenter

## Compressed

Document representing a variation group.

| Property | Type | Constraints | Description |
| --- | --- | --- | --- |
| link | String |  | The URL addressing the product. |
| orderable | Boolean |  | A flag indicating whether the variation group is orderable. |
| price | Decimal |  | The sales price of the variation group. |
| price_per_unit | Decimal |  | The sales price per unit of the variation group. |
| product_id | String | maxLength=100, minLength=1 | The id (SKU) of the variation group. |
| variation_values | Map[String, String] |  | The actual variation attribute id - value pairs. |

**Infocenter Retirement:** On June 30, 2023, the Infocenter was retired, and documentation currently hosted on the Infocenter will be published to [Salesforce Help], [Commerce Cloud Developer Center], and [Salesforce B2C Commerce Developer Documentation Resources].

## Detailed

Document representing a variation group.

| Property | Type | Constraints | Description |
| --- | --- | --- | --- |
| link | String |  | The URL addressing the product. |
| orderable | Boolean |  | A flag indicating whether the variation group is orderable. |
| price | Decimal |  | The sales price of the variation group. |
| price_per_unit | Decimal |  | The sales price per unit of the variation group. |
| product_id | String | maxLength=100, minLength=1 | The id (SKU) of the variation group. |
| variation_values | Map[String, String] |  | The actual variation attribute id - value pairs. |

**Infocenter Retirement:** On June 30, 2023, the Infocenter was retired, and documentation currently hosted on the Infocenter will be published to [Salesforce Help](https://help.salesforce.com/s/articleView?id=cc.b2c_getting_started.htm), [Commerce Cloud Developer Center](https://developer.salesforce.com/docs/commerce/b2c-commerce/overview), and [Salesforce B2C Commerce Developer Documentation Resources](https://salesforcecommercecloud.github.io/b2c-dev-doc). For more information, see the [release note](https://help.salesforce.com/s/articleView?id=sf.rn_infocenter_retirement.htm&type=5).

## Provenance

Fetched from https://sfcclearning.com/infocenter/OCAPI/current/data/Documents/VariationGroup.php on 2026-11-04T08:20:28.048Z