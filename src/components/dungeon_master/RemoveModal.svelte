<script lang="ts">
	import { Button } from "rpg_shared/ui/base";
	import { Modal } from "rpg_shared/ui/obsidian";
	import { getAppContext } from "../../context.svelte";
	import { Notice } from "obsidian";
	import { dmDeletionState } from "./removeModal.state.svelte";


    const { settings } = getAppContext();
    const dungeonMasters = $derived(settings.dungeonMasters);



    const onDeleteDm = () => {
        dungeonMasters.splice(dmDeletionState.index, 1);
        new Notice("Master deleted")
        dmDeletionState.modal = false;
    }

</script>

   
<Modal title="Remove Dungeon Master?" open={dmDeletionState.modal}>
    <Button warning text="Yes" onClick={onDeleteDm}/>
    <Button text="No" onClick={() => dmDeletionState.modal = false}/>
</Modal>