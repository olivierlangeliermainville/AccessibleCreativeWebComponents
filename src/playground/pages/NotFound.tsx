import { Link } from '../../components/Link'
import { paths } from '../router'
import { PageTitle } from './shared'
import { ring } from '../styles/types'

export function NotFound() {
    return (
        <div className="mx-auto max-w-3xl px-6 py-24">
            <PageTitle title="Page not found" />
            <p className="mt-4 text-lg text-neutral-300">There is nothing at this address. It may have moved.</p>
            <Link href={paths.home} className={`mt-8 inline-block rounded-md bg-white px-4 py-2 font-medium text-black hover:bg-neutral-200 ${ring}`}>
                Browse all components
            </Link>
        </div>
    )
}
