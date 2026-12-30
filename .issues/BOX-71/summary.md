# BOX-71 — Completed local RSD consumer integration

Accepted with the Toy Box proof of concept on 2026-10-15.

The local RSD package now exposes source entrypoints and shared tokens to external applications. Component imports and token generation agree on the checked-in token snapshot. The generated package configuration also exposes its root entrypoint.

Button and Link isolate native URL handling behind platform modules so browser builds do not import React Native. Input and Select forward semantic control props for accessible labels and help text. Disabled link-style Buttons no longer retain an actionable href; ordinary Buttons explicitly use button type.

Toy Box successfully compiles and renders the local source with its own dependencies. Its TypeScript checks, 16 application/room/WebSocket tests, production build and browser checks passed. Full upstream Nx and native execution were not run; this acceptance covers the web consumer integration. BOX-39 and BOX-41 retain their broader scope.

Source-consumption and token-generation documentation were updated. This work is committed separately from the consuming Toy Box application.
