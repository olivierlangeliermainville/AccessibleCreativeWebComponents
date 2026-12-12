import type { StyleDef } from '../../types'
import { CommandPalette } from './CommandPalette'

export const commandPaletteStyle: StyleDef = {
    slug: 'command-palette',
    name: 'Command palette',
    kind: 'look',
    summary: 'A large search field with its list built in, like an editor’s command menu. Pick a command to run it.',
    technique: [
        'value={null} keeps the field empty after each pick, which suits actions rather than choices.',
        'The label is visually hidden with sr-only, but still names the field.',
        'A status line says which command ran, for people who can’t see the change.',
    ],
    Demo: CommandPalette,
}
