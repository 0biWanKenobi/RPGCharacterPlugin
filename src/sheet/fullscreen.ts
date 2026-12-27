import { Platform, type App, type ItemView } from "obsidian";
import { createSubscriber } from "svelte/reactivity";

/** Not in Obsidian's public API, so it may be missing. */
interface MobileNavbar {
	onScroll?(scroller: HTMLElement): void;
}

/** Phones only: foldables lay out Obsidian's bars differently. */
export function canGoFullscreen() {
	const { isFoldable } = Platform as typeof Platform & { isFoldable?: boolean };
	return Platform.isPhone && !isFoldable;
}

/**
 * Obsidian's own scroll handling for notes: scrolling down hides its bars, scrolling up shows them.
 * Call the returned function on each scroll. Undefined where Obsidian has no such handling.
 */
export function getBarScrolling(app: App) {
	const navbar = (app as App & { mobileNavbar?: MobileNavbar }).mobileNavbar;
	if (!canGoFullscreen() || typeof navbar?.onScroll !== "function") return undefined;
	return (scroller: HTMLElement) => navbar.onScroll?.(scroller);
}

const subscribeToBars = createSubscriber((update) => {
	const observer = new MutationObserver(update);
	observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
	return () => observer.disconnect();
});

/** Whether scrolling has hidden Obsidian's bars. Reactive when read in a component. */
export function areBarsHidden() {
	subscribeToBars();
	return document.body.hasClass("is-hidden-nav");
}

/**
 * Hides Obsidian's bars while the view is the current tab. Call the returned function to stop.
 * `onDrawerOpen` runs when a drawer opens, which needs the bars back.
 */
export function enterFullscreen(view: ItemView, onDrawerOpen: () => void) {
	const { contentEl, leaf } = view;
	const { workspace } = view.app;

	// Obsidian hides its native buttons under such an element, as it does for its own slides.
	// Our styles hide the HTML bars while it exists.
	const cover = createDiv({
		cls: "rpg-sheet-cover",
		attr: { "data-covers-native-chrome": "true", "aria-hidden": "true" },
	});

	const followTab = () => {
		if (workspace.getMostRecentLeaf() !== leaf) cover.remove();
		else if (!cover.isConnected) contentEl.ownerDocument.body.append(cover);
	};
	const tabChange = workspace.on("active-leaf-change", followTab);

	// Obsidian fires no event for drawers, but marks open ones with a class on the workspace.
	const drawers = new MutationObserver(() => {
		if (!workspace.leftSplit.collapsed || !workspace.rightSplit.collapsed) onDrawerOpen();
	});
	const workspaceEl = contentEl.closest(".workspace");
	if (workspaceEl) drawers.observe(workspaceEl, { attributes: true, attributeFilter: ["class"] });

	contentEl.addClass("is-fullscreen");
	followTab();

	return () => {
		workspace.offref(tabChange);
		drawers.disconnect();
		contentEl.removeClass("is-fullscreen");
		cover.remove();
	};
}
