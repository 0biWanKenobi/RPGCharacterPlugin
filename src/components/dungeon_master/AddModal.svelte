<script lang="ts">
	import { Notice } from "obsidian";
	import { Input, Button } from "rpg_shared/ui/base";
	import { SettingItemGroup, SettingItem, Modal } from "rpg_shared/ui/obsidian";
	import { getAppContext } from "../../context.svelte";
	import { dmAddState } from "./addModal.state.svelte";



    const { settings } = getAppContext();

    const onAddDm = () => {
        new Notice("Join request sent!")
        //TODO: review what else should happen an how
        settings.dungeonMasters.push({
            id: dmAddState.id,
            name: dmAddState.name,
            campaigns: [],
            lastUpdated: new Date()
        })
        dmAddState.modal = false;
    }
</script>

<Modal title="Add Dungeon Master" open={dmAddState.modal}>
    <SettingItemGroup>
        <SettingItem
            name="Dungeon Master ID"
            description="This will enable sending a connection request to your DM, and accessing their campaigns when they accept." 
        >
            <Input type="text" value={dmAddState.id} onChange={v => dmAddState.id = v} />
        </SettingItem>
        <SettingItem
            name="Name"
            description="This will show in the list of your DMs, so you can keep track." 
        >
            <Input type="text" value={dmAddState.name} onChange={v => dmAddState.name = v} />
        </SettingItem>
        <SettingItem>
            <Button
                disabled={!dmAddState.id}
                tooltip={dmAddState.id ? "Tap to send the request" : "Input a DM ID to send the request"}
                onClick={onAddDm}
            >
                Send requet to your DM
            </Button>
        </SettingItem>

    </SettingItemGroup>
</Modal>