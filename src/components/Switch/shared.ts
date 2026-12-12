// Framework-neutral Switch helpers, shared by the React and Vue builds

// Bundlers replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

function isDev() {
    try {
        return process.env.NODE_ENV !== 'production'
    } catch {
        return false
    }
}

/** Warns in development when the switch has no accessible name (no label, text or aria-label). */
export function warnIfUnnamed(button: HTMLButtonElement | null) {
    if (!isDev() || !button) return
    const named =
        button.getAttribute('aria-label')?.trim() ||
        button.getAttribute('aria-labelledby') ||
        button.getAttribute('title') ||
        (button.labels && button.labels.length > 0) ||
        button.textContent?.trim()
    if (!named) {
        console.warn('Switch has no accessible name. Use <label htmlFor>, aria-label or aria-labelledby, with a label that stays the same when it toggles.')
    }
}

export const stateAttributes = (checked: boolean, disabled: boolean) => ({
    'data-state': checked ? 'checked' : 'unchecked',
    'data-checked': checked ? '' : undefined,
    'data-disabled': disabled ? '' : undefined,
})
