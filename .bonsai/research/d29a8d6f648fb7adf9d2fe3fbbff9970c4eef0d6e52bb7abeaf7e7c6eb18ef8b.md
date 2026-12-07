---
schema_version: 1
artifact_type: source
source_url: https://developer.salesforce.com/docs/commerce/commerce-solutions/guide/decide-on-cdn.html
source_urls:
  - https://developer.salesforce.com/docs/commerce/commerce-solutions/guide/decide-on-cdn.html
  - https://developer.salesforce.com/docs/commerce/commerce-solutions/guide/decide-on-cdn.md
normalized_url: https://developer.salesforce.com/docs/commerce/commerce-solutions/guide/decide-on-cdn.html
cache_key: d29a8d6f648fb7adf9d2fe3fbbff9970c4eef0d6e52bb7abeaf7e7c6eb18ef8b
topic: 
tags:
  - cdn
  - ecdn
  - third-party
  - mrt
  - option
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-12-07T19:57:00.693Z
validated_at: 2026-12-07T19:57:00.693Z
stale_after: 2027-01-06T19:57:00.693Z
capture_method: route_markdown
extraction_status: extracted
extraction_confidence: high
quality_notes:
  - captured from public Markdown/MDX source: https://developer.salesforce.com/docs/commerce/commerce-solutions/guide/decide-on-cdn.md
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: "79f9473f3cc92f35c2a88ea7d68a472c"
last_modified: Fri, 04 Dec 2026 03:59:26 GMT
content_hash: c5d8ee5f7736f65fba3036a950f39fae428c205c2405e5705956b8987deca35d
token_estimate:
  compressed: 929
  detailed: 1002
status: active
site_module_id: salesforce-developer
docs_engine: 
docs_framework: 
source_doc_url: https://developer.salesforce.com/docs/commerce/commerce-solutions/guide/decide-on-cdn.md
search_provider: 
parent_cache_key: 
section_anchor: 
section_heading_path: 
---

## Summary

Decide which CDN to Use

## Compressed

# Decide which CDN to Use

You have three content delivery network (CDN) options to launch and route traffic to your Progressive Web App (PWA) Kit site:

1. (Recommended) Use the Embedded CDN (eCDN), which is provided by Salesforce B2C Commerce. For more information about routing traffic to Managed Runtime using eCDN, see this [guide]. **eCDN is the recommended option for additional control over security features.**
2. Use the Managed Runtime (MRT) CDN. All new PWA Kit projects use the MRT CDN by default.
3. Use a third-party CDN such as CloudFlare or Akamai.

## CDN Comparison

This table summarizes the key differences between the various CDN options that you can use with your PWA Kit site.

Here are some key points in the table.

- If you have a [hybrid storefront], stack eCDN or a third party CDN to facilitate traffic between your PWA Kit and SFRA sites.
- Using a third party CDN enables more features but requires more complexity, maintenance, and cost.

|  | MRT CDN (default) | eCDN | Third-Party CDN |
| --- | --- | --- | --- |
| Why use it | Use the MRT CDN if:You want low cost to serve, quick time to market, and have limited CDN requirements.You need a CDN when working only with on-demand sandboxes. | Use eCDN if:You want to reduce the complexity of managing multiple systems, which is possible because eCDN is tightly integrated with B2C Commerce.You require additional control of web application firewall (WAF) rules available in eCDN.You need a CDN on only production, development, and staging environments, but not on sandboxes. | Use a third-party CDN if:You have a pre-existing relationship with your CDN vendor of choice, where internal teams are skilled in configuring and managing a CDN.You need additional control of CDN features above and beyond what eCDN or Managed Runtime provides. |
| Use cases for which it's required | Not applicable | eCDN or a third-party CDN is required if either of these use cases applies to your site: a. You have a site that’s built 100% on Composable Storefront with multiple domains served from the same Managed Runtime environment; or b. You have a hybrid storefront with a single domain shared with SFRA. |  |
| Use cases for which it's optional | Not applicable | eCDN or a third-party CDN is optional if you have a site that’s built 100% on Composable Storefront with one domain served from a single Managed Runtime environment. |  |
| Summary of how to set it up | To set up the MRT CDN:Complete the steps under Before You Begin.Under Launching an Environment, complete steps 1, 2, 3, 4, 5 (option 2), 6 (option 3), and 7. | To set up eCDN:Complete the steps under Before You Begin.Under Launching an Environment, complete steps 1, 2, 5 (option 1), 6 (option 2), and 7. | To set up a third-party CDN:Configure an External CDN or Third-Party Proxy.Use your chosen third-party CDN to ensure that URLs are constructed to point to the correct CDN domain and not the MRT domain. Add a dynamic header to incoming requests. To do so, in your third-party CDN, ensure that an x-forwarded-host header exists in requests sent to the MRT origin. Check your CDN vendor documentation for adding a dynamic header to incoming requests.Identify the remote IP of each shopper. See Deriving Remote End-User/Client IP Address.Follow best practices for bot protection. See Implementation Best Practices and Bot Mitigation Best Practices for Flash Sales.Configure TLS certificates. Check your CDN vendor documentation for more information.Complete the steps under Before You Begin.Under Launching an Environment, complete steps 1, 2, 5 (option 1), 6 (option 1), and 7. |

