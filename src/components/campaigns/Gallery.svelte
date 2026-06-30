<script lang="ts">
	import { Notice } from "obsidian";
	import { Input, Button } from "rpg_shared/ui/base";
	import { HeaderWithIcon } from "rpg_shared/ui/custom";
	import { SettingItem, SettingItemGroup } from "rpg_shared/ui/obsidian";

    const campaignAddState = $state({
        id: '',
        name: ''
    })
</script>


<HeaderWithIcon icon="scroll-text" text="Campaigns" />
<div class="plugin-settings-campaigns-gallery"></div>
<SettingItemGroup>
    <SettingItem
        name="Campaign ID"
        description="This will download the campaign info. Your DM can find it in their campaign settings." 
    >
        <Input
            type="text"
            value={campaignAddState.id}
            onChange={v => campaignAddState.id = v}
            placeholder="rpg_cmpgn_id_4c58112a-f325-4397-b5b7-db137ef42414" 
        />
    </SettingItem>
    <SettingItem
        name="Campaign name"
        description="Name of this awesome campaign." 
    >
        <Input
            type="text"
            value={campaignAddState.id}
            onChange={v => campaignAddState.id = v}
            placeholder="Name of the campaign"
        />
    </SettingItem>
    <SettingItem>
        <Button text="Join campaign" onClick={() => {
            new Notice("Join reuqest sent!")
        }} />
    </SettingItem>
</SettingItemGroup>