import { ring } from '../types'

// Used by more than one Dialog style
export const primary = `cursor-pointer rounded-md bg-white px-4 py-2 font-medium text-black hover:bg-neutral-200 ${ring}`

export const secondary = `cursor-pointer rounded-md bg-white/10 px-4 py-2 hover:bg-white/20 ${ring}`

// Enter with @starting-style (starting:), leave with allow-discrete so display waits for the fade
export const motion =
    'transition-[opacity,scale,translate,display,overlay] transition-discrete motion-reduce:transition-none ' +
    'backdrop:transition-[opacity,backdrop-filter,display,overlay] backdrop:transition-discrete backdrop:duration-300 ' +
    'backdrop:opacity-0 open:backdrop:opacity-100 starting:open:backdrop:opacity-0'
