# AI Workflow

How AI agents track work in this repository.

## Where Notes Live

Issue notes are private. They live outside Git in `~/.issues/box-model.dev/<issue-id>/`, and each machine keeps its own. Do not commit them or link to them from code, documentation or pull requests. Put what a reviewer needs in the pull request itself. Public bug reports and requests belong in [GitHub Issues](https://github.com/JSMike/box-model.dev/issues).

Track substantive changes, investigations and handoffs. Skip quick questions and read-only reviews.

If your tool has the `project-issues` skill, use it. Use `issue-handoff` to continue work from another machine. Otherwise follow the format below by hand.

## Issue IDs

- Look for an existing issue first and reuse it.
- Existing `BOX-N` IDs stay valid. Do not hand out new `BOX-N` numbers: with separate notes per machine, two issues could get the same one.
- Use `GH-N` for work on a GitHub issue. For anything else, use the UTC date and a short slug, such as `20261230-button-focus`.

## Files

Each issue has two files:

- `issue.md` holds the current state and makes sense on its own: a title, a `Status:` line, `## Summary`, `## Details`, an optional `## Plan`, and `## Acceptance criteria` as a checklist. Every plan needs that checklist. Check an item only after verifying it.
- `history.md` gets one short line per substantive request: time, machine, request → result.

## Status Values

| Status      | Meaning                                        |
| ----------- | ---------------------------------------------- |
| idea        | Captured thought, not yet scoped               |
| backlog     | Scoped but not ready to work                   |
| ready       | Ready to work, dependencies met                |
| in-progress | Currently being worked on                      |
| review      | Implementation complete, awaiting verification |
| done        | Verified working and accepted                  |

Agents move finished work to `review`. Only the user, or a verifier they name, moves it to `done`.

## Older Records

Notes were tracked in `.issues/` until December 2026. To read one:

```bash
git show 46a6aaf:.issues/BOX-54/issue.md
```
