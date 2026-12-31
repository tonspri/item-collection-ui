# Item Collection UI v1.9.1

A card collection window for your whole account. Deposit cards to complete them, activate themed combo sets, and every character on the account earns small permanent bonuses. Shows each card's real art, in a soft album-style window. Open it with the card icon in the Basic Info menu or @collection. Renewal and pre-renewal.

## How to use it
1. Click the card icon in the Basic Info menu, or type `@collection`. A client without that icon menu shows a small Cards button instead.
2. Pick a card, then **Deposit** or **Deposit All**. Only cards in your inventory can be deposited.
3. When a card has all its copies, its bonus applies to every character on the account.
4. **Withdraw** gives a card back to whichever character is logged in. If the card drops below complete, its bonus goes away.

## Renewal and pre-renewal
Both eras work. Each era is its own world with its own database, so each keeps its own collection: cards deposited in one do not appear in the other.

## Copies and bonuses
Normal cards need 10 copies, boss cards 3, and MVP cards 1. You can change these in Settings.

A completed card gives a bonus based on where it goes:
- Weapon cards: ATK +1, MATK +1
- Armor cards: Max HP +10
- Shield cards: DEF +1
- Garment cards: FLEE +1
- Shoes cards: Max SP +5
- Headgear cards: MDEF +1
- Accessory cards: HIT +1

Boss cards give double and MVP cards triple.

## Finding and depositing cards
Pick a card and open **Drops** to see which monsters drop it, with this server's real rates. **Navi** beside a monster opens the game's Navigation window and searches for it, so you can see which maps it lives on. **Bulk Deposit**, above the list, shows every card in your bag the collection still needs. Untick any you want to keep, check the total fee, and deposit them all at once.

Cards you carry that the collection can take glow green and show how many, and **In Bag** lists them. It updates when you open the window, change tabs or move cards. Click the card picture to see it full size. The gear button by the search box hides fees, the item ID and the bag count, and sets the window, text and card sizes.

## Combo Collections
Open **Combos** to see 12 themed sets, under the headers **Stat sets** and **Skill sets**. Deposit 3 of each card in a set (an MVP card needs only 1), then click **Activate Bonus**. Combos use nothing up: your cards stay in your collection. If you withdraw a card and fall below what a set needs, its bonus pauses, and comes back when you deposit again. In a combo's panel, **Deposit from Bag** adds just what the set still needs, and **Withdraw Set** takes the set's cards back after showing you a list.

- **Poring Family:** Poring, Drops, Poporing, Marin, Metaling. LUK +5, Perfect Dodge +3.
- **Field Critters:** Lunatic, Fabre, Pupa, Chonchon, Willow. VIT +3, Max HP % +3.
- **Restless Dead:** Zombie, Skeleton, Mummy, Ghoul, Munak. INT +2, Max SP % +5.
- **Orc Warband:** Orc Warrior, Orc Zombie, Orc Skeleton, Orc Archer, Orc Lady. STR +5, ATK +15.
- **Sky Hunters:** Condor, Harpy, Dustiness, Creamy, Hornet. DEX +5, Long Attack % +5.
- **Shadow Thieves:** Thief Bug, Familiar, Zerom, Steel Chonchon, Yoyo. AGI +5, CRIT +5.
- **Arcane Circle:** Marionette, Wraith, Evil Druid, Dark Priest, Joker. INT +5, MATK +15.
- **Fallen Knights:** Raydric, Khalitzburg, Abysmal Knight, Bloody Knight, Raydric Archer. VIT +5, Max HP % +5.
- **Legends of Midgard:** Osiris, Doppelganger, Dracula, Moonlight Flower, Orc Hero. STR +2, AGI +2, VIT +2, INT +2, DEX +2, LUK +2, ASPD % +5.
- **Night Terrors:** Deviruchi, Isis, Sohee, Bongun, Familiar. Damage to Demons % +5, Damage to Undead % +5.
- **Field Medics:** Vitata, Smokie, Cookie, Chepet, Geographer. Skill: Heal Lv 1.
- **Blink Walkers:** Creamy, Hunter Fly, Myst Case, Choco, Bapho Jr.. Skill: Teleport Lv 1.

### Skill sets
**Field Medics** lets you cast Heal Lv 1, and **Blink Walkers** Teleport Lv 1, while the set is active. Their monsters heal or teleport themselves.

### Finding a set
The search box on the Combos tab looks through set names, headers, card names and bonus text. Each header shows how many of its sets are active, and a dropdown shows one group at a time. Sets with no header are listed last, under **Other sets**.

## Milestones
Complete a share of the era's cards for an extra bonus. Marks on the progress bar show each goal, and **Bonuses** lists them with your progress. Withdrawing below a goal pauses its bonus until you deposit again.

