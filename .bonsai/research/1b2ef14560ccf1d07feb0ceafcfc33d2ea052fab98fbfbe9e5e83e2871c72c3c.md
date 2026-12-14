---
schema_version: 1
artifact_type: section
source_url: https://nodejs.org/api/cli.html#nodependingdeprecation1
source_urls:
  - https://nodejs.org/api/cli.html#nodependingdeprecation1
normalized_url: https://nodejs.org/api/cli.html
cache_key: 1b2ef14560ccf1d07feb0ceafcfc33d2ea052fab98fbfbe9e5e83e2871c72c3c
topic: 
tags:
  - node
  - file
  - yaml
  - added
  - version
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-12-14T08:47:55.315Z
validated_at: 2026-12-14T08:47:55.315Z
stale_after: 2027-01-13T08:47:55.315Z
capture_method: route_markdown
extraction_status: extracted
extraction_confidence: high
quality_notes:
  - captured from public Markdown/MDX source: https://nodejs.org/api/cli.md
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: W/"ef0a4c777be85a70e0ea7a895db2f5c8"
last_modified: Wed, 09 Dec 2026 00:50:16 GMT
content_hash: a79958fd6d5e56f8b381e2b010b404a35d9f35e4c76d7352f1182b9f1f3c4696
token_estimate:
  compressed: 138
  detailed: 138
status: active
site_module_id: 
docs_engine: 
docs_framework: 
source_doc_url: https://nodejs.org/api/cli.md
search_provider: 
parent_cache_key: 18d9bdb4f81e647509c75c367eb95591a522ae59ffa5efcac2059c6d7171c876
section_anchor: nodependingdeprecation1
section_heading_path: Command-line API > Environment variables > NODEPENDINGDEPRECATION=1
---

## Summary

Command-line API > Environment variables > NODEPENDINGDEPRECATION=1

## Compressed

### `NODE_PENDING_DEPRECATION=1`

<!-- YAML
added: v8.0.0
-->

When set to `1`, emit pending deprecation warnings.

Pending deprecations are generally identical to a runtime deprecation with the
notable exception that they are turned _off_ by default and will not be emitted
unless either the `--pending-deprecation` command-line flag, or the
`NODE_PENDING_DEPRECATION=1` environment variable, is set. Pending deprecations
are used to provide a kind of selective "early warning" mechanism that
developers may leverage to detect deprecated API usage.

## Detailed

### `NODE_PENDING_DEPRECATION=1`

<!-- YAML
added: v8.0.0
-->

When set to `1`, emit pending deprecation warnings.

Pending deprecations are generally identical to a runtime deprecation with the
notable exception that they are turned _off_ by default and will not be emitted
unless either the `--pending-deprecation` command-line flag, or the
`NODE_PENDING_DEPRECATION=1` environment variable, is set. Pending deprecations
are used to provide a kind of selective "early warning" mechanism that
developers may leverage to detect deprecated API usage.

## Provenance

Section "Command-line API > Environment variables > NODEPENDINGDEPRECATION=1" of https://nodejs.org/api/cli.html (parent 18d9bdb4f81e647509c75c367eb95591a522ae59ffa5efcac2059c6d7171c876)