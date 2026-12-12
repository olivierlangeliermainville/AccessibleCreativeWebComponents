# @olilm/components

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
