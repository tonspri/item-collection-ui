Combos in one file with full bonus scripts, window and text sizes, a Navi button, and Renewal World cards. This release also includes v1.6.0, which was not released on its own.

## v1.7.0
- **All combos in one file:** `npc/item-collection-combos.txt`, one line per combo, much like item_db. The window asks the server for them, so nothing else has to match.
- **Full bonus scripts:** a combo's bonus is a script, like an item's, so it can use any bonus or check the job. Plain lines such as `bonus bLuk,5;` still add into **Bonuses**. Anything else gets a short text, shown on its own line.
- **Other mods can add combos** from an `OnICUICombos` label without editing this mod, so their combos survive updates. The README has an example. Bad lines are skipped, and the server log says why.
- Activated combos carry over.

## v1.6.0
- **Sizes:** choose the window, text and card size in the gear menu. Each player keeps their own.
- **Own scrollbars**, so dragging one no longer freezes the game cursor.
- **Lighter dragging:** nothing inside the window is redrawn while you move it.
- **Navi:** a button beside each monster in Drops opens the game's Navigation window and searches for it.
- **Cards from other mods:** with Renewal World Cards on, its 95 cards join the pre-renewal collection and its milestones. A host setting turns this off.

Your collection and bonuses carry over. Restart the server after updating.
