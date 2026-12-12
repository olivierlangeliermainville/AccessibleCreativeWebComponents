"use client"
import { createContext, forwardRef, useCallback, useContext, useEffect, useRef, useState } from 'react'
import ToggleButton, { type ToggleButtonProps } from '../Button/ToggleButton'
import { enabled, rovingTarget, type Orientation } from '../Helpers/roving'
import {
    fromList,
    ITEM_ATTR,
    nextList,
    ownGroupItems,
    pickTabStop,
    ROOT_ATTR,
    toList,
    type ToggleGroupType,
} from './logic'

export type { ToggleGroupType }
export type ToggleGroupOrientation = Orientation

type ToggleGroupContextValue = {
    pressed: string[]
    toggle: (value: string, pressed: boolean) => void
    disabled: boolean
    tabStop: string | null
    setTabStop: (value: string) => void
    items: React.RefObject<Map<HTMLElement, string>>
}

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null)

function useToggleGroup() {
    const context = useContext(ToggleGroupContext)
    if (!context) throw new Error('ToggleGroup.Item must be used inside <ToggleGroup>')
    return context
}

type CommonProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'dir'> & {
    // Arrow keys to use: Left/Right or Up/Down
    orientation?: ToggleGroupOrientation
    // Wrap from the last item to the first with the arrow keys
    loop?: boolean
    // Disables every item
    disabled?: boolean
}

type SingleProps = CommonProps & {
    // One item pressed at most, like text alignment
    type: 'single'
    value?: string | null
    defaultValue?: string | null
    onValueChange?: (value: string | null) => void
    // false: pressing the pressed item does nothing, so one is always pressed
    allowEmpty?: boolean
}

type MultipleProps = CommonProps & {
    // Any number pressed, like bold, italic and underline
    type: 'multiple'
    value?: string[]
    defaultValue?: string[]
    onValueChange?: (value: string[]) => void
    allowEmpty?: never
}

export type ToggleGroupProps = SingleProps | MultipleProps

// A row of toggle buttons that works as one control: Tab reaches it once, arrow keys move inside.
// Give it a name with aria-label or aria-labelledby.
export default function ToggleGroup(props: ToggleGroupProps) {
    const {
        children,
        type,
        value,
        defaultValue,
        onValueChange,
        allowEmpty = true,
        orientation = 'horizontal',
        loop = true,
        disabled = false,
        onKeyDown,
        ...rest
    } = props

    const [ownList, setOwnList] = useState(() => toList(defaultValue))
    const isControlled = value !== undefined
    const pressed = isControlled ? toList(value) : ownList

    const root = useRef<HTMLDivElement>(null)
    const items = useRef(new Map<HTMLElement, string>())
    const [tabStop, setTabStop] = useState<string | null>(null)

    const toggle = (item: string, isPressed: boolean) => {
        const next = nextList(type, pressed, item, isPressed, allowEmpty)
        if (!next) return
        if (!isControlled) setOwnList(next)
        ;(onValueChange as ((v: string | string[] | null) => void) | undefined)?.(fromList(type, next))
    }

    // Keep the tab stop on an item that exists and is enabled. Runs after every render,
    // because items can be added, removed or disabled at any time. It only sets state when the
    // tab stop actually changes, so it can't loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs after every render on purpose
    useEffect(() => {
        if (!root.current) return
        const next = pickTabStop(root.current, (el) => items.current.get(el), pressed, tabStop)
        if (next !== tabStop) setTabStop(next)
    })

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || !root.current) return
        const current = (event.target as HTMLElement).closest<HTMLElement>(`[${ITEM_ATTR}]`)
        if (!current) return
        const target = rovingTarget(ownGroupItems(root.current).filter(enabled), current, event.key, orientation, root.current, loop)
        if (!target) return
        event.preventDefault()
        // Focus only: Space or Enter presses, so arrowing through never changes formatting by accident
        target.focus()
    }

    return (
        <ToggleGroupContext.Provider value={{ pressed, toggle, disabled, tabStop, setTabStop, items }}>
            <div
                {...rest}
                ref={root}
                role="group"
                {...{ [ROOT_ATTR]: '' }}
                data-orientation={orientation}
                data-disabled={disabled ? '' : undefined}
                onKeyDown={handleKeyDown}
            >
                {children}
            </div>
        </ToggleGroupContext.Provider>
    )
}

export type ToggleGroupItemProps = Omit<ToggleButtonProps, 'pressed' | 'defaultPressed' | 'onPressedChange' | 'value'> & {
    value: string
}

// One button in the group. Every Button prop works: loading, focusableWhenDisabled, function className…
export const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(function ToggleGroupItem(
    { value, disabled, onFocus, ...props },
    forwardedRef,
) {
    const group = useToggleGroup()
    const el = useRef<HTMLButtonElement | null>(null)

    const setRef = useCallback(
        (node: HTMLButtonElement | null) => {
            el.current = node
            if (typeof forwardedRef === 'function') forwardedRef(node)
            else if (forwardedRef) forwardedRef.current = node
        },
        [forwardedRef],
    )

    // Tell the group which value this element holds, for the tab stop
    useEffect(() => {
        const node = el.current
        const map = group.items.current
        if (!node) return
        map.set(node, value)
        return () => {
            map.delete(node)
        }
    }, [group.items, value])

    return (
        <ToggleButton
            {...props}
            {...{ [ITEM_ATTR]: '' }}
            ref={setRef}
            disabled={group.disabled || disabled}
            pressed={group.pressed.includes(value)}
            onPressedChange={(next) => group.toggle(value, next)}
            // Before mount (server render) every item is reachable; after, only the tab stop
            tabIndex={group.tabStop === null || group.tabStop === value ? 0 : -1}
            onFocus={(event) => {
                onFocus?.(event)
                group.setTabStop(value)
            }}
        />
    )
})
