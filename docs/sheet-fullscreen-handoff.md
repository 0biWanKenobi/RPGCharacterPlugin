# Handoff: sheet full screen and sticky toolbar

Status: implemented. Tested on an Android phone and in desktop Obsidian 1.16.2 with phone emulation. Not tested on iOS.

## What it does

| Feature | Where | Behaviour |
|---|---|---|
| Full screen | Phones | **Play** hides Obsidian's header and lower buttons, and they stay hidden on taps. The status bar stays visible. |
| Scrolling as in notes | Phones, outside full screen | Obsidian's bars and our toolbar hide when scrolling down, and return when scrolling up or tapping. |
| Round button, bottom right | Phones | Turns full screen on or off in either mode. When scrolling has hidden the bars, it brings them back instead. The choice lasts until the mode changes. |
| Sticky toolbar | Everywhere | Hides when scrolling down, shows when scrolling up. |

Changing tab pauses full screen; returning to the sheet resumes it. Opening a drawer exits it; the button or a mode change brings it back.

Full screen and the button are unavailable on tablets and foldables.

## What does what

All paths are in `src/`.

- `sheet/fullscreen.ts` (new): the only code that touches Obsidian's bars.
  - `canGoFullscreen()`: whether this device supports it.
  - `getBarScrolling(app)`: Obsidian's scroll handler for notes, or undefined.
  - `areBarsHidden()`: whether scrolling has hidden the bars. Reactive, for the button.
  - `enterFullscreen(view, onDrawerOpen)`: hides the bars and returns a function that restores them.
- `sheet/StickyToolbar.svelte` (new): the bar and its scroll logic. With `scrollBars` it passes scrolls to Obsidian and follows its `is-hidden-nav` class. It listens to its parent element, so it must stay a direct child of the view's `contentEl`, which is what scrolls.
- `sheet/FullscreenButton.svelte` (new): the button and its icon animation.
- `sheet/SheetTab.svelte`: connects them. `fullscreen` is a `$derived` of the mode that the button and drawers override.
- `sheet/sheetView.ts`: passes the view to `SheetTab`.
- `styles.css`: spacing, header layering, and hiding the HTML bars in full screen.

## How it works

**Scrolling.** Obsidian has no generic scroll listener for this. Its Markdown views call `app.mobileNavbar.onScroll(scroller)` themselves, and so do we. As in notes, the content has top padding rather than a margin, so hiding the header leaves no gap.

**Full screen.** The method comes from the Excalidraw plugin (`ViewFullscreenManager.ts`). A transparent element on `body`, marked `data-covers-native-chrome`, makes Obsidian hide its native buttons; Obsidian marks its own lightbox and slides this way. Our CSS hides the HTML bars while that element exists. Obsidian's tap handler only undoes `is-hidden-nav`, so taps do not bring these bars back.

## Tradeoffs

- **Undocumented Obsidian features.** `mobileNavbar.onScroll`, `data-covers-native-chrome` and `Platform.isFoldable` are not in the public types. If `onScroll` disappears, the bars stay visible and the toolbar uses its own scroll logic. Recheck after Obsidian updates.
- **The status bar stays visible in Play.** Hiding it needs `hideNavigation()`, which every tap undoes.
- **Drawers in Play.** Obsidian closes a natively hosted drawer if the cover still exists once it is open. Opening one by swipe works, because the cover is removed as the swipe starts. Opening one by command in Play is untested.
- **The button covers some content.** The sheet has extra bottom padding, so its end can scroll clear of the button.

## Avoid

- Generic class names. Obsidian styles `.canvas` globally, which broke scrolling in the first version; hence `sheet-area` and `sheet-toolbar`.
- Lowering the toolbar's `z-index` (30). The block library's drag handles use 20. The header is at 31.
- Relying on `layout-change` for drawers. It does not fire each time one opens.

## Tested

On the phone, with real touches: scrolling both ways in Design and Play, switching mode, tapping in Play, swiping both drawers open in Play, and the button. By script: closing drawers, changing tab and returning.

In Design, swiping across the sheet did not open the left drawer; the header button is still there. The cause was not confirmed, but the swipe starts on editable content there.

By script in phone emulation, with scripted scrolling and simulated mouse clicks: both modes, scrolling both ways, tapping, changing tab and returning, opening and closing the left drawer, the button, scrolling to the end, and disabling the plugin.

Lint and `tsc` pass. `svelte-check` reports 2 errors that predate this work, in `components/dungeon_master/RemoveModal.svelte` and `Gallery.svelte`.

## Left to do

1. Try the toolbar on desktop, including a split pane and a popout window.
2. Try a phone in landscape with the keyboard open.
3. Try iOS.
