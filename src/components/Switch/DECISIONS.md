# Switch

- A <button type="button" role="switch" aria-checked>: Space and Enter toggle it natively, and a <label htmlFor> both names it and toggles it when clicked. No hidden checkbox is styled behind it
- Use a switch for a setting that applies at once (Wi-Fi, dark mode). For a choice applied only when a form is sent, a checkbox says that better
- The name must stay the same in both states ("Wi-Fi", not "Wi-Fi on" / "Wi-Fi off"): aria-checked already says on or off, and a changing label makes it say it twice or contradict itself. Visible "On"/"Off" text inside the track should be aria-hidden
- Named by <label htmlFor>, aria-label or aria-labelledby. A dev-only warning fires on mount when it has none
- Switch.Thumb is decorative (aria-hidden). Both parts get data-state="checked|unchecked", data-checked and data-disabled for styling; mirror the thumb's move with rtl: in right-to-left pages
- checked/defaultChecked/onCheckedChange (React) and v-model:checked / default-checked (Vue), like ToggleButton. preventDefault() in onClick cancels the toggle
- disabled is native disabled (out of the tab order). A switch that the user can't change for a reason worth reading should say so in text next to it, linked with aria-describedby
- With name, a hidden input is rendered next to the button while it's on, so the form sends name=value (value defaults to "on"), as a checkbox would; nothing is sent while off
- The name check and the data attributes are shared with the Vue entry (shared.ts)
