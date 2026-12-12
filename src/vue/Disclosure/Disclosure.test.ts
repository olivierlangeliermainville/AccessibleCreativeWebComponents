import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Disclosure } from './index'

const parts = (triggerProps: Record<string, unknown> = {}) => [
    h(Disclosure.Trigger, triggerProps, () => 'Details'),
    h(Disclosure.Panel, null, () => 'Content'),
]

function setup(props: Record<string, unknown> = {}) {
    return render({ render: () => h(Disclosure, props, () => parts()) })
}

const button = () => screen.getByRole('button', { name: 'Details' })

describe('Disclosure (Vue)', () => {
    it('has no axe violations when closed or open', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
        await userEvent.setup().click(button())
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('starts closed', () => {
        setup()
        expect(button()).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByText('Content')).not.toBeVisible()
    })

    it('respects default-open', () => {
        setup({ defaultOpen: true })
        expect(button()).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByText('Content')).toBeVisible()
    })

    it('points the button at the panel', () => {
        setup()
        expect(button()).toHaveAttribute('aria-controls', screen.getByText('Content').id)
        expect(button()).toHaveAttribute('type', 'button')
    })

    it('opens and closes on click', async () => {
        const user = userEvent.setup()
        setup()
        await user.click(button())
        expect(button()).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByText('Content')).toBeVisible()
        await user.click(button())
        expect(screen.getByText('Content')).not.toBeVisible()
    })

    it('works with Enter and Space', async () => {
        const user = userEvent.setup()
        setup()
        await user.tab()
        await user.keyboard('{Enter}')
        expect(button()).toHaveAttribute('aria-expanded', 'true')
        await user.keyboard(' ')
        expect(button()).toHaveAttribute('aria-expanded', 'false')
    })

    it('sets data-open on the root and passes class to it', async () => {
        const { container } = setup({ class: 'group' })
        const root = container.firstElementChild!
        expect(root).toHaveClass('group')
        expect(root).not.toHaveAttribute('data-open')
        await userEvent.setup().click(button())
        expect(root).toHaveAttribute('data-open')
    })

    it('gives { open } to the trigger slot', async () => {
        render({
            render: () =>
                h(Disclosure, null, () => [
                    h(Disclosure.Trigger, { 'aria-label': 'Details' }, { default: ({ open }: { open: boolean }) => (open ? '−' : '+') }),
                    h(Disclosure.Panel, null, () => 'Content'),
                ]),
        })
        expect(button()).toHaveTextContent('+')
        await userEvent.setup().click(button())
        expect(button()).toHaveTextContent('−')
    })

    it('works with v-model:open', async () => {
        const open = ref(false)
        render({
            render: () => [
                h('p', open.value ? 'Is open' : 'Is closed'),
                h(Disclosure, { open: open.value, 'onUpdate:open': (o: boolean) => (open.value = o) }, () => parts()),
            ],
        })
        await userEvent.setup().click(button())
        expect(screen.getByText('Is open')).toBeInTheDocument()
        open.value = false
        await nextTick()
        expect(button()).toHaveAttribute('aria-expanded', 'false')
    })

    it('stays put when controlled and the parent ignores the change', async () => {
        setup({ open: false })
        await userEvent.setup().click(button())
        expect(button()).toHaveAttribute('aria-expanded', 'false')
    })

    it('passes attributes and listeners to the button, and preventDefault cancels', async () => {
        const clicks: string[] = []
        render({
            render: () =>
                h(Disclosure, null, () =>
                    parts({
                        class: 'trigger',
                        onClick: (e: MouseEvent) => {
                            clicks.push('mine')
                            e.preventDefault()
                        },
                    }),
                ),
        })
        expect(button()).toHaveClass('trigger')
        await userEvent.setup().click(button())
        expect(clicks).toEqual(['mine'])
        expect(button()).toHaveAttribute('aria-expanded', 'false')
    })

    it('renders on the server', async () => {
        const html = await renderToString(createSSRApp({ render: () => h(Disclosure, { defaultOpen: true }, () => parts()) }))
        expect(html).toContain('aria-expanded="true"')
        expect(html).toContain('data-open')
        expect(html).not.toContain('hidden')
    })
})
