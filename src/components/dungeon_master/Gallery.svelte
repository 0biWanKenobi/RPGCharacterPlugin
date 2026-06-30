<script lang="ts">
	import { Button } from "rpg_shared/ui/base";
	import { HeaderWithIcon } from "rpg_shared/ui/custom";
	import { SettingItem } from "rpg_shared/ui/obsidian";
    import DungeonMaster from './GalleryItem.svelte'
	import { getAppContext } from "../../context.svelte";
	import { dmDeletionState } from "./removeModal.state.svelte";
	import { dmAddState } from "./addModal.state.svelte";
	import AddModal from "./AddModal.svelte";
	import RemoveModal from "./RemoveModal.svelte";


    const { settings } = getAppContext();
    const dungeonMasters = $derived(settings.dungeonMasters);



    const onDeleteDmRequest = (index: number) => {
        dmDeletionState.index = index;
        dmDeletionState.modal = true;
    }


</script>

<HeaderWithIcon icon="dice" text="Dungeon Masters" />
<div class="plugin-settings-dm-gallery">
    {#each dungeonMasters as dm, i (i)}
        <DungeonMaster settings={dm} onDelete={() => onDeleteDmRequest(i)}/>
    {/each}
</div>

<SettingItem>
    <Button text="Add new Dungeon Master" onClick={() => dmAddState.modal = true} />
</SettingItem>

<AddModal/>
<RemoveModal/>

<style>
    .plugin-settings-dm-gallery :global {
        display: flex;
        flex-direction: row;
        gap: 1em;
        margin-bottom: 20px;
        .plugin-settings-dm-gallery-item {
            width: 100px;
            height: 100px;
            border: 1px solid var(--border-color);
            border-radius: 5px;
            padding: 10px;
            word-break: break-word;
            position: relative;
            .icon {
                position: absolute;
                top: 4px;
                right: 4px;
                cursor: pointer;
            }
        }
    }
</style>