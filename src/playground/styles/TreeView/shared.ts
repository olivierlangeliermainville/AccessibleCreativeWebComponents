
// Used by more than one TreeView style
export type Node = { name: string; children?: Node[] }

export const files: Node[] = [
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
