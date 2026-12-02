#!/usr/bin/env bash
#
# Criterion 14 — added text stays text.
#
# Pages are compiled as MDX (Docusaurus' default `markdown.format`). The edits
# this gate admits (links, mentions, tips) are plain Markdown, so anything MDX
# treats as more than text has no place in them.
#
# Checked on added lines only, outside fenced code blocks and inline code:
# braces, script-like tags, script URLs, and inline event handlers. Explicit
# heading IDs (`## Title {#id}`) are Docusaurus syntax, and headings are
# criterion 5's business anyway.
#
# Fences are tracked over the whole file at the PR's head, not over the diff:
# a hunk can start inside a code block whose opening fence it does not show.
#
# Mirrored in ../lib/text-rules.mjs.

set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

PR="${1:-}"
require_pr_number "$PR"

FILES=$(pr_files "$PR") || unknown "cannot read files of $REPO#$PR"
DIFF=$(pr_diff "$PR") || unknown "cannot read the diff of $REPO#$PR"

FOUND=""
while IFS= read -r path; do
  [ -z "$path" ] && continue
  is_llms_file "$path" && continue

  # Line numbers, in the new file, of the lines this PR adds to it.
  ADDED=$(echo "$DIFF" | awk -v f="$path" '
    /^diff --git/ { cur = ""; next }
    /^\+\+\+ / { cur = substr($0, 5); sub(/^b\//, "", cur); next }
    /^--- / { next }
    cur != f { next }
    /^@@/ { split($3, a, ","); n = substr(a[1], 2) + 0; next }
    /^\+/ { print n; n++; next }
    /^ / { n++; next }
  ' | paste -sd, -)
  [ -z "$ADDED" ] && continue

  CONTENT=$(pr_file_content "$PR" "$path") || unknown "cannot read $path at the head of $REPO#$PR"

  HITS=$(printf '%s\n' "$CONTENT" | awk -v added="$ADDED" '
    BEGIN { n = split(added, a, ","); for (i = 1; i <= n; i++) want[a[i]] = 1 }
    {
      probe = $0
      gsub(/^[[:space:]]+/, "", probe)
      if (probe ~ /^(```|~~~)/) { in_fence = !in_fence; next }
      if (in_fence || !(NR in want)) next

      # Inline code is rendered as text; heading IDs are not code.
      line = $0
      gsub(/`[^`]*`/, "", line)
      if (probe ~ /^#/) sub(/[[:space:]]*\{#[A-Za-z0-9_-]+\}[[:space:]]*$/, "", line)
      lower = tolower(line)

      if (line ~ /[{}]/) { print "braces: " probe; next }
      if (lower ~ /<(script|iframe|object|embed|style)([[:space:]>\/]|$)/) { print "tag: " probe; next }
      if (lower ~ /(javascript|vbscript):|data:text\/html/) { print "script URL: " probe; next }
      if (lower ~ /<[a-z][^>]*[[:space:]]on[a-z]+[[:space:]]*=/) { print "event handler: " probe; next }
    }
  ')
  [ -n "$HITS" ] && FOUND="${FOUND}${HITS}"$'\n'
done < <(echo "$FILES" | jq -r '.[] | select(.status != "removed") | .filename')

FOUND=$(printf '%s' "$FOUND" | sed '/^$/d')
if [ -n "$FOUND" ]; then
  COUNT=$(echo "$FOUND" | wc -l | tr -d ' ')
  FIRST=$(echo "$FOUND" | head -1 | cut -c1-80)
  fail "adds $COUNT line(s) MDX would run, first: $FIRST"
fi

pass "adds nothing MDX would run"
