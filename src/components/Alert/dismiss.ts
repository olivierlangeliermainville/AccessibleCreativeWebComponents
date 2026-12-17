// Framework-neutral dismissal for Alert: timer, swipe and exit animation. Shared by the React and Vue builds

export type DismissReason = 'timeout' | 'swipe' | 'close'
export type SwipeDirection = 'left' | 'right' | 'up' | 'down'

export type DismissOptions = {
    // ms before the alert dismisses itself. Paused while hovered, focused, swiped or the tab is hidden
    dismissAfter?: number
    // The direction the alert can be dragged out. Leave out to turn dragging off
    swipeDirection?: SwipeDirection
    // px past which a release dismisses. A fast flick dismisses too
    swipeThreshold?: number
    // The exit starts: data-state="closing" is set, CSS animations and transitions run now
    onDismissStart?: (reason: DismissReason) => void
    // The exit animations are done: remove the alert
    onDismiss?: (reason: DismissReason) => void
}

export type DismissController = {
    dismiss: (reason: DismissReason) => void
    destroy: () => void
}

const FLICK_SPEED = 0.5 // px per ms
const DRAG_START = 4 // px before a press becomes a drag, so clicks inside still work

const horizontal = (d: SwipeDirection) => d === 'left' || d === 'right'
const sign = (d: SwipeDirection) => (d === 'left' || d === 'up' ? -1 : 1)

// Waits for the element's own finite animations and transitions, so a CSS exit can play.
// None (or no getAnimations, as in jsdom) means at once
function animationsDone(el: HTMLElement) {
    const running = el.getAnimations?.().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity) ?? []
    return Promise.allSettled(running.map((a) => a.finished))
}

/**
 * Wires dismissal onto an alert's element. Exposes its state for CSS:
 * - data-state="open" | "closing", data-dismiss-reason while closing
 * - data-swiping while dragged, data-swipe-direction
 * - --alert-swipe (px along the direction), --alert-swipe-x and --alert-swipe-y (px)
 */
