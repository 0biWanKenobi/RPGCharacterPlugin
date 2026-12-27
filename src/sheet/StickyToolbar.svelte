<script lang="ts">
	import type { Snippet } from "svelte";
	import type { Attachment } from "svelte/attachments";

	/**
	 * Sticks to the top of its scrolling parent: scrolling down hides it, scrolling up shows it.
	 * With `scrollBars`, Obsidian decides when, and the toolbar moves together with its bars.
	 */
	let { children, scrollBars }: {
		children: Snippet;
		scrollBars?: (scroller: HTMLElement) => void;
	} = $props();

	const MIN_SCROLL = 8; // ignores jitter

	let hidden = $state(false);

	const hideOnScroll: Attachment<HTMLElement> = (toolbar) => {
		const scroller = toolbar.parentElement;
		if (!scroller) return;

		let last = scroller.scrollTop;
		const onScroll = () => {
			scrollBars?.(scroller);
			const top = scroller.scrollTop;
			if (top > toolbar.offsetHeight && Math.abs(top - last) < MIN_SCROLL) return;
			hidden = top > last && top > toolbar.offsetHeight;
			last = top;
		};
		scroller.addEventListener("scroll", onScroll, { passive: true });
		return () => scroller.removeEventListener("scroll", onScroll);
	};
</script>

<div class={["sheet-toolbar", { "is-away": hidden && !scrollBars, "with-bars": scrollBars }]} {@attach hideOnScroll}>
	{@render children()}
</div>

<style>
	.sheet-toolbar {
		position: sticky;
		top: 0;
		z-index: 30; /* above the drag handles */
		display: flex;
		justify-content: space-between;
		gap: var(--size-4-2);
		padding: var(--size-4-2) var(--size-4-3);
		background: var(--background-primary);
		transition: transform 200ms ease-out;
	}

	/* Fills the space behind Obsidian's header, which floats above the toolbar on phones. */
	.sheet-toolbar::before {
		content: "";
		position: absolute;
		inset: auto 0 100%;
		height: var(--view-top-spacing, 0px);
		background: inherit;
	}

	/* Stays in reach of the keyboard: focusing a button in it brings it back. */
	.sheet-toolbar.is-away:not(:has(:focus-visible)),
	:global(.is-hidden-nav) .sheet-toolbar.with-bars:not(:has(:focus-visible)) {
		transform: translateY(calc(-100% - var(--view-top-spacing, 0px)));
	}

	@media (prefers-reduced-motion: reduce) {
		.sheet-toolbar {
			transition: none;
		}
	}
</style>
