# b2c-dx-mcp in Claude Code Cloud Sessions

## Change summary

The repository now commits a project-scoped `.mcp.json` that registers the
Salesforce B2C Commerce `b2c-dx-mcp` server for Claude Code. The cloud
environment's setup script no longer runs `claude mcp add --scope user`.

**Why:** cloud sessions do not load MCP servers added at user or local scope
(those live in `~/.claude.json`). They load only the repository's committed
`.mcp.json`. Source: [Configure cloud environments — What carries over from your
setup](https://code.claude.com/docs/en/cloud-environments#what-carries-over-from-your-setup).

## Old vs new behavior

| | Before | After |
| :- | :- | :- |
| Registration | Setup script ran `claude mcp add --scope user b2c-dx-mcp` | `.mcp.json` at the repo root (project scope) |
| Cloud session | `claude mcp list` showed the server, but its tools never reached the session | Session loads the server from `.mcp.json` at start |
| Launcher | `~/.local/bin/b2c-dx-mcp-launch`, installed by the setup script | Unchanged |

## How it works

- `.mcp.json` starts `${HOME}/.local/bin/b2c-dx-mcp-launch`. The cloud
  environment's setup script installs that launcher. At run time it maps
  `SFCC_AM_USERNAME`/`SFCC_AM_PASSWORD` to `SFCC_USERNAME`/`SFCC_PASSWORD`,
  disables browser sign-in, and runs the pinned `@salesforce/b2c-dx-mcp` with
  `--toolsets all`.
- `.mcp.json` holds no credentials or sandbox host names. Those come only from
  the environment's variables (`SFCC_SERVER`, `SFCC_AM_USERNAME`,
  `SFCC_AM_PASSWORD`).

## Impact

- **Cloud sessions** on the "Rhino Inquisitor - Blog" environment: get the
  `b2c-dx-mcp` tools.
- **Local Claude Code**: asks once whether to approve the project server. On a
  machine without the launcher the server fails to start. Decline it, or ignore
  the failure; nothing else in the repo depends on it.
- **Build, gates, deploy**: unaffected. Hugo and the gate scripts do not read
  `.mcp.json`.

## Verification

1. Start a **new** cloud session on the environment. The server list is read at
   session start, so a running session will not pick it up.
2. Run `claude mcp list` from the repo root: expect `b2c-dx-mcp ... Connected`.
3. Ask Claude to list the sandbox's code versions through the MCP tools.

## Used by

- `.claude/workflows/write-article.js` uses the sandbox for hands-on research,
  Business Manager screenshots, and claim verification. See the 2026-12-12
  update in `docs/development/write-article-workflow.md`.

## Related files

- `.mcp.json`
- Cloud environment setup script (stored on the environment, not in the repo),
  section 5: installs `b2c-dx-mcp-launch`.
