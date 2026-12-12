// Framework-neutral RadioGroup helpers, shared by the React and Vue builds

// Bundlers replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

function isDev() {
    try {
        return process.env.NODE_ENV !== 'production'
    } catch {
        return false
    }
}

export const itemAttributes = (checked: boolean, disabled: boolean) => ({
    'data-state': checked ? 'checked' : 'unchecked',
    'data-disabled': disabled ? '' : undefined,
})

/** Warns in development when the group, or one of its radios, has no accessible name. */
export function warnIfUnnamed(group: HTMLElement | null, labelId: string) {
    if (!isDev() || !group) return
    // The Label part may have mounted without the group re-rendering yet: look for it too
    const hasLabelPart = Array.from(group.querySelectorAll('[id]')).some((el) => el.id === labelId)
    if (!group.getAttribute('aria-label')?.trim() && !group.getAttribute('aria-labelledby') && !hasLabelPart) {
        console.warn('RadioGroup has no accessible name. Add <RadioGroup.Label>, aria-label or aria-labelledby: the question the options answer.')
    }
    group.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((radio) => {
        const named = radio.getAttribute('aria-label')?.trim() || radio.getAttribute('aria-labelledby') || (radio.labels && radio.labels.length > 0)
        if (!named) console.warn(`RadioGroup radio "${radio.value}" has no accessible name. Wrap it in a <label> or use <label for>.`)
    })
}
