# Changesets

Each file here is a release note that waits for the next release of `@box-model/web` or
`@box-model/rsd`. See the [Changesets documentation](https://changesets.dev).

## Add one

A pull request that changes what users of a package get includes a changeset. That covers
components, styles, types, documentation in the package, and design tokens, which both packages
build in. Tests, stories and tooling do not need one.

Run `npx changeset`, or without prompts
`npx changeset --patch @box-model/web -m 'What changed.'`. Writing a file with any name works too:

```md
---
'@box-model/web': patch
---

Name `dialog-box` after its heading.
```

- Below 1.0, use `patch` for compatible changes and `minor` for breaking ones.
- Say what changes for users, not how. Write a separate file when the packages need different words.

## Release

1. Run `npm run version-packages` on a branch. It turns the changesets into new versions and
   changelog entries. Review and merge the result.
2. Build, check and publish `dist/libs/<package>`. Do not use `changeset publish`: it publishes the
   source folders, not the built packages.

## Why there is a `lerna.json`

Changesets reads the list of packages from it. This repository does not use Lerna. npm workspaces
would work too, but they make Nx switch to TypeScript project references, which the libraries do not
build with yet.
