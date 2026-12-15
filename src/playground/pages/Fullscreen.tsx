import type { RefObject } from 'react'
import { Button } from '../../components/Button'
import { ring } from '../styles/types'
import { useFullscreenSupported } from './useFullscreen'

/**
 * Shows `target` full screen, and back. The name changes with the state rather than using
 * aria-pressed, because "Exit full screen" says exactly what pressing it does. Hidden where
 * the browser can't do it.
 */
export function FullscreenButton({ target, active, className = '' }: { target: RefObject<HTMLElement | null>; active: boolean; className?: string }) {
    const supported = useFullscreenSupported()
    if (!supported) return null

    const toggle = () => {
        if (active) void document.exitFullscreen()
        else void target.current?.requestFullscreen().catch(() => {}) // refused, e.g. by a permissions policy
    }

    return (
        <Button
            onClick={toggle}
            className={`inline-flex cursor-pointer items-center gap-1.5 border border-white/10 bg-black/60 px-2 py-1 text-[11px] text-neutral-300 backdrop-blur hover:text-white ${ring} ${className}`}
        >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                {active ? <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" /> : <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />}
            </svg>
            {active ? 'Exit full screen' : 'Full screen'}
        </Button>
    )
}
