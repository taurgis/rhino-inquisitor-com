---
schema_version: 1
artifact_type: section
source_url: https://nodejs.org/api/cli.html#-bench-samplescount
source_urls:
  - https://nodejs.org/api/cli.html#-bench-samplescount
normalized_url: https://nodejs.org/api/cli.html
cache_key: c85feca68acac2ec1049b8f1286bbe6ba2fa7a72dccc16b7dd9cc63c62da8dac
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
content_hash: 7b33a93b3ba18658d8dbac0bc02c9b014ed9f9cac707277907b6142f10759a23
token_estimate:
  compressed: 75
  detailed: 75
status: active
site_module_id: 
docs_engine: 
docs_framework: 
source_doc_url: https://nodejs.org/api/cli.md
search_provider: 
parent_cache_key: 18d9bdb4f81e647509c75c367eb95591a522ae59ffa5efcac2059c6d7171c876
section_anchor: -bench-samplescount
section_heading_path: Command-line API > Options > --bench-samples=count
---

## Summary

Command-line API > Options > --bench-samples=count

## Compressed

### `--bench-samples=count`

<!-- YAML
added: v26.9.0
-->

> Stability: 1 - Experimental

Overrides the maximum number of measured callback invocations for every
selected benchmark. A benchmark may finish earlier by calling
`context.done()`. `count` must be an integer between `1` and `4294967295`.

## Detailed

### `--bench-samples=count`

<!-- YAML
added: v26.9.0
-->

> Stability: 1 - Experimental

Overrides the maximum number of measured callback invocations for every
selected benchmark. A benchmark may finish earlier by calling
`context.done()`. `count` must be an integer between `1` and `4294967295`.

## Provenance

Section "Command-line API > Options > --bench-samples=count" of https://nodejs.org/api/cli.html (parent 18d9bdb4f81e647509c75c367eb95591a522ae59ffa5efcac2059c6d7171c876)