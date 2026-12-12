# @olilm/components

Accessible, headless components for React and Vue. One package, two entry points:

```ts
import { Accordion, Button, ToggleButton, ToggleGroup, Carousel, Dialog, Disclosure, Menu, Menubar, Popover, Tabs, Tooltip, Alert, announce, Link, Breadcrumb, SkipLink, checkLandmarks, Meter, Switch, Checkbox, groupChecked, RadioGroup, Slider, Combobox, comboboxFilter, TreeView } from '@olilm/components'     // React 18+
import { Accordion, Button, ToggleButton, ToggleGroup, Carousel, Dialog, Disclosure, Menu, Menubar, Popover, Tabs, Tooltip, Alert, announce, Link, Breadcrumb, SkipLink, checkLandmarks, Meter, Switch, Checkbox, groupChecked, RadioGroup, Slider, Combobox, comboboxFilter, TreeView } from '@olilm/components/vue' // Vue 3.5+
```

React and Vue are both optional peer dependencies, so you only install the one you use.

## Vue

The Vue components behave like the React ones: same markup, same ARIA, same keyboard support, same carousel motion. Where React passes a function, Vue uses its own conventions:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Accordion, ToggleButton, Carousel } from '@olilm/components/vue'
const bold = ref(false)
</script>

<template>
    <Accordion type="single" default-value="one">
        <Accordion.Item value="one">
            <Accordion.Trigger heading-tag="h2">What is this?</Accordion.Trigger>
            <Accordion.Panel>An accessible accordion.</Accordion.Panel>
        </Accordion.Item>
    </Accordion>

    <ToggleButton v-model:pressed="bold">Bold</ToggleButton>

    <Carousel aria-label="Featured work" type="infinite" :drag="{ momentum: true }" @slide-change="onSlide">
        <Carousel.Track>
            <Carousel.Slide v-for="item in items" :key="item.id">{{ item.title }}</Carousel.Slide>
        </Carousel.Track>
        <Carousel.Prev>←</Carousel.Prev>
        <Carousel.Dots dot-class="dot" />
        <Carousel.Next>→</Carousel.Next>
    </Carousel>
</template>
```

| React                                                 | Vue                                                                  |
| ----------------------------------------------------- | -------------------------------------------------------------------- |
| `onSlideChange`, `onPlayingChange`, `onDragChange`    | `@slide-change`, `@playing-change`, `@drag-change`                   |
| `<ToggleButton pressed onPressedChange>`              | `<ToggleButton v-model:pressed>` (or `default-pressed` uncontrolled) |
| `<Tabs value onValueChange>`                          | `<Tabs v-model:value>` (or `default-value` uncontrolled)             |
| `<ToggleGroup type value onValueChange>`              | `<ToggleGroup type v-model:value>` (or `default-value` uncontrolled) |
| `<Dialog open onOpenChange>`                          | `<Dialog v-model:open>` (or `default-open` uncontrolled)             |
| `onCancel` on `Dialog.Content` (Escape)               | `@cancel`; `preventDefault()` in either keeps it open                |
| `<Menu open onOpenChange>`                            | `<Menu v-model:open>` (or `default-open` uncontrolled)               |
| `<Menu.Item onSelect>`                                | `<Menu.Item @select>`; `preventDefault()` keeps the menu open        |
| `<Menu.CheckboxItem checked onCheckedChange>`         | `<Menu.CheckboxItem v-model:checked>`, slot gets `{ checked }`       |
| `<Menu.RadioGroup value onValueChange>`               | `<Menu.RadioGroup v-model:value>`; RadioItem slot gets `{ checked }` |
| `<Tooltip open onOpenChange>`, `<Popover …>`          | `<Tooltip v-model:open>`, `<Popover v-model:open>` (both optional)   |
| `<Checkbox checked onCheckedChange>` (`'mixed'` too)  | `<Checkbox v-model:checked>` (or `default-checked`)                  |
| `<RadioGroup value onValueChange>`                    | `<RadioGroup v-model:value>` (or `default-value` uncontrolled)       |
| `<Slider value onValueChange onValueCommit>` (arrays) | `<Slider v-model:value @value-commit>`; `<Slider.Thumb :index>`      |
| `<Combobox value onValueChange inputValue onInputValueChange>` | `<Combobox v-model:value v-model:input-value>`, `@open-change` |
| `<TreeView selected onSelectedChange expanded onExpandedChange>` | `<TreeView v-model:selected v-model:expanded>`              |
| `<Switch checked onCheckedChange>`                    | `<Switch v-model:checked>` (or `default-checked`), slot gets `{ checked }` |
| `<Disclosure open onOpenChange>`                      | `<Disclosure v-model:open>` (or `default-open` uncontrolled)         |
| `<Disclosure.Trigger>{({ open }) => …}</…>`           | `#default="{ open }"` on `Disclosure.Trigger` or `Disclosure`       |
| `<Meter.Value>{({ percent, text }) => …}</…>`         | `<Meter.Value>` with `#default="{ percent, text }"`                |
| `children` as a function on `Button`, `ToggleButton`  | default scoped slot: `#default="{ disabled, loading, pressed }"`     |
| `className` / `style` as functions on `Button`        | plain `class` / `style`, plus `data-disabled`, `data-loading`, `data-pressed` |
| `<Carousel.Dots dotClassName>{(dot) => …}</…>`        | `<Carousel.Dots dot-class>` with `#default="{ index, active, count }"` |
| `<Carousel.PlayPause>`                                | the same, and its slot gets `{ playing }` to swap icons              |
| `ref` on `Button`                                     | template ref gives `{ el, focus() }`                                 |
| `useCarouselState()` returns values                   | returns read-only refs: `activeIndex.value`                          |
| `useCarouselFrame(callback)`                          | the same                                                             |
| `Accordion.Item` ≡ `AccordionItem` (and so on)        | the same: dot syntax and named exports both work                     |

