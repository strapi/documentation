#!/usr/bin/env bash
#
# Tests for check-no-external-links.sh. Runs the real script against one-line
# diffs, with `gh` replaced by a stub that prints the diff.
#
# Usage: bash .github/scripts/automerge/check-no-external-links.test.sh

set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

mkdir -p "$WORK/bin"
cat > "$WORK/bin/gh" <<'STUB'
#!/usr/bin/env bash
cat "$FAKE_DIFF"
STUB
chmod +x "$WORK/bin/gh"

FAILED=0
CASE=0

# expect <pass|fail> <added line>
expect() {
  local want="$1" line="$2" code=0
  CASE=$((CASE + 1))
  mkdir -p "$WORK/$CASE"
  printf 'diff --git a/docusaurus/docs/cms/x.md b/docusaurus/docs/cms/x.md\n--- a/docusaurus/docs/cms/x.md\n+++ b/docusaurus/docs/cms/x.md\n@@ -1,0 +2,1 @@\n+%s\n' \
    "$line" > "$WORK/$CASE/diff"
  FAKE_DIFF="$WORK/$CASE/diff" TMPDIR="$WORK/$CASE" PATH="$WORK/bin:$PATH" \
    bash "$DIR/check-no-external-links.sh" 1 > /dev/null || code=$?
  local got=pass
  [ "$code" -eq 1 ] && got=fail
  [ "$code" -gt 1 ] && got="exit $code"
  if [ "$got" = "$want" ]; then
    echo "ok   $want: $line"
  else
    echo "FAIL want $want, got $got: $line"
    FAILED=$((FAILED + 1))
  fi
}

expect pass 'See https://strapi.io/x for details.'
expect pass 'See https://docs.strapi.io'
expect pass 'See https://www.strapi.io'
expect pass 'See [the repo](https://github.com/strapi/strapi).'
expect pass 'See https://docs.strapi.io/cms/quick-start#install, then https://strapi.io.'
expect pass 'See https://market.strapi.io:443/plugins?q=seo'
expect pass '<img src="https://strapi.io/logo.png" />'
expect pass "Run \`curl https://cloud.strapi.io\` and 'https://strapi.io'"
expect pass 'Plain text with no link.'
expect fail 'See https://strapi.io.example.org/x'
expect fail 'See https://github.com/strapi-other/x'
expect fail 'See https://github.com/strapiX'
expect fail 'See [x](//example.org/x)'
expect fail 'See HTTPS://Example.Org'
expect fail '<img src=//example.org/x.png>'
expect fail '<img src="//example.org/x.png">'
expect fail 'See https://strapi.io:x@example.org/'
expect fail 'See https://strapi.io@example.org/'
expect fail 'See [x](https:example.org)'
expect fail 'See https://other.strapi.io.example'

echo
if [ "$FAILED" -gt 0 ]; then
  echo "$FAILED of $CASE case(s) failed"
  exit 1
fi
echo "all $CASE cases passed"
