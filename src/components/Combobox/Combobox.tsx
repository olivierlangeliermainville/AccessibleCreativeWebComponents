"use client"
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { defaultFilter, initialActive, inputKeyAction, isDev, moveActive, scrollIntoView, valueOf, type ComboboxFilter } from './logic'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type OptionInfo = { text: string; disabled: boolean }

type ComboboxContextValue = {
    open: boolean
    // The list is open and has something to show
    expanded: boolean
    inputValue: string
    value: string | null
    activeId: string | null
    setActiveId: (id: string | null) => void
    inputId: string
    listboxId: string
    labelId: string
    hasLabel: boolean
    listbox: React.RefObject<HTMLDivElement | null>
    input: React.RefObject<HTMLInputElement | null>
    visibleCount: number
    isVisible: (value: string) => boolean
    register: (value: string, text: string, disabled: boolean) => () => void
    setHasLabel: (has: boolean) => void
    openList: (highlight: 'first' | 'last' | null) => void
    close: () => void
    type: (text: string) => void
    select: (value: string) => void
    clear: () => void
    leave: () => void
}

const ComboboxContext = createContext<ComboboxContextValue | null>(null)

function useCombobox(part: string) {
    const context = useContext(ComboboxContext)
    if (!context) throw new Error(`Combobox.${part} must be used inside <Combobox>`)
    return context
}

export type ComboboxProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange'> & {
    // The chosen option's value. Controlled
    value?: string | null
    // Uncontrolled starting value
    defaultValue?: string | null
    onValueChange?: (value: string | null) => void
    // The text in the field. Controlled, e.g. to fetch options as the user types
    inputValue?: string
    defaultInputValue?: string
    onInputValueChange?: (text: string) => void
    onOpenChange?: (open: boolean) => void
    // Which options show for the typed text. false shows every option (you filter, e.g. on the server)
    filter?: ComboboxFilter | false
    // Keep text that matches no option when focus leaves. Otherwise the field goes back to the chosen option
    allowCustomValue?: boolean
}

