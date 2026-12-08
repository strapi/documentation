#!/usr/bin/env bash
#
# Lists the screenshots that sit in the sections a commit changed, one Markdown
# bullet per light-mode image:
#
#   ./list-screenshots.sh <base> <head> <file>...
#
# A section runs from one H2 or H3 heading to the next. Every section that holds
# a changed line of <head> (compared with <base>) contributes its screenshots:
# the `light:` image of a <ThemedImage>, or a Markdown image under /img/assets/.
# Dark-mode variants, SVG icons and GIFs are left out.

BASE=$1
HEAD=$2
shift 2

for f in "$@"; do
  CHANGED=$(git diff -U0 "$BASE" "$HEAD" -- "$f" | grep -oE '^@@ [^ ]+ \+[0-9]+(,[0-9]+)?' \
    | sed -E 's/.*\+//' | awk -F, '{ n = ($2 == "") ? 1 : $2; for (i = 0; i < n; i++) print $1 + i }' | tr '\n' ' ')
  [ -z "$CHANGED" ] && continue
  git show "$HEAD:$f" | awk -v changed="$CHANGED" -v page="${f#docusaurus/docs/}" '
    BEGIN { split(changed, c, " "); for (i in c) hit[c[i]] = 1 }
    /^###? / { sec++ }
    {
      if (NR in hit) touched[sec] = 1
      while (match($0, /(light: *'"'"'|\]\()\/img\/assets\/[^'"'"')]+\.(png|jpg|jpeg|webp)/)) {
        img = substr($0, RSTART, RLENGTH)
        sub(/^(light: *'"'"'|\]\()/, "", img)
        if (img !~ /_DARK\./) shots[sec] = shots[sec] img "\n"
        $0 = substr($0, RSTART + RLENGTH)
      }
    }
    END {
      for (s in touched) {
        n = split(shots[s], l, "\n")
        for (i = 1; i < n; i++) printf "- `%s` (%s)\n", l[i], page
      }
    }'
done | sort -u
