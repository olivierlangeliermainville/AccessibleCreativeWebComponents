import { useState, type ReactNode } from 'react'
import { TreeView } from '.'

function Demo({ title, description, props, children }: { title: string; description: string; props: string; children: ReactNode }) {
    return (
        <article>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-neutral-400">{description}</p>
            <code className="mt-2 block overflow-x-auto rounded bg-white/5 px-3 py-2 text-xs whitespace-pre text-emerald-300">{props}</code>
            <div className="mt-4">{children}</div>
        </article>
    )
}

type Node = { name: string; children?: Node[] }

const project: Node[] = [
    {
        name: 'src',
        children: [
            { name: 'components', children: [{ name: 'Button.tsx' }, { name: 'Card.tsx' }, { name: 'Dialog.tsx' }] },
            { name: 'hooks', children: [{ name: 'useMedia.ts' }] },
            { name: 'index.ts' },
        ],
    },
    { name: 'public', children: [{ name: 'favicon.svg' }, { name: 'robots.txt' }] },
    { name: 'package.json' },
    { name: 'README.md' },
]

// The tree item wraps its children, so the row is styled on ItemLabel, which mirrors the item's state
const row =
    'flex cursor-pointer items-center gap-2 rounded py-1 pe-3 ps-[calc(var(--tree-level)*1rem)] hover:bg-white/5 data-[selected]:bg-emerald-400/15 data-[selected]:text-emerald-200 data-[focus-visible]:outline-2 data-[focus-visible]:outline-white'

function Branch({ node, path }: { node: Node; path: string }) {
    const value = `${path}/${node.name}`
    if (!node.children) {
        return (
            <TreeView.Item value={value} className="outline-none">
                <TreeView.ItemLabel className={row}>
                    <span aria-hidden="true" className="w-4 text-center text-neutral-500">
                        •
                    </span>
                    {node.name}
                </TreeView.ItemLabel>
            </TreeView.Item>
        )
    }
    return (
        <TreeView.Item value={value} className="group outline-none">
            <TreeView.ItemLabel className={row}>
                <span aria-hidden="true" className="w-4 text-center text-neutral-400 transition-transform group-data-[expanded]:rotate-90 rtl:-scale-x-100">
                    ▸
                </span>
                {node.name}
            </TreeView.ItemLabel>
            <TreeView.Group>
                {node.children.map((child) => (
                    <Branch key={child.name} node={child} path={value} />
                ))}
            </TreeView.Group>
        </TreeView.Item>
    )
}

const toc = [
    { id: 'intro', title: 'Introduction' },
    { id: 'install', title: 'Installation', children: ['npm', 'CDN'] },
    { id: 'usage', title: 'Usage', children: ['React', 'Vue', 'Server rendering'] },
]

export function Showcase() {
    const [file, setFile] = useState<string | null>('/src/index.ts')
    const [open, setOpen] = useState(['/src'])

    return (
        <div className="space-y-12">
            <Demo
                title="Project files"
                description="One tab stop. Up/Down move, Right opens a folder then enters it, Left closes it then goes up, Home/End jump, letters jump, * opens every folder at that level. Enter or a click chooses (and opens a folder), Space only chooses."
                props={`<TreeView aria-label="Project files" selected={file} onSelectedChange={setFile} expanded={open} onExpandedChange={setOpen}>
  <TreeView.Item value="/src">
    <TreeView.ItemLabel>src</TreeView.ItemLabel>
    <TreeView.Group>
      <TreeView.Item value="/src/index.ts">index.ts</TreeView.Item>
    </TreeView.Group>
  </TreeView.Item>
</TreeView>`}
            >
                <TreeView aria-label="Project files" selected={file} onSelectedChange={setFile} expanded={open} onExpandedChange={setOpen} className="max-w-xs rounded-lg border border-white/10 p-1 font-mono text-sm">
                    {project.map((node) => (
                        <Branch key={node.name} node={node} path="" />
                    ))}
                </TreeView>
                <p className="mt-3 text-neutral-400">
                    Chosen: {file ?? 'none'} · Open: {open.join(', ') || 'none'}
                </p>
            </Demo>

            <Demo
                title="Table of contents"
                description="Leaves hold their text directly; only items with children need ItemLabel. A disabled item can be reached but not chosen."
                props={`<TreeView.Item value="npm">npm</TreeView.Item>
<TreeView.Item value="ssr" disabled>Server rendering</TreeView.Item>`}
            >
                <TreeView aria-label="On this page" defaultExpanded={['install']} className="max-w-xs text-sm">
                    {toc.map((section) =>
                        section.children ? (
                            <TreeView.Item key={section.id} value={section.id} className="group outline-none">
                                <TreeView.ItemLabel className={row}>
                                    <span aria-hidden="true" className="w-4 text-center transition-transform group-data-[expanded]:rotate-90 rtl:-scale-x-100">
                                        ▸
                                    </span>
                                    {section.title}
                                </TreeView.ItemLabel>
                                <TreeView.Group>
                                    {section.children.map((child) => (
                                        <TreeView.Item
                                            key={child}
                                            value={`${section.id}-${child}`}
                                            disabled={child === 'Server rendering'}
                                            className="cursor-pointer rounded py-1 ps-10 outline-none hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-white aria-selected:text-emerald-300 aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
                                        >
                                            {child}
                                        </TreeView.Item>
                                    ))}
                                </TreeView.Group>
                            </TreeView.Item>
                        ) : (
                            <TreeView.Item key={section.id} value={section.id} className="cursor-pointer rounded py-1 ps-10 outline-none hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-white aria-selected:text-emerald-300">
                                {section.title}
                            </TreeView.Item>
                        ),
                    )}
                </TreeView>
            </Demo>
        </div>
    )
}
