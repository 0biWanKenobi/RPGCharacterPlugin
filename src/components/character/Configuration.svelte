<script lang="ts">
	import { Notice } from "obsidian";
	import { Input, Button } from "rpg_shared/ui/base";
	import { HeaderWithIcon } from "rpg_shared/ui/custom";
	import { SettingItem } from "rpg_shared/ui/obsidian";


    const userState = $state({
        id: ''
    })
</script>


<HeaderWithIcon icon="circle-user" text="You" />
<SettingItem
    name="Character ID"
    description="Your character ID. Give it to your master to link it to the campaign."
>
    <Input
        id="profile_id"
        type="text"
        placeholder="rpg_plr_id_4c58112a-f325-4397-b5b7-db137ef42414"
        value={userState.id}
        onChange={v => userState.id = v}
    />
    <Button
        icon="copy"
        tooltip="Copy ID" onClick={async () => {
            await navigator.clipboard.writeText(userState.id);
            new Notice('Character ID copied to clipboard!');
        }}
    />
</SettingItem>

<SettingItem
    name="No character loaded"
    description="Please enter a valid campaign ID to load your character information."
/>