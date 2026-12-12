import { Checkbox } from '../../../../components/Checkbox'
import { outline } from '../shared'

function DrawnBox(props: React.ComponentProps<typeof Checkbox>) {
    return (
        <span className="relative inline-flex size-6 shrink-0">
            <Checkbox
                className={`peer size-6 cursor-pointer appearance-none rounded-md border-2 border-white/40 transition-[background-color,border-color,scale] duration-200 data-[state=checked]:border-violet-400 data-[state=checked]:bg-violet-500 motion-safe:active:scale-90 ${outline}`}
                {...props}
            />
            {/* The tick is drawn by animating its stroke from fully dashed to solid */}
            <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute inset-0 text-white">
                <path
                    d="M6 12.5l4 4 8-9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-300 ease-out peer-data-[state=checked]:[stroke-dashoffset:0] motion-reduce:transition-none"
                />
            </svg>
        </span>
    )
}

export function DrawnTick() {
    return (
        <fieldset className="space-y-3">
            <legend className="mb-2 font-medium">Notify me about</legend>
            {['Comments', 'Mentions', 'New followers'].map((name, i) => (
                <label key={name} className="flex cursor-pointer items-center gap-3">
                    <DrawnBox defaultChecked={i === 1} />
                    {name}
                </label>
            ))}
        </fieldset>
    )
}