## See Also

- [Pre-Build and Go-Live Best Practices Checklist]
- [Launch Your Storefront]

## Detailed

# Decide which CDN to Use

You have three content delivery network (CDN) options to launch and route traffic to your Progressive Web App (PWA) Kit site:

1. (Recommended) Use the Embedded CDN (eCDN), which is provided by Salesforce B2C Commerce. For more information about routing traffic to Managed Runtime using eCDN, see this [guide](https://developer.salesforce.com/docs/commerce/commerce-api/guide/ecdn-rules-for-phased-headless-rollout.md). **eCDN is the recommended option for additional control over security features.**
2. Use the Managed Runtime (MRT) CDN. All new PWA Kit projects use the MRT CDN by default.
3. Use a third-party CDN such as CloudFlare or Akamai.

## CDN Comparison

This table summarizes the key differences between the various CDN options that you can use with your PWA Kit site.

Here are some key points in the table.

- If you have a [hybrid storefront](/docs/commerce/b2c-commerce/guide/hybrid-implementation.md), stack eCDN or a third party CDN to facilitate traffic between your PWA Kit and SFRA sites.
- Using a third party CDN enables more features but requires more complexity, maintenance, and cost.



|  | MRT CDN (default) | eCDN | Third-Party CDN |
| --- | --- | --- | --- |
| Why use it | Use the MRT CDN if:You want low cost to serve, quick time to market, and have limited CDN requirements.You need a CDN when working only with on-demand sandboxes. | Use eCDN if:You want to reduce the complexity of managing multiple systems, which is possible because eCDN is tightly integrated with B2C Commerce.You require additional control of web application firewall (WAF) rules available in eCDN.You need a CDN on only production, development, and staging environments, but not on sandboxes. | Use a third-party CDN if:You have a pre-existing relationship with your CDN vendor of choice, where internal teams are skilled in configuring and managing a CDN.You need additional control of CDN features above and beyond what eCDN or Managed Runtime provides. |
| Use cases for which it's required | Not applicable | eCDN or a third-party CDN is required if either of these use cases applies to your site: a. You have a site that’s built 100% on Composable Storefront with multiple domains served from the same Managed Runtime environment; or b. You have a hybrid storefront with a single domain shared with SFRA. |  |
| Use cases for which it's optional | Not applicable | eCDN or a third-party CDN is optional if you have a site that’s built 100% on Composable Storefront with one domain served from a single Managed Runtime environment. |  |
| Summary of how to set it up | To set up the MRT CDN:Complete the steps under Before You Begin.Under Launching an Environment, complete steps 1, 2, 3, 4, 5 (option 2), 6 (option 3), and 7. | To set up eCDN:Complete the steps under Before You Begin.Under Launching an Environment, complete steps 1, 2, 5 (option 1), 6 (option 2), and 7. | To set up a third-party CDN:Configure an External CDN or Third-Party Proxy.Use your chosen third-party CDN to ensure that URLs are constructed to point to the correct CDN domain and not the MRT domain. Add a dynamic header to incoming requests. To do so, in your third-party CDN, ensure that an x-forwarded-host header exists in requests sent to the MRT origin. Check your CDN vendor documentation for adding a dynamic header to incoming requests.Identify the remote IP of each shopper. See Deriving Remote End-User/Client IP Address.Follow best practices for bot protection. See Implementation Best Practices and Bot Mitigation Best Practices for Flash Sales.Configure TLS certificates. Check your CDN vendor documentation for more information.Complete the steps under Before You Begin.Under Launching an Environment, complete steps 1, 2, 5 (option 1), 6 (option 1), and 7. |



## See Also

- [Pre-Build and Go-Live Best Practices Checklist](/docs/commerce/b2c-commerce/guide/pwa-best-practices.md)
- [Launch Your Storefront](/docs/commerce/b2c-commerce/guide/launching-your-storefront.md)

## Provenance

Fetched from https://developer.salesforce.com/docs/commerce/commerce-solutions/guide/decide-on-cdn.html on 2026-12-07T19:57:00.693Z