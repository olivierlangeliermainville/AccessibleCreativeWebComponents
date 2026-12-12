import { paths } from '../../router'

// Used by more than one Breadcrumb style
// The trail is this page's real one, so every link goes somewhere
export const trail = [
    { href: paths.home, label: 'Home' },
    { href: paths.component('breadcrumb'), label: 'Breadcrumb' },
]

export const list = 'flex flex-wrap items-center gap-2 text-sm [&>li]:flex [&>li]:items-center [&>li]:gap-2'
