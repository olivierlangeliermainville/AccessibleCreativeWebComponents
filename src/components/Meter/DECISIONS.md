# Meter

- role="meter" on a div rather than the native <meter>: the native one can't hold a label or a styled bar, and it looks different in each browser. Screen readers get the same thing: aria-valuenow, aria-valuemin, aria-valuemax and, when given, aria-valuetext
- A meter is a measurement within a known range (storage, battery, password strength). It is not progress (use <progress> or role="progressbar") and not something the user changes (use a Slider)
- valueText is what screen readers say instead of the bare number ("62 of 100 GB used", "Strong"). Without it they read the number, often as a percentage, so give it whenever the unit matters
- Meter.Value shows the same text, but aria-hidden: the meter already says it, and reading it twice is noise
- Named by Meter.Label (aria-labelledby) or aria-label. Meter.Label registers itself on mount, so the reference never points to an id that isn't there
- low, high and optimum work like the native <meter>: the region holding optimum is "optimum", the next one "suboptimum", the far one "poor". The result is data-level on the root, for styling only. Colour alone must not carry it: put the meaning in valueText or nearby text too
- The root sets --meter-percent (the value clamped to the range, 0 to 100%). Meter.Indicator uses it as its width; a vertical meter sets its own height from it
- Not live: a meter that changes isn't announced. If a change matters, announce it (announce() or an Alert) or describe the field it belongs to, as in the password demo
- The range math (percent, level) is plain TypeScript in range.ts, shared with the Vue entry. It is not called meter.ts: on Windows and macOS file names ignore case, and './Meter' would resolve to it