Attributes and listeners you put on a part go where they would in React: on the `<button>` for triggers and buttons, on the wrapping element otherwise. On `Carousel.Prev` and `Carousel.Next`, your `@click` only runs when the button can move.

Server rendering (Nuxt, `vue/server-renderer`) works: slides, labels, dots and Prev/Next are all rendered on the server, and nothing touches `window` until mount.

Run `npm run dev` and open `/vue.html` for the Vue playground.

## Carousel in Next.js (App Router)

Every component in this package is a Client Component. You can render them from a Server Component, such as a `page.tsx` or `layout.tsx` in the App Router, but you **can't use the dot syntax there**:

```tsx
// app/page.tsx (a Server Component)
import { Carousel } from '@olilm/components'

<Carousel.Track>  // ❌ Error: you cannot dot into a client module from a server component
```

From the server, Next.js only sees each export as a reference to client code. It can't reach the properties attached to that reference, so `Carousel.Track` doesn't exist there. Import each part as its own named export instead:

```tsx
// app/page.tsx (a Server Component)
import {
    Carousel,
    CarouselTrack,
    CarouselSlide,
    CarouselPrev,
    CarouselNext,
    CarouselPlayPause,
    CarouselDots,
} from '@olilm/components'

export default function Page() {
    return (
        <Carousel aria-label="Featured work" type="infinite">
            <CarouselTrack>
                <CarouselSlide>One</CarouselSlide>
                <CarouselSlide>Two</CarouselSlide>
                <CarouselSlide>Three</CarouselSlide>
            </CarouselTrack>
            <CarouselPrev />
            <CarouselNext />
            <CarouselPlayPause />
            <CarouselDots />
        </Carousel>
    )
}
```

| Dot syntax           | Named export        |
| -------------------- | ------------------- |
| `Carousel.Track`     | `CarouselTrack`     |
| `Carousel.Slide`     | `CarouselSlide`     |
| `Carousel.Prev`      | `CarouselPrev`      |
| `Carousel.Next`      | `CarouselNext`      |
| `Carousel.PlayPause` | `CarouselPlayPause` |
| `Carousel.Dots`      | `CarouselDots`      |

The two forms are the same components. Dot syntax still works inside any file marked `"use client"`, and in apps that don't use React Server Components, like Vite or the Next.js Pages Router.

**Hooks need a Client Component.** `useCarouselState` and `useCarouselFrame` can't run in a Server Component. Put your custom controls in their own `"use client"` file and render them inside `<Carousel>`:

```tsx
// app/SlideCounter.tsx
'use client'
import { useCarouselState } from '@olilm/components'

export function SlideCounter() {
    const { activeIndex, slideCount } = useCarouselState()
    return <p>{activeIndex + 1} / {slideCount}</p>
}
```

**Functions can't cross from server to client.** A Server Component can only pass serializable props, so these need a `"use client"` wrapper:

- `onSlideChange`, `onPlayingChange`, `onDragChange`
- an `easing` function in the `autoPlay` options
- the `goTo`, `slide` and `status` entries of `labels`, which are functions. Plain string labels like `prev` and `pause` are fine.
- a render function as the children of `CarouselDots`

```tsx
// app/FeaturedCarousel.tsx
'use client'
import { Carousel, CarouselTrack, CarouselSlide, CarouselPrev, CarouselNext } from '@olilm/components'

export function FeaturedCarousel({ slides }: { slides: string[] }) {
    return (
        <Carousel
            aria-label="Projets vedettes"
            labels={{
                prev: 'Diapositive précédente',
                next: 'Diapositive suivante',
                slide: (index, count) => `${index} sur ${count}`,
            }}
            onSlideChange={(index) => console.log(index)}
        >
            <CarouselTrack>
                {slides.map((text) => <CarouselSlide key={text}>{text}</CarouselSlide>)}
            </CarouselTrack>
            <CarouselPrev />
            <CarouselNext />
        </Carousel>
    )
}
```

The Server Component then renders `<FeaturedCarousel slides={...} />` and passes it only plain data.

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
