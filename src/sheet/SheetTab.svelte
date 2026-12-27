<script lang="ts">
	import { FormulaSelector, SheetCanvas, Switch } from "reactiveblockbuilder";
	import type { ItemView } from "obsidian";
	import { canGoFullscreen, enterFullscreen, getBarScrolling } from "./fullscreen";
	import FullscreenButton from "./FullscreenButton.svelte";
	import type { SheetSession } from "./sheetSession.svelte";
	import StickyToolbar from "./StickyToolbar.svelte";

	let { view, session, onViewProperties }: {
		view: ItemView;
		session: SheetSession;
		onViewProperties: () => void;
	} = $props();

	const viewState = $derived(session.viewState);
	let designTool = $state<"edit" | "drag">("edit");

	const fullscreenAvailable = canGoFullscreen();
	const barScrolling = $derived(getBarScrolling(view.app));
	// Follows the mode; the button overrides it until the mode changes again.
	let fullscreen = $derived(fullscreenAvailable && viewState.mode === "play");

	$effect(() => {
		return fullscreen ? enterFullscreen(view, () => (fullscreen = false)) : undefined;
	});
</script>

<StickyToolbar scrollBars={fullscreen ? undefined : barScrolling}>
	<Switch
		values={["design", "play"] as ("design" | "play")[]}
		labels={["Design", "Play"]}
		bind:active={viewState.mode}
	/>
	{#if viewState.mode === "design"}
		<Switch
			values={["edit", "drag"] as ("edit" | "drag")[]}
			labels={["Edit", "Drag"]}
			bind:active={designTool}
		/>
	{/if}
</StickyToolbar>

<div class={["sheet-area", { playing: viewState.mode === "play", "above-button": fullscreenAvailable }]}>
	<SheetCanvas {designTool} {onViewProperties} />
</div>

{#if fullscreenAvailable}
	<FullscreenButton bind:fullscreen />
{/if}

<!-- Blocks ask for these; the host decides where they render. -->
{@render viewState.dialog?.()}
{#if viewState.formulaRequest}
	<FormulaSelector editor={session.editor} {...viewState.formulaRequest} />
{/if}

<style>
	.sheet-area {
		padding: var(--size-4-1) var(--size-4-3) var(--size-4-12);
	}

	/* The end of the sheet can scroll clear of the floating buttons. */
	.sheet-area.above-button {
		padding-bottom: calc(var(--safe-area-inset-bottom, 0px) + 160px);
	}

	/* Same width at which the library drops the sheet's frame. */
	@media (max-width: 620px) {
		.sheet-area.playing {
			padding-inline: 0;
		}
	}
</style>
