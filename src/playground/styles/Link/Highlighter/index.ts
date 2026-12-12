import type { StyleDef } from '../../types'
import { Highlighter } from './Highlighter'

export const highlighterStyle: StyleDef = {
    slug: 'highlighter',
    name: 'Highlighter',
    kind: 'motion',
    summary: 'Links in running text get a marker stroke that sweeps in behind them.',
    technique: [
        'The marker is a background image whose width animates with background-size.',
        'Links keep an underline at rest, so they are not told apart by colour alone.',
        'Focus gets the full highlight as well as an outline.',
    ],
    Demo: Highlighter,
}
