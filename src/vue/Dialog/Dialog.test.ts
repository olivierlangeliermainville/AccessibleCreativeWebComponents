import { fireEvent, render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Dialog } from './index'

const body = () => [
    h(Dialog.Title, null, () => 'Edit profile'),
    h(Dialog.Description, null, () => 'Changes are saved when you press Save.'),
    h('label', ['Name ', h('input')]),
    h(Dialog.Close, null, () => 'Cancel'),
]

function setup(props: Record<string, unknown> = {}, contentProps: Record<string, unknown> = {}) {
    return render({
        render: () => [
            h('button', { type: 'button' }, 'Before'),
            h(Dialog, props, () => [
                h(Dialog.Trigger, null, () => 'Edit profile'),
                h(Dialog.Content, contentProps, body),
            ]),
        ],
    })
}

const trigger = () => screen.getByRole('button', { name: 'Edit profile' })
const dialog = () => screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement
const box = { left: 100, right: 300, top: 100, bottom: 300, width: 200, height: 200, x: 100, y: 100, toJSON() {} }

afterEach(() => {
    document.documentElement.removeAttribute('style')
})

describe('Dialog (Vue)', () => {
    it('has no axe violations when closed or open', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
        await userEvent.setup().click(trigger())
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('opens from the trigger, named and described, focusing the first field', async () => {
        setup()
        expect(dialog().open).toBe(false)
        expect(trigger()).toHaveAttribute('aria-expanded', 'false')
        await userEvent.setup().click(trigger())
        const el = screen.getByRole('dialog', { name: 'Edit profile' })
        expect(el).toHaveAccessibleDescription('Changes are saved when you press Save.')
        expect(trigger()).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    })

    it('focuses data-autofocus first', async () => {
        render({
            render: () =>
                h(Dialog, null, () => [
                    h(Dialog.Trigger, null, () => 'Open'),
                    h(Dialog.Content, null, () => [
                        h(Dialog.Title, null, () => 'Delete file?'),
                        h('button', { type: 'button' }, 'Delete'),
                        h(Dialog.Close, { 'data-autofocus': '' }, () => 'Keep it'),
                    ]),
                ]),
        })
        await userEvent.setup().click(screen.getByRole('button', { name: 'Open' }))
        expect(screen.getByRole('button', { name: 'Keep it' })).toHaveFocus()
    })

    it('closes with a Close button or Escape and gives focus back to the trigger', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(screen.getByRole('button', { name: 'Cancel' }))
        expect(dialog().open).toBe(false)
        expect(trigger()).toHaveFocus()

        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(dialog().open).toBe(false)
        expect(trigger()).toHaveFocus()
    })

    it('stays open on Escape with :close-on-escape="false", or when @cancel prevents it', async () => {
        const user = userEvent.setup()
        const first = setup({}, { closeOnEscape: false })
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(dialog().open).toBe(true)
        first.unmount()

        setup({}, { onCancel: (e: Event) => e.preventDefault() })
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(dialog().open).toBe(true)
    })

    it('closes on a backdrop click but not inside, and never for alertdialog', async () => {
        const user = userEvent.setup()
        const first = setup()
        await user.click(trigger())
        vi.spyOn(dialog(), 'getBoundingClientRect').mockReturnValue(box as DOMRect)
        fireEvent.pointerDown(dialog(), { clientX: 150, clientY: 150 })
        fireEvent.click(dialog(), { clientX: 150, clientY: 150 })
        expect(dialog().open).toBe(true)
        fireEvent.pointerDown(dialog(), { clientX: 10, clientY: 10 })
        await fireEvent.click(dialog(), { clientX: 10, clientY: 10 })
        expect(dialog().open).toBe(false)
        first.unmount()

        setup({}, { role: 'alertdialog' })
        await user.click(trigger())
        const alert = screen.getByRole('alertdialog') as HTMLDialogElement
        vi.spyOn(alert, 'getBoundingClientRect').mockReturnValue(box as DOMRect)
        fireEvent.pointerDown(alert, { clientX: 10, clientY: 10 })
        await fireEvent.click(alert, { clientX: 10, clientY: 10 })
        expect(alert.open).toBe(true)
    })

    it('locks page scroll while open', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        expect(document.documentElement.style.overflow).toBe('hidden')
        await user.keyboard('{Escape}')
        expect(document.documentElement.style.overflow).toBe('')
    })

    it('works with v-model:open', async () => {
        const open = ref(false)
        render({
            render: () => [
                h('p', open.value ? 'Is open' : 'Is closed'),
                h('button', { type: 'button', onClick: () => (open.value = true) }, 'Open from outside'),
                h(Dialog, { open: open.value, 'onUpdate:open': (o: boolean) => (open.value = o) }, () =>
                    h(Dialog.Content, { 'aria-label': 'Controlled' }, () => h(Dialog.Close, null, () => 'Close')),
                ),
            ],
        })
        const user = userEvent.setup()
        await user.click(screen.getByRole('button', { name: 'Open from outside' }))
        expect(screen.getByText('Is open')).toBeInTheDocument()
        expect(screen.getByRole('dialog')).toBeVisible()
        await user.keyboard('{Escape}')
        expect(screen.getByText('Is closed')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Open from outside' })).toHaveFocus()
    })

    it('stays open when controlled and the parent ignores the change', async () => {
        setup({ open: true })
        await nextTick()
        await userEvent.setup().keyboard('{Escape}')
        expect(dialog().open).toBe(true)
    })

    it('opens with default-open and syncs when closed natively', async () => {
        const changes: boolean[] = []
        setup({ defaultOpen: true, 'onUpdate:open': (o: boolean) => changes.push(o) })
        await nextTick()
        expect(dialog().open).toBe(true)
        dialog().close()
        expect(changes).toEqual([false])
    })

    it('restores scroll when unmounted while open', async () => {
        const shown = ref(true)
        render({
            render: () =>
                shown.value
                    ? h(Dialog, { defaultOpen: true }, () => h(Dialog.Content, { 'aria-label': 'Temp' }, () => 'Hi'))
                    : null,
        })
        await nextTick()
        expect(document.documentElement.style.overflow).toBe('hidden')
        shown.value = false
        await nextTick()
        expect(document.documentElement.style.overflow).toBe('')
    })

    it('warns in development when the dialog has no name', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render({ render: () => h(Dialog, { defaultOpen: true }, () => h(Dialog.Content, null, () => h('p', 'No title'))) })
        await nextTick()
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('no accessible name'))
        warn.mockClear()
        setup({ defaultOpen: true })
        await nextTick()
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })

    it('renders on the server, closed', async () => {
        const html = await renderToString(
            createSSRApp({
                render: () =>
                    h(Dialog, { defaultOpen: true }, () => [
                        h(Dialog.Trigger, null, () => 'Open'),
                        h(Dialog.Content, null, body),
                    ]),
            }),
        )
        expect(html).toContain('<dialog')
        expect(html).not.toMatch(/<dialog[^>]*\sopen/)
        expect(html).toContain('aria-haspopup="dialog"')
    })
})
