---
schema_version: 1
artifact_type: section
source_url: https://docs.github.com/en/rest/actions/workflow-runs#re-run-failed-jobs-from-a-workflow-run
source_urls:
  - https://docs.github.com/en/rest/actions/workflow-runs#re-run-failed-jobs-from-a-workflow-run
normalized_url: https://docs.github.com/en/rest/actions/workflow-runs
cache_key: 28e9a0f5e3a9277ab2dfbff99c6a232dd35daa56a964e25fc8ecd0dcdad77be6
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
content_hash: fa3463e376cf0975e2a27310e4707363e4aa2ab0121b90132d461cf3c1109509
token_estimate:
  compressed: 81
  detailed: 81
status: active
site_module_id: 
docs_engine: next
docs_framework: 
source_doc_url: https://docs.github.com/en/rest/actions/workflow-runs.md
search_provider: 
parent_cache_key: ce4199d007fe571c8c4af414e497ff1b0853537b055b67901a0ba828349696d8
section_anchor: re-run-failed-jobs-from-a-workflow-run
section_heading_path: REST API endpoints for workflow runs > Re-run failed jobs from a workflow run
---

## Summary

REST API endpoints for workflow runs > Re-run failed jobs from a workflow run

## Compressed

## Re-run failed jobs from a workflow run

```
POST /repos/{owner}/{repo}/actions/runs/{run_id}/rerun-failed-jobs
```

Re-run all of the failed jobs and their dependent jobs in a workflow run using the id of the workflow run.
OAuth app tokens and personal access tokens (classic) need the repo scope to use this endpoint.

## Detailed

## Re-run failed jobs from a workflow run

```
POST /repos/{owner}/{repo}/actions/runs/{run_id}/rerun-failed-jobs
```

Re-run all of the failed jobs and their dependent jobs in a workflow run using the id of the workflow run.
OAuth app tokens and personal access tokens (classic) need the repo scope to use this endpoint.

## Provenance

Section "REST API endpoints for workflow runs > Re-run failed jobs from a workflow run" of https://docs.github.com/en/rest/actions/workflow-runs (parent ce4199d007fe571c8c4af414e497ff1b0853537b055b67901a0ba828349696d8)