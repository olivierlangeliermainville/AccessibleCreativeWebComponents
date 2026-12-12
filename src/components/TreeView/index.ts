import TreeViewRoot, { TreeViewItem, TreeViewItemLabel, TreeViewGroup } from './TreeView'

// Dot notation: works in client components
export const TreeView = Object.assign(TreeViewRoot, {
    Item: TreeViewItem,
    ItemLabel: TreeViewItemLabel,
    Group: TreeViewGroup,
})

// Named exports: work everywhere, including server components
export { TreeViewItem, TreeViewItemLabel, TreeViewGroup }
export type { TreeViewProps, TreeViewItemProps } from './TreeView'
