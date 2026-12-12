import { Switch as SwitchRoot, SwitchThumb } from './Switch'

// Dot syntax in templates: <Switch.Thumb>
export const Switch = Object.assign(SwitchRoot, {
    Thumb: SwitchThumb,
})

export { SwitchThumb }