// A text field with a list of suggestions (APG combobox, list autocomplete, manual selection).
// Typing filters the list; Down/Up open it and move the highlight; Enter chooses; Escape closes,
// or clears the field when closed. Focus stays in the field the whole time.
export default function Combobox({
    value,
    defaultValue = null,
    onValueChange,
    inputValue,
    defaultInputValue = '',
    onInputValueChange,
    onOpenChange,
    filter = defaultFilter,
    allowCustomValue = false,
    children,
    ...props
}: ComboboxProps) {
    const [ownValue, setOwnValue] = useState(defaultValue)
    const [ownInput, setOwnInput] = useState(defaultInputValue)
    const [open, setOpenState] = useState(false)
    // What the user typed since the list last opened: only that filters
    const [query, setQuery] = useState('')
    const [activeId, setActiveId] = useState<string | null>(null)
    const [options, setOptions] = useState<Record<string, OptionInfo>>({})
    const [hasLabel, setHasLabel] = useState(false)

    const valueControlled = value !== undefined
    const inputControlled = inputValue !== undefined
    const currentValue = valueControlled ? value : ownValue
    const currentInput = inputControlled ? inputValue : ownInput

    const inputId = useId()
    const listboxId = useId()
    const labelId = useId()
    const listbox = useRef<HTMLDivElement | null>(null)
    const input = useRef<HTMLInputElement | null>(null)
    const pendingHighlight = useRef<'first' | 'last' | null>(null)

    const isVisible = (optionValue: string) => filter === false || query.trim() === '' || filter(options[optionValue]?.text ?? '', query)
    const visibleCount = Object.keys(options).filter(isVisible).length
    const expanded = open && visibleCount > 0
    const label = currentValue !== null ? options[currentValue]?.text : undefined

    const setOpen = (next: boolean) => {
        if (next === open) return
        setOpenState(next)
        onOpenChange?.(next)
    }
    const setText = (text: string) => {
        if (!inputControlled) setOwnInput(text)
        onInputValueChange?.(text)
    }
    const setValue = (next: string | null) => {
        if (next === currentValue) return
        if (!valueControlled) setOwnValue(next)
        onValueChange?.(next)
    }

    const register = useCallback((optionValue: string, text: string, disabled: boolean) => {
        setOptions((all) => (all[optionValue]?.text === text && all[optionValue]?.disabled === disabled ? all : { ...all, [optionValue]: { text, disabled } }))
        return () => setOptions((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== optionValue)))
    }, [])

    // The field shows the chosen option's text when the value changes (or its option appears)
    const synced = useRef<{ value: string | null; label: string | undefined } | null>(null)
    useIsomorphicLayoutEffect(() => {
        const previous = synced.current
        synced.current = { value: currentValue, label }
        if (inputControlled || (previous && previous.value === currentValue && previous.label === label)) return
        // On mount with nothing chosen, keep defaultInputValue
        if (!previous && currentValue === null) return
        if (label !== undefined || currentValue === null) setOwnInput(label ?? '')
    }, [currentValue, label, inputControlled])

    // Highlight once the list is open and filtered
    useIsomorphicLayoutEffect(() => {
        if (!open || !pendingHighlight.current) return
        setActiveId(initialActive(listbox.current, currentValue, pendingHighlight.current))
        pendingHighlight.current = null
    }, [open, currentValue])

    useEffect(() => scrollIntoView(listbox.current, activeId), [activeId])

    const context: ComboboxContextValue = {
        open,
        expanded,
        inputValue: currentInput,
        value: currentValue,
        activeId: expanded ? activeId : null,
        setActiveId,
        inputId,
        listboxId,
        labelId,
        hasLabel,
        listbox,
        input,
        visibleCount,
        isVisible,
        register,
        setHasLabel,
        openList: (highlight) => {
            setQuery('')
            setActiveId(null)
            pendingHighlight.current = highlight
            setOpen(true)
        },
        close: () => {
            setOpen(false)
            setActiveId(null)
        },
        type: (text) => {
            setText(text)
            setQuery(text)
            setActiveId(null)
            setOpen(true)
        },
        select: (optionValue) => {
            setValue(optionValue)
            setText(options[optionValue]?.text ?? optionValue)
            setQuery('')
            setActiveId(null)
            setOpen(false)
        },
        clear: () => {
            setText('')
            setValue(null)
            setQuery('')
        },
        // Focus left the field
        leave: () => {
            setOpen(false)
            setActiveId(null)
            if (allowCustomValue) return
            if (currentInput.trim() === '') setValue(null)
            else if (currentInput !== (label ?? '')) setText(label ?? '')
        },
    }

    return (
        <ComboboxContext.Provider value={context}>
            <div {...props} data-open={expanded ? '' : undefined}>
                {children}
            </div>
        </ComboboxContext.Provider>
    )
}

// The visible label of the field
export function ComboboxLabel({ children, ...props }: React.ComponentPropsWithoutRef<'label'>) {
    const { labelId, inputId, setHasLabel } = useCombobox('Label')
    useIsomorphicLayoutEffect(() => {
        setHasLabel(true)
        return () => setHasLabel(false)
    }, [setHasLabel])
    return (
        <label {...props} id={labelId} htmlFor={inputId}>
            {children}
        </label>
    )
}

// The text field (role="combobox"). Other input attributes (placeholder, name, required) pass through
export function ComboboxInput({ onChange, onKeyDown, onBlur, ...props }: Omit<React.ComponentPropsWithoutRef<'input'>, 'value' | 'defaultValue' | 'type'>) {
    const { expanded, activeId, listbox, input, inputId, listboxId, inputValue, value, type, clear, openList, setActiveId, close, select, leave } = useCombobox('Input')

    return (
        <input
            autoComplete="off"
            {...props}
            ref={input}
            id={inputId}
            type="text"
            role="combobox"
            aria-expanded={expanded}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={activeId ?? undefined}
            value={inputValue}
            onChange={(event) => {
                onChange?.(event)
                type(event.currentTarget.value)
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event)
                if (event.defaultPrevented) return
                const action = inputKeyAction(event, expanded, activeId !== null)
                if (!action) return
                if (action.type === 'clear') {
                    if (inputValue !== '' || value !== null) {
                        event.preventDefault()
                        clear()
                    }
                    return
                }
                event.preventDefault()
                if (action.type === 'open') openList(action.highlight)
                else if (action.type === 'move') setActiveId(moveActive(listbox.current, activeId, action.move))
                else if (action.type === 'close') close()
                else if (action.type === 'select') {
                    const chosen = valueOf(listbox.current, activeId)
                    if (chosen !== null) select(chosen)
                }
            }}
            onBlur={(event) => {
                onBlur?.(event)
                leave()
            }}
        />
    )
}

