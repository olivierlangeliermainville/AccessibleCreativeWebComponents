import { Link } from '../../../../components/Link'
import { paths } from '../../../router'
import { ring } from '../../types'

export function Highlighter() {
    // A marker stroke behind the text that sweeps across on hover and focus
    const marker =
        'rounded-sm bg-[linear-gradient(var(--color-yellow-300),var(--color-yellow-300))] bg-[length:0%_100%] bg-no-repeat px-0.5 text-yellow-200 ' +
        'transition-[background-size,color] duration-300 ease-out hover:bg-[length:100%_100%] hover:text-black focus-visible:bg-[length:100%_100%] focus-visible:text-black ' +
        `underline decoration-yellow-300/50 underline-offset-4 hover:no-underline rtl:bg-right motion-reduce:transition-none ${ring}`
    return (
        <p className="max-w-prose text-lg leading-relaxed text-neutral-300">
            Read about <Link href={paths.about} className={marker}>how this library came to be</Link>, or go straight to the{' '}
            <Link href={paths.component('link')} className={marker}>Link examples</Link>. Each one is a real link you can open in a new tab.
        </p>
    )
}
