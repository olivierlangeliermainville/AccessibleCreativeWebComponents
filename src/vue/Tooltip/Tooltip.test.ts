import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Tooltip } from './index'
import { Dialog } from '../Dialog'

// Tooltips share "one at a time" and "skip the delay right after another" across instances.
// Each test moves the clock far ahead so it starts cold.
let clock = 0
beforeEach(() => {
    // shouldAdvanceTime: Testing Library waits on a real setTimeout(0) after each action
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(Date.now() + 3_600_000 * ++clock)
})
afterEach(() => {
    vi.useRealTimers()
})

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
const wait = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await nextTick()
}

const tooltip = (props: Record<string, unknown> = {}, label = 'Save', text = 'Saves to your drafts') =>
    h(Tooltip, props, () => [h(Tooltip.Trigger, null, () => label), h(Tooltip.Content, null, () => text)])

function setup(props: Record<string, unknown> = {}) {
    return render({ render: () => [tooltip(props), h('button', { type: 'button' }, 'Elsewhere')] })
}

const trigger = () => screen.getByRole('button', { name: 'Save' })
const tip = () => screen.getByRole('tooltip', { hidden: true })

describe('Tooltip (Vue)', () => {
    it('has no axe violations and describes the trigger even while hidden', async () => {
        const { container } = setup()
        expect(tip()).not.toBeVisible()
        expect(trigger()).toHaveAccessibleDescription('Saves to your drafts')
        vi.useRealTimers()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('names an icon-only trigger with kind="label"', () => {
        render({ render: () => h(Tooltip, { kind: 'label' }, () => [h(Tooltip.Trigger, null, () => h('svg', { 'aria-hidden': 'true' })), h(Tooltip.Content, null, () => 'Settings')]) })
        expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument()
    })

    it('shows after the hover delay and stays while hovered', async () => {
        setup({ openDelay: 500 })
        await user().hover(trigger())
        await wait(400)
        expect(tip()).not.toBeVisible()
        await wait(100)
        expect(tip()).toBeVisible()
        await wait(60_000)
        expect(tip()).toBeVisible()
    })

    it('stays visible while the pointer moves onto the tooltip, hides after leaving', async () => {
        setup({ closeDelay: 150 })
        const u = user()
        await u.hover(trigger())
        await wait(500)
        await u.unhover(trigger())
        await wait(100)
        await u.hover(tip())
        await wait(1000)
        expect(tip()).toBeVisible()
        await u.unhover(tip())
        await wait(150)
        expect(tip()).not.toBeVisible()
    })

    it('shows at once on keyboard focus and hides on blur', async () => {
        setup()
        const u = user()
        await u.tab()
        expect(tip()).toBeVisible()
        await u.tab()
        expect(tip()).not.toBeVisible()
    })

    it('hides on Escape without moving focus, until you come back', async () => {
        setup()
        const u = user()
        await u.tab()
        await u.keyboard('{Escape}')
        expect(tip()).not.toBeVisible()
        expect(trigger()).toHaveFocus()
        await u.tab()
        await u.tab({ shift: true })
        expect(tip()).toBeVisible()
    })

    it('hides only itself on Escape inside a dialog', async () => {
        render({ render: () => h(Dialog, { defaultOpen: true }, () => h(Dialog.Content, { 'aria-label': 'Settings' }, () => tooltip())) })
        await nextTick()
        const u = user()
        // @testing-library/vue moves the mounted nodes into its container after mounting, which
        // silently drops the focus the dialog gave on open. One Tab puts it back on the trigger
        await u.tab()
        expect(trigger()).toHaveFocus()
        expect(tip()).toBeVisible()
        await u.keyboard('{Escape}')
        expect(tip()).not.toBeVisible()
        expect(screen.getByRole('dialog')).toBeVisible()
    })

    it('shows one at a time, and skips the delay when moving to the next', async () => {
        render({ render: () => [tooltip({}, 'Bold', 'Ctrl+B'), tooltip({}, 'Italic', 'Ctrl+I')] })
        const u = user()
        await u.hover(screen.getByRole('button', { name: 'Bold' }))
        await wait(500)
        expect(screen.getByText('Ctrl+B')).toBeVisible()
        await u.hover(screen.getByRole('button', { name: 'Italic' }))
        expect(screen.getByText('Ctrl+I')).toBeVisible()
        expect(screen.getByText('Ctrl+B')).not.toBeVisible()
    })

    it('works with v-model:open', async () => {
        const open = ref(false)
        render({ render: () => [h('p', open.value ? 'Shown' : 'Hidden'), tooltip({ open: open.value, 'onUpdate:open': (o: boolean) => (open.value = o) })] })
        await user().tab()
        expect(screen.getByText('Shown')).toBeInTheDocument()
    })

    it('renders on the server, hidden and wired up', async () => {
        const html = await renderToString(createSSRApp({ render: () => tooltip() }))
        expect(html).toMatch(/role="tooltip"[^>]*hidden/)
        expect(html).toContain('aria-describedby=')
    })
})
