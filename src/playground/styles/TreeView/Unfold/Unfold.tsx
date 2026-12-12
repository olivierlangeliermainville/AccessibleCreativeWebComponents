import { TreeView } from '../../../../components/TreeView'
import { files, type Node } from '../shared'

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

export function Unfold() {
    return (
        <TreeView aria-label="Project" defaultExpanded={['/src']} className="max-w-xs">
            {files.map((node) => (
                <UnfoldBranch key={node.name} node={node} path="" />
            ))}
        </TreeView>
    )
}
