// jsdom has no <dialog> behaviour: no showModal(), close(), cancel on Escape or close event.
// This is a small stand-in so Dialog's own logic can be tested. It does NOT make the page
// inert or put the dialog in the top layer; those come from real browsers.

if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
    const proto = HTMLDialogElement.prototype
    const modals: HTMLDialogElement[] = []

    Object.defineProperty(proto, 'open', {
        configurable: true,
        get(this: HTMLDialogElement) {
            return this.hasAttribute('open')
        },
        set(this: HTMLDialogElement, value: boolean) {
            this.toggleAttribute('open', !!value)
        },
    })

    proto.show = function (this: HTMLDialogElement) {
        this.setAttribute('open', '')
    }

    proto.showModal = function (this: HTMLDialogElement) {
        if (!this.isConnected) throw new DOMException('Dialog is not connected', 'InvalidStateError')
        if (this.open) return
        this.setAttribute('open', '')
        modals.push(this)
    }

    proto.close = function (this: HTMLDialogElement, returnValue?: string) {
        if (!this.open) return
        if (returnValue !== undefined) this.returnValue = returnValue
        this.removeAttribute('open')
        const index = modals.indexOf(this)
        if (index !== -1) modals.splice(index, 1)
        this.dispatchEvent(new Event('close'))
    }

    // Escape fires a cancelable `cancel` on the topmost modal, then closes it unless prevented
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return
        const top = modals[modals.length - 1]
        if (!top) return
        const cancel = new Event('cancel', { cancelable: true })
        if (top.dispatchEvent(cancel)) top.close()
    })

    // The user-agent rule real browsers have, so toBeVisible() works on closed dialogs
    const style = document.createElement('style')
    style.textContent = 'dialog:not([open]) { display: none; }'
    document.head.append(style)
}
