import { Breadcrumb } from '../../../../components/Breadcrumb'
import { paths } from '../../../router'
import { ring } from '../../types'
import { trail, list } from '../shared'

export function Pills() {
    const pill = `rounded-full border border-white/10 bg-white/5 px-3 py-1 text-neutral-300 hover:border-white/30 hover:text-white aria-[current=page]:border-violet-400/50 aria-[current=page]:bg-violet-400/15 aria-[current=page]:text-violet-100 ${ring}`
    return (
        <Breadcrumb listClassName={list} separator={<span className="text-neutral-600">›</span>}>
            {trail.map((page) => (
                <Breadcrumb.Item key={page.label} href={page.href} className={pill}>
                    {page.label}
                </Breadcrumb.Item>
            ))}
            <Breadcrumb.Item href={paths.style('breadcrumb', 'pills')} current className={pill}>
                Pills
            </Breadcrumb.Item>
        </Breadcrumb>
    )
}
