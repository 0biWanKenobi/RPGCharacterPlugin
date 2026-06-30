<script lang="ts">
    import { SettingItem } from 'rpg_shared/ui/obsidian';
    import { HeaderWithIcon } from 'rpg_shared/ui/custom'
    import Character from './character/Configuration.svelte'
    import DungeonMasterGallery from './dungeon_master/Gallery.svelte'
	import Campaigns from './campaigns/Gallery.svelte';    
</script>


<SettingItem name="Options" type="heading" class="rpg-settings-title"/>

<Character/>

<DungeonMasterGallery/>

<Campaigns/>

<HeaderWithIcon icon="file-user" text="Characters" />

<style>
    :global(.rpg-settings-title *) {
        font-size: 20px !important;
    }
</style>