import {App, PluginSettingTab} from "obsidian";
import type RPGCharacterPlugin from "./rpgPlayerMain";
import AppComponent from './components/App.svelte'
import {DungeonMasterSettings} from "./settings/interfaces";
import { Component, ComponentProps, mount, unmount } from "svelte";
import { setAppContext } from "./context.svelte";

type AppProps = ComponentProps<typeof AppComponent>;

export interface PluginSettings {
	dungeonMasters: DungeonMasterSettings[];
	joinedCampaigns: string[];
	playerPeerId: string;
	lastUpdated?: Date;
}

export const DEFAULT_SETTINGS: PluginSettings = {
	dungeonMasters: [],
	joinedCampaigns: [],
	playerPeerId: '',
	lastUpdated: undefined,	
}

export class SettingTab extends PluginSettingTab {
	#plugin: RPGCharacterPlugin;

	#mountedSvelte: object[] = [];

	constructor(app: App, plugin: RPGCharacterPlugin) {
		super(app, plugin);
		this.#plugin = plugin;

		Object.seal(this)
	}

	#ContextCreator: Component<AppProps> = (internals, props) => {
		const settingsState = $state(this.#plugin.settings)

		setAppContext({
			plugin: this.#plugin,
			settings: settingsState,
		});

		return AppComponent(internals, props);
	};

	display(): void {
		this.#cleanupSvelte();
		const {containerEl} = this;
		containerEl.empty();

		this.#mountedSvelte.push(
			mount(this.#ContextCreator, {
				target: containerEl,
			}),
		);		
	}

	#cleanupSvelte() {
		for (const component of this.#mountedSvelte) {
			unmount(component);
		}
		this.#mountedSvelte = [];
	}
}
