import { Breadcrumb } from '../../../../components/Breadcrumb'
import { paths } from '../../../router'
import { ring } from '../../types'
import { trail, list } from '../shared'

export function UnderlineSweep() {
    // A background underline that grows from the start edge on hover and focus
    const sweep =
        'bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat pb-0.5 text-neutral-300 ' +
        'transition-[background-size,color] duration-300 hover:bg-[length:100%_2px] hover:text-white focus-visible:bg-[length:100%_2px] rtl:bg-[position:100%_100%] ' +
        `aria-[current=page]:text-white aria-[current=page]:bg-[length:100%_2px] ${ring}`
    return (
        <Breadcrumb listClassName={`${list} text-base`} separator="/">
            {trail.map((page) => (
                <Breadcrumb.Item key={page.label} href={page.href} className={sweep}>
                    {page.label}
                </Breadcrumb.Item>
            ))}
            <Breadcrumb.Item href={paths.style('breadcrumb', 'underline-sweep')} current className={sweep}>
                Underline sweep
            </Breadcrumb.Item>
        </Breadcrumb>
    )
}
