# BOX-71 — Support a local React Strict DOM consumer in Toy Box

> Recorded as BOX-65 on Toy Box's branch, and Toy Box's documents still cite that number. Renumbered on 2026-12-29 because BOX-65 is the Nx 23 migration.

Status: done

Accepted with the Toy Box proof of concept on 2026-10-15. Broader Nx/native validation remains outside this consumer integration's verified scope.

Toy Box needs local source entrypoints, working token imports, web-compatible components, and accessible form controls. The user explicitly authorized improving @box-model/rsd while building the game.

Related existing work: BOX-39 (strict-dom type errors), BOX-41 (web parity). This issue covers the concrete external consumer integration rather than the broad existing audits.

Acceptance: Toy Box builds and renders against local RSD source, consumes shared components/tokens, and can label inputs and selects. Preserve native link behavior through platform modules. Keep package builds compatible.
