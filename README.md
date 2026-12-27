<div align="center">

<img src="docs/readme/icon.png" width="112" alt="One UI Icons icon">

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/title-dark.png">
    <img src="docs/readme/title.png" width="235" alt="One UI Icons">
  </picture>
</h1>

Use Samsung One UI icons as inline SVG components in React 18 and 19.

[![npm version](https://img.shields.io/npm/v/@thatjoshguy/oneui-icons)](https://www.npmjs.com/package/@thatjoshguy/oneui-icons)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![React 18 and 19](https://img.shields.io/badge/React-18%20%7C%2019-20232a?logo=react)](#quick-start)

[![Stars](https://img.shields.io/github/stars/thatjoshguy67/oneui-icons?style=flat)](https://github.com/thatjoshguy67/oneui-icons/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/thatjoshguy67/oneui-icons)](https://github.com/thatjoshguy67/oneui-icons/commits/)
[![Contributors](https://img.shields.io/github/contributors/thatjoshguy67/oneui-icons)](https://github.com/thatjoshguy67/oneui-icons/graphs/contributors)

[View&nbsp;on&nbsp;npm](https://www.npmjs.com/package/@thatjoshguy/oneui-icons) · [Browse&nbsp;SVGs](https://github.com/thatjoshguy67/oneui-icons/tree/main/SVG) · [Components](https://github.com/thatjoshguy67/oneui-icons/blob/main/src/index.ts) · [Quick&nbsp;start](#quick-start)

<img src="docs/one-ui-icons.png" width="820" alt="18 labelled icons including Phone, Wifi, Settings, AiTranscribe, MemoryCollection and SplitVideo">

</div>

## Quick start

The package includes TypeScript declarations, ES modules and CommonJS builds.

```sh
npm install @thatjoshguy/oneui-icons
```

Import icons by name so your bundler can remove unused components. Icons default to **white**. Use `color="currentColor"` to match the surrounding text in light and dark themes.

```tsx
import { Wifi } from '@thatjoshguy/oneui-icons';

export function ConnectionStatus() {
  return (
    <span>
      <Wifi size="1em" color="currentColor" aria-hidden="true" /> Connected
    </span>
  );
}
```

## Size, color and SVG props

| Prop | Type | Default | Usage |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Sets both width and height. Use `32` for pixels or `"1em"` to follow the font size. |
| `color` | `string` | `"white"` | Sets the icon color. Accepts CSS colors such as `"#2563eb"` or `"var(--accent)"`. |
| `className` | `string` | — | Applies a class to the root `<svg>`. |

Other SVG props, including `style`, event handlers and ARIA attributes, pass through to the root `<svg>`. Use the exported `IconProps` type when wrapping an icon.

```tsx
import { Warning, type IconProps } from '@thatjoshguy/oneui-icons';

export function WarningIcon(props: IconProps) {
  return <Warning size={20} color="#d97706" {...props} />;
}
```

### Accessible labels

When nearby text already conveys the meaning, hide the icon from screen readers with `aria-hidden="true"`. For an icon-only button, label the button. For a standalone status icon, label the SVG.

```tsx
import { Settings, WifiOff } from '@thatjoshguy/oneui-icons';

export function NetworkControls() {
  return (
    <div>
      <button type="button" aria-label="Network settings">
        <Settings color="currentColor" aria-hidden="true" />
      </button>
      <WifiOff color="currentColor" role="img" aria-label="Offline" />
    </div>
  );
}
```

## Find an icon

This source tree contains **1,735 icons** and **270 aliases**. The links above follow the main branch. For the exact names available in your installed version, use your editor’s autocomplete inside a named import.

Most filenames map to PascalCase component names. For example, `wifi_video_call.svg` becomes `WifiVideoCall`. You can also search by familiar alternatives.

| Component | Also exported as |
| --- | --- |
| `Delete` | `Trash`, `Bin` |
| `Settings` | `Gear` |
| `Add` | `Plus` |
| `Wifi` | `WiFi`, `Wireless` |

Each alias points to the same React component. The [alias generator](https://github.com/thatjoshguy67/oneui-icons/blob/main/scripts/aliases.js) also maps corresponding `Outline` and `Filled` variants where available.

If you’re building a gallery of the entire collection, deduplicate the exports by component identity. This intentionally loads the full set.

```ts
import * as Icons from '@thatjoshguy/oneui-icons';

const uniqueIcons = [...new Set(Object.values(Icons))];
```

## Development

From a checkout of [the repository](https://github.com/thatjoshguy67/oneui-icons), install dependencies, build the package and run the checks.

```sh
npm ci
npm run build
node scripts/check-generation.js
node scripts/check-icons.js
node scripts/check-aliases.js
```

To contribute an icon, add its source to `SVG/` and run `npm run build`. The build regenerates `src/icons/` and `src/index.ts` before compiling the package into `dist/`. Include the SVG and updated export index in your pull request. For an alias, edit `scripts/aliases.js` and rebuild.

## License

The package code is available under the [MIT License](https://github.com/thatjoshguy67/oneui-icons/blob/main/LICENSE). Original One UI artwork may be subject to separate licensing terms.

This project is independent of Samsung and is not endorsed by Samsung.
