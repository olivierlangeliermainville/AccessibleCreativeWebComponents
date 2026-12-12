import { useState, type ReactNode } from 'react'
import { ToggleGroup } from '.'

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

const group = 'inline-flex rounded-md border border-white/20 p-1 gap-1 data-[orientation=vertical]:flex-col'
const item =
    'cursor-pointer rounded px-3 py-1.5 text-neutral-300 hover:bg-white/10 ' +
    'data-[pressed]:bg-white data-[pressed]:text-black ' +
    'disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

function AlignmentDemo() {
    const [align, setAlign] = useState<string | null>('left')
    const textAlign = (align ?? 'left') as 'left' | 'center' | 'right'
    return (
        <>
            <ToggleGroup type="single" aria-label="Text alignment" value={align} onValueChange={setAlign} allowEmpty={false} className={group}>
                <ToggleGroup.Item value="left" className={item}>Left</ToggleGroup.Item>
                <ToggleGroup.Item value="center" className={item}>Center</ToggleGroup.Item>
                <ToggleGroup.Item value="right" className={item}>Right</ToggleGroup.Item>
            </ToggleGroup>
            <p className="mt-3 rounded bg-white/5 p-3 text-neutral-300" style={{ textAlign }}>
                This paragraph follows the alignment.
            </p>
        </>
    )
}

function FormattingDemo() {
    const [marks, setMarks] = useState<string[]>(['bold'])
    return (
        <>
            <ToggleGroup type="multiple" aria-label="Formatting" value={marks} onValueChange={setMarks} className={group}>
                <ToggleGroup.Item value="bold" className={`${item} font-bold`}>B</ToggleGroup.Item>
                <ToggleGroup.Item value="italic" className={`${item} italic`}>I</ToggleGroup.Item>
                <ToggleGroup.Item value="underline" className={`${item} underline`}>U</ToggleGroup.Item>
                <ToggleGroup.Item value="strike" disabled focusableWhenDisabled title="Not available in this plan" className={`${item} line-through`}>
                    S
                </ToggleGroup.Item>
            </ToggleGroup>
            <p
                className="mt-3 rounded bg-white/5 p-3 text-neutral-300"
                style={{
                    fontWeight: marks.includes('bold') ? 700 : 400,
                    fontStyle: marks.includes('italic') ? 'italic' : 'normal',
                    textDecoration: marks.includes('underline') ? 'underline' : 'none',
                }}
            >
                The quick brown fox. Value: <code>{JSON.stringify(marks)}</code>
            </p>
        </>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">ToggleGroup showcase</h1>
                <p className="mt-2 text-neutral-400">
                    A row of ToggleButtons that Tab reaches once. Arrow keys move focus, Space or Enter presses. Home and End jump to the ends.
                </p>
            </header>

            <Demo
                title="1. Single, never empty"
                description="One item at most. allowEmpty={false} stops the pressed item from being released, so there's always an alignment."
                props={`<ToggleGroup type="single" allowEmpty={false} value={align} onValueChange={setAlign}>`}
            >
                <AlignmentDemo />
            </Demo>

            <Demo
                title="2. Multiple"
                description="Each item on its own; the value is an array. Strikethrough uses focusableWhenDisabled, so arrow keys still reach it and its title can explain why."
                props={`<ToggleGroup type="multiple" value={marks} onValueChange={setMarks}>`}
            >
                <FormattingDemo />
            </Demo>

            <Demo
                title="3. Vertical, no wrap"
                description="Up and Down instead of Left and Right. loop={false} stops at the first and last items."
                props={`<ToggleGroup type="single" orientation="vertical" loop={false}>`}
            >
                <ToggleGroup type="single" orientation="vertical" loop={false} aria-label="View" defaultValue="list" className={group}>
                    <ToggleGroup.Item value="list" className={item}>List</ToggleGroup.Item>
                    <ToggleGroup.Item value="grid" className={item}>Grid</ToggleGroup.Item>
                    <ToggleGroup.Item value="board" className={item}>Board</ToggleGroup.Item>
                </ToggleGroup>
            </Demo>

            <Demo
                title="4. Disabled group"
                description="disabled on the root turns off every item."
                props={`<ToggleGroup type="single" disabled>`}
            >
                <ToggleGroup type="single" disabled aria-label="Size" defaultValue="m" className={group}>
                    <ToggleGroup.Item value="s" className={item}>S</ToggleGroup.Item>
                    <ToggleGroup.Item value="m" className={item}>M</ToggleGroup.Item>
                    <ToggleGroup.Item value="l" className={item}>L</ToggleGroup.Item>
                </ToggleGroup>
            </Demo>
        </div>
    )
}
