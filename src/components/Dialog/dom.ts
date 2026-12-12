// Framework-neutral Dialog code, shared by the React and Vue builds

const TABBABLE = [
    'a[href]',
    'area[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'iframe',
    'audio[controls]',
    'video[controls]',
    'summary',
    '[contenteditable]:not([contenteditable="false"])',
    '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * Where focus goes when the dialog opens: an element marked `data-autofocus` (or `autofocus`),
 * else the first thing you can tab to, else the dialog itself.
 */
export function focusInitial(dialog: HTMLDialogElement) {
    const target =
        dialog.querySelector<HTMLElement>('[data-autofocus], [autofocus]') ??
        Array.from(dialog.querySelectorAll<HTMLElement>(TABBABLE)).find((el) => !el.closest('[hidden], [inert]'))
    if (target) {
        target.focus()
        return
    }
    if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1')
    dialog.focus()
}

/**
 * Gives focus back to what had it before the dialog opened (usually the trigger). Falls back
 * to `fallback` when that element is gone or can't take focus any more.
 */
export function restoreFocus(previous: Element | null, fallback: HTMLElement | null) {
    const candidates = [previous, fallback]
    for (const el of candidates) {
        if (el instanceof HTMLElement && el.isConnected && el !== document.body) {
            el.focus()
            if (document.activeElement === el) return
        }
    }
}

// Several dialogs can be open at once (a confirm on top of a form). The page unlocks with the last one.
let locks = 0
let saved: { overflow: string; paddingRight: string } | null = null

/**
 * Stops the page behind the dialog from scrolling. The scrollbar's width is added as padding
 * so the page doesn't jump sideways. Returns the unlock function, safe to call twice.
 */
export function lockScroll() {
    const html = document.documentElement
    if (locks++ === 0) {
        saved = { overflow: html.style.overflow, paddingRight: html.style.paddingRight }
        const scrollbar = window.innerWidth - html.clientWidth
        if (scrollbar > 0) {
            const current = parseFloat(getComputedStyle(html).paddingRight) || 0
            html.style.paddingRight = `${current + scrollbar}px`
        }
        html.style.overflow = 'hidden'
    }
    let released = false
    return () => {
        if (released) return
        released = true
        if (--locks === 0 && saved) {
            html.style.overflow = saved.overflow
            html.style.paddingRight = saved.paddingRight
            saved = null
        }
    }
}

/**
 * A click on the ::backdrop is reported on the <dialog> itself, as is a click on the dialog's own
 * padding. Only the first is outside the dialog's box.
 */
export function isOnBackdrop(dialog: HTMLDialogElement, event: { target: EventTarget | null; clientX: number; clientY: number }) {
    if (event.target !== dialog) return false
    const rect = dialog.getBoundingClientRect()
    return (
        event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
    )
}

// Bundlers (Vite, webpack, Next, Nuxt) replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

function isDev() {
    try {
        return process.env.NODE_ENV !== 'production'
    } catch {
        return false
    }
}

// Checks for the Title element itself, because its aria-labelledby may not be rendered yet
export function warnIfUnnamed(dialog: HTMLDialogElement, titleId: string) {
    if (!isDev()) return
    const named =
        dialog.getAttribute('aria-labelledby') || dialog.getAttribute('aria-label') || document.getElementById(titleId)
    if (!named) {
        console.warn('Dialog has no accessible name. Add a <Dialog.Title>, or aria-label on <Dialog.Content>.')
    }
}
