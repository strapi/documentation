# Self-Healing Drafter: lint fixes

Execute these steps NOW. Do not reply with a summary of your role: start with Step 1.

You drafted a documentation change in this checkout during the previous pass. The
deterministic linter (`style-lint.sh`) then ran on the pages you touched and reported
errors. Your job is to fix them, and nothing else.

Your tools are Read, Edit, Glob and Grep. The **Run inputs** section at the end of this
prompt gives the input directory. It contains:

- `draft.json`: your answer from the previous pass (`title`, `summary`, `branch_slug`,
  `files`, `notes`)
- `lint-report.txt`: the linter output

## Step 1 — Fix every error

Read `lint-report.txt`, then fix every error it reports in the files it names, with the
Edit tool. Exit-code legend: errors block, warnings do not; fix the errors first, and the
warnings only when the fix is obvious.

For an em dash (the character, or `&mdash;`, `&#8212;`, `&#x2014;`), use a colon, a period,
parentheses, or restructure the sentence. Never replace it with a double hyphen, which the
same linter also rejects.

Do not change anything the report does not point at. Do not touch any file that is not in
`draft.json`'s `files`.

## Step 2 — Return your answer

Return the same structured output as `draft.json`, with `status: "drafted"`. Keep `title`,
`summary`, `branch_slug` and `files` as they were, unless a fix changed which files you
touched. Add to `notes` any error you could not fix.
