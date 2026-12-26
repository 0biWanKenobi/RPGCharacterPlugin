import { getSchema, type Editor } from "@tiptap/core";
import {
	createSheetEditor,
	createSheetExtensions,
	initSheet,
	setSheetEditor,
	setViewState,
	sheet,
	ViewState,
} from "reactiveblockbuilder";
import { mount, type Component } from "svelte";
import { serializeSheet, type SheetData } from "./sheetFile";

// The library keeps formulas in one module-level object, so a second open
// character would overwrite the first one's.
let open: SheetSession | null = null;

/** One open character sheet: what its tab and both sidebars share. */
export class SheetSession {
	readonly editor: Editor;
	readonly viewState = new ViewState();
	#stopTracking: () => void;

	constructor(data: SheetData, onChange: () => void) {
		if (open) throw new Error("Only one character sheet can be open at a time for now.");

		// Tiptap silently drops content it doesn't know; fail instead, to protect the file.
		getSchema(createSheetExtensions(sheet, this.viewState)).nodeFromJSON(data.document).check();

		initSheet(data.formulas);
		this.editor = createSheetEditor(this.viewState, data.document);
		this.editor.on("transaction", ({ transaction }) => {
			if (transaction.docChanged) onChange();
		});

		let loaded = false;
		this.#stopTracking = $effect.root(() => {
			$effect(() => {
				$state.snapshot(sheet); // reads every formula, so any edit reruns this
				if (loaded) onChange();
				loaded = true;
			});
		});
		open = this;
	}

	serialize(): string {
		return serializeSheet($state.snapshot(sheet), this.editor.getJSON());
	}

	destroy() {
		this.#stopTracking();
		this.editor.destroy();
		if (open === this) open = null;
	}
}

/** Mounts a component with the context the library's components read. */
export function mountWithSheet<P extends Record<string, unknown>>(
	component: Component<P>,
	target: HTMLElement,
	session: SheetSession,
	props: P,
) {
	const withContext: Component<P> = (internals, componentProps) => {
		setSheetEditor(session.editor);
		setViewState(session.viewState);
		return component(internals, componentProps);
	};
	return mount(withContext, { target, props });
}
