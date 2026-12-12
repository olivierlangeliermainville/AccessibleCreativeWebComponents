# Slider

- Each thumb is a focusable role="slider" with aria-valuenow, aria-valuemin, aria-valuemax and aria-orientation, as in the APG slider and multi-thumb slider patterns. A native <input type="range"> can't have two thumbs and is hard to style the same in every browser
- Keys: Right/Up step up, Left/Down step down, PageUp/PageDown take a large step (a tenth of the range by default, largeStep to change it), Home/End go to the ends. In right-to-left pages, Left steps up on a horizontal slider. Up always raises
- value is always an array, one number per thumb ([50] or [20, 80]), so one and several thumbs share one API. Each thumb takes an index prop. It is explicit rather than found from the DOM, so server-rendered markup is already correct
- Thumbs can't cross, and minStepsBetweenThumbs keeps a gap. Each thumb's aria-valuemin/aria-valuemax are the bounds it can really reach (its neighbours), as the APG multi-thumb example does, so screen readers say why it stops
- Values snap to step counted from min, with floating point noise rounded away (0.1 + 0.2 gives 0.3)
- getValueText(value, index) sets aria-valuetext for values whose number means little ("$20", "Medium")
- Names: Slider.Label names a single thumb (aria-labelledby). With several thumbs the root becomes role="group" named by the label, and each thumb needs its own aria-label ("Minimum price"). A dev-only warning fires for a thumb with no name
- Pointer: a press on the Track (or on a thumb) moves the closest thumb there and focuses it, then the drag follows with pointer capture. Presses on the label or around the track do nothing. When two thumbs overlap, the press picks the one that can move towards it. touch-action: none on the root stops the page scrolling during a drag
- Make the Track the hit area: a tall transparent box with the visible bar painted in its middle (bg-clip-content and padding), so it is easy to hit without looking heavy
- onValueChange fires while moving, onValueCommit (Vue: @value-commit) once per key press or at the end of a drag: the moment to save or fetch
- Thumbs and Range get inline position styles (left/right/bottom and a transform that centres them); add your own top or left to centre them across the track. In right-to-left pages they are placed from the right. Direction is read on mount, so a server render starts left-to-right
- disabled takes the thumbs out of the tab order and sets aria-disabled; keys and presses do nothing
- name renders one hidden input per thumb, all with that name, so a form sends every value
- The maths (snap, bounds, keys, pointer, closest thumb, position styles) is plain TypeScript in logic.ts, shared with the Vue entry. In Vue, @keydown on a thumb and @pointerdown on the root run first, so preventDefault() there cancels the action
