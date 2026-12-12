import { Breadcrumb as BreadcrumbRoot, BreadcrumbItem } from './Breadcrumb'

// Dot syntax in templates: <Breadcrumb.Item>
export const Breadcrumb = Object.assign(BreadcrumbRoot, {
    Item: BreadcrumbItem,
})

export { BreadcrumbItem }
