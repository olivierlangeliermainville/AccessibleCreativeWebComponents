import BreadcrumbRoot, { BreadcrumbItem } from './Breadcrumb'

// Dot notation: works in client components
export const Breadcrumb = Object.assign(BreadcrumbRoot, {
    Item: BreadcrumbItem,
})

// Named exports: work everywhere, including server components
export { BreadcrumbItem }
export type { BreadcrumbProps, BreadcrumbItemProps } from './Breadcrumb'
