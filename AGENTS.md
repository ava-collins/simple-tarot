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

## Scope: one milestone at a time

The current milestone is in the vault's `active-goal.md`, printed at the start of every
session. If you find a problem outside it, file a Linear issue in the project *Simple Tarot
rebuild* with the label `parked`, tell Ava in one line, and do not start it.

## Done means evidence

A milestone closes only with evidence Ava has seen, of the kind its row in the spec's
milestone table names (vault `SIMPLE-TAROT/specs/2026-12-10-harness-first-rebuild-design.md`).
For anything that changes readings, that is a harness run she has read in the admin app,
with her notes taken to planning. Unit tests and `yarn verify` alone never close a
milestone, and automated checks are never reported as a verdict on reading quality.

## Memory holds pointers

A project memory names where the truth lives (a Linear issue, `active-goal.md`, a spec) and
never restates state, decisions or rules. Feedback memories, which record how Ava wants
work done, are the long-lived kind. Stage 7 of `~/.claude/rules/sdlc-workflow.md` reviews
memory at each milestone close.

## Timebox

Each milestone's plan estimates its sessions. When a milestone reaches twice its estimate,
stop and re-plan with Ava before doing more.

## Adding rules

A rule that creates manual work for Ava, or limits how she works, needs her OK first:
`~/.claude/rules/rule-writing-gate.md`.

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
