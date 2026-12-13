// Scroll direction. Framework-neutral, shared by the React and Vue builds.

export type ScrollDirection = 1 | -1

export type ScrollDirectionOptions = {
    threshold?: number // pixels to ignore, so tiny movements don't flip the direction (default 0)
    inverse?: boolean // swap the two values (default false)
}

/**
 * Calls `onChange` with -1 when the page scrolls down and 1 when it scrolls up
 * (the other way round with `inverse`). Returns a function that stops listening.
 *
 * React: `useEffect(() => watchScrollDirection(setDirection, options), [threshold, inverse])`
 * Vue: `onMounted(() => { stop = watchScrollDirection((d) => (direction.value = d), options) })`
 * and `onBeforeUnmount(() => stop())`
 */
export function watchScrollDirection(
    onChange: (direction: ScrollDirection) => void,
    { threshold = 0, inverse = false }: ScrollDirectionOptions = {},
) {
    let lastY = window.scrollY

    const update = () => {
        const currentY = window.scrollY
        const delta = currentY - lastY

        // Ignore tiny movements
        if (Math.abs(delta) <= threshold) return

        onChange(delta > 0 !== inverse ? -1 : 1)
        lastY = currentY
    }

    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
}
