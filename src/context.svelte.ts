import { createContext } from "svelte";
import type RPGPlayerPlugin from "./rpgPlayerMain";
import type { PluginSettings } from "./settings.svelte";

const [getAppContext, setAppContext] = createContext<{
  plugin: RPGPlayerPlugin,
  settings: PluginSettings  
    
}>()

export {
    getAppContext,
    setAppContext
}