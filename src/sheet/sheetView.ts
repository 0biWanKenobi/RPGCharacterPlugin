import { TextFileView, type TFile, type WorkspaceLeaf } from "obsidian";
import { unmount } from "svelte";
import SheetTab from "./SheetTab.svelte";
import { SHEET_EXTENSION, SHEET_VIEW } from "./constants";
import { parseSheet } from "./sheetFile";
import { mountWithSheet, SheetSession } from "./sheetSession.svelte";

export class SheetView extends TextFileView {
	session: SheetSession | null = null;

	#component?: object;
	#raw = "";
	#onSessionChange: () => void;
	#onViewProperties: () => void;

	constructor(leaf: WorkspaceLeaf, onSessionChange: () => void, onViewProperties: () => void) {
		super(leaf);
		this.#onSessionChange = onSessionChange;
		this.#onViewProperties = onViewProperties;
	}

	getViewType() { return SHEET_VIEW; }
	getIcon() { return "scroll-text"; }
	canAcceptExtension(extension: string) { return extension === SHEET_EXTENSION; }

	async onOpen() {
		await super.onOpen();
		// ProseMirror caches its document, which changes when a tab moves to a new window.
		this.register(this.contentEl.onWindowMigrated(() => this.session?.editor.view.updateRoot()));
	}

	getViewData() {
		// An unreadable file is written back untouched.
		return this.session?.serialize() ?? this.#raw;
	}

	/** Called on open, and again when the file changes on disk. */
	setViewData(data: string) {
		this.#dispose();
		this.#raw = data;

		try {
			this.session = new SheetSession(parseSheet(data), () => this.requestSave());
			this.#component = mountWithSheet(this.app, SheetTab, this.contentEl, this.session, {
				view: this,
				session: this.session,
				onViewProperties: this.#onViewProperties,
			});
		} catch (error) {
			console.error("Could not open character sheet", error);
			this.contentEl.createEl("p", {
				text: `Could not open this sheet. ${error instanceof Error ? error.message : ""}`,
			});
		}
		this.#onSessionChange();
	}

	/** Obsidian does not always call `clear()` here, so release the sheet explicitly. */
	async onUnloadFile(file: TFile) {
		await super.onUnloadFile(file); // saves
		this.clear();
	}

	clear() {
		this.#dispose();
		this.#raw = "";
		this.#onSessionChange();
	}

	#dispose() {
		if (this.#component) void unmount(this.#component);
		this.#component = undefined;
		this.session?.destroy();
		this.session = null;
		this.contentEl.empty();
	}
}
