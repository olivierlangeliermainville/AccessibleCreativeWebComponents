# Checkbox

- A native <input type="checkbox">, not a div with role="checkbox": labels, Space, forms, required, validation and high-contrast modes all work without code. Style it with appearance-none, or hide it visually and style a sibling with peer-data-[state=…]
- The third state is the native indeterminate property, which browsers expose as "mixed". It can't be set in HTML, so it is set after every render (and once more after a change the parent didn't take). aria-checked is not used: ARIA in HTML forbids it on a native checkbox
- checked takes true, false or 'mixed'; onCheckedChange (React) / update:checked (Vue) always gets a boolean. Clicking a mixed checkbox checks it, as the browser does
- A mixed checkbox is a summary of others: use groupChecked(values) to compute it, and set all children from its change. Point it at the group with aria-controls. The rare "back to the original mix" third click from the APG example is left out: it surprises more people than it helps
- data-state="checked|unchecked|mixed" for styling. Disabled is native disabled
- Server-rendered HTML can't be indeterminate until the code runs: a mixed checkbox shows as unchecked for that moment
- Named by a wrapping <label>, <label for>, aria-label or aria-labelledby. A dev-only warning fires on mount when it has none
- Group several checkboxes in a <fieldset> with a <legend>: there's no group component, because the native elements already do it
- groupChecked and the DOM sync are shared with the Vue entry (shared.ts)
