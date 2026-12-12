import { useEffect, useState, type ReactNode } from 'react'
import { Combobox } from '.'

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

const countries = [
    'Argentina', 'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Chile', 'Côte d’Ivoire', 'Denmark', 'Egypt', 'Finland',
    'France', 'Germany', 'Iceland', 'India', 'Japan', 'Kenya', 'México', 'Morocco', 'Netherlands', 'Norway', 'Peru', 'Portugal',
    'Senegal', 'Spain', 'Sweden', 'Switzerland', 'Türkiye', 'United Kingdom', 'United States', 'Vietnam',
]

const root = 'relative max-w-sm'
const inputClass =
    'w-full rounded-md border border-white/20 bg-transparent py-2 ps-3 pe-10 aria-expanded:border-emerald-400 focus:outline-2 focus:outline-offset-2 focus:outline-white'
const triggerClass = 'absolute end-1 top-[1.85rem] cursor-pointer rounded px-2 py-1 text-neutral-400 hover:text-white'
const listboxClass = 'absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-white/10 bg-neutral-900 p-1 shadow-xl'
const optionClass =
    'flex cursor-pointer items-center justify-between rounded px-3 py-1.5 text-sm data-[highlighted]:bg-white/10 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40'

function Check({ selected }: { selected: boolean }) {
    return <span aria-hidden="true">{selected ? '✓' : ''}</span>
}

function CountryDemo() {
    const [country, setCountry] = useState<string | null>('Canada')
    return (
        <>
            <Combobox value={country} onValueChange={setCountry} className={root}>
                <Combobox.Label className="block text-sm">Country</Combobox.Label>
                <Combobox.Input className={`${inputClass} mt-1`} placeholder="Type to search" />
                <Combobox.Trigger className={triggerClass}>
                    <span aria-hidden="true">▾</span>
                </Combobox.Trigger>
                <Combobox.Listbox className={listboxClass}>
                    {countries.map((name) => (
                        <Combobox.Option key={name} value={name} textValue={name} className={optionClass} disabled={name === 'Iceland'}>
                            {({ selected }) => (
                                <>
                                    {name}
                                    <Check selected={selected} />
                                </>
                            )}
                        </Combobox.Option>
                    ))}
                </Combobox.Listbox>
                <Combobox.Empty className="mt-1 text-sm text-amber-300">No country matches.</Combobox.Empty>
            </Combobox>
            <p className="mt-3 text-neutral-400">Chosen: {country ?? 'none'}</p>
        </>
    )
}

// A pretend server: answers after 300 ms
function useCities(query: string) {
    // The answer and the query it answers: while they differ, a request is on its way
    const [answer, setAnswer] = useState<{ query: string; results: string[] }>({ query: '', results: [] })
    const term = query.trim().toLowerCase()
    useEffect(() => {
        if (term.length < 2) return
        const all = ['Montréal', 'Monterrey', 'Montevideo', 'Montpellier', 'Monaco', 'Mombasa', 'Moscow', 'Mosul', 'Toronto', 'Tokyo', 'Toulouse']
        const timer = setTimeout(() => setAnswer({ query: term, results: all.filter((city) => city.toLowerCase().startsWith(term)) }), 300)
        return () => clearTimeout(timer)
    }, [term])
    if (term.length < 2) return { results: [], loading: false }
    return { results: answer.results, loading: answer.query !== term }
}

function CityDemo() {
    const [text, setText] = useState('')
    const [city, setCity] = useState<string | null>(null)
    const { results, loading } = useCities(text)
    return (
        <>
            <Combobox inputValue={text} onInputValueChange={setText} value={city} onValueChange={setCity} filter={false} allowCustomValue className={root}>
                <Combobox.Label className="block text-sm">City</Combobox.Label>
                <Combobox.Input className={`${inputClass} mt-1`} placeholder="Type two letters, like “mo”" aria-describedby="city-status" />
                <Combobox.Listbox className={listboxClass}>
                    {results.map((name) => (
                        <Combobox.Option key={name} value={name} className={optionClass}>
                            {name}
                        </Combobox.Option>
                    ))}
                </Combobox.Listbox>
            </Combobox>
            <p id="city-status" role="status" className="mt-2 text-sm text-neutral-400">
                {loading ? 'Searching…' : text.trim().length >= 2 ? `${results.length} cities found` : ''}
            </p>
            <p className="text-neutral-400">
                Field: “{text}”, chosen: {city ?? 'none'}
            </p>
        </>
    )
}

export function Showcase() {
    return (
        <div className="space-y-12">
            <Demo
                title="Country"
                description="Type to filter (accents and case don't matter). Down/Up open the list and move the highlight, Enter chooses, Escape closes and then clears. Focus never leaves the field; the button is a pointer shortcut."
                props={`<Combobox value={country} onValueChange={setCountry}>
  <Combobox.Label>Country</Combobox.Label>
  <Combobox.Input />
  <Combobox.Trigger>▾</Combobox.Trigger>
  <Combobox.Listbox>
    <Combobox.Option value="Canada">Canada</Combobox.Option>
  </Combobox.Listbox>
  <Combobox.Empty>No country matches.</Combobox.Empty>
</Combobox>`}
            >
                <CountryDemo />
            </Demo>

            <Demo
                title="Results from a server"
                description="filter={false} shows the options you render; inputValue lets you fetch as the user types. A status line says how many came back. allowCustomValue keeps text that isn't in the list."
                props={`<Combobox inputValue={text} onInputValueChange={setText} filter={false} allowCustomValue>`}
            >
                <CityDemo />
            </Demo>
        </div>
    )
}
