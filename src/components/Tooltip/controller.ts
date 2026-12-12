// Framework-neutral Tooltip behaviour, shared by the React and Vue builds.
// Decides when a tooltip shows and hides; the component only renders `open`.

export type TooltipTiming = {
    // Hover time before showing. Keyboard focus shows at once
    openDelay: number
    // Time to move the pointer from the trigger onto the tooltip before it hides (WCAG 1.4.13: hoverable)
    closeDelay: number
}

export const defaultTiming: TooltipTiming = { openDelay: 500, closeDelay: 150 }

// Moving from one tooltip to the next within this time skips the open delay
const SKIP_DELAY = 300

type Controller = ReturnType<typeof createTooltipController>

// Only one tooltip shows at a time, and the last close time lets the next one skip its delay
let current: Controller | null = null
let lastClosedAt = -Infinity

const now = () => Date.now()

export function createTooltipController(
    timing: () => TooltipTiming,
    isOpen: () => boolean,
    setOpen: (open: boolean) => void,
) {
    let hovered = false
    let focused = false
    // Escape hides it until the pointer leaves or focus moves (WCAG 1.4.13: dismissible)
    let dismissed = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const clear = () => {
        clearTimeout(timer)
        timer = undefined
    }

    const show = () => {
        clear()
        if (isOpen() || dismissed) return
        if (current && current !== controller) current.hide()
        current = controller
        setOpen(true)
    }

    const hide = () => {
        clear()
        if (current === controller) current = null
        if (!isOpen()) return
        lastClosedAt = now()
        setOpen(false)
    }

    const warm = () => (current !== null && current !== controller) || now() - lastClosedAt < SKIP_DELAY

    const controller = {
        hide,

        pointerEnter(pointerType: string) {
            // Touch has no hover; a tap focuses the trigger instead
            if (pointerType === 'touch') return
            hovered = true
            clear()
            if (isOpen() || dismissed) return
            const delay = warm() ? 0 : timing().openDelay
            if (delay === 0) show()
            else timer = setTimeout(show, delay)
        },

        pointerLeave() {
            hovered = false
            dismissed = false
            clear()
            if (!isOpen() || focused) return
            timer = setTimeout(hide, timing().closeDelay)
        },

        // `visible`: keyboard focus (:focus-visible). A mouse click also focuses the trigger,
        // but that shouldn't pop the tooltip up again
        focus(visible: boolean) {
            focused = true
            if (visible) show()
        },

        blur() {
            focused = false
            dismissed = false
            if (!hovered) hide()
        },

        // Returns true when it hid a tooltip, so the key can stop there
        escape() {
            if (!isOpen()) return false
            dismissed = true
            hide()
            return true
        },

        destroy() {
            clear()
            if (current === controller) current = null
        },
    }

    return controller
}

// :focus-visible where the browser knows it; otherwise treat focus as visible
export function isFocusVisible(el: Element) {
    try {
        return el.matches(':focus-visible')
    } catch {
        return true
    }
}

/**
 * Escape while a tooltip shows hides it, and only it: listened to in the capture phase and
 * stopped there, so a Menu or Dialog around the trigger stays open.
 */
export function onEscape(handler: () => boolean) {
    const listener = (event: KeyboardEvent) => {
        if (event.key !== 'Escape') return
        if (handler()) {
            event.preventDefault()
            event.stopPropagation()
        }
    }
    document.addEventListener('keydown', listener, true)
    return () => document.removeEventListener('keydown', listener, true)
}
