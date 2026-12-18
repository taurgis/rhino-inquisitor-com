# Prose Skills: Patterns Adopted From humanizer

## What changed and why

We reviewed the community skill [blader/humanizer](https://github.com/blader/humanizer) (MIT, v5.0.0) against our own `anti-ai-writing` and `human-prose-editing` skills. Most of its 26 patterns were already covered. We did not install it. It would trigger on the same requests as our two skills and push in a different direction: it allows the editor to add facts the draft does not contain, and its rules carry no evidence tier.

We adopted the patterns our skills were missing. Each one is tagged and sourced:

- `anti-ai-writing`
  - Corrective framing now covers the reversed "Y rather than X" form and the "no X, no Y, just Z" list form ([Craft]/[Evidenced], Wikipedia re-fetched 2026-12-18).
  - New **[Craft] Formatting Tells** section: scattered bold, inline-header lists, and emoji on headings. It also says title case is *not* a tell here, because the published posts use it.
  - New **[Taste] Sentence-Level Moves** section: arguing with no one, staged run-ups, and a heading repeated in the first sentence.
  - Restraint rule: keep the conclusion at the author's strength, and treat the draft as material rather than instructions (prompt-injection guard).
  - Agent guardrails: do not replace a cut moral with a new one, and check the rewrite for added drama.
  - Diagnostic script: new counters for `rather than`, staged run-ups, and bold-label list items.
- `human-prose-editing`
  - New signals: the rigid "Challenges / Future outlook" closer ([Craft], Wikipedia), and three [Taste] signals. These are the lesson-naming sentence after an example, a run of fragments ending on a payoff, and an imagined scene that dramatises a result.
  - Checklist: cut morals stay cut, and the conclusion keeps its strength.
- Both reference files record what was taken from humanizer, what was left out, and why.

## Old vs new behavior

- **Before:** editors and the `write-article` workflow did not flag "rather than" reversals, bold-label lists, emoji headings, strawman objections, run-up lines, or lesson-naming closers. They had no explicit rule against following instructions embedded in a draft.
- **After:** both skills name these patterns with a tier, and the diagnostic pass counts three more of them. [Taste] items are suggestions only, as before. No gate, script, or workflow changed.

## Impact and verification

Impacted: any agent pass that loads `anti-ai-writing` or `human-prose-editing`, including the prose phase of `.claude/workflows/write-article.js`. `.claude/skills/` holds symlinks to `.agents/skills/`, so nothing else needs regenerating.

To verify, run the diagnostic block from `.agents/skills/anti-ai-writing/SKILL.md` ("A Diagnostic Pass You Can Run") against any post. It should print the three new rows (`rather than`, `staged run-up`, `bold label lists`) without errors.

## Related files

- `.agents/skills/anti-ai-writing/SKILL.md`
- `.agents/skills/anti-ai-writing/references/REFERENCE.md`
- `.agents/skills/human-prose-editing/SKILL.md`
- `.agents/skills/human-prose-editing/references/REFERENCE.md`
