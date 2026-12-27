# Handoff: Svelte code that depends on outside state

Status: candidates found by reading the code. Nothing was changed, and none of the suspected problems were reproduced.

## Goal

Decide where `createSubscriber` (from `svelte/reactivity`) should replace an effect or a hand-written listener. It suits code that **reads a value living outside Svelte** and must rerender when that value changes.

It does not suit code that **does something** when an event fires (save, close, open), or that writes to the outside. An effect, attachment or plain listener is right there.

Working example, in the player plugin: `areBarsHidden()` in `src/sheet/fullscreen.ts`, read by a `$derived` in `src/sheet/FullscreenButton.svelte`.

## Result of the search

Searched in the player plugin, master plugin and `rpg_shared`: `$effect`, `onMount`, observers, and DOM, workspace, vault and metadata listeners. No other `$effect` listens to outside events. The cases below are the nearest.

## Worth analysing

### Outside values read without any tracking

**1. Google Drive login state**: master plugin, `src/components/DriveSettingsTab.svelte:26`, `:34` and `:251`

- `authExpired` compares a stored expiry time with `Date.now()`. It is only recalculated when `expiresAt` changes, not when the time passes.
- `areTokensStored(plugin.app)` reads Obsidian's secret storage, which is not reactive.
- Check: does an open settings tab keep showing a valid login after the token expires, or after tokens are added or removed?
- Possible fix: a subscriber with a timer set for the expiry time. For the secrets, first check whether Obsidian reports changes.

### Listeners whose lifetime may be wrong

**2. Login callback**: master plugin, `src/components/drivesync/ConnectionManager.svelte:81`

- `onMount` registers an Obsidian protocol handler on the plugin, so it outlives the component. Each time the settings tab opens, another registration is attempted.
- Check: what does Obsidian do with a second registration, and which component instance receives the callback?
- It handles an event, so `createSubscriber` is probably not the fix. Registering once in the plugin may be.

**3. Sync icon in note headers**: master plugin, `src/utils/driveSync/syncUI.ts:18`

- Each call to `addTopViewIcon` adds a `metadataCache` listener that lives until the plugin unloads, not until the note closes.
- Check: do listeners pile up as notes are opened? Does the icon follow the new state, or only the local `sync` variable?
- This is not a Svelte component.

### Hand-written store

**4. Active sheet**: player plugin, `src/sheet/activeSheet.ts`, used by `src/sheet/panelView.ts:32`

- `ActiveSheet` has its own `subscribe`. Its only subscriber is an Obsidian view, which remounts a component, so Svelte reactivity gains little today.
- Revisit if a component ever needs to read the active sheet directly.

## Looked at, leave as they are

| Where | Why |
|---|---|
| Player, `src/sheet/SheetTab.svelte`, `$effect` | Applies full screen to Obsidian and undoes it. Its drawer observer triggers an action. |
| Player, `src/sheet/StickyToolbar.svelte`, attachment | Listener tied to one element; the result depends on scroll direction. |
| Player, `src/sheet/sheetSession.svelte.ts:32-43` | Saves when the document or formulas change: an action, and the formulas are already Svelte state. |
| Master, `src/utils/contextMenu/fileTreeStyle.svelte:94`, `$effect` | Writes Svelte state out to a `<style>` element. |
| Shared, `src/ui/base/VirtualList.svelte`, `$effect` | Measures the DOM after its props change. |

## Other findings, unrelated to `createSubscriber`

- Shared, `src/ui/custom/GoogleDriveConnectModal.svelte:30`: an `$effect` resets `cancelled` when the modal opens. Svelte advises against assigning state in effects.
- Master, `src/components/drivesync/SyncStatusBarIcon.svelte:42`: the label is set only on mount. If `status` changes later, the icon updates but the label may not. Check how `src/rpgMasterPlugin.ts:91` passes `status`.

## Before changing anything

- Load the `svelte-code-writer` skill and run its autofixer on each edited component.
- The code was read at master plugin `e24836d` (branch `sync-engine`) and `rpg_shared` `6c14c8d` (branch `sync_engine`). Line numbers may have moved.
