#!/usr/bin/env bash
# SessionStart: show Ava and Claude the vault's active-goal.md. Never blocks a session.
set -u
dir="$(cd "${CLAUDE_PROJECT_DIR:-.}" && ~/.claude/bin/agent-docs-path.sh 2>/dev/null)"
note="${dir:-<vault not found>}/active-goal.md"
if [ -n "$dir" ] && [ -r "$note" ]; then
    body="$(cat "$note")"
else
    body="active-goal.md not found at $note. Tell Ava before starting work."
fi
# Without jq, plain stdout still reaches Claude's context.
command -v jq >/dev/null 2>&1 || { printf '%s\n' "$body"; exit 0; }
jq -n --arg b "$body" '{systemMessage: $b,
    hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $b}}'
exit 0
