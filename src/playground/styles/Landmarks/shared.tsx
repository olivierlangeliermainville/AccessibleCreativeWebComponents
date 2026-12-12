import { ring } from '../types'

// Used by more than one Landmarks style
// A small page inside the demo: a button to start from, a header full of links, then the content
export function MiniPage({ id, skip }: { id: string; skip: React.ReactNode }) {
    return (
        <div className="relative overflow-hidden rounded-xl border border-white/10">
            {skip}
            <div className="flex flex-wrap items-center gap-4 border-b border-white/10 bg-white/5 px-5 py-4 text-sm">
                <span className="font-semibold">Studio</span>
                {['Work', 'Services', 'Journal', 'Careers', 'Contact'].map((label) => (
                    <a key={label} href={`#${id}`} className={`text-neutral-300 hover:text-white ${ring}`}>
                        {label}
                    </a>
                ))}
            </div>
            <div id={id} tabIndex={-1} className="p-5 focus:outline-none">
                <p className="text-neutral-300">The content starts here. The skip link brought focus straight to it.</p>
            </div>
        </div>
    )
}
