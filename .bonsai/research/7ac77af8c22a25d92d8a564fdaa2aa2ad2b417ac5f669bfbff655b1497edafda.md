---
schema_version: 1
artifact_type: section
source_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html#multi-site-behavior
source_urls:
  - https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html#multi-site-behavior
normalized_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html
cache_key: 7ac77af8c22a25d92d8a564fdaa2aa2ad2b417ac5f669bfbff655b1497edafda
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
content_hash: f0863dc6ff4e5dfe0c129ba2ac44278fc0bb2d00c87a5d7362a4ece2bdb3056d
token_estimate:
  compressed: 212
  detailed: 212
status: active
site_module_id: salesforce-developer
docs_engine: 
docs_framework: 
source_doc_url: https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.md
search_provider: 
parent_cache_key: 4b3223c2fe8ac8a1db60e9a0899dcb3eb533c365ed4b7612c792b278e68dd617
section_anchor: multi-site-behavior
section_heading_path: Reference > CommerceFeatureState Data Model > Multi-Site Behavior
---

## Summary

Reference > CommerceFeatureState Data Model > Multi-Site Behavior

## Compressed

### Multi-Site Behavior

The `CommerceFeatureState` record is **per-site**. A single app can be installed on multiple sites within the same realm. Key multi-site behaviors:

- **Cartridge copying:** The install job copies cartridges to the active code version on the first site install. Subsequent site installs skip the copy if the cartridges already exist in the active code version.
- **Cartridge path:** Each site gets its own cartridge path entry, managed independently.
- **IMPEX processing:** Install IMPEX runs for every site install. Uninstall IMPEX only runs when the last site uninstalls the app, because services, jobs, and custom object definitions are instance-scoped resources shared across all sites.
- **Cartridge file deletion:** Cartridge files are only deleted from the active code version when the last site uninstalls the app.

## Detailed

### Multi-Site Behavior

The `CommerceFeatureState` record is **per-site**. A single app can be installed on multiple sites within the same realm. Key multi-site behaviors:

- **Cartridge copying:** The install job copies cartridges to the active code version on the first site install. Subsequent site installs skip the copy if the cartridges already exist in the active code version.
- **Cartridge path:** Each site gets its own cartridge path entry, managed independently.
- **IMPEX processing:** Install IMPEX runs for every site install. Uninstall IMPEX only runs when the last site uninstalls the app, because services, jobs, and custom object definitions are instance-scoped resources shared across all sites.
- **Cartridge file deletion:** Cartridge files are only deleted from the active code version when the last site uninstalls the app.

## Provenance

Section "Reference > CommerceFeatureState Data Model > Multi-Site Behavior" of https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/reference.html (parent 4b3223c2fe8ac8a1db60e9a0899dcb3eb533c365ed4b7612c792b278e68dd617)