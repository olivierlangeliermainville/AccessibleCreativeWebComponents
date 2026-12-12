# TreeView

- The APG tree view: role="tree" (name it with aria-label or aria-labelledby; a dev-only warning fires without one), role="treeitem" items, and each item's children in a role="group" inside it. Items get aria-level, aria-expanded when they have children, and aria-selected on the chosen one
- One tab stop (roving tabindex): it starts on the chosen item when it can be seen, else the first, then follows focus
- Keys: Down/Up go to the next/previous visible item (no wrapping); Home/End to the first/last; Right opens a closed item, then goes to its first child; Left closes an open item, then goes to its parent; Left and Right flip in right-to-left pages. * opens every sibling of the focused item. Letters jump to the next item whose own label starts with them (typeahead shared with Menu)
- Enter chooses and opens or closes an item with children; Space only chooses; a click focuses, chooses and toggles. preventDefault in an item's onClick keeps it from being chosen or toggled. One handler on the tree serves every item (keys and clicks bubble), and a click on a child never toggles its parent
- Single selection: selected/defaultSelected/onSelectedChange and expanded/defaultExpanded/onExpandedChange (Vue: v-model:selected and v-model:expanded). Multi-select and checkbox trees are not included
- disabled items get aria-disabled: they can be focused (so users find them) but not chosen
- Items with children need a TreeView.ItemLabel: the item is named by it (aria-labelledby), otherwise its name would include all of its children's text. Leaves can hold their text directly. textValue sets what typeahead matches when the label isn't plain text
- The item element wraps its children, so :focus or :hover styles on it would cover its whole subtree. ItemLabel mirrors the item's state as data-focused, data-focus-visible, data-selected, data-expanded and data-disabled: style the row there. Each item sets --tree-level (1, 2, 3…) for indentation
- Closed groups stay in the page with hidden, so state inside them is kept and the arrows skip them
- An item learns it has children (and a label) once its Group and ItemLabel mount, so server-rendered HTML has no aria-expanded or aria-labelledby until the page hydrates
- The keyboard logic (visible items, parent and child, actions per key, item text) is plain DOM code in dom.ts, shared with the Vue entry
