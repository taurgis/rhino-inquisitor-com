---
schema_version: 1
artifact_type: section
source_url: https://docs.github.com/en/rest/actions/workflow-runs#get-workflow-run-usage
source_urls:
  - https://docs.github.com/en/rest/actions/workflow-runs#get-workflow-run-usage
normalized_url: https://docs.github.com/en/rest/actions/workflow-runs
cache_key: da333abb28b55e0ed9d6ffdac1bd698bbc74e295bdfc16e8b3aefdf8783ca9fa
topic: 
tags:
  - string
  - required
  - format
  - integer
  - workflow
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-12-12T08:38:27.887Z
validated_at: 2026-12-12T08:38:27.887Z
stale_after: 2027-01-11T08:38:27.887Z
capture_method: route_markdown
extraction_status: extracted
extraction_confidence: high
quality_notes:
  - captured from public Markdown/MDX source: https://docs.github.com/en/rest/actions/workflow-runs.md
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: 
last_modified: 
content_hash: 34fc8ca5c5986d64208f50b0cb6f84f7223ba19bd84bb4de2c5e2a3ee597296d
token_estimate:
  compressed: 177
  detailed: 236
status: active
site_module_id: 
docs_engine: next
docs_framework: 
source_doc_url: https://docs.github.com/en/rest/actions/workflow-runs.md
search_provider: 
parent_cache_key: ce4199d007fe571c8c4af414e497ff1b0853537b055b67901a0ba828349696d8
section_anchor: get-workflow-run-usage
section_heading_path: REST API endpoints for workflow runs > Get workflow run usage
---

## Summary

REST API endpoints for workflow runs > Get workflow run usage

## Compressed

## Get workflow run usage

```
GET /repos/{owner}/{repo}/actions/runs/{run_id}/timing
```

Warning

This endpoint is in the process of closing down. Refer to "Actions Get workflow usage and Get workflow run usage endpoints closing down" for more information.

Gets the number of billable minutes and total run time for a specific workflow run. Billable minutes only apply to workflows in private repositories that use GitHub-hosted runners. Usage is listed for each GitHub-hosted runner operating system in milliseconds. Anyone with read access to the repository can use this endpoint. OAuth app tokens and personal access tokens (classic) need the repo scope to use this endpoint with a private repository.

## Detailed

## Get workflow run usage

```
GET /repos/{owner}/{repo}/actions/runs/{run_id}/timing
```

Warning

This endpoint is in the process of closing down. Refer to "Actions Get workflow usage and Get workflow run usage endpoints closing down" for more information.

Gets the number of billable minutes and total run time for a specific workflow run. Billable minutes only apply to workflows in private repositories that use GitHub-hosted runners. Usage is listed for each GitHub-hosted runner operating system in milliseconds. Any job re-runs are also included in the usage. The usage does not include the multiplier for macOS and Windows runners and is not rounded up to the nearest whole minute. For more information, see "Managing billing for GitHub Actions".
Anyone with read access to the repository can use this endpoint.
OAuth app tokens and personal access tokens (classic) need the repo scope to use this endpoint with a private repository.

## Provenance

Section "REST API endpoints for workflow runs > Get workflow run usage" of https://docs.github.com/en/rest/actions/workflow-runs (parent ce4199d007fe571c8c4af414e497ff1b0853537b055b67901a0ba828349696d8)