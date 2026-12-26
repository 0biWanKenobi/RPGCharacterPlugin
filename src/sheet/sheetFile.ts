import type { JSONContent } from "@tiptap/core";
import type { Sheet } from "reactiveblockbuilder";

const SHEET_VERSION = 2;

/** What a `.rpgsheet` file contains, as JSON. */
export interface SheetData {
	version: number;
	formulas: Sheet;
	document: JSONContent;
}

const text = (value: string, cls: string): JSONContent => ({
	type: "textBlock",
	attrs: { class: cls },
	content: [{ type: "text", text: value }],
});

export function createSheetData(): SheetData {
	return {
		version: SHEET_VERSION,
		formulas: {
			LEVEL: { id: "LEVEL", formula: "1" },
			PROF: { id: "PROF", formula: "ceil({LEVEL} / 4) + 1", view: "sign" },
		},
		document: {
			type: "doc",
			content: [
				{
					type: "container",
					attrs: { class: "sheet-header" },
					content: [text("NEW CHARACTER", "sheet-title"), text("Class and level", "sheet-subtitle")],
				},
			],
		},
	};
}

/** Throws rather than guessing, so an unreadable file is never overwritten. */
export function parseSheet(raw: string): SheetData {
	if (raw.trim() === "") return createSheetData();

	const data = JSON.parse(raw) as Partial<SheetData> | null;
	if (data?.version !== SHEET_VERSION) {
		throw new Error(`Unsupported sheet version: ${String(data?.version)}.`);
	}
	if (typeof data.formulas !== "object" || data.document?.type !== "doc") {
		throw new Error("This file is not a character sheet.");
	}
	return data as SheetData;
}

export function serializeSheet(formulas: Sheet, document: JSONContent): string {
	return JSON.stringify({ version: SHEET_VERSION, formulas, document }, null, "\t");
}
