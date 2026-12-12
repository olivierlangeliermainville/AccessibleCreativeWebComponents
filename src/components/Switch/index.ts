import SwitchRoot, { SwitchThumb } from './Switch'

// Dot notation: works in client components
export const Switch = Object.assign(SwitchRoot, {
    Thumb: SwitchThumb,
})

// Named exports: work everywhere, including server components
export { SwitchThumb }
export type { SwitchProps } from './Switch'
