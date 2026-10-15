# @box-model/rsd

React Strict DOM implementation of the Box Model design system.

## Overview

This library provides React components built with [React Strict DOM](https://github.com/nicksaunders/react-strict-dom) for cross-platform compatibility (web, iOS, Android).

## Status

**In development** — Components, tokens, and Storybook examples are implemented. Web consumers can compile the local source; cross-platform parity and package publishing are still being developed.

## Local web consumers

A sibling application can link this source package during development:

```json
{
  "dependencies": {
    "@box-model/rsd": "link:../box-model.dev/libs/rsd"
  }
}
```

Import component subpaths to compile only the components in use:

```tsx
import { Button } from '@box-model/rsd/button';
import { Input } from '@box-model/rsd/input';
import { colorTokens } from '@box-model/rsd/tokens.stylex';
```

The consumer must compile RSD source **and its web runtime** with `react-strict-dom/babel-preset`, configure StyleX for `.stylex` token modules, and include the source/runtime in `react-strict-dom/postcss-plugin` extraction. Deduplicate React and RSD when resolving a linked package. Toy Box in `../toy-box.app` is a working TanStack Start/Vite consumer.

Input and Select forward `id`, `aria-label`, and `aria-describedby` to their controls so callers can use visible labels and help text. Input also accepts name, autocomplete, maximum length, invalid-state, and keyboard props. Native URL opening lives in `utils/linking.native.ts`; web consumers do not need React Native to render Button or Link.

## Design Principles

### React Strict DOM Patterns

All components use RSD primitives:

- `html.*` elements instead of native HTML (`html.div`, `html.span`, `html.button`)
- `css.create()` for styles (StyleX-based, compile-time CSS-in-JS)
- `css.defineVars()` for design tokens
- `css.createTheme()` for theme variations

### Example Component

```tsx
import { css, html } from 'react-strict-dom';
import { buttonTokens } from '../tokens.stylex';

const styles = css.create({
  button: {
    backgroundColor: buttonTokens.primaryBackgroundRest,
    paddingTop: buttonTokens.paddingBlockMd,
    paddingBottom: buttonTokens.paddingBlockMd,
    paddingLeft: buttonTokens.paddingInlineMd,
    paddingRight: buttonTokens.paddingInlineMd,
    borderRadius: 0,
    borderWidth: 0,
    cursor: 'pointer',
  },
});

export function Button({ children, onClick }: ButtonProps) {
  return (
    <html.button onClick={onClick} style={styles.button}>
      <html.span>{children}</html.span>
    </html.button>
  );
}
```

## Platform-Specific Overrides

Components support platform-specific implementations via file extensions:

```
src/button/
├── index.ts           # Default/shared implementation
├── index.web.ts       # Web-specific (optional)
├── index.native.ts    # Native-specific (optional)
```

## Relationship to @box-model/web

| Package          | Technology         | Use Case                            |
| ---------------- | ------------------ | ----------------------------------- |
| `@box-model/web` | Lit Web Components | Web-only, framework-agnostic        |
| `@box-model/rsd` | React Strict DOM   | Cross-platform React (web + native) |

Both packages share design tokens from `@box-model/tokens`.

## Development

```bash
# Run Storybook
npx nx storybook rsd

# Build library
npx nx build-lib rsd

# Run tests
npx nx test rsd
```

## References

- [React Strict DOM](https://github.com/nicksaunders/react-strict-dom)
- [StyleX Documentation](https://stylexjs.com/)