- **10%:** STR +1, AGI +1, VIT +1, INT +1, DEX +1, LUK +1
- **25%:** Max HP % +2, Max SP % +2
- **50%:** STR +1, AGI +1, VIT +1, INT +1, DEX +1, LUK +1, ATK +10, MATK +10
- **75%:** Max HP % +3, Max SP % +3
- **100%:** STR +2, AGI +2, VIT +2, INT +2, DEX +2, LUK +2, ATK +20, MATK +20

## Cards on this map
On each map a small list shows the cards its monsters drop that you still need, with your progress. It reads the monsters alive on the map, so you don't click anything, and it looks again every 30 seconds for respawns and late bosses. A green +1 is a card in your bag that is not deposited yet. The monster you are fighting is highlighted.

Click the title to fold the list into a small button, and again to open it. Drag it anywhere; it remembers its place. The **x** hides it; **Show the map card list on screen** in the gear menu brings it back. Only the title takes your mouse, so clicking the rest of the list still reaches the game.

## Needed card alerts
When you pick up a card the collection still needs, autoloot included, a chat line shows your progress and how many you carry. Turn it off in the gear menu.

## Settings
These are in the app, under **Settings → Mods → Item Collection UI**. Click **Apply & restart** after changing them.
- **Let the collection store extra copies:** deposit above a card's limit, up to 9,999. Off by default.
- **Give collection bonuses**, fees, and copies needed for each card type and combo.
- **Include cards from other mods:** on by default.
- **Include the mod's own stat combos** and **Include the skill combos:** both on by default. Turn them off to run only your own sets.
- **List newer cards no monster drops:** off by default. See Newer cards.
- **Show the card icon** and **Show the Support the author button**.

The gear button in the window has each player's own display choices, including **Size**: the window, the text and the cards, each Small, Normal, Large or Largest. A size larger than your screen fits the screen.

## Adding your own combos
Every combo is one line in `npc/item-collection-combos.txt`, and the window asks the server for them, so that is the only file to edit:

```
callfunc "F_ICUI_Combo", 1000, "Pack Mule", "4031,4161,4126,4166,4163", "bonus bAddMaxWeight,1000;", "Max weight +100";
```

That is an id, the name, the card ids, the bonus script, and the text the window shows. The script is any bonus script, like an item's, so it can check a job too: `if (BaseClass != JOB_MERCHANT) { bonus bMaxHP,300; }`. Leave the text out when the script is only plain lines like `bonus bLuk,5;` for bonuses the window lists; it then adds them into **Bonuses** itself.

To put your own sets under a header, call `F_ICUI_Header` before them. It lasts until the next header in the same script, and a header can be up to 40 characters with no | or ~. A file that uses it needs v1.8.0 or later.

Pick ids of 1000 or more for your own, and never reuse or renumber one: each account's activation is saved under its id. Restart the server after editing. The server log says how many combos loaded, and why any was skipped.

Updating the mod replaces its folder. To keep your combos through updates, put them in your own script or mod instead, under an `OnICUICombos` label:

```
-	script	MyCombos	-1,{
OnICUICombos:
	callfunc "F_ICUI_Header", "Field Zones";
	callfunc "F_ICUI_Combo", 1000, "Pack Mule", "4031,4161,4126,4166,4163", "bonus bAddMaxWeight,1000;", "Max weight +100";
	end;
}
```

## Fees
Depositing costs 1,000 Zeny per card and withdrawing costs 10,000 Zeny per card. You can change both in Settings.

## Which cards count
Every card a monster drops in the era you are playing: 449 in pre-renewal and 907 in renewal. Cards from supported mods join too, below.

## Newer cards
Renewal also knows 216 newer kRO cards. One joins the collection when a monster on your server drops it, or when a combo uses it. Turn on **List newer cards no monster drops** to list them all. A card nothing drops never counts toward milestones, though its own bonus works as usual. Some have no picture in your game data and show their item icon.

## Cards from other mods
With **Renewal World Cards** on (pre-renewal), its 95 cards join the collection under their usual slots, marked Renewal World. Each appears once a monster on your server drops it, so a boss card needs its boss on the server too. They count toward milestones, so the goals grow with them. Turn **Include cards from other mods** off in Settings to leave them out. Anything already deposited stays saved.

## Support
If you enjoy this mod, you can [buy DaggerHashimoto a coffee](https://buymeacoffee.com/miisteryap). It is entirely optional, and nothing in the mod depends on it. The **Support the author** button in the window opens that page, or copies the link when the app can't open it. You can hide the button in Settings.

## Known limits
- **Navi** works with the game's Navigation window, which has no official way in for mods. It needs the Navigation button in the Basic Info menu. If a game update changes that window, Navi may stop working; the rest of the window is not affected.
- Card art comes from your own game data. A card your client has no picture for shows its item icon instead.
- If the server crashes rather than shutting down normally, a character can have its bonus counted twice until its next logout.
