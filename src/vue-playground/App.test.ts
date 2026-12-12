import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { it, expect, vi, beforeAll } from 'vitest'
import { nextTick } from 'vue'
import App from './App.vue'

// The playground uses the Vue entry the way a consumer would: compiled SFC templates, dot syntax,
// kebab-case props, v-model and scoped slots. This checks all of that works together.
beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 100 })
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 300 })
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})

it('mounts the Vue playground from real SFC templates', async () => {
    const warn = vi.spyOn(console, 'warn')
    const { container } = render(App)
    await nextTick()
    const user = userEvent.setup()

    expect(screen.getByRole('button', { name: 'Which keys work?' })).toHaveAttribute('aria-expanded', 'true')

    const bold = screen.getByRole('button', { name: 'Bold' })
    await user.click(bold)
    expect(bold).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Bold is on')).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Stop slide rotation' })).toHaveTextContent('Pause')
    expect(screen.getAllByRole('button', { name: /^Go to slide/ })).toHaveLength(7)
    await user.click(screen.getByRole('button', { name: 'Next slide' }))
    expect(screen.getByText(/Showing slide 2/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'center' }))
    await user.click(screen.getByRole('button', { name: 'I' }))
    expect(screen.getByText('Aligned center, formatting bold + italic.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Open cart' }))
    expect(screen.getByRole('dialog', { name: 'Your cart' })).toBeVisible()
    expect(screen.getByText('The cart drawer is open.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close cart' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.getByText('The cart drawer is closed.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open cart' })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Actions' }))
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus()
    await user.keyboard('d{Enter}')
    expect(screen.getByText(/Last action: Duplicate/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Actions' }))
    await user.click(screen.getByRole('menuitemcheckbox', { name: /Show grid/ }))
    expect(screen.getByText(/Grid off/)).toBeInTheDocument()

    await user.click(screen.getByRole('menuitem', { name: 'File' }))
    await user.keyboard('{ArrowDown}{ArrowRight}')
    await user.keyboard('{Enter}')
    expect(screen.getByText(/Last action: Email/)).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'File' })).toHaveFocus()
    await user.keyboard('{ArrowRight}{Enter}{ArrowDown}{Enter}')
    expect(screen.getByText('Sorted by date.')).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Publish' })).toHaveAccessibleDescription('Visible to everyone with the link')
    await user.click(screen.getByRole('button', { name: 'Share' }))
    expect(screen.getByRole('dialog', { name: 'Share this page' })).toBeVisible()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'Share' })).toHaveFocus()

    expect(screen.getByRole('link', { name: 'ARIA Authoring Practices (opens in a new tab)' })).toHaveAttribute('target', '_blank')

    expect(screen.getByRole('meter', { name: 'Storage' })).toHaveAttribute('aria-valuetext', '62 of 100 GB used')
    await user.click(screen.getByRole('button', { name: 'Add files' }))
    expect(screen.getByRole('meter', { name: 'Storage' })).toHaveAttribute('data-level', 'suboptimum')

    await user.click(screen.getByRole('switch', { name: 'Wi-Fi' }))
    expect(screen.getByText('Wi-Fi is off.')).toBeInTheDocument()

    expect(screen.getByRole('checkbox', { name: 'All condiments' })).toBePartiallyChecked()
    await user.click(screen.getByRole('checkbox', { name: 'All condiments' }))
    expect(screen.getByRole('checkbox', { name: 'Mustard' })).toBeChecked()
    await user.click(screen.getByRole('checkbox', { name: 'Tomato' }))
    expect(screen.getByRole('checkbox', { name: 'All condiments' })).toBePartiallyChecked()

    await user.click(screen.getByRole('radio', { name: 'Express' }))
    expect(screen.getByText('Shipping: express')).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Shipping speed' })).toBeInTheDocument()

    screen.getByRole('slider', { name: 'Minimum price' }).focus()
    await user.keyboard('{PageUp}')
    expect(screen.getByText('Price: $300 to $800')).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Maximum price' })).toHaveAttribute('aria-valuetext', '$800')

    await user.type(screen.getByRole('combobox', { name: 'Country' }), 'me')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(screen.getByText('Country: México')).toBeInTheDocument()

    await user.click(screen.getByRole('treeitem', { name: 'src' }))
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(screen.getByText('File: app.vue')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Shipping details' }))
    expect(screen.getByText('Details are shown.')).toBeInTheDocument()
    expect(screen.getByText(/Ships in 2 to 3/)).toBeVisible()

    await user.click(screen.getByRole('tab', { name: 'Keyboard' }))
    expect(screen.getByText('Current tab: keyboard')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Coming soon' })).toBeDisabled()

    expect(warn).not.toHaveBeenCalled()
    expect((await axe(container)).violations).toHaveLength(0)
    warn.mockRestore()
})
