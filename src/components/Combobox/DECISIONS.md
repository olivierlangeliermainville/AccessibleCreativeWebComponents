# Combobox

- The APG combobox with list autocomplete and manual selection: an <input role="combobox"> with aria-expanded, aria-controls and aria-autocomplete="list", and a role="listbox" popup of role="option" elements
- Focus never leaves the input. The highlighted option is pointed at with aria-activedescendant, and gets aria-selected="true" as in the APG examples (it is where Enter goes). The chosen value is shown with data-selected and a check mark in the slot, not with ARIA
- Keys: typing opens and filters without highlighting anything. Down opens on the chosen option (or the first) and moves down, wrapping; Up opens on the last and moves up. Alt+Down opens without a highlight; Alt+Up closes. Enter chooses the highlighted option. Escape closes, and when closed clears the field and the choice. Home, End, Left and Right stay with the text. Disabled options are skipped
- Only what the user typed filters. Opening with the button or Down after choosing shows every option, so a choice can be changed without first deleting the text
- The default filter matches anywhere in the option's text, ignoring case and accents ("creme" finds "Crème"). Pass your own (text, query) => boolean, or filter={false} to show exactly the options you render (results from a server)
- Each option's text comes from children when it is plain text (React), or from the rendered text (Vue); textValue sets it otherwise. Choosing puts that text in the field. A dev-only warning fires for an option with no text
- When focus leaves, the list closes. The field goes back to the chosen option's text, or the choice is cleared when the field is empty; allowCustomValue keeps whatever was typed (a search box, a free-text field with suggestions)
- value/defaultValue/onValueChange for the chosen option, inputValue/defaultInputValue/onInputValueChange for the text (Vue: v-model:value and v-model:input-value), onOpenChange (Vue: @open-change)
- The listbox is hidden while closed and also when nothing matches, and aria-expanded follows it. Combobox.Empty is a role="status" region that shows its text when the typed text matches nothing, so screen readers hear it
- Combobox.Trigger is optional, out of the tab order (the input has every key), and named by the label. Presses on it and on options keep focus in the input (pointerdown is prevented)
- The highlighted option is scrolled into view (block: nearest)
- Options stay in the DOM when filtered out (hidden), so the field can always show the chosen option's text
- Not included: inline autocomplete (completing the text in the field), multiple selection, and a select-only combobox (a button that opens a list); for a short fixed list, a native <select> is still the most robust choice
