import { getSchema, type Editor } from "@tiptap/core";
import { Platform, type App } from "obsidian";
import {
	createSheet,
	createSheetEditor,
	createSheetExtensions,
	setDialogHost,
	setSheet,
	setSheetEditor,
	setViewState,
	type Sheet,
	ViewState,
} from "reactiveblockbuilder";
import { mount, type Component } from "svelte";
import { modalHost } from "./modalHost";
import { serializeSheet, type SheetData } from "./sheetFile";

/** One open character sheet: what its tab and both sidebars share. */
export class SheetSession {
	readonly sheet: Sheet;
	readonly editor: Editor;
	readonly viewState = new ViewState();
	#stopTracking: () => void;

	constructor(data: SheetData, onChange: () => void) {
		this.sheet = createSheet(data.formulas);

		// Tiptap silently drops content it doesn't know; fail instead, to protect the file.
		getSchema(createSheetExtensions(this.sheet, this.viewState)).nodeFromJSON(data.document).check();

		this.editor = createSheetEditor(this.sheet, this.viewState, data.document);
		this.editor.on("transaction", ({ transaction }) => {
			if (transaction.docChanged) onChange();
		});

		let loaded = false;
		this.#stopTracking = $effect.root(() => {
			$effect(() => {
				$state.snapshot(this.sheet); // reads every formula, so any edit reruns this
				if (loaded) onChange();
				loaded = true;
			});
		});
	}

	serialize(): string {
		return serializeSheet($state.snapshot(this.sheet), this.editor.getJSON());
	}

	destroy() {
		this.#stopTracking();
		this.editor.destroy();
	}
}

/** Mounts a component with the context the library's components read. */
export function mountWithSheet<P extends Record<string, unknown>>(
	app: App,
	component: Component<P>,
	target: HTMLElement,
	session: SheetSession,
	props: P,
) {
	const withContext: Component<P> = (internals, componentProps) => {
		setSheet(session.sheet);
		setSheetEditor(session.editor);
		setViewState(session.viewState);
		if (Platform.isMobile) setDialogHost(modalHost(app));
		return component(internals, componentProps);
	};
	return mount(withContext, { target, props });
}
