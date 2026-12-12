// Framework-neutral Checkbox helpers, shared by the React and Vue builds

export type CheckedState = boolean | 'mixed'

// Bundlers replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

function isDev() {
    try {
        return process.env.NODE_ENV !== 'production'
    } catch {
        return false
    }
}

/** The state a parent checkbox shows for its children: all on, all off, or mixed. */
export function groupChecked(values: readonly boolean[]): CheckedState {
    if (values.length === 0) return false
    const on = values.filter(Boolean).length
    return on === 0 ? false : on === values.length ? true : 'mixed'
}

/** The DOM side of the state: indeterminate can only be set as a property, never in HTML. */
export function syncInput(input: HTMLInputElement | null, state: CheckedState) {
    if (!input) return
    input.indeterminate = state === 'mixed'
    input.checked = state === true
}

export const stateAttributes = (state: CheckedState) => ({
    'data-state': state === 'mixed' ? 'mixed' : state ? 'checked' : 'unchecked',
})

export function warnIfUnnamed(input: HTMLInputElement | null) {
    if (!isDev() || !input) return
    const named =
        input.getAttribute('aria-label')?.trim() ||
        input.getAttribute('aria-labelledby') ||
        input.getAttribute('title') ||
        (input.labels && input.labels.length > 0)
    if (!named) console.warn('Checkbox has no accessible name. Wrap it in a <label>, or use <label for>, aria-label or aria-labelledby.')
}
