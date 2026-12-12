import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { createSSRApp, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Popover } from './index'
import { Dialog } from '../Dialog'

const popover = (props: Record<string, unknown> = {}) =>
    h(Popover, props, () => [
        h(Popover.Trigger, null, () => 'Share'),
        h(Popover.Content, null, () => [
            h(Popover.Title, null, () => 'Share this page'),
            h('label', ['Link ', h('input', { value: 'https://example.com' })]),
            h(Popover.Close, null, () => 'Done'),
        ]),
    ])

function setup(props: Record<string, unknown> = {}) {
    return render({ render: () => [popover(props), h('button', { type: 'button' }, 'After'), h('p', 'Outside text')] })
}

const trigger = () => screen.getByRole('button', { name: 'Share' })
const panel = () => screen.getByRole('dialog', { hidden: true })

describe('Popover (Vue)', () => {
    it('has no axe violations when closed or open', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
        await userEvent.setup().click(trigger())
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('opens on click as a named, non-modal dialog and focuses the first field', async () => {
        setup()
        expect(panel()).not.toBeVisible()
        await userEvent.setup().click(trigger())
        expect(screen.getByRole('dialog', { name: 'Share this page' })).toBeVisible()
        expect(trigger()).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByRole('textbox', { name: 'Link' })).toHaveFocus()
    })

    it('closes on Escape and with Close, giving focus back; toggles from the trigger', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(panel()).not.toBeVisible()
        expect(trigger()).toHaveFocus()

        await user.click(trigger())
        await user.click(screen.getByRole('button', { name: 'Done' }))
        expect(trigger()).toHaveFocus()

        await user.click(trigger())
        await user.click(trigger())
        expect(panel()).not.toBeVisible()
    })

    it('closes on a press outside or when Tab leaves it, but not for clicks inside', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(screen.getByRole('heading', { name: 'Share this page' }))
        expect(panel()).toBeVisible()
        await user.click(screen.getByText('Outside text'))
        expect(panel()).not.toBeVisible()

        await user.click(trigger())
        await user.tab()
        await user.tab()
        expect(panel()).not.toBeVisible()
    })

    it('closes only itself on Escape inside a dialog', async () => {
        render({ render: () => h(Dialog, { defaultOpen: true }, () => h(Dialog.Content, { 'aria-label': 'Settings' }, () => popover())) })
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(screen.getByRole('dialog', { name: 'Settings' })).toBeVisible()
        expect(trigger()).toHaveFocus()
    })

    it('works with v-model:open', async () => {
        const open = ref(false)
        render({ render: () => [h('p', open.value ? 'Is open' : 'Is closed'), popover({ open: open.value, 'onUpdate:open': (o: boolean) => (open.value = o) })] })
        const user = userEvent.setup()
        await user.click(trigger())
        expect(screen.getByText('Is open')).toBeInTheDocument()
        await user.keyboard('{Escape}')
        expect(screen.getByText('Is closed')).toBeInTheDocument()
    })

    it('renders on the server, closed', async () => {
        const html = await renderToString(createSSRApp({ render: () => popover() }))
        expect(html).toMatch(/role="dialog"[^>]*hidden/)
        expect(html).toContain('aria-haspopup="dialog"')
    })
})
