<script setup lang="ts">
import { computed, ref } from 'vue'
import { Alert, announce, Accordion, Breadcrumb, Link, SkipLink, Meter, Switch, Checkbox, groupChecked, RadioGroup, Slider, Combobox, TreeView, Button, ToggleButton, Carousel, Dialog, Disclosure, Menu, Menubar, Popover, Tabs, ToggleGroup, Tooltip } from '../vue'

// The Vue entry, used the way a consumer would: SFC templates, dot syntax, kebab-case props.

const items = [
    { value: 'one', label: 'What is this?', content: 'The same accessible accordion as the React build, in Vue.' },
    { value: 'two', label: 'Which keys work?', content: 'Arrow Up and Down move between triggers, Home and End jump to the ends.' },
    { value: 'three', label: 'Can I style it?', content: 'Every part takes class, style and any native attribute.' },
]

const saving = ref(false)
const save = () => {
    saving.value = true
    setTimeout(() => (saving.value = false), 1500)
}
const bold = ref(false)

const slides = ['#f97316', '#eab308', '#22c55e', '#06b6d4', '#6366f1', '#d946ef', '#f43f5e']
const activeSlide = ref(0)

const sections = [
    { value: 'overview', label: 'Overview', content: 'One panel at a time. Hidden panels stay in the page, so their state is kept.' },
    { value: 'keyboard', label: 'Keyboard', content: 'Arrow keys move between tabs, Home and End jump to the ends, Tab goes into the panel.' },
    { value: 'soon', label: 'Coming soon', content: 'Disabled, so arrow keys skip it.', disabled: true },
]
const section = ref('overview')
const details = ref(false)
const align = ref<string | null>('left')
const formatting = ref<string[]>(['bold'])
const cartOpen = ref(false)
const emailError = ref('')
const lastAction = ref('nothing yet')
const showGrid = ref(true)
const storage = ref(62)
const wifi = ref(true)
const speed = ref<string | null>('standard')
const priceRange = ref([200, 800])
const sortBy = ref('name')
const country = ref<string | null>(null)
const chosenFile = ref<string | null>(null)
const countries = ['Canada', 'Chile', 'France', 'México', 'Peru']
const dollars = (v: number) => `$${v}`
const condiments = ref([true, false, false])
const condimentNames = ['Lettuce', 'Tomato', 'Mustard']
const allCondiments = computed(() => groupChecked(condiments.value))
const setAllCondiments = (on: boolean) => (condiments.value = condiments.value.map(() => on))
</script>

