import type { SheetSession } from "./sheetSession.svelte";

type Listener = (session: SheetSession | null) => void;

/** The sheet in the most recently used tab; the sidebars follow it. */
export class ActiveSheet {
	#session: SheetSession | null = null;
	#listeners = new Set<Listener>();

	get session() {
		return this.#session;
	}

	set(session: SheetSession | null) {
		if (session === this.#session) return;
		this.#session = session;
		for (const listener of this.#listeners) listener(session);
	}

	/** Calls `listener` now and on every change; returns the matching unsubscribe. */
	subscribe(listener: Listener) {
		this.#listeners.add(listener);
		listener(this.#session);
		return () => {
			this.#listeners.delete(listener);
		};
	}
}
