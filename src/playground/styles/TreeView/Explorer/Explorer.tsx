import { TreeView } from '../../../../components/TreeView'
import { files, type Node } from '../shared'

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

export function Explorer() {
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
