import { Modal, type App } from "obsidian";
import type { DialogHost } from "reactiveblockbuilder";

/**
 * Shows sheet dialogs in Obsidian modals. On mobile only those stay clear of the
 * keyboard and of the native bars, which a `<dialog>` can't cover.
 */
export function modalHost(app: App): DialogHost {
	return (ondismiss) => {
		let isOpen = true;
		const modal = new (class extends Modal {
			onClose() {
				isOpen = false;
				ondismiss();
			}
		})(app);
		modal.modalEl.addClass("rpg-sheet-modal");
		modal.open();
		return {
			target: modal.contentEl,
			close: () => {
				if (isOpen) modal.close();
			},
		};
	};
}
