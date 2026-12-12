import { SkipLink } from '../../../../components/Landmarks'
import { ring } from '../../types'
import { MiniPage } from '../shared'

export function UtilityBar() {
    return (
        <MiniPage
            id="bar-target"
            skip={
                <div className="flex justify-end gap-4 bg-black px-5 py-1.5 text-xs">
                    <SkipLink href="#bar-target" hideUntilFocused={false} className={`text-neutral-400 underline-offset-2 hover:text-white hover:underline ${ring}`}>
                        Skip to content
                    </SkipLink>
                    <a href="#bar-target" className={`text-neutral-400 underline-offset-2 hover:text-white hover:underline ${ring}`}>
                        Accessibility statement
                    </a>
                </div>
            }
        />
    )
}
