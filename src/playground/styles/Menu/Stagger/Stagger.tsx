import { useState } from 'react'
import { Menu } from '../../../../components/Menu'
import { trigger } from '../shared'

export function Stagger() {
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
