#!/usr/bin/env bash
#
# Who last added a label to a PR, and when.
#
# Prints "<login><TAB><ISO 8601 time>" for the most recent `labeled` event of
# that label, and exits:
#   0 — found, and the label was not removed since
#   1 — the label was never added, or was removed after its last addition
#   2 — the events could not be read
#
# The auto-merge cron uses this to merge only on labels the pipeline account
# applied itself.

set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

PR="${1:-}"
LABEL="${2:-}"
require_pr_number "$PR"
[ -n "$LABEL" ] || die_usage

EVENTS=$(gh api "repos/$REPO/issues/$PR/events" --paginate \
  --jq '.[] | select(.event == "labeled" or .event == "unlabeled")
        | {event, label: .label.name, actor: .actor.login, at: .created_at}' 2>/dev/null) \
  || unknown "cannot read the events of $REPO#$PR"

# The API returns events oldest first; sort_by is stable, so two events in the
# same second keep that order.
LAST=$(printf '%s\n' "$EVENTS" | jq -s --arg l "$LABEL" '[.[] | select(.label == $l)] | sort_by(.at) | last')

if [ "$LAST" = "null" ] || [ "$(jq -r '.event' <<< "$LAST")" != "labeled" ]; then
  echo "'$LABEL' is not currently applied by any recorded event" >&2
  exit 1
fi

jq -r '[.actor, .at] | @tsv' <<< "$LAST"
