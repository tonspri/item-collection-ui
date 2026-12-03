# v1.7.1
- Fixed: Withdraw Set, or any withdrawal, that took an active combo below what it needs made the server stop answering ("Withdrew 0 cards"). The cards did reach your bag. Deposits and logging in with such a combo were affected too.

# v1.7.0
- Combos are all in one file, `npc/item-collection-combos.txt`, one line each. The window asks the server for them, so nothing else needs to match.
- A combo's bonus is a full bonus script, like an item's, so it can use any bonus or check a job. A text line says what it does.
- Other mods can add combos without editing this one, from an `OnICUICombos` label.
- Activated combos carry over.

# v1.6.0
- Sizes: choose the window, text and card size in the gear menu. Each player keeps their own.
- The window has its own scrollbars, so dragging one no longer freezes the game cursor.
- Moving the window is lighter: nothing inside is redrawn while you drag it, and the In Bag glow no longer redraws the list.
- Navi: a button beside each monster in Drops opens the game's Navigation window and searches for it.
- Cards from other mods: with Renewal World Cards on, its 95 cards join the pre-renewal collection and its milestones. A host setting turns this off.
- Collection data carries over.
