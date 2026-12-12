import { useState } from 'react'
import { Menu } from '../../components/Menu'
import { ring, type StyleDef } from './types'

const trigger = `inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 py-2 hover:bg-white/20 aria-expanded:bg-white/20 ${ring}`

function Frosted() {
    const [last, setLast] = useState('nothing yet')
    const item =
        'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm outline-none focus:bg-white/20 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40'
    return (
        <div className="flex min-h-72 items-start gap-4 rounded-2xl bg-[radial-gradient(circle_at_20%_30%,var(--color-pink-500),transparent_45%),radial-gradient(circle_at_80%_70%,var(--color-cyan-500),transparent_45%)] p-6">
            <Menu className="group relative">
                <Menu.Trigger className={trigger}>Arrange</Menu.Trigger>
                <Menu.Content className="absolute top-full left-0 z-10 mt-2 min-w-52 origin-top-left rounded-2xl border border-white/20 bg-neutral-900/50 p-1.5 shadow-2xl backdrop-blur-xl focus:outline-none motion-safe:animate-pop-in rtl:origin-top-right">
                    {['Bring to front', 'Bring forward', 'Send backward', 'Send to back'].map((name) => (
                        <Menu.Item key={name} className={item} onSelect={() => setLast(name)}>
                            {name}
                        </Menu.Item>
                    ))}
                    <Menu.Separator className="my-1 h-px bg-white/15" />
                    <Menu.Item className={item} disabled>
                        Group
                    </Menu.Item>
                </Menu.Content>
            </Menu>
            <p className="self-center rounded-full bg-black/40 px-3 py-1 text-sm">Last: {last}</p>
        </div>
    )
}

function Stagger() {
    const [last, setLast] = useState('nothing yet')
    const actions = [
        { name: 'Reply', icon: '↩' },
        { name: 'Forward', icon: '↪' },
        { name: 'Mark as unread', icon: '●' },
        { name: 'Move to folder', icon: '▤' },
        { name: 'Delete', icon: '✕' },
    ]
    return (
        <div className="flex min-h-80 items-start gap-4">
            <Menu className="group relative">
                <Menu.Trigger className={trigger}>
                    Message
                    <span aria-hidden="true" className="text-xs transition-transform group-data-[open]:rotate-180">
                        ▼
                    </span>
                </Menu.Trigger>
                <Menu.Content className="absolute top-full left-0 z-10 mt-2 min-w-52 rounded-xl border border-white/10 bg-neutral-900 p-1 shadow-xl focus:outline-none">
                    {actions.map((action, i) => (
                        <Menu.Item
                            key={action.name}
                            textValue={action.name}
                            onSelect={() => setLast(action.name)}
                            // Each item starts a little after the one above it
                            style={{ animationDelay: `${i * 35}ms` }}
                            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm outline-none focus:bg-white/10 motion-safe:animate-fade-up"
                        >
                            <span aria-hidden="true" className="w-4 text-center text-neutral-500">
                                {action.icon}
                            </span>
                            {action.name}
                        </Menu.Item>
                    ))}
                </Menu.Content>
            </Menu>
            <p className="self-center text-sm text-neutral-400">Last: {last}</p>
        </div>
    )
}

export const menuStyles: StyleDef[] = [
    {
        slug: 'frosted',
        name: 'Frosted glass',
        kind: 'look',
        summary: 'A translucent menu that blurs what is behind it and pops open from its corner.',
        technique: [
            'backdrop-blur-xl on a half-transparent background gives the frosted look; the text stays readable because the blur is strong.',
            'The pop-in starts from the corner nearest the button, and flips in right-to-left pages.',
            'Focus follows the pointer in a Menu, so focus: styles cover hover and keyboard at once.',
        ],
        Demo: Frosted,
    },
    {
        slug: 'stagger',
        name: 'Staggered items',
        kind: 'motion',
        summary: 'Items fade up one after another when the menu opens.',
        technique: [
            'Every item has the same keyframe and a growing animation-delay.',
            'The whole cascade lasts under 200 ms, so it never slows down someone who types ahead.',
            'Icons are hidden from screen readers; textValue keeps type-to-jump working on the words.',
        ],
        Demo: Stagger,
    },
]