export function createDismiss(el: HTMLElement, options: DismissOptions): DismissController {
    const { dismissAfter, swipeDirection, swipeThreshold = 80 } = options
    let closing = false
    let destroyed = false

    el.dataset.state = 'open'

    // Timer, paused while anything says so
    let remaining = dismissAfter && dismissAfter > 0 ? dismissAfter : 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let startedAt = 0
    const pauses = new Set<string>()

    function run() {
        if (!remaining || closing || pauses.size || timer) return
        startedAt = Date.now()
        timer = setTimeout(() => dismiss('timeout'), remaining)
    }
    function pause(why: string) {
        pauses.add(why)
        if (!timer) return
        clearTimeout(timer)
        timer = undefined
        remaining = Math.max(0, remaining - (Date.now() - startedAt))
    }
    function resume(why: string) {
        pauses.delete(why)
        run()
    }

    const onEnter = () => pause('hover')
    const onLeave = () => resume('hover')
    const onFocusIn = () => pause('focus')
    const onFocusOut = (e: FocusEvent) => {
        if (!el.contains(e.relatedTarget as Node | null)) resume('focus')
    }
    const onVisibility = () => (document.hidden ? pause('hidden') : resume('hidden'))

    // Swipe
    let pointer: number | undefined
    let origin = 0
    let offset = 0
    let dragging = false
    let lastMove = { at: 0, offset: 0 }
    let speed = 0
    let swallowClick = false

    function setOffset(px: number) {
        offset = px
        const h = swipeDirection && horizontal(swipeDirection)
        el.style.setProperty('--alert-swipe', `${Math.abs(px)}px`)
        el.style.setProperty('--alert-swipe-x', h ? `${px}px` : '0px')
        el.style.setProperty('--alert-swipe-y', h ? '0px' : `${px}px`)
    }
    const coord = (e: PointerEvent) => (horizontal(swipeDirection!) ? e.clientX : e.clientY)

    function onPointerDown(e: PointerEvent) {
        if (closing || pointer !== undefined || e.button !== 0) return
        // Leave text fields alone: selecting text there is not a swipe
        if ((e.target as Element).closest('input, textarea, select, [contenteditable]')) return
        pointer = e.pointerId
        origin = coord(e)
        dragging = false
        lastMove = { at: e.timeStamp, offset: 0 }
        speed = 0
    }
    function onPointerMove(e: PointerEvent) {
        if (e.pointerId !== pointer) return
        const delta = coord(e) - origin
        if (!dragging) {
            if (Math.abs(delta) < DRAG_START) return
            dragging = true
            el.setPointerCapture?.(e.pointerId)
            el.dataset.swiping = ''
            pause('swipe')
        }
        // Free in the swipe direction, a short rubber band the other way
        const along = delta * sign(swipeDirection!)
        const px = (along >= 0 ? along : -Math.sqrt(-along) * 2) * sign(swipeDirection!)
        const dt = e.timeStamp - lastMove.at
        if (dt > 0) speed = ((px - lastMove.offset) * sign(swipeDirection!)) / dt
        lastMove = { at: e.timeStamp, offset: px }
        setOffset(px)
    }
    function onPointerUp(e: PointerEvent) {
        if (e.pointerId !== pointer) return
        pointer = undefined
        if (!dragging) return
        dragging = false
        swallowClick = true
        setTimeout(() => (swallowClick = false))
        delete el.dataset.swiping
        const along = offset * sign(swipeDirection!)
        if (e.type === 'pointerup' && (along >= swipeThreshold || (along > DRAG_START && speed >= FLICK_SPEED))) {
            dismiss('swipe')
        } else {
            setOffset(0)
            resume('swipe')
        }
    }
    // A drag ends with a click on what was pressed: don't let it count
    function onClickCapture(e: MouseEvent) {
        if (!swallowClick) return
        swallowClick = false
        e.preventDefault()
        e.stopPropagation()
    }

    function dismiss(reason: DismissReason) {
        if (closing || destroyed) return
        closing = true
        clearTimeout(timer)
        timer = undefined
        el.dataset.state = 'closing'
        el.dataset.dismissReason = reason
        options.onDismissStart?.(reason)
        void animationsDone(el).then(() => {
            if (!destroyed) options.onDismiss?.(reason)
        })
    }

    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('focusin', onFocusIn)
    el.addEventListener('focusout', onFocusOut)
    document.addEventListener('visibilitychange', onVisibility)
    if (swipeDirection) {
        el.dataset.swipeDirection = swipeDirection
        // The browser keeps scrolling the other axis; ours is the swipe
        el.style.touchAction = horizontal(swipeDirection) ? 'pan-y' : 'pan-x'
        setOffset(0)
        el.addEventListener('pointerdown', onPointerDown)
        el.addEventListener('pointermove', onPointerMove)
        el.addEventListener('pointerup', onPointerUp)
        el.addEventListener('pointercancel', onPointerUp)
        el.addEventListener('click', onClickCapture, true)
    }
    if (el.matches(':hover')) pauses.add('hover')
    if (el.contains(document.activeElement)) pauses.add('focus')
    if (document.hidden) pauses.add('hidden')
    run()

    return {
        dismiss,
        destroy() {
            destroyed = true
            clearTimeout(timer)
            el.removeEventListener('pointerenter', onEnter)
            el.removeEventListener('pointerleave', onLeave)
            el.removeEventListener('focusin', onFocusIn)
            el.removeEventListener('focusout', onFocusOut)
            document.removeEventListener('visibilitychange', onVisibility)
            el.removeEventListener('pointerdown', onPointerDown)
            el.removeEventListener('pointermove', onPointerMove)
            el.removeEventListener('pointerup', onPointerUp)
            el.removeEventListener('pointercancel', onPointerUp)
            el.removeEventListener('click', onClickCapture, true)
        },
    }
}
