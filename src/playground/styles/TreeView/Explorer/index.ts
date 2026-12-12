import type { StyleDef } from '../../types'
import { Explorer } from './Explorer'

export const explorerStyle: StyleDef = {
    slug: 'explorer',
    name: 'File explorer',
    kind: 'look',
    summary: 'An editor-style sidebar: open and closed folders, file-type badges and a guide line for each level.',
    technique: [
        'The guide lines are a border on each TreeView.Group, so they nest on their own.',
        'The folder icon swaps with group-data-[expanded]/row. ItemLabel mirrors the item’s state, and a named group on the row keeps nested folders from following their parent.',
        'Icons are hidden from screen readers, who already hear “expanded” or “collapsed”.',
    ],
    Demo: Explorer,
}
