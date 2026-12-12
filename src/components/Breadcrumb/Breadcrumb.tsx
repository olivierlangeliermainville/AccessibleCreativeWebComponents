"use client"
import { Children, cloneElement, createContext, isValidElement, useContext, type ReactElement, type ReactNode } from 'react'
import Link, { type LinkProps } from '../Link/Link'

const SeparatorContext = createContext<ReactNode>(null)

export type BreadcrumbProps = React.ComponentPropsWithoutRef<'nav'> & {
    // Drawn between items, hidden from screen readers (the list already says "3 of 4")
    separator?: ReactNode
    // Class for the <ol> inside the <nav>
    listClassName?: string
}

// The trail of pages leading to this one. A <nav> named "Breadcrumb" (change it with aria-label)
// around an ordered list.
export default function Breadcrumb({ children, separator = null, listClassName, ...props }: BreadcrumbProps) {
    let index = 0
    return (
        <SeparatorContext.Provider value={separator}>
            <nav aria-label="Breadcrumb" {...props}>
                <ol className={listClassName}>
                    {Children.map(children, (child) => {
                        if (!isValidElement(child)) return child
                        // Tell each item whether it's the first, so no separator leads the list
                        return cloneElement(child as ReactElement<BreadcrumbItemProps>, { separatorBefore: index++ > 0 })
                    })}
                </ol>
            </nav>
        </SeparatorContext.Provider>
    )
}

export type BreadcrumbItemProps = LinkProps & {
    // The page the user is on: aria-current="page". Without href it renders as text
    current?: boolean
    // Set by Breadcrumb; you don't need to pass it
    separatorBefore?: boolean
}

// One step in the trail. Props go to the link (or the text span for a current item without href).
export function BreadcrumbItem({ children, href, current, separatorBefore, ...props }: BreadcrumbItemProps) {
    const separator = useContext(SeparatorContext)

    return (
        <li data-current={current ? '' : undefined}>
            {separatorBefore && separator !== null && (
                <span aria-hidden="true" data-separator="">
                    {separator}
                </span>
            )}
            {href ? (
                <Link {...props} href={href} current={current ? 'page' : undefined}>
                    {children}
                </Link>
            ) : (
                <span {...(props as React.HTMLAttributes<HTMLSpanElement>)} aria-current={current ? 'page' : undefined}>
                    {children}
                </span>
            )}
        </li>
    )
}
