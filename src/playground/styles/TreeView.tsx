import { TreeView } from '../../components/TreeView'
import type { StyleDef } from './types'

type Node = { name: string; children?: Node[] }

const files: Node[] = [
    {
        name: 'src',
        children: [
            { name: 'components', children: [{ name: 'Button.tsx' }, { name: 'Card.tsx' }] },
            { name: 'styles', children: [{ name: 'theme.css' }] },
            { name: 'main.ts' },
        ],
    },
    { name: 'docs', children: [{ name: 'intro.md' }, { name: 'faq.md' }] },
    { name: 'package.json' },
]

function fileIcon(name: string) {
    if (name.endsWith('.tsx') || name.endsWith('.ts')) return { glyph: 'TS', tone: 'bg-sky-500/20 text-sky-300' }
    if (name.endsWith('.css')) return { glyph: '#', tone: 'bg-pink-500/20 text-pink-300' }
    if (name.endsWith('.md')) return { glyph: 'M', tone: 'bg-neutral-500/30 text-neutral-200' }
    return { glyph: '{}', tone: 'bg-amber-500/20 text-amber-300' }
}

// Explorer: folder and file icons, and a guide line for each level
const explorerRow =
    'group/row flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-white/5 data-[selected]:bg-sky-500/20 data-[selected]:text-white data-[focus-visible]:outline-2 data-[focus-visible]:outline-white'

function ExplorerBranch({ node, path }: { node: Node; path: string }) {
    const value = `${path}/${node.name}`
    if (!node.children) {
        const icon = fileIcon(node.name)
        return (
            <TreeView.Item value={value} className="outline-none">
                <TreeView.ItemLabel className={explorerRow}>
                    <span aria-hidden="true" className={`grid h-4 w-5 place-items-center rounded text-[9px] font-bold ${icon.tone}`}>
                        {icon.glyph}
                    </span>
                    {node.name}
                </TreeView.ItemLabel>
            </TreeView.Item>
        )
    }
    return (
        <TreeView.Item value={value} className="outline-none">
            <TreeView.ItemLabel className={explorerRow}>
                <span aria-hidden="true" className="w-5 text-center">
                    <span className="group-data-[expanded]/row:hidden">📁</span>
                    <span className="hidden group-data-[expanded]/row:inline">📂</span>
                </span>
                {node.name}
            </TreeView.ItemLabel>
            <TreeView.Group className="ms-4 border-s border-white/10 ps-1">
                {node.children.map((child) => (
                    <ExplorerBranch key={child.name} node={child} path={value} />
                ))}
            </TreeView.Group>
        </TreeView.Item>
    )
}

function Explorer() {
    return (
        <div className="max-w-xs rounded-xl border border-white/10 bg-neutral-900 p-2">
            <p id="explorer-title" className="px-2 pt-1 pb-2 text-xs font-semibold tracking-wider text-neutral-500 uppercase">
                Explorer
            </p>
            <TreeView aria-labelledby="explorer-title" defaultExpanded={['/src', '/src/components']} defaultSelected="/src/components/Card.tsx">
                {files.map((node) => (
                    <ExplorerBranch key={node.name} node={node} path="" />
                ))}
            </TreeView>
        </div>
    )
}

// Unfold: children slide down, the caret turns, and the level shows as indentation
const unfoldRow =
    'group/row flex cursor-pointer items-center gap-2 rounded-lg py-1.5 pe-3 ps-[calc(var(--tree-level)*1.25rem)] transition-colors hover:bg-white/5 data-[selected]:bg-violet-500/20 data-[selected]:text-violet-100 data-[focus-visible]:outline-2 data-[focus-visible]:outline-white'

function UnfoldBranch({ node, path }: { node: Node; path: string }) {
    const value = `${path}/${node.name}`
    return (
        <TreeView.Item value={value} className="outline-none">
            <TreeView.ItemLabel className={unfoldRow}>
                <span
                    aria-hidden="true"
                    className={`w-4 text-center text-neutral-500 transition-transform duration-200 group-data-[expanded]/row:rotate-90 motion-reduce:transition-none rtl:-scale-x-100 ${node.children ? '' : 'invisible'}`}
                >
                    ▸
                </span>
                {node.name}
            </TreeView.ItemLabel>
            {node.children && (
                <TreeView.Group className="motion-safe:animate-slide-down">
                    {node.children.map((child) => (
                        <UnfoldBranch key={child.name} node={child} path={value} />
                    ))}
                </TreeView.Group>
            )}
        </TreeView.Item>
    )
}

function Unfold() {
    return (
        <TreeView aria-label="Project" defaultExpanded={['/src']} className="max-w-xs">
            {files.map((node) => (
                <UnfoldBranch key={node.name} node={node} path="" />
            ))}
        </TreeView>
    )
}

export const treeViewStyles: StyleDef[] = [
    {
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
    },
    {
        slug: 'unfold',
        name: 'Unfold',
        kind: 'motion',
        summary: 'Folders unroll their contents and the caret turns as they open.',
        technique: [
            'Groups use the hidden attribute, so the slide-down keyframe replays on every open.',
            'Indentation comes from --tree-level, which each item sets for you.',
            'Leaf items keep an invisible caret so every name lines up.',
        ],
        Demo: Unfold,
    },
]