<template>
    <!-- Hidden until focused; these classes only apply once it shows -->
    <SkipLink class="fixed top-2 left-2 z-50 rounded bg-white px-3 py-2 text-black" />
    <main id="main" class="mx-auto max-w-3xl space-y-20 px-6 py-16">
        <header>
            <h1 class="text-3xl font-bold">Vue playground</h1>
            <p class="mt-2 text-neutral-400">
                Every component from <code>@olilm/components/vue</code>. The React playground is at
                <a class="underline" href="/">/</a>.
            </p>
        </header>

        <section aria-labelledby="alert-title">
            <h2 id="alert-title" class="text-xl font-semibold">Alert</h2>
            <div class="mt-4 flex flex-wrap items-center gap-3">
                <button type="button" class="cursor-pointer rounded-md bg-white/10 px-4 py-2" @click="emailError = 'Enter an email address.'">
                    Submit empty form
                </button>
                <button type="button" class="cursor-pointer rounded-md bg-white/10 px-4 py-2" @click="announce('Added to cart')">
                    Add to cart
                </button>
            </div>
            <Alert class="mt-3 text-sm text-red-400">{{ emailError }}</Alert>
        </section>

        <section aria-labelledby="breadcrumb-title">
            <h2 id="breadcrumb-title" class="text-xl font-semibold">Breadcrumb</h2>
            <Breadcrumb separator="/" list-class="mt-4 flex gap-2 text-sm [&>li]:flex [&>li]:gap-2">
                <Breadcrumb.Item href="#" class="text-neutral-400 underline">Home</Breadcrumb.Item>
                <Breadcrumb.Item href="#" class="text-neutral-400 underline">Work</Breadcrumb.Item>
                <Breadcrumb.Item current>Brand refresh</Breadcrumb.Item>
            </Breadcrumb>
        </section>

        <section aria-labelledby="link-title">
            <h2 id="link-title" class="text-xl font-semibold">Link</h2>
            <p class="mt-4 text-neutral-300">
                Built from the
                <Link class="underline" href="https://www.w3.org/WAI/ARIA/apg/" new-tab external>ARIA Authoring Practices</Link>.
            </p>
        </section>

        <section aria-labelledby="accordion-title">
            <h2 id="accordion-title" class="text-xl font-semibold">Accordion</h2>
            <Accordion type="single" default-value="two" class="mt-4">
                <Accordion.Item
                    v-for="item in items"
                    :key="item.value"
                    :value="item.value"
                    class="border-t border-white/20 last:border-b"
                >
                    <Accordion.Trigger class="w-full cursor-pointer py-3 text-start">{{ item.label }}</Accordion.Trigger>
                    <Accordion.Panel class="pb-4 text-neutral-400">
                        <p>{{ item.content }}</p>
                    </Accordion.Panel>
                </Accordion.Item>
            </Accordion>
        </section>

        <section aria-labelledby="button-title">
            <h2 id="button-title" class="text-xl font-semibold">Button and ToggleButton</h2>
            <div class="mt-4 flex flex-wrap items-center gap-3">
                <Button
                    :loading="saving"
                    loading-label="Saving…"
                    class="rounded bg-white px-4 py-2 font-medium text-black data-loading:opacity-60"
                    @click="save"
                >
                    <template #default="{ loading }">{{ loading ? 'Saving…' : 'Save' }}</template>
                </Button>
                <Button disabled focusable-when-disabled class="rounded bg-white/10 px-4 py-2 data-disabled:opacity-50">
                    Unavailable
                </Button>
                <ToggleButton
                    v-model:pressed="bold"
                    class="rounded border border-white/20 px-4 py-2 font-bold data-pressed:bg-white data-pressed:text-black"
                >
                    Bold
                </ToggleButton>
                <span class="text-neutral-400">Bold is {{ bold ? 'on' : 'off' }}</span>
            </div>
        </section>

        <section aria-labelledby="toggle-group-title">
            <h2 id="toggle-group-title" class="text-xl font-semibold">ToggleGroup</h2>
            <div class="mt-4 flex flex-wrap items-center gap-4">
                <ToggleGroup
                    v-model:value="align"
                    type="single"
                    :allow-empty="false"
                    aria-label="Text alignment"
                    class="inline-flex gap-1 rounded-md border border-white/20 p-1"
                >
                    <ToggleGroup.Item
                        v-for="option in ['left', 'center', 'right']"
                        :key="option"
                        :value="option"
                        class="cursor-pointer rounded px-3 py-1.5 capitalize data-pressed:bg-white data-pressed:text-black"
                    >
                        {{ option }}
                    </ToggleGroup.Item>
                </ToggleGroup>
                <ToggleGroup
                    v-model:value="formatting"
                    type="multiple"
                    aria-label="Formatting"
                    class="inline-flex gap-1 rounded-md border border-white/20 p-1"
                >
                    <ToggleGroup.Item value="bold" class="cursor-pointer rounded px-3 py-1.5 font-bold data-pressed:bg-white data-pressed:text-black">B</ToggleGroup.Item>
                    <ToggleGroup.Item value="italic" class="cursor-pointer rounded px-3 py-1.5 italic data-pressed:bg-white data-pressed:text-black">I</ToggleGroup.Item>
                </ToggleGroup>
            </div>
            <p class="mt-3 text-neutral-400">Aligned {{ align }}, formatting {{ formatting.join(' + ') || 'none' }}.</p>
        </section>

        <section aria-labelledby="carousel-title">
            <h2 id="carousel-title" class="text-xl font-semibold">Carousel</h2>
            <p class="mt-1 text-neutral-400">
                Infinite, draggable with momentum, step autoplay. Showing slide {{ activeSlide + 1 }}.
            </p>
            <Carousel
                aria-label="Colour swatches"
                type="infinite"
                :gap="16"
                :drag="{ momentum: true }"
                :auto-play="{ interval: 4000 }"
                class="mt-4"
                @slide-change="activeSlide = $event"
            >
                <Carousel.PlayPause class="mb-3 rounded bg-white/10 px-3 py-1 text-sm">
                    <template #default="{ playing }">{{ playing ? 'Pause' : 'Play' }}</template>
                </Carousel.PlayPause>
                <Carousel.Track>
                    <Carousel.Slide
                        v-for="(color, index) in slides"
                        :key="color"
                        class="grid h-48 w-[calc((100%-32px)/3)] place-items-center rounded-lg text-2xl font-bold text-black"
                        :style="{ background: color }"
                    >
                        {{ index + 1 }}
                    </Carousel.Slide>
                </Carousel.Track>
                <div class="mt-3 flex items-center gap-3">
                    <Carousel.Prev class="rounded bg-white/10 px-3 py-1">←</Carousel.Prev>
                    <Carousel.Dots
                        class="flex gap-2"
                        dot-class="size-3 rounded-full bg-white/30 aria-[current=true]:bg-white"
                    />
                    <Carousel.Next class="rounded bg-white/10 px-3 py-1">→</Carousel.Next>
                </div>
            </Carousel>
        </section>

        <section aria-labelledby="dialog-title">
            <h2 id="dialog-title" class="text-xl font-semibold">Dialog</h2>
            <p class="mt-1 text-neutral-400">The cart drawer is {{ cartOpen ? 'open' : 'closed' }}.</p>
            <Dialog v-model:open="cartOpen">
                <Dialog.Trigger class="mt-4 cursor-pointer rounded-md bg-white/10 px-4 py-2">Open cart</Dialog.Trigger>
                <Dialog.Content
                    class="my-0 ms-auto me-0 h-dvh max-h-none w-96 max-w-[85vw] bg-neutral-900 p-6 text-neutral-100 backdrop:bg-black/60"
                >
                    <div class="flex items-start justify-between">
                        <Dialog.Title class="text-lg font-semibold">Your cart</Dialog.Title>
                        <Dialog.Close aria-label="Close cart" class="cursor-pointer rounded px-2 text-xl">✕</Dialog.Close>
                    </div>
                    <Dialog.Description class="mt-1 text-sm text-neutral-400">2 items</Dialog.Description>
                    <ul class="mt-4 space-y-3 text-neutral-300">
                        <li>Ceramic mug × 2</li>
                        <li>Linen tote</li>
                    </ul>
                </Dialog.Content>
            </Dialog>
        </section>

        <section aria-labelledby="menu-title">
            <h2 id="menu-title" class="text-xl font-semibold">Menu</h2>
            <p class="mt-1 text-neutral-400">Last action: {{ lastAction }}. Grid {{ showGrid ? 'on' : 'off' }}.</p>
            <Menu class="relative mt-4 inline-block">
                <Menu.Trigger class="cursor-pointer rounded-md bg-white/10 px-4 py-2">Actions</Menu.Trigger>
                <Menu.Content class="absolute top-full left-0 z-10 mt-2 min-w-48 rounded-lg bg-neutral-900 p-1 shadow-xl">
                    <Menu.Item
                        v-for="action in ['Edit', 'Duplicate', 'Delete']"
                        :key="action"
                        class="cursor-pointer rounded px-3 py-1.5 text-sm outline-none focus:bg-white/10"
                        @select="lastAction = action"
                    >
                        {{ action }}
                    </Menu.Item>
                    <Menu.Separator class="my-1 h-px bg-white/10" />
                    <Menu.CheckboxItem
                        v-model:checked="showGrid"
                        class="flex cursor-pointer justify-between rounded px-3 py-1.5 text-sm outline-none focus:bg-white/10"
                    >
                        <template #default="{ checked }">Show grid <span aria-hidden="true">{{ checked ? '✓' : '' }}</span></template>
                    </Menu.CheckboxItem>
                </Menu.Content>
            </Menu>
        </section>

        <section aria-labelledby="menubar-title">
            <h2 id="menubar-title" class="text-xl font-semibold">Menubar</h2>
            <Menubar aria-label="Editor" class="mt-4 flex gap-1 rounded-lg bg-neutral-900 p-1">
                <Menu class="relative">
                    <Menu.Trigger class="cursor-pointer rounded px-3 py-1.5">File</Menu.Trigger>
                    <Menu.Content class="absolute top-full left-0 z-10 mt-2 min-w-44 rounded-lg bg-neutral-900 p-1 shadow-xl">
                        <Menu.Item class="rounded px-3 py-1.5 focus:bg-white/10" @select="lastAction = 'New'">New</Menu.Item>
                        <Menu.Sub class="relative">
                            <Menu.SubTrigger class="rounded px-3 py-1.5 focus:bg-white/10">Share</Menu.SubTrigger>
                            <Menu.Content class="absolute top-0 left-full z-20 ms-1 min-w-40 rounded-lg bg-neutral-900 p-1 shadow-xl">
                                <Menu.Item class="rounded px-3 py-1.5 focus:bg-white/10" @select="lastAction = 'Email'">Email</Menu.Item>
                            </Menu.Content>
                        </Menu.Sub>
                    </Menu.Content>
                </Menu>
                <Menu class="relative">
                    <Menu.Trigger class="cursor-pointer rounded px-3 py-1.5">View</Menu.Trigger>
                    <Menu.Content class="absolute top-full left-0 z-10 mt-2 min-w-44 rounded-lg bg-neutral-900 p-1 shadow-xl">
                        <Menu.RadioGroup v-model:value="sortBy" aria-label="Sort by">
                            <Menu.RadioItem value="name" class="rounded px-3 py-1.5 focus:bg-white/10">Sort by name</Menu.RadioItem>
                            <Menu.RadioItem value="date" class="rounded px-3 py-1.5 focus:bg-white/10">Sort by date</Menu.RadioItem>
                        </Menu.RadioGroup>
                    </Menu.Content>
                </Menu>
            </Menubar>
            <p class="mt-1 text-neutral-400">Sorted by {{ sortBy }}.</p>
        </section>

        <section aria-labelledby="tooltip-title">
            <h2 id="tooltip-title" class="text-xl font-semibold">Tooltip and Popover</h2>
            <div class="mt-4 flex flex-wrap items-start gap-3">
                <Tooltip class="relative inline-flex">
                    <Tooltip.Trigger class="cursor-pointer rounded-md bg-white/10 px-3 py-2">Publish</Tooltip.Trigger>
                    <Tooltip.Content class="absolute bottom-full left-1/2 z-10 -translate-x-1/2 pb-2 whitespace-nowrap">
                        <span class="block rounded bg-white px-2 py-1 text-sm text-black">Visible to everyone with the link</span>
                    </Tooltip.Content>
                </Tooltip>
                <Popover class="relative">
                    <Popover.Trigger class="cursor-pointer rounded-md bg-white/10 px-3 py-2">Share</Popover.Trigger>
                    <Popover.Content class="absolute top-full left-0 z-10 mt-2 w-72 rounded-lg bg-neutral-900 p-4 shadow-xl">
                        <Popover.Title class="font-semibold">Share this page</Popover.Title>
                        <label class="mt-3 block text-sm">
                            Link
                            <input class="mt-1 block w-full rounded border border-white/20 bg-transparent px-2 py-1" readonly value="https://example.com" />
                        </label>
                        <Popover.Close class="mt-3 cursor-pointer rounded bg-white px-3 py-1 text-sm text-black">Done</Popover.Close>
                    </Popover.Content>
                </Popover>
            </div>
        </section>

        <section aria-labelledby="meter-title">
            <h2 id="meter-title" class="text-xl font-semibold">Meter</h2>
            <Meter :value="storage" :low="70" :high="90" :optimum="0" :value-text="`${storage} of 100 GB used`" class="group mt-4 max-w-sm">
                <div class="flex justify-between text-sm">
                    <Meter.Label>Storage</Meter.Label>
                    <Meter.Value class="text-neutral-400" />
                </div>
                <div class="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                    <Meter.Indicator class="h-full bg-emerald-400 group-data-[level=suboptimum]:bg-amber-400 group-data-[level=poor]:bg-red-500" />
                </div>
            </Meter>
            <button type="button" class="mt-3 cursor-pointer rounded px-3 py-1 hover:bg-white/5" @click="storage = storage >= 95 ? 20 : storage + 10">Add files</button>
        </section>

        <section aria-labelledby="switch-title">
            <h2 id="switch-title" class="text-xl font-semibold">Switch</h2>
            <div class="mt-4 flex max-w-sm items-center justify-between">
                <label for="vue-wifi">Wi-Fi</label>
                <Switch
                    id="vue-wifi"
                    v-model:checked="wifi"
                    class="inline-flex h-6 w-11 cursor-pointer items-center rounded-full bg-white/10 data-[checked]:bg-emerald-500"
                >
                    <Switch.Thumb class="ms-0.5 size-5 rounded-full bg-white transition-transform data-[checked]:translate-x-5" />
                </Switch>
            </div>
            <p class="mt-1 text-neutral-400">Wi-Fi is {{ wifi ? 'on' : 'off' }}.</p>
        </section>

        <section aria-labelledby="checkbox-title">
            <h2 id="checkbox-title" class="text-xl font-semibold">Checkbox</h2>
            <fieldset class="mt-4">
                <legend>Condiments</legend>
                <label class="mt-2 flex items-center gap-2">
                    <Checkbox :checked="allCondiments" aria-controls="vue-condiments" @update:checked="setAllCondiments" />
                    All condiments
                </label>
                <div id="vue-condiments" class="ps-6">
                    <label v-for="(name, i) in condimentNames" :key="name" class="flex items-center gap-2">
                        <Checkbox v-model:checked="condiments[i]" />
                        {{ name }}
                    </label>
                </div>
            </fieldset>
        </section>

        <section aria-labelledby="radio-title">
            <h2 id="radio-title" class="text-xl font-semibold">RadioGroup</h2>
            <RadioGroup v-model:value="speed" class="mt-4 space-y-1">
                <RadioGroup.Label class="font-medium">Shipping speed</RadioGroup.Label>
                <label class="flex items-center gap-2"><RadioGroup.Item value="standard" /> Standard</label>
                <label class="flex items-center gap-2"><RadioGroup.Item value="express" /> Express</label>
                <label class="flex items-center gap-2 text-neutral-500"><RadioGroup.Item value="overnight" disabled /> Overnight</label>
            </RadioGroup>
            <p class="mt-1 text-neutral-400">Shipping: {{ speed }}</p>
        </section>

        <section aria-labelledby="slider-title">
            <h2 id="slider-title" class="text-xl font-semibold">Slider</h2>
            <Slider v-model:value="priceRange" :max="1000" :step="10" :get-value-text="dollars" class="mt-4 max-w-sm">
                <Slider.Label class="text-sm">Price</Slider.Label>
                <Slider.Track class="block h-6 w-full cursor-pointer rounded-full bg-white/15 bg-clip-content py-[9px]">
                    <Slider.Range class="inset-y-[9px] rounded-full bg-emerald-400" />
                    <Slider.Thumb
                        v-for="(_, i) in priceRange"
                        :key="i"
                        :index="i"
                        :aria-label="i === 0 ? 'Minimum price' : 'Maximum price'"
                        class="top-1/2 block size-5 -translate-y-1/2 rounded-full border-2 border-emerald-400 bg-white"
                    />
                </Slider.Track>
            </Slider>
            <p class="mt-1 text-neutral-400">Price: {{ dollars(priceRange[0]) }} to {{ dollars(priceRange[1]) }}</p>
        </section>

        <section aria-labelledby="combobox-title">
            <h2 id="combobox-title" class="text-xl font-semibold">Combobox</h2>
            <Combobox v-model:value="country" class="relative mt-4 max-w-sm">
                <Combobox.Label class="block text-sm">Country</Combobox.Label>
                <Combobox.Input class="mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2" />
                <Combobox.Listbox class="absolute z-10 mt-1 w-full rounded-md bg-neutral-900 p-1 shadow-xl">
                    <Combobox.Option v-for="name in countries" :key="name" :value="name" class="rounded px-3 py-1.5 data-[highlighted]:bg-white/10">
                        {{ name }}
                    </Combobox.Option>
                </Combobox.Listbox>
                <Combobox.Empty class="mt-1 text-sm text-amber-300">No country matches.</Combobox.Empty>
            </Combobox>
            <p class="mt-1 text-neutral-400">Country: {{ country ?? 'none' }}</p>
        </section>

        <section aria-labelledby="tree-title">
            <h2 id="tree-title" class="text-xl font-semibold">TreeView</h2>
            <TreeView v-model:selected="chosenFile" aria-label="Project files" class="mt-4 max-w-xs font-mono text-sm">
                <TreeView.Item value="src" class="group outline-none">
                    <TreeView.ItemLabel class="block rounded px-2 py-1 data-[focus-visible]:outline-2 data-[selected]:text-emerald-300">src</TreeView.ItemLabel>
                    <TreeView.Group class="ps-4">
                        <TreeView.Item value="index.ts" class="rounded px-2 py-1 outline-none focus-visible:outline-2 aria-selected:text-emerald-300">index.ts</TreeView.Item>
                        <TreeView.Item value="app.vue" class="rounded px-2 py-1 outline-none focus-visible:outline-2 aria-selected:text-emerald-300">app.vue</TreeView.Item>
                    </TreeView.Group>
                </TreeView.Item>
                <TreeView.Item value="package.json" class="rounded px-2 py-1 outline-none focus-visible:outline-2 aria-selected:text-emerald-300">package.json</TreeView.Item>
            </TreeView>
            <p class="mt-1 text-neutral-400">File: {{ chosenFile ?? 'none' }}</p>
        </section>

        <section aria-labelledby="disclosure-title">
            <h2 id="disclosure-title" class="text-xl font-semibold">Disclosure</h2>
            <p class="mt-1 text-neutral-400">Details are {{ details ? 'shown' : 'hidden' }}.</p>
            <Disclosure v-model:open="details" class="group mt-4">
                <Disclosure.Trigger class="inline-flex cursor-pointer items-center gap-2 rounded px-3 py-2 hover:bg-white/5">
                    <span aria-hidden="true" class="inline-block transition-transform group-data-[open]:rotate-90">▶</span>
                    Shipping details
                </Disclosure.Trigger>
                <Disclosure.Panel class="px-3 pt-2 text-neutral-400">
                    <p>Ships in 2 to 3 business days. Free returns within 30 days.</p>
                </Disclosure.Panel>
            </Disclosure>
        </section>

        <section aria-labelledby="tabs-title">
            <h2 id="tabs-title" class="text-xl font-semibold">Tabs</h2>
            <p class="mt-1 text-neutral-400">Current tab: {{ section }}</p>
            <Tabs v-model:value="section" class="mt-4">
                <Tabs.List aria-label="About tabs" class="flex gap-1">
                    <Tabs.Tab
                        v-for="item in sections"
                        :key="item.value"
                        :value="item.value"
                        :disabled="item.disabled"
                        class="cursor-pointer rounded-t px-4 py-2 text-neutral-400 aria-selected:bg-white/10 aria-selected:text-white disabled:opacity-40"
                    >
                        {{ item.label }}
                    </Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel
                    v-for="item in sections"
                    :key="item.value"
                    :value="item.value"
                    class="rounded-b rounded-tr bg-white/10 p-4 text-neutral-300"
                >
                    <p>{{ item.content }}</p>
                </Tabs.Panel>
            </Tabs>
        </section>
    </main>
</template>
