# BOX-67 — Browser Dialog focus and viewport behavior

Status: review

Toy Box needs an in-place rules dialog on phones and fullscreen game displays. Extend the existing RSD Dialog with browser focus entry/restoration, Tab containment, Escape dismissal and inert background content while open. Constrain the panel to the available overlay height and allow the body to scroll with the header and footer visible.

Keep the public controlled-open API and backdrop-close behavior. Isolate DOM lifecycle work in a browser/default adapter with a native fallback; native modal interaction is outside this browser-consumer verification. BOX-4 covers the separate web-component Dialog/Drawer and is not reopened here.
