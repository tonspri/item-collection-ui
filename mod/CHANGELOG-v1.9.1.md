# v1.9.1
- New: a list of the cards you still need on the map you are on. It opens by itself, folds into a small button, and can be dragged anywhere. Its x hides it, and the gear menu brings it back.
- Removed: the box that appeared when you targeted a monster. The new list replaces it, with no clicking.
- Collection data carries over.

# v1.8.0
- Combo headers: `F_ICUI_Header` groups combos, in your own files too. The Combos tab has a group filter and a search. A file that uses it needs v1.8.0 or later.
- Two skill combos: Field Medics (Heal Lv 1) and Blink Walkers (Teleport Lv 1).
- New settings: leave out the mod's own stat combos or skill combos.
- Newer kRO cards join the renewal collection when your server drops them or a combo uses them. A new setting lists the rest; those do not count toward milestones.
- Targeting a monster with a card you still need shows a small hint. Turn it off in the gear menu.
- Collection data carries over.

# v1.7.2
- Fixed: with the deposit or withdraw fee set to 0, that action stopped the server from answering. No cards were lost.
- Fixed: a stray comma on its own in a combo's script could stop every combo from loading. Now only that combo is skipped or shown with its text.

# v1.7.1
- Fixed: withdrawing, depositing or logging in while a combo was incomplete could make the server stop answering ("Withdrew 0 cards"). The cards did reach your bag.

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
