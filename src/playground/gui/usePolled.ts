import { useEffect, useState } from 'react'

/** Reads `read()` every `interval` ms, for numbers that change faster than React should render. Keep `read` stable. */
export function usePolled<T>(read: () => T, interval = 250): T {
    const [value, setValue] = useState(read)
    useEffect(() => {
        const timer = setInterval(() => setValue(read()), interval)
        return () => clearInterval(timer)
    }, [read, interval])
    return value
}
