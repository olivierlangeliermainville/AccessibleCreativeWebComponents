import { useState } from 'react'
import { Menu } from '../../../../components/Menu'
import { trigger } from '../shared'

export function Frosted() {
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
