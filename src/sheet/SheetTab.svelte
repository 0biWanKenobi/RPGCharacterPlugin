<script lang="ts">
	import {
		dialogState,
		FormulaSelector,
		formulaSelector,
		SheetCanvas,
		Switch,
	} from "reactiveblockbuilder";
	import type { SheetSession } from "./sheetSession.svelte";

	let { session, onViewProperties }: {
		session: SheetSession;
		onViewProperties: () => void;
	} = $props();

	const viewState = $derived(session.viewState);
	let designTool = $state<"edit" | "drag">("edit");
</script>

<div class="toolbar">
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
</div>

<SheetCanvas {designTool} {onViewProperties} />

<!-- Blocks ask for these; the host decides where they render. -->
{@render dialogState.ui?.()}
{#if formulaSelector.current}
	<FormulaSelector editor={session.editor} {...formulaSelector.current} />
{/if}

<style>
	.toolbar {
		display: flex;
		justify-content: space-between;
		gap: var(--size-4-2);
		margin-bottom: var(--size-4-3);
	}
</style>
