import { TreeView as TreeViewRoot, TreeViewItem, TreeViewItemLabel, TreeViewGroup } from './TreeView'

// Dot syntax in templates: <TreeView.Item>, <TreeView.Group>…
export const TreeView = Object.assign(TreeViewRoot, {
    Item: TreeViewItem,
    ItemLabel: TreeViewItemLabel,
    Group: TreeViewGroup,
})

export { TreeViewItem, TreeViewItemLabel, TreeViewGroup }