// Optional button that opens and closes the list. Out of the tab order (the field has the keys);
// named by the label unless you give it aria-label
export function ComboboxTrigger({ children, onClick, onPointerDown, ...props }: React.ComponentPropsWithoutRef<'button'>) {
    const { hasLabel, labelId, listboxId, expanded, input, close, openList } = useCombobox('Trigger')
    return (
        <button
            aria-labelledby={props['aria-label'] || !hasLabel ? undefined : labelId}
            {...props}
            type="button"
            tabIndex={-1}
            aria-controls={listboxId}
            aria-expanded={expanded}
            onPointerDown={(event) => {
                onPointerDown?.(event)
                // Keep focus in the field
                event.preventDefault()
            }}
            onClick={(event) => {
                onClick?.(event)
                if (event.defaultPrevented) return
                input.current?.focus()
                if (expanded) close()
                else openList(null)
            }}
        >
            {children}
        </button>
    )
}

// The popup list. Hidden while closed or when nothing matches
export function ComboboxListbox({ children, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const { hasLabel, labelId, listbox, listboxId, expanded } = useCombobox('Listbox')
    return (
        <div
            aria-labelledby={props['aria-label'] || !hasLabel ? undefined : labelId}
            {...props}
            ref={listbox}
            id={listboxId}
            role="listbox"
            hidden={!expanded}
        >
            {children}
        </div>
    )
}

export type ComboboxOptionProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'children'> & {
    value: string
    // The text that filters and fills the field. Needed when children isn't plain text
    textValue?: string
    disabled?: boolean
    // A function gets { selected, highlighted }
    children?: ReactNode | ((state: { selected: boolean; highlighted: boolean }) => ReactNode)
}

export function ComboboxOption({ value, textValue, disabled = false, children, onClick, onPointerDown, onPointerMove, ...props }: ComboboxOptionProps) {
    const { register, activeId, value: chosenValue, isVisible, setActiveId, select } = useCombobox('Option')
    const id = useId()
    const text = textValue ?? (typeof children === 'string' ? children : '')
    const highlighted = activeId === id
    const selected = chosenValue === value

    useIsomorphicLayoutEffect(() => register(value, text, disabled), [register, value, text, disabled])
    useEffect(() => {
        if (!text && isDev()) console.warn(`Combobox.Option "${value}" has no text to filter and fill the field. Add textValue.`)
    }, [text, value])

    return (
        <div
            {...props}
            id={id}
            role="option"
            // The APG combobox marks the highlighted option as selected (it is where Enter goes)
            aria-selected={highlighted}
            aria-disabled={disabled || undefined}
            hidden={!isVisible(value)}
            data-value={value}
            data-highlighted={highlighted ? '' : undefined}
            data-selected={selected ? '' : undefined}
            data-disabled={disabled ? '' : undefined}
            onPointerDown={(event) => {
                onPointerDown?.(event)
                // Keep focus in the field
                event.preventDefault()
            }}
            onPointerMove={(event) => {
                onPointerMove?.(event)
                if (!disabled && !highlighted) setActiveId(id)
            }}
            onClick={(event) => {
                onClick?.(event)
                if (!disabled && !event.defaultPrevented) select(value)
            }}
        >
            {typeof children === 'function' ? children({ selected, highlighted }) : children}
        </div>
    )
}

// Shown (and announced, politely) while the list is open and nothing matches
export function ComboboxEmpty({ children, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const { open, inputValue, visibleCount } = useCombobox('Empty')
    const show = open && inputValue.trim() !== '' && visibleCount === 0
    return (
        <div {...props} role="status">
            {show ? children : null}
        </div>
    )
}
