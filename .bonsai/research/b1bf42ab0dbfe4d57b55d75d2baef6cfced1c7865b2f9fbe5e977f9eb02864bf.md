---
schema_version: 1
artifact_type: section
source_url: https://nodejs.org/api/cli.html#opensslconffile
source_urls:
  - https://nodejs.org/api/cli.html#opensslconffile
normalized_url: https://nodejs.org/api/cli.html
cache_key: b1bf42ab0dbfe4d57b55d75d2baef6cfced1c7865b2f9fbe5e977f9eb02864bf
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
content_hash: 982fb7ffcbe0e516a7930fe092e7af3f3667ab05a0208cf8ee05e53abdf7b62e
token_estimate:
  compressed: 175
  detailed: 175
status: active
site_module_id: 
docs_engine: 
docs_framework: 
source_doc_url: https://nodejs.org/api/cli.md
search_provider: 
parent_cache_key: 18d9bdb4f81e647509c75c367eb95591a522ae59ffa5efcac2059c6d7171c876
section_anchor: opensslconffile
section_heading_path: Command-line API > Environment variables > OPENSSLCONF=file
---

## Summary

Command-line API > Environment variables > OPENSSLCONF=file

## Compressed

### `OPENSSL_CONF=file`

<!-- YAML
added: v6.11.0
-->

Load an OpenSSL configuration file on startup. The file can be used as part of
a [FIPS mode][] configuration.

If the variable is set to an empty value, Node.js starts without loading any
OpenSSL configuration file. This is a way past a default configuration file
that exists but cannot be read, for example when `/etc/ssl` is not accessible
to the user Node.js runs as, which is otherwise fatal at startup. No
configuration is applied in that case, including any [FIPS mode][] setup the
file would have performed.

If the [`--openssl-config`][] command-line option is used, the environment
variable is ignored, and an empty value has no effect.

## Detailed

### `OPENSSL_CONF=file`

<!-- YAML
added: v6.11.0
-->

Load an OpenSSL configuration file on startup. The file can be used as part of
a [FIPS mode][] configuration.

If the variable is set to an empty value, Node.js starts without loading any
OpenSSL configuration file. This is a way past a default configuration file
that exists but cannot be read, for example when `/etc/ssl` is not accessible
to the user Node.js runs as, which is otherwise fatal at startup. No
configuration is applied in that case, including any [FIPS mode][] setup the
file would have performed.

If the [`--openssl-config`][] command-line option is used, the environment
variable is ignored, and an empty value has no effect.

## Provenance

Section "Command-line API > Environment variables > OPENSSLCONF=file" of https://nodejs.org/api/cli.html (parent 18d9bdb4f81e647509c75c367eb95591a522ae59ffa5efcac2059c6d7171c876)