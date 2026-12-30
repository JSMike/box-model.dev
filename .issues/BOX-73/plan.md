# Plan

1. Find every BoxModel copy and confirm no commit exists only on one machine.
2. Commit the pending `rsd` work, then merge the Toy Box line and the `terminal-box` fix in an
   isolated worktree.
3. Renumber colliding issues.
4. Run library, app, native bundle and Toy Box checks, comparing failures with Toy Box on its
   original library revision.
5. Land the branch after review.
