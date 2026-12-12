import { Link } from '../../../../components/Link'
import { paths } from '../../../router'
import { ring } from '../../types'

export function ArrowNudge() {
    const arrow =
        `group inline-flex items-center gap-1.5 font-medium text-sky-300 hover:text-sky-200 ${ring} ` +
        'data-[external]:after:inline-block data-[external]:after:transition-transform data-[external]:after:content-[\'↗\'] ' +
        'hover:data-[external]:after:translate-x-0.5 hover:data-[external]:after:-translate-y-0.5 motion-reduce:after:transition-none'
    return (
        <ul className="space-y-3">
            <li>
                <Link href={paths.component('button')} className={arrow}>
                    Browse the Button styles
                    <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none rtl:-scale-x-100">
                        →
                    </span>
                </Link>
            </li>
            <li>
                <Link href="https://www.w3.org/WAI/ARIA/apg/" newTab external className={arrow}>
                    ARIA Authoring Practices
                </Link>
            </li>
        </ul>
    )
}
