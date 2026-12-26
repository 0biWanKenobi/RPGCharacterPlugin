import { ItemView, type WorkspaceLeaf } from "obsidian";
import { unmount } from "svelte";
import type { ActiveSheet } from "./activeSheet";
import type { SheetSession } from "./sheetSession.svelte";

export interface PanelOptions {
	type: string;
	title: string;
	icon: string;
	activeSheet: ActiveSheet;
	/** Mounts the panel for one sheet. */
	mount: (target: HTMLElement, session: SheetSession) => object;
}

/**
 * A sidebar panel, mounted again whenever another sheet becomes active.
 * `options` is a closure, not a field: Obsidian's base constructor already calls
 * `getViewType()`, before any field of a subclass is set.
 */
export function createPanelView(leaf: WorkspaceLeaf, options: PanelOptions): ItemView {
	return new (class PanelView extends ItemView {
		#component?: object;

		icon = options.icon;
		navigation = false;

		getViewType() { return options.type; }
		getDisplayText() { return options.title; }

		async onOpen() {
			this.contentEl.addClass("rpg-sheet-panel");
			this.register(options.activeSheet.subscribe((session) => this.#show(session)));
		}

		async onClose() {
			this.#clear();
		}

		#show(session: SheetSession | null) {
			this.#clear();
			if (session) this.#component = options.mount(this.contentEl, session);
			else this.contentEl.createEl("p", { cls: "pane-empty", text: "Open a character sheet to use this panel." });
		}

		#clear() {
			if (this.#component) void unmount(this.#component);
			this.#component = undefined;
			this.contentEl.empty();
		}
	})(leaf);
}
