<script lang="ts">

import type { DungeonMasterSettings } from '../../settings/interfaces'
import { Box, Icon } from 'rpg_shared/ui/base'

    interface Props {
        settings: DungeonMasterSettings,
        onDelete?: () => void
    }

    let { settings: dm, onDelete }: Props = $props();
</script>

<div class="plugin-settings-dm-gallery-item" data-dm-id={dm.id}>
    <div class="plugin-settings-dm-gallery-item-name">
        {dm.name}
    </div>
    <Box class="icon" onClick={onDelete}>
        <Icon icon="trash-2"></Icon>
    </Box>
    {#if dm.image}
        <div class="plugin-settings-dm-gallery-item-avatar"></div>
    {/if}
</div>