import { Combobox } from '../../../../components/Combobox'

const fruits = ['Apple', 'Apricot', 'Banana', 'Blackberry', 'Cherry', 'Clementine', 'Fig', 'Grape', 'Kiwi', 'Lemon', 'Mango', 'Peach', 'Pear', 'Plum']

export function PopIn() {
    return (
        <Combobox className="relative max-w-xs">
            <Combobox.Label className="block text-sm">Favourite fruit</Combobox.Label>
            <Combobox.Input className="peer mt-1 w-full rounded-full border border-white/20 bg-transparent px-4 py-2 transition-[border-color,box-shadow] focus:border-amber-300 focus:shadow-[0_0_0_4px_rgb(252_211_77/0.2)] focus:outline-none" />
            <Combobox.Listbox className="absolute z-10 mt-2 max-h-56 w-full origin-top overflow-y-auto rounded-2xl border border-white/10 bg-neutral-900 p-1.5 shadow-xl motion-safe:animate-pop-in">
                {fruits.map((fruit) => (
                    <Combobox.Option
                        key={fruit}
                        value={fruit}
                        className="cursor-pointer rounded-xl px-3 py-1.5 transition-[background-color,padding] duration-150 data-[highlighted]:bg-amber-300 data-[highlighted]:ps-5 data-[highlighted]:text-black aria-selected:font-semibold"
                    >
                        {fruit}
                    </Combobox.Option>
                ))}
            </Combobox.Listbox>
        </Combobox>
    )
}
