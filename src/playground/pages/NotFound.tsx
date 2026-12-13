import { Link } from '../../components/Link'
import { paths } from '../router'
import { PageTitle } from './shared'
import { ring } from '../styles/types'

export function NotFound() {
    return (
        <div className="mx-auto max-w-xl px-6 py-20">
            <PageTitle title="Page not found" />
            <p className="mt-3">There is nothing at this address. It may have moved.</p>
            <Link href={paths.home} className={`mt-6 inline-block border border-white/20 px-3 py-1.5 text-white hover:bg-white hover:text-black ${ring}`}>
                Browse all components
            </Link>
        </div>
    )
}
