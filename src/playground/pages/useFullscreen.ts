import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'

// Whether `target` is the element shown full screen right now, kept in step with Esc and the browser's own UI
export function useFullscreen(target: RefObject<HTMLElement | null>) {
    const [active, setActive] = useState(false)
    useEffect(() => {
        const sync = () => setActive(!!target.current && document.fullscreenElement === target.current)
        document.addEventListener('fullscreenchange', sync)
        return () => document.removeEventListener('fullscreenchange', sync)
    }, [target])
    return active
}

// Fullscreen on any element isn't everywhere (iPhone Safari only allows it for video)
const subscribeNever = () => () => {}
export const useFullscreenSupported = () =>
    useSyncExternalStore(
        subscribeNever,
        () => !!document.fullscreenEnabled,
        () => false,
    )
