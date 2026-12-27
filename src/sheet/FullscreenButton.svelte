<script lang="ts">
	import { areBarsHidden } from "./fullscreen";

	let { fullscreen = $bindable() }: { fullscreen: boolean } = $props();

	// Bars hidden by scrolling look like full screen, so the button offers the way out.
	const expanded = $derived(fullscreen || areBarsHidden());

	// Obsidian shows its bars on `mousedown`, before the click: act on what the user saw when pressing.
	let expandedOnPress: boolean | undefined;

	function toggle() {
		fullscreen = !(expandedOnPress ?? expanded);
		expandedOnPress = undefined;
	}
</script>

<button
	class={["fullscreen-button", { expanded }]}
	aria-label={expanded ? "Exit full screen" : "Enter full screen"}
	onpointerdown={() => (expandedOnPress = expanded)}
	onclick={toggle}
>
	<!-- Each corner turned halfway round points inwards, so expand becomes collapse. -->
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<path d="M8 3H5a2 2 0 0 0-2 2v3" style:transform-origin="5.5px 5.5px" />
		<path d="M21 8V5a2 2 0 0 0-2-2h-3" style:transform-origin="18.5px 5.5px" />
		<path d="M3 16v3a2 2 0 0 0 2 2h3" style:transform-origin="5.5px 18.5px" />
		<path d="M16 21h3a2 2 0 0 0 2-2v-3" style:transform-origin="18.5px 18.5px" />
	</svg>
</button>

<style>
	button.fullscreen-button {
		position: fixed;
		right: 16px;
		bottom: calc(var(--safe-area-inset-bottom, 0px) + 20px);
		z-index: 30;
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		padding: 0;
		border: 1px solid var(--background-modifier-border);
		border-radius: 50%;
		background: var(--background-secondary);
		color: var(--text-normal);
		box-shadow: 0 4px 12px rgb(0 0 0 / 35%);
		/* Sits above Obsidian's own buttons while they show. */
		transform: translateY(-72px);
		transition: transform 300ms ease-in-out;
	}

	/* Moves down when they hide, in full screen or by scrolling. */
	button.fullscreen-button.expanded {
		transform: none;
	}

	svg {
		width: 24px;
		height: 24px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	path {
		transition: transform 300ms ease-in-out;
	}

	.expanded path {
		transform: rotate(180deg);
	}

	@media (prefers-reduced-motion: reduce) {
		button.fullscreen-button,
		path {
			transition: none;
		}
	}
</style>
