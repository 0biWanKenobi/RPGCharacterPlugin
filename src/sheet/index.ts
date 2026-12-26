import { Notice, Platform, type Plugin } from "obsidian";
import {
	composeThemeCSS,
	CustomBlockLibrary,
	CustomBlockRepository,
	defaultThemeStylesheets,
	LeftSidebar,
	LocalStorageAdapter,
	RightSidebar,
} from "reactiveblockbuilder";
import { ActiveSheet } from "./activeSheet";
import { BLOCKS_PANEL, INSPECTOR_PANEL, SHEET_EXTENSION, SHEET_VIEW } from "./constants";
import { createPanelView } from "./panelView";
import { createSheetData, serializeSheet } from "./sheetFile";
import { mountWithSheet } from "./sheetSession.svelte";
import { SheetView } from "./sheetView";

export function registerCharacterSheet(plugin: Plugin) {
	const { workspace } = plugin.app;
	const activeSheet = new ActiveSheet();

	const refreshActiveSheet = () => {
		// Ignores sidebars, so clicking a panel keeps its sheet.
		const view = workspace.getMostRecentLeaf()?.view;
		activeSheet.set(view instanceof SheetView ? view.session : null);
	};

	const showPanels = async () => {
		// On mobile, sidebars are drawers that would cover the sheet.
		const options = { active: false, reveal: !Platform.isMobile };
		await workspace.ensureSideLeaf(BLOCKS_PANEL, "left", options);
		await workspace.ensureSideLeaf(INSPECTOR_PANEL, "right", options);
	};

	const showInspector = () => {
		void workspace.ensureSideLeaf(INSPECTOR_PANEL, "right", { active: false, reveal: true });
	};

	// Stock blocks only for now: saving custom blocks and themes comes with vault storage.
	const library = new CustomBlockLibrary();
	const repository = new CustomBlockRepository(new LocalStorageAdapter());
	const report = ({ success, message }: { success: boolean; message?: string }) => {
		if (!success && message) new Notice(message);
	};

	injectTheme(plugin);

	plugin.registerView(SHEET_VIEW, (leaf) => new SheetView(leaf, refreshActiveSheet, showInspector));
	plugin.registerView(BLOCKS_PANEL, (leaf) => createPanelView(leaf, {
		type: BLOCKS_PANEL,
		title: "Sheet blocks",
		icon: "blocks",
		activeSheet,
		mount: (target, session) => mountWithSheet(plugin.app, LeftSidebar, target, session, {
			saveBehavior: "ask" as const,
			library,
			repository,
			onDragPaletteBlock: report,
			onBlockEdit: () => {},
			onBlockDelete: async (result) => report(result),
		}),
	}));
	plugin.registerView(INSPECTOR_PANEL, (leaf) => createPanelView(leaf, {
		type: INSPECTOR_PANEL,
		title: "Sheet inspector",
		icon: "sliders-horizontal",
		activeSheet,
		mount: (target, session) => mountWithSheet(plugin.app, RightSidebar, target, session, {}),
	}));
	plugin.registerExtensions([SHEET_EXTENSION], SHEET_VIEW);

	workspace.onLayoutReady(() => {
		let hadSheets = false;
		// Panels appear with the first open sheet and go away with the last one.
		const syncPanels = () => {
			const hasSheets = workspace.getLeavesOfType(SHEET_VIEW).length > 0;
			if (hasSheets && !hadSheets) void showPanels();
			if (!hasSheets) {
				workspace.detachLeavesOfType(BLOCKS_PANEL);
				workspace.detachLeavesOfType(INSPECTOR_PANEL);
			}
			hadSheets = hasSheets;
		};

		refreshActiveSheet();
		syncPanels();
		plugin.registerEvent(workspace.on("active-leaf-change", refreshActiveSheet));
		plugin.registerEvent(workspace.on("layout-change", () => {
			refreshActiveSheet();
			syncPanels();
		}));
	});

	plugin.addCommand({
		id: "create-character-sheet",
		name: "Create character sheet",
		callback: () => createSheet(plugin),
	});

	plugin.addCommand({
		id: "show-sheet-panels",
		name: "Show character sheet panels",
		checkCallback: (checking) => {
			if (!activeSheet.session) return false;
			if (!checking) void showPanels();
			return true;
		},
	});
}

/** The sheet's own look, once for every sheet; the editor UI follows Obsidian's theme instead. */
function injectTheme(plugin: Plugin) {
	// The theme is user-editable data, so it cannot ship in styles.css.
	// eslint-disable-next-line obsidianmd/no-forbidden-elements
	const style = document.head.createEl("style", { text: composeThemeCSS(defaultThemeStylesheets) });
	plugin.register(() => style.remove());
}

async function createSheet({ app }: Plugin) {
	try {
		const parent = app.fileManager.getNewFileParent(app.workspace.getActiveFile()?.path ?? "");
		const base = `${parent.isRoot() ? "" : `${parent.path}/`}Character`;
		let path = `${base}.${SHEET_EXTENSION}`;
		for (let n = 1; app.vault.getAbstractFileByPath(path); n++) {
			path = `${base} ${n}.${SHEET_EXTENSION}`;
		}

		const { formulas, document } = createSheetData();
		const file = await app.vault.create(path, serializeSheet(formulas, document));
		await app.workspace.getLeaf("tab").openFile(file);
	} catch (error) {
		console.error("Could not create character sheet", error);
		new Notice("Could not create the character sheet.");
	}
}
