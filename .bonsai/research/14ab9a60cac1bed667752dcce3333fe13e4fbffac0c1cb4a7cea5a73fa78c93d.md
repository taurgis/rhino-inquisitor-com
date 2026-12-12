---
schema_version: 1
artifact_type: section
source_url: https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#runner-context
source_urls:
  - https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#runner-context
normalized_url: https://docs.github.com/en/actions/reference/workflows-and-actions/contexts
cache_key: 14ab9a60cac1bed667752dcce3333fe13e4fbffac0c1cb4a7cea5a73fa78c93d
topic: 
tags:
  - workflow
  - context
  - job
  - actions
  - information
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-12-12T08:18:35.334Z
validated_at: 2026-12-12T08:18:35.334Z
stale_after: 2027-01-11T08:18:35.334Z
capture_method: route_markdown
extraction_status: extracted
extraction_confidence: high
quality_notes:
  - captured from public Markdown/MDX source: https://docs.github.com/en/actions/reference/workflows-and-actions/contexts.md
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: 
last_modified: 
content_hash: 12a322aea4b988b5f1bc692686c70a47723d55d4725e81777dde19259f1d56b8
token_estimate:
  compressed: 702
  detailed: 742
status: active
site_module_id: 
docs_engine: next
docs_framework: 
source_doc_url: https://docs.github.com/en/actions/reference/workflows-and-actions/contexts.md
search_provider: 
parent_cache_key: 79445204d63e8f212f827f2a6677320f46985a93a7b03fb076f5963df970778a
section_anchor: runner-context
section_heading_path: Contexts reference > runner context
---

## Summary

Contexts reference > runner context

## Compressed

## `runner` context

The `runner` context contains information about the runner that is executing the current job.

| Property name        | Type     | Description                                                                                                                                                                                                                                            |
| -------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `runner`             | `object` | This context changes for each job in a workflow run. This object contains all the properties listed below.                                                                                                                                             |
| `runner.name`        | `string` | The name of the runner executing the job. This name may not be unique in a workflow run as runners at the repository and organization levels could use the same name.                                                                                  |
| `runner.os`          | `string` | The operating system of the runner executing the job. Possible values are `Linux`, `Windows`, or `macOS`.                                                                                                                                              |
| `runner.arch`        | `string` | The architecture of the runner executing the job. Possible values are `X86`, `X64`, `ARM`, or `ARM64`.                                                                                                                                                 |
| `runner.temp`        | `string` | The path to a temporary directory on the runner. This directory is emptied at the beginning and end of each job. Note that files will not be removed if the runner's user account does not have permission to delete them.                             |
| `runner.tool_cache`  | `string` | The path to the directory containing preinstalled tools for GitHub-hosted runners. For more information, see [GitHub-hosted runners].                |
| `runner.debug`       | `string` | This is set only if [debug logging] is enabled, and always has the value of `1`. It can be useful as an indicator to enable additional debugging or verbose logging in your own job steps. |
| `runner.environment` | `string` | The environment of the runner executing the job. Possible values are: `github-hosted` for GitHub-hosted runners provided by GitHub, and `self-hosted` for self-hosted runners configured by the repository owner.                                      |

## Detailed

## `runner` context

The `runner` context contains information about the runner that is executing the current job.

| Property name        | Type     | Description                                                                                                                                                                                                                                            |
| -------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `runner`             | `object` | This context changes for each job in a workflow run. This object contains all the properties listed below.                                                                                                                                             |
| `runner.name`        | `string` | The name of the runner executing the job. This name may not be unique in a workflow run as runners at the repository and organization levels could use the same name.                                                                                  |
| `runner.os`          | `string` | The operating system of the runner executing the job. Possible values are `Linux`, `Windows`, or `macOS`.                                                                                                                                              |
| `runner.arch`        | `string` | The architecture of the runner executing the job. Possible values are `X86`, `X64`, `ARM`, or `ARM64`.                                                                                                                                                 |
| `runner.temp`        | `string` | The path to a temporary directory on the runner. This directory is emptied at the beginning and end of each job. Note that files will not be removed if the runner's user account does not have permission to delete them.                             |
| `runner.tool_cache`  | `string` | The path to the directory containing preinstalled tools for GitHub-hosted runners. For more information, see [GitHub-hosted runners](/en/actions/concepts/runners/github-hosted-runners#preinstalled-software-for-github-owned-images).                |
| `runner.debug`       | `string` | This is set only if [debug logging](/en/actions/how-tos/monitor-workflows/enable-debug-logging) is enabled, and always has the value of `1`. It can be useful as an indicator to enable additional debugging or verbose logging in your own job steps. |
| `runner.environment` | `string` | The environment of the runner executing the job. Possible values are: `github-hosted` for GitHub-hosted runners provided by GitHub, and `self-hosted` for self-hosted runners configured by the repository owner.                                      |

## Provenance

Section "Contexts reference > runner context" of https://docs.github.com/en/actions/reference/workflows-and-actions/contexts (parent 79445204d63e8f212f827f2a6677320f46985a93a7b03fb076f5963df970778a)