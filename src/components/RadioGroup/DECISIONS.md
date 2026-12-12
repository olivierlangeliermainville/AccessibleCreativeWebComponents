# RadioGroup

- Native <input type="radio"> sharing one name, inside a role="radiogroup" element. The browser does the whole APG keyboard model: one tab stop (the checked radio, or the first), arrow keys move and choose, wrapping and skipping disabled ones, Space chooses the focused one. Forms, required and validation work too
- Custom role="radio" elements would need all of that rebuilt, and still miss forms and high-contrast modes. Style the native input with appearance-none, or hide it with sr-only and style its label with has-[:checked] / has-[:focus-visible]
- The group is named by RadioGroup.Label (aria-labelledby, registered on mount) or aria-label: the question the options answer. A fieldset/legend would also work, but it brings its own layout quirks; role="radiogroup" on a div is announced the same way
- Each radio is named by its <label>. Put details (price, delivery time) inside the label so they are read with the option; longer help can go in aria-describedby
- name is generated when left out (useId); give one to submit the group with a form. required goes on every radio, which is how HTML makes the group required
- value/defaultValue/onValueChange (React) and v-model:value / default-value (Vue). The value is null until something is chosen. A controlled group whose parent ignores a change puts the whole group back (the browser had already unchecked the old radio)
- disabled on the group disables every radio (native disabled, out of the tab order, not submitted) and sets aria-disabled on the group; disabled on one item skips just that one
- data-state="checked|unchecked" and data-disabled on each radio, data-disabled on the group
- A dev-only warning fires on mount when the group or a radio has no name
- No orientation prop: native radios treat Up/Left and Down/Right the same, so both layouts already work
