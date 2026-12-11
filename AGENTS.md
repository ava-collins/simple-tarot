# Simple Tarot Agent Instructions

## Workspace

A Yarn 4.15 workspace on Node 24. Workspaces live under `apps/*` and `packages/*`. None exist
yet; each milestone of the rebuild adds the ones it needs.

### Commands

- `yarn install`: install dependencies.
- `yarn verify`: the gate before calling any change done. It runs lint at zero warnings, its own
  tests, a check that every workspace declares the scripts it needs, then each workspace's
  `build-types` and `test`. Run it unpiped so its summary and exit code are visible.
- Every workspace must declare a `build-types` script and a `test` script. `yarn verify` fails
  if one is missing, so no suite can quietly drop out.

### Commits

Never commit. Leave work uncommitted, describe what changed and how to check it, and draft a
Conventional Commits message (`feat:`, `fix:`, `chore:`, `docs:`). Ava reviews the change and
commits it herself. This covers every workspace, every branch, and amend, rebase and squash
commits as well as new ones. For Claude Code, `.claude/hooks/confirm-git-commit.sh` enforces it:
every commit-creating git command asks first.

## The reading spine

The whole runtime is one loop. Each milestone fills in one line.

```ts
async function performReading(request, reader, events) {
  const draw    = drawCard(request);                 // harness-owned; random, or fixed when allowed
  const context = buildContext(draw, request);       // exactly what the model sees
  const text    = await reader.generate(context);    // the only LLM step
  const reading = validate(text, draw);              // harness-owned; retry the reader once on failure
  await events.append(reading);                      // the log is the system
  return reading;
}
```

- **The LLM decides, the harness executes.** The model only interprets. Drawing, validation,
  retry, persistence and failure handling are ordinary code.
- **A reader is data:** `{ id, modelId, systemPrompt, maxTokens, temperature? }`. Comparing
  Sonnet with Haiku, or prompt v1 with v2, is two harness runs with two reader ids, not a
  bespoke A/B script.

| Line | Filled in by |
|---|---|
| `drawCard` | M1 (random, or fixed under harness overrides) |
| `buildContext` | M1 for the fake reader; M7 for the Sonnet prompt |
| `reader.generate` | M1 fake reader `fake/v1`; M7 Sonnet reader |
| `validate` | M1 |
| `events.append` | M1 local store; M6 DynamoDB |

## Agent working documents

Specs, plans, decision records, research, review and test notes go to the vault folder printed
by `~/.claude/bin/agent-docs-path.sh`, as `~/.claude/rules/agent-docs.md` describes. Never write
them in this repository. `docs/superpowers/` is git-ignored as a guard.

## Implementation plans

### Checkpoints and Verification

- Divide implementation plans into small, coherent major checkpoints. Within one checkpoint, run test-writing, test-running, and implementation straight through.
- Within every checkpoint, specify exact files, interfaces, tests, implementation steps, and automated verification commands.
- After automated verification, leave the checkpoint changes uncommitted and end with concrete manual-verification instructions and an explicit stop.
- The user validates the checkpoint and commits its files, following the review-before-commit rule under [Commits](#commits).
- Begin the next checkpoint only after the user confirms validation and the commit and authorizes continuation.

### Documentation

- Include a documentation checkpoint or explicit documentation work in the checkpoint that changes an architecture or operational contract.
- Update affected architecture docs, app/package READMEs, operations guidance, links, and agent instructions.
- Verify that documentation describes the resulting architecture and that every path, command, and link it names still exists.
