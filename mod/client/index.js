// Item Collection UI v1.8.0: an account-wide card collection window.
// Cards and rules ship beside this file (cards-re.json, cards-pre.json,
// rules.json); what the account has deposited is read from the mod store
// (client.c.<card id>), and every change goes through npc/item-collection.txt.
// Card pictures come from the player's own game data (cardbmp/<art>.bmp). A card's
// art name is in the client's byte-per-character form, like the path it joins.

// Restyles the frame the client draws around the window (same shadow root).
const FRAME_STYLE = `
.frame { background: #dfe6fa; border: 1px solid #7f97d8; border-radius: 12px; box-shadow: 0 10px 34px rgba(36, 44, 96, .45); }
.title { height: 30px; padding: 0 8px 0 14px; border: 0; color: #fff; font-size: 13px; letter-spacing: .3px; text-shadow: 0 1px 2px rgba(30, 40, 110, .7);
    background: linear-gradient(90deg, #4f74d6, #7b9cec 55%, #b7a4ec); }
.close { width: 18px; height: 18px; border: 1px solid rgba(255, 255, 255, .8); border-radius: 50%; background: rgba(255, 255, 255, .22); color: #fff;
    line-height: 15px; transition: transform .14s ease, background .14s ease; }
.close:hover { background: #ef7f8f; transform: scale(1.12); }
.close:active { transform: scale(.92); }
.body { overflow: hidden; }
@container style(--ro-game-cursor: on) { * { cursor: none !important; } }
/* The player's window size. The client writes its own width and height on the
   element at every drag, so these win with !important, and never pass the screen. */
:host { width: min(var(--icui-w, 830px), calc(100vw - 8px)) !important; height: min(var(--icui-h, 590px), calc(100vh - 8px)) !important; }
/* While the title bar is held: one picture of the window moves, nothing inside is redrawn. */
.frame.moving { will-change: transform; }
.frame.moving .body * { animation-play-state: paused !important; transition: none !important; }
`;

const STYLE = `
:host { font: 12px/1.35 "Segoe UI", Tahoma, Verdana, sans-serif; }
* { box-sizing: border-box; }
.root { --ink: #47476b; --soft: #7d7fa3; --blue: #4f7fe0; --blue-deep: #3559bd; --gold: #eeb044; --line: rgba(120, 138, 205, .35); --cream: rgba(255, 253, 246, .86);
    position: relative; display: flex; flex-direction: column; gap: 8px; height: 100%; padding: 8px 10px; color: var(--ink); overflow: hidden; font-size: calc(12px * var(--ts, 1));
    background: radial-gradient(ellipse 240px 70px at 14% 92%, rgba(255, 255, 255, .85), transparent), radial-gradient(ellipse 300px 90px at 84% 8%, rgba(255, 255, 255, .7), transparent),
        radial-gradient(ellipse 200px 60px at 62% 58%, rgba(255, 255, 255, .45), transparent), linear-gradient(160deg, #c9d6f8 0%, #dfd8f6 42%, #f5dfe9 76%, #fdeedd 100%); }
button { font: inherit; color: inherit; }
.glass { background: var(--cream); border: 1px solid rgba(255, 255, 255, .95); border-radius: 12px; box-shadow: 0 2px 10px rgba(80, 90, 160, .16); }

.head { display: flex; align-items: center; gap: 12px; padding: 6px 12px; }
.count { font-weight: 600; white-space: nowrap; }
.count b { color: var(--blue-deep); display: inline-block; }
.count b.bump { animation: bump .45s ease; }
.bar { position: relative; flex: 1; height: 9px; border-radius: 6px; background: rgba(120, 138, 205, .22); }
.bar i { display: block; height: 100%; width: 0; border-radius: 6px; background: linear-gradient(90deg, #f6cf68, var(--gold)); transition: width .5s cubic-bezier(.2, .8, .2, 1); }
.search { display: flex; align-items: center; width: 210px; padding: 0 4px 0 10px; border: 1px solid var(--line); border-radius: 14px; background: #fff; transition: border-color .15s ease, box-shadow .15s ease; }
.search:focus-within { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(79, 127, 224, .2); }
.search input { flex: 1; min-width: 0; height: 24px; border: 0; outline: 0; background: none; font: inherit; color: var(--ink); }
.search button { width: 18px; height: 18px; border: 0; border-radius: 50%; background: rgba(120, 138, 205, .25); cursor: pointer; line-height: 16px; padding: 0; transition: background .14s ease; }
.search button:hover { background: #ef7f8f; color: #fff; }
.search button[hidden] { display: none; }
.zeny { display: flex; align-items: center; gap: 5px; white-space: nowrap; font-weight: 600; }
.zeny::before { content: ''; width: 12px; height: 12px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffe9a6, var(--gold) 70%); box-shadow: 0 0 0 1px #c98f2b inset; }

.main { flex: 1; display: flex; gap: 8px; min-height: 0; }
.rail { width: calc(104px * var(--ts, 1)); display: flex; flex-direction: column; gap: 5px; }
.rail hr { width: 100%; margin: 3px 0; border: 0; border-top: 1px solid var(--line); }
.nav, .chip { position: relative; display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 5px 9px; border: 1px solid rgba(255, 255, 255, .95); border-radius: 13px; background: rgba(255, 255, 255, .78); cursor: pointer;
    transition: transform .14s ease, box-shadow .14s ease, background .14s ease, color .14s ease; }
.nav { justify-content: center; padding: 7px 6px; font-weight: 600; text-align: center; }
.nav:hover:not(:disabled), .chip:hover { transform: translateX(2px); box-shadow: 0 3px 9px rgba(79, 110, 200, .3); }
.nav:not(.on):not(:disabled):hover, .chip:not(.on):hover { background: #fff; }
.nav:active:not(:disabled), .chip:active { transform: scale(.96); }
.nav.on, .chip.on { color: #fff; border-color: rgba(255, 255, 255, .6); background: linear-gradient(#6d97ee, var(--blue-deep)); box-shadow: 0 2px 8px rgba(53, 89, 189, .45), inset 0 1px 0 rgba(255, 255, 255, .45); }
.nav:disabled { color: #a5a7c2; cursor: default; }
.nav small { margin-left: 4px; font-size: 9px; font-weight: 400; }
.chip small { color: var(--soft); font-size: 10px; }
.chip.on small { color: rgba(255, 255, 255, .85); }

.left { flex: 1; display: flex; flex-direction: column; gap: 7px; padding: 8px; min-width: 0; animation: fade .2s ease; }
.filters { display: flex; align-items: center; gap: 5px; }
.pill { padding: 3px 11px; border: 1px solid var(--line); border-radius: 12px; background: #fff; cursor: pointer; transition: transform .14s ease, box-shadow .14s ease, background .14s ease; }
.pill:hover { transform: translateY(-1px); box-shadow: 0 3px 8px rgba(79, 110, 200, .25); }
.pill:active { transform: scale(.95); }
.pill.on { color: var(--blue-deep); font-weight: 600; border-color: var(--blue); background: #e8effd; }
.shown { margin-left: auto; color: var(--soft); white-space: nowrap; }
.grid { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--card, 82px), 1fr)); gap: 7px; align-content: start; padding: 3px; scrollbar-width: thin; scrollbar-color: #a9b8e6 transparent; }

.tile { --rim: #9db7ea; position: relative; min-width: 0; padding: 3px 3px 4px; border: 2px solid var(--rim); border-radius: 9px; background: #fff; cursor: pointer; transition: transform .15s cubic-bezier(.2, .9, .3, 1.3), box-shadow .15s ease; }
.tile.boss { --rim: #b58ae6; }
.tile.mvp { --rim: var(--gold); }
.tile:hover { transform: translateY(-3px) scale(1.03); box-shadow: 0 6px 14px rgba(70, 80, 170, .35); z-index: 1; }
.tile:active { transform: scale(.97); }
.tile.sel { box-shadow: 0 0 0 2px var(--blue), 0 4px 12px rgba(79, 127, 224, .5); }
.art { position: relative; aspect-ratio: 3 / 4; border-radius: 5px; overflow: hidden; background: linear-gradient(150deg, #8f7a5c, #5f4f3a); }
.art::before { content: ''; position: absolute; inset: 22% 26%; border: 2px solid rgba(255, 240, 205, .5); border-radius: 4px; transform: rotate(45deg); }
.art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .25s ease, filter .25s ease; }
.art img.ready { opacity: 1; }
.art img.icon { inset: 28%; width: 44%; height: 44%; object-fit: contain; image-rendering: pixelated; }
.tile.missing img { filter: grayscale(.85) brightness(.82); }
.tile:hover img { filter: none; }
.tile.done::after { content: ''; position: absolute; inset: 3px 3px auto; aspect-ratio: 3 / 4; border-radius: 5px; pointer-events: none; background: linear-gradient(115deg, transparent 40%, rgba(255, 255, 255, .55) 50%, transparent 60%) 120% 0 / 250% 100% no-repeat; }
.tile.done:hover::after { animation: shine .8s ease; }
.badge { position: absolute; top: 6px; right: 6px; z-index: 1; width: 16px; height: 16px; border-radius: 50%; color: #fff; font-size: 10px; line-height: 16px; text-align: center; box-shadow: 0 1px 3px rgba(0, 0, 0, .4); }
.tile.done .badge { background: linear-gradient(#6fcf73, #3f9e47); }
.tile.done .badge::after { content: '\\2713'; }
.tile.missing .badge { background: rgba(60, 60, 90, .75); }
.tile.missing .badge::after { content: ''; position: absolute; left: 5px; top: 7px; width: 6px; height: 5px; border-radius: 1px; background: #fff; }
.tile.missing .badge::before { content: ''; position: absolute; left: 5px; top: 4px; width: 4px; height: 4px; border: 1px solid #fff; border-bottom: 0; border-radius: 3px 3px 0 0; }
.tile .name { margin-top: 3px; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: center; }
.prog { position: relative; height: 13px; margin-top: 2px; border-radius: 7px; background: rgba(120, 138, 205, .22); overflow: hidden; text-align: center; font-size: 10px; line-height: 13px; }
.prog i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 7px; background: linear-gradient(90deg, #8fb3f2, var(--blue)); transition: width .4s cubic-bezier(.2, .8, .2, 1); }
.tile.done .prog i, .detail .done i { background: linear-gradient(90deg, #f6cf68, var(--gold)); }
.prog span { position: relative; font-weight: 600; }
.tile.celebrate { animation: celebrate .7s cubic-bezier(.2, .9, .3, 1.3); }

.right { width: calc(214px * var(--ts, 1)); display: flex; flex-direction: column; min-height: 0; padding: 10px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: #a9b8e6 transparent; }
.detail { display: flex; flex-direction: column; gap: 5px; animation: fade .2s ease; }
.card-detail { flex: 1; min-height: 0; }
.info { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 5px; overflow-y: auto; padding-right: 2px; scrollbar-width: thin; scrollbar-color: #a9b8e6 transparent; }
.info > * { flex: none; }
.actions { flex: none; display: flex; flex-direction: column; gap: 5px; padding-top: 6px; border-top: 1px solid var(--line); }
.detail h3 { margin: 0; font-size: 13px; text-align: center; }
.detail .art[data-zoom] { cursor: zoom-in; transition: transform .14s ease; }
.detail .art[data-zoom]:hover { transform: scale(1.03); }
.info.finding .art { width: 66px; }
.detail .art { width: 106px; margin: 0 auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(60, 70, 150, .35); }
.rarity { text-align: center; color: var(--soft); font-size: 11px; }
.rarity b { color: var(--gold); letter-spacing: 1px; font-weight: 400; }
.sub { display: flex; justify-content: space-between; color: var(--soft); font-size: 11px; }
.detail h4 { margin: 2px 0 0; padding: 2px 8px; border-radius: 8px; font-size: 11px; background: linear-gradient(90deg, rgba(120, 150, 235, .28), transparent); }
.gain { padding: 0 8px; font-weight: 600; color: var(--blue-deep); }
.gain.off { color: var(--soft); font-weight: 400; }
.qty { display: flex; align-items: center; justify-content: center; gap: 5px; }
.qty input { width: 56px; height: 22px; border: 1px solid var(--line); border-radius: 11px; text-align: center; font: inherit; color: var(--ink); -moz-appearance: textfield; }
.qty input::-webkit-inner-spin-button { display: none; }
.qty input:focus { outline: 0; border-color: var(--blue); box-shadow: 0 0 0 3px rgba(79, 127, 224, .2); }
.step { width: 22px; height: 22px; padding: 0; border: 1px solid var(--line); border-radius: 50%; background: #fff; cursor: pointer; font-weight: 700; line-height: 18px; transition: transform .12s ease, background .12s ease; }
.step:hover { background: #e8effd; transform: scale(1.12); }
.step:active { transform: scale(.88); }
.pair { display: flex; gap: 5px; }
.btn { position: relative; overflow: hidden; width: 100%; height: 27px; border: 0; border-radius: 14px; cursor: pointer; font-weight: 600; color: #fff; text-shadow: 0 1px 1px rgba(30, 50, 120, .5);
    background: linear-gradient(#6d97ee, var(--blue-deep)); box-shadow: 0 2px 6px rgba(53, 89, 189, .45), inset 0 1px 0 rgba(255, 255, 255, .5); transition: transform .13s ease, box-shadow .13s ease, filter .13s ease; }
.btn.alt { color: var(--blue-deep); text-shadow: none; background: linear-gradient(#fff, #e3ebfb); box-shadow: 0 1px 4px rgba(53, 89, 189, .3), inset 0 0 0 1px rgba(79, 127, 224, .45); }
.btn.warm { color: #8a5a12; text-shadow: none; background: linear-gradient(#fff6df, #fbdca0); box-shadow: 0 1px 4px rgba(190, 130, 40, .35), inset 0 0 0 1px rgba(214, 160, 70, .6); }
.btn:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.07); box-shadow: 0 5px 12px rgba(53, 89, 189, .45), inset 0 1px 0 rgba(255, 255, 255, .5); }
.btn:active:not(:disabled) { transform: translateY(1px) scale(.98); filter: brightness(.96); }
.btn:disabled { cursor: default; color: #a8aac4; text-shadow: none; background: #eceef6; box-shadow: inset 0 0 0 1px rgba(150, 155, 190, .3); }
.btn.busy { color: transparent; }
.btn.busy::after { content: ''; position: absolute; left: 50%; top: 50%; width: 13px; height: 13px; margin: -7px; border: 2px solid rgba(90, 110, 190, .35); border-top-color: var(--blue-deep); border-radius: 50%; animation: spin .7s linear infinite; }
.ripple { position: absolute; width: 8px; height: 8px; margin: -4px; border-radius: 50%; background: rgba(255, 255, 255, .6); pointer-events: none; animation: ripple .5s ease-out forwards; }
.msg { padding: 3px 8px; border-radius: 8px; font-size: 11px; color: #2f6f3a; background: rgba(120, 200, 130, .2); animation: fade .2s ease; }
.msg.err { color: #a83246; background: rgba(240, 120, 140, .2); }
.msg:empty { background: none; }
button:focus-visible { outline: 2px solid var(--blue); outline-offset: 1px; }

.empty { grid-column: 1 / -1; padding: 28px 12px; color: var(--soft); text-align: center; }
.totals { flex: 1; min-height: 0; overflow-y: auto; padding: 2px 6px; scrollbar-width: thin; }
.totals h4 { margin: 4px 0 6px; font-size: 13px; }
.row { display: flex; align-items: center; gap: 7px; padding: 5px 10px; margin-bottom: 4px; border-radius: 10px; background: rgba(255, 255, 255, .85); animation: rise .25s ease backwards; }
.row::before { content: ''; width: 7px; height: 7px; background: var(--gold); transform: rotate(45deg); }
.row b { margin-left: auto; color: var(--blue-deep); }
.side { color: var(--soft); }
.side h4 { margin: 0 0 6px; color: var(--ink); }
.side .line { display: flex; justify-content: space-between; padding: 2px 0; }
.combos { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 7px; padding: 3px; scrollbar-width: thin; scrollbar-color: #a9b8e6 transparent; }
.combo { flex: none; padding: 7px 8px; border: 2px solid rgba(157, 183, 234, .55); border-radius: 11px; background: rgba(255, 255, 255, .8); cursor: pointer; transition: transform .14s ease, box-shadow .14s ease, border-color .14s ease; }
.combo:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(70, 80, 170, .28); }
.combo.sel { border-color: var(--blue); box-shadow: 0 0 0 1px var(--blue), 0 3px 10px rgba(79, 127, 224, .35); }
.combo.ready { border-color: #7fc98a; }
.combo.active { border-color: var(--gold); background: linear-gradient(100deg, #fff8e4, #fff); }
.combo.celebrate { animation: celebrate .7s cubic-bezier(.2, .9, .3, 1.3); }
.combo header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 5px; font-weight: 600; }
.status { padding: 1px 9px; border-radius: 9px; font-size: 10px; font-weight: 600; color: var(--soft); background: rgba(120, 138, 205, .18); white-space: nowrap; }
.status.ready { color: #2f6f3a; background: rgba(120, 200, 130, .3); }
.status.active { color: #8a5a12; background: rgba(238, 176, 68, .32); }
.members { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.members .tile { cursor: inherit; }
/* Rows out of view are not laid out: 200 sets hold 1000 pictures. The padding keeps tile glows from being cut off. */
.members { content-visibility: auto; contain-intrinsic-size: auto 130px; padding: 4px; margin: -4px; }
.need { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; padding: 3px 8px; border: 0; border-radius: 8px; background: none; cursor: pointer; font-size: 11px; text-align: left; transition: background .14s ease; }
.need:hover { background: #e8effd; }
.need span:first-child { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.need b { flex: none; font-weight: 600; color: var(--soft); }
.need.met b { color: #2f8a3c; }
.quiet { color: var(--soft); font-size: 11px; text-align: center; }
.foot { display: flex; align-items: center; gap: 10px; }
.views { display: flex; gap: 4px; }
.views .pill { flex: 1; padding: 2px 4px; font-size: 11px; }
.drop { display: flex; align-items: baseline; gap: 6px; padding: 3px 8px; border-radius: 8px; font-size: 11px; animation: rise .2s ease backwards; }
.drop:nth-child(odd) { background: rgba(255, 255, 255, .8); }
.drop span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.drop small { flex: none; color: var(--soft); font-size: 10px; }
.drop b { flex: none; color: var(--blue-deep); }
.bulk { position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center; background: rgba(60, 70, 130, .35); animation: fade .15s ease; }
.bulk-box { display: flex; flex-direction: column; gap: 8px; width: 500px; max-height: 480px; padding: 14px; background: #fffdf6; box-shadow: 0 12px 34px rgba(36, 44, 96, .45); }
.bulk-box h3 { margin: 0; font-size: 14px; }
.bulk-box p { margin: 0; color: var(--soft); font-size: 11px; }
.bulk-list { flex: 1; min-height: 60px; overflow-y: auto; border: 1px solid var(--line); border-radius: 9px; background: #fff; scrollbar-width: thin; scrollbar-color: #a9b8e6 transparent; }
.bulk-row { display: flex; align-items: center; gap: 8px; padding: 4px 9px; cursor: pointer; transition: background .12s ease; }
.bulk-row:hover { background: #e8effd; }
.bulk-row input { flex: none; margin: 0; accent-color: var(--blue); }
.bulk-row img { flex: none; width: 22px; height: 22px; image-rendering: pixelated; }
.bulk-row .who { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.bulk-row small { flex: none; color: var(--soft); font-size: 11px; }
.bulk-row.full small { color: #8a5a12; font-weight: 600; }
.bulk-sum { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-weight: 600; }
.bulk-sum .short { color: #a83246; }
.bulk-acts { display: flex; gap: 8px; }
.bulk-acts .btn { width: auto; flex: 1; }
.linky { padding: 0; border: 0; background: none; color: var(--blue-deep); font-size: 11px; cursor: pointer; text-decoration: underline; }
.zoom { position: absolute; inset: 0; z-index: 6; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; background: rgba(40, 46, 96, .6); cursor: zoom-out; animation: fade .15s ease; }
.zoom img { width: 300px; height: 400px; border-radius: 12px; box-shadow: 0 12px 34px rgba(20, 24, 70, .6); }
.zoom span { padding: 2px 12px; border-radius: 10px; color: #fff; font-weight: 600; background: rgba(40, 46, 96, .7); }
.gear { flex: none; width: 24px; height: 24px; padding: 0; border: 1px solid var(--line); border-radius: 50%; background: #fff; cursor: pointer; font-size: 14px; line-height: 20px; transition: transform .14s ease, background .14s ease; }
.gear:hover { background: #e8effd; transform: rotate(30deg); }
.gear:active { transform: scale(.9); }
.options { position: absolute; right: 12px; top: 44px; z-index: 4; display: flex; flex-direction: column; gap: 5px; padding: 10px 12px; background: #fffdf6; box-shadow: 0 8px 22px rgba(36, 44, 96, .35); animation: fade .15s ease; }
.options b { margin-bottom: 2px; }
.options label { display: flex; align-items: center; gap: 7px; cursor: pointer; }
.options input { margin: 0; accent-color: var(--blue); }
.stats-text { padding: 2px 8px; font-size: 11px; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; }
.stype { flex: none; height: 26px; max-width: 76px; border: 1px solid var(--line); border-radius: 13px; padding: 0 4px; background: #fff; font: inherit; font-size: 11px; color: var(--ink); }
.stype:focus { outline: 0; border-color: var(--blue); box-shadow: 0 0 0 3px rgba(79, 127, 224, .2); }
.filters { position: relative; }
.filters { gap: 4px; }
.filters .pill { flex: none; padding-left: 8px; padding-right: 8px; font-size: 11px; white-space: nowrap; }
.filters .shown { flex: 1; min-width: 0; font-size: 11px; text-align: right; overflow: hidden; text-overflow: ellipsis; }
.types { position: absolute; right: 0; top: 28px; z-index: 3; display: flex; flex-direction: column; gap: 5px; padding: 9px 11px; background: #fffdf6; box-shadow: 0 8px 22px rgba(36, 44, 96, .35); animation: fade .15s ease; }
.types label { display: flex; align-items: center; gap: 7px; white-space: nowrap; cursor: pointer; }
.types input { margin: 0; accent-color: var(--blue); }
.options select { font: inherit; }
/* The glow pulses by opacity alone, which the graphics card does without redrawing the list. */
.tile.inbag { box-shadow: 0 0 0 2px #6fcf73, 0 0 8px rgba(111, 207, 115, .7); }
.tile.inbag::before { content: ''; position: absolute; inset: -2px; border-radius: 10px; box-shadow: 0 0 16px rgba(111, 207, 115, 1); opacity: 0; pointer-events: none; animation: inbag 2.4s ease-in-out infinite; }
.tile.inbag img { filter: none; }
.tile.sel.inbag { box-shadow: 0 0 0 2px var(--blue), 0 0 10px rgba(111, 207, 115, .75); }
.bagtag { position: absolute; left: 6px; top: 6px; z-index: 1; padding: 0 5px; border-radius: 8px; color: #fff; font-size: 10px; font-weight: 700; line-height: 15px; background: linear-gradient(#6fcf73, #3f9e47); box-shadow: 0 1px 3px rgba(0, 0, 0, .4); }
.combo.frombag { border-color: #6fcf73; }
.status.frombag { color: #2f6f3a; background: rgba(120, 200, 130, .3); }
.need small { flex: none; margin-left: auto; margin-right: 6px; color: #2f8a3c; font-size: 10px; font-weight: 600; }
.set-acts { display: flex; flex-direction: column; gap: 5px; margin-top: 4px; }
.bulk-row.drop-below small { color: #a83246; font-weight: 600; }
@keyframes inbag { 50% { opacity: 1; } }
.bar u { position: absolute; top: -2px; bottom: -2px; width: 2px; margin-left: -1px; border-radius: 1px; background: #a9b4d8; }
.bar u.got { background: var(--gold); box-shadow: 0 0 4px var(--gold); }
.row.mile { align-items: flex-start; }
.row.mile span { flex: 1; min-width: 0; }
.row.mile b { flex: none; white-space: nowrap; }
.row.mile:not(.got) { color: var(--soft); }
.row.mile:not(.got)::before { background: #c5cbe0; }
.row.mile.got { background: linear-gradient(100deg, #fff8e4, #fff); }
.totals h4 + .empty { padding: 8px; }
.note { flex: 1; min-width: 0; padding: 0 2px; color: var(--soft); font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.coffee { flex: none; padding: 0 10px; line-height: 16px; border: 1px solid rgba(214, 160, 70, .6); border-radius: 11px; font-size: 11px; color: #8a5a12; background: linear-gradient(#fff6df, #fbe6bb); cursor: pointer; transition: transform .13s ease, box-shadow .13s ease, filter .13s ease; }
.coffee:hover { transform: translateY(-1px); filter: brightness(1.04); box-shadow: 0 3px 8px rgba(190, 130, 40, .35); }
.coffee:active { transform: scale(.96); }

/* The window's own scrollbars: dragging the browser's freezes the game cursor. */
.grid, .right, .info, .totals, .combos, .bulk-list, .rail { scrollbar-width: none; }
.rail { min-height: 0; overflow-y: auto; overflow-x: hidden; }
.rail::-webkit-scrollbar { display: none; }
.rail.overflowing { padding-right: 11px; }
.rail > * { flex: none; }
/* At large text sizes the filter buttons wrap to a second row instead of running under the panel beside them. */
.filters { flex-wrap: wrap; row-gap: 4px; }
.grid::-webkit-scrollbar, .right::-webkit-scrollbar, .info::-webkit-scrollbar, .totals::-webkit-scrollbar, .combos::-webkit-scrollbar, .bulk-list::-webkit-scrollbar { display: none; }
.grid { padding-right: 12px; }
.combos, .totals, .bulk-list { padding-right: 12px; }
.info { padding-right: 11px; }
.sbar { position: absolute; z-index: 2; width: 8px; border-radius: 4px; background: rgba(120, 138, 205, .16); cursor: pointer; }
.sbar[hidden] { display: none; }
.sbar i { position: absolute; left: 1px; right: 1px; top: 0; border-radius: 3px; background: #a9b8e6; transition: background .12s ease; }
.sbar:hover i, .sbar.drag i { background: var(--blue); }
.navi { flex: none; padding: 0 6px; border: 1px solid var(--line); border-radius: 8px; background: #fff; color: var(--blue-deep); font-size: 10px; line-height: 15px; cursor: pointer; transition: background .12s ease, transform .12s ease; }
.navi:hover { background: #e8effd; transform: translateY(-1px); }
.navi:active { transform: scale(.94); }
.options .size { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 4px 8px; }
.options .size select { min-width: 0; }
.rarity .from { color: #2f8a7a; font-weight: 600; }

.ghead { flex: none; display: flex; justify-content: space-between; gap: 8px; padding: 2px 9px; border-radius: 8px; font-size: 11px; font-weight: 600; background: linear-gradient(90deg, rgba(120, 150, 235, .28), transparent); }
.ghead span { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.ghead b { flex: none; color: var(--soft); font-weight: 600; }
.filters .gtype { flex: 0 1 auto; min-width: 0; max-width: 150px; height: 22px; }
.root.map { position: fixed; z-index: 45; display: block; width: calc(206px * var(--ts, 1)); height: auto; padding: 0; border-radius: 12px; background: rgba(255, 253, 246, .94); box-shadow: 0 2px 10px rgba(50, 60, 120, .35); pointer-events: none; animation: fade .2s ease; }
.map.folded { width: auto; border-radius: 15px; }
.map .grab { display: flex; align-items: center; gap: 6px; width: 100%; padding: 4px 9px; border: 0; color: #fff; font-weight: 600; text-align: left; background: linear-gradient(90deg, var(--blue), #8f9cec); cursor: pointer; pointer-events: auto; touch-action: none; user-select: none; }
.map .grab::before { content: ''; flex: none; width: 7px; height: 10px; background: radial-gradient(rgba(255, 255, 255, .9) 1px, transparent 1.3px) 0 0 / 3.5px 3.5px; }
.map .grab span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.map.folded .grab { padding: 4px 24px 4px 11px; color: var(--ink); background: none; }
.map.folded .grab::before { background-image: radial-gradient(var(--soft) 1px, transparent 1.3px); }
.map.folded b { color: #8a5a12; }
.map .grab { padding-right: 24px; }
.map .x { position: absolute; top: 3px; right: 4px; padding: 0 5px; border: 0; color: #fff; font: inherit; font-weight: 600; background: none; cursor: pointer; pointer-events: auto; }
.map.folded .x { color: var(--soft); }
.map .sum { display: flex; justify-content: space-between; padding: 5px 10px 2px; color: var(--soft); font-size: 11px; }
.map .sum b { color: #8a5a12; }
.map .need1 { min-height: 34px; display: flex; align-items: center; gap: 7px; margin: 2px 5px; padding: 3px 5px; border-radius: 8px; }
.map .need1.hot { background: #fff0c4; box-shadow: inset 0 0 0 1px var(--gold); }
.map .art { flex: none; width: 21px; border-radius: 3px; }
.map .need1 div:not(.art) { flex: 1; min-width: 0; }
.map .need1 span { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 600; font-size: 11px; }
.map .meter { display: flex; height: 5px; margin-top: 3px; border-radius: 4px; background: rgba(120, 138, 205, .22); overflow: hidden; }
.map .meter i { background: linear-gradient(90deg, #f6cf68, var(--gold)); }
.map .meter i + i { background: #6fcf73; }
.map .need1 em { flex: none; color: #2b7d4c; font-size: 10px; font-style: normal; font-weight: 600; }
.map .need1 > b { flex: none; color: #8a5a12; }
.map .fine { margin: 4px 10px 7px; padding-top: 4px; border-top: 1px solid var(--line); color: #2b7d4c; font-size: 11px; }
.map .fine:empty { padding: 0; border: 0; }
@container style(--ro-game-cursor: on) { .map * { cursor: none !important; } }

@keyframes fade { from { opacity: 0; transform: translateY(3px); } }
@keyframes rise { from { opacity: 0; transform: translateX(-6px); } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes ripple { to { transform: scale(26); opacity: 0; } }
@keyframes bump { 40% { transform: scale(1.35); color: var(--gold); } }
@keyframes shine { to { background-position: -120% 0; } }
@keyframes celebrate { 0% { transform: scale(1); } 35% { transform: scale(1.14); box-shadow: 0 0 0 4px var(--gold), 0 0 22px var(--gold); } 100% { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .root *, .root *::before, .root *::after { animation: none !important; transition: none !important; } }
`;

// Every font size scales with the player's text size choice (--ts on .root).
const SIZED_STYLE = STYLE.replace(/font-size: (\d+)px/g, 'font-size: calc($1px * var(--ts, 1))');

const escape = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const commas = n => Number(n || 0).toLocaleString('en-US');
const whole = (value, fallback, min, max) => Number.isSafeInteger(value) ? Math.min(max, Math.max(min, value)) : fallback;
const MENU_ICON_ID = 'item_collection_icon';
const SUPPORT_URL = 'https://buymeacoffee.com/miisteryap';
const RARITY = { normal: ['Normal', '◆'], boss: ['Boss', '◆◆'], mvp: ['MVP', '◆◆◆'] };
/** Size choices: the window in pixels, text as a factor, and a card tile's least width. */
export const SIZES = {
    window: { small: [740, 540], normal: [830, 590], large: [960, 680], largest: [1120, 780] },
    text: { small: 0.9, normal: 1, large: 1.15, largest: 1.3 },
    card: { small: 66, normal: 82, large: 104, largest: 128 },
};
const SIZE_NAMES = { small: 'Small', normal: 'Normal', large: 'Large', largest: 'Largest' };

/** One reply from npc/item-collection.txt: { ok, fields } or { ok: false, message }. */
export function parseReply(text) {
    const parts = String(text ?? '').split('|');
    if (parts[0] === 'ok') return { ok: true, fields: parts.slice(1) };
    return { ok: false, message: parts[0] === 'err' && parts[1] ? parts.slice(1).join('|') : 'The server did not answer.' };
}

/** The bonus one completed card gives, as [{ kind, value }]. */
export function cardBonus(card, rules) {
    const mult = rules.tierMultiplier[card.tier] || 1;
    return (rules.categories[card.category] || []).map(([kind, value]) => ({ kind, value: value * mult }));
}

/** 'incomplete', 'ready' or 'active': a combo needs comboNeed of each card, or all a card has if fewer. */
export function comboState(combo, byId, counts, active, need, comboNeed) {
    const met = combo.cards.every(id => {
        const card = byId.get(id);
        return card && (counts[id] || 0) >= Math.min(comboNeed, need[card.tier]);
    });
    return !met ? 'incomplete' : active[combo.id] ? 'active' : 'ready';
}

/** The cards milestones and tallies count: all but those no monster drops. */
export const counted = cards => cards.filter(card => !card.rare);

/** A map's cards as { left, ready, done }: still to find, complete once the bag's copies go in, complete. */
export function splitMap(cards, counts, bagOf, need) {
    const out = { left: [], ready: [], done: [] };
    for (const card of cards) {
        const have = counts[card.id] || 0;
        const full = need[card.tier];
        const bag = bagOf(card.id);
        out[have >= full ? 'done' : have + bag >= full ? 'ready' : 'left'].push({ card, have, bag, full });
    }
    return out;
}

/** The game's map name table (map.rsw#Name#) as a Map of map id to name. */
export function parseMapNames(text) {
    return new Map([...String(text).matchAll(/^\s*([^#\/\s]+)\.rsw#([^#\r\n]+)#/gim)].map(([, id, name]) => [id.toLowerCase(), name.trim()]));
}
let mapNames = null;
const loadMapNames = () => (mapNames ||= fetch('/data/mapnametable.txt').then(r => (r.ok ? r.arrayBuffer() : new ArrayBuffer(0)))
    .then(bytes => parseMapNames(new TextDecoder('euc-kr').decode(bytes))).catch(() => new Map()));

/** How many cards are complete, and the milestones that reaches. */
export function milestonesReached(all, counts, need, rules) {
    const cards = counted(all);
    const done = cards.filter(card => (counts[card.id] || 0) >= need[card.tier]).length;
    return (rules.milestones || []).filter(goal => cards.length && done * 100 >= goal.pct * cards.length);
}

/** Every completed card's bonus and every active combo's added up, in rules.kinds order. Milestones only when asked for. */
export function totalBonus(cards, counts, need, rules, active = {}, comboNeed = 3, withMilestones = false) {
    const total = rules.kinds.map(() => 0);
    for (const card of cards)
        if ((counts[card.id] || 0) >= need[card.tier])
            for (const { kind, value } of cardBonus(card, rules)) total[kind] += value;
    const byId = new Map(cards.map(card => [card.id, card]));
    for (const combo of rules.combos || [])
        if (comboState(combo, byId, counts, active, need, comboNeed) === 'active')
            for (const [kind, value] of combo.gives) total[kind] += value;
    if (withMilestones)
        for (const goal of milestonesReached(cards, counts, need, rules))
            for (const [kind, value] of goal.gives) total[kind] += value;
    return total;
}

export const describeBonus = (bonus, rules) => bonus.map(({ kind, value }) => `${rules.kinds[kind].label} +${value}`).join(', ');

/** A 'where' reply's fields, highest rate first. */
export function parseDrops(fields) {
    return fields.map(field => {
        const [mob, rate, level, ...name] = String(field).split('~');
        return { mob: Number(mob), rate: Number(rate), level: Number(level), name: name.join('~') };
    }).filter(drop => drop.mob > 0 && drop.name).sort((a, b) => b.rate - a.rate || a.level - b.level);
}

/** A server drop rate as a percentage: 1 is 0.01%. */
export const formatRate = rate => `${(rate / 100).toFixed(2).replace(/\.?0+$/, '')}%`;

/** A 'bagall' reply as [[card id, amount]]. */
export function parseBag(text) {
    return String(text).split(',').map(part => part.split(':').map(Number)).filter(([id, amount]) => id > 0 && amount > 0);
}

/** An 'extras' reply as card ids. */
export const parseIds = text => String(text).split(',').map(Number).filter(id => Number.isSafeInteger(id) && id > 0);

/** An 'extras' reply: <id>, or <id>:1 for a card no monster drops. */
export const parseExtras = text => String(text).split(',').map(part => part.split(':'))
    .map(([id, rare]) => ({ id: Number(id), rare: rare === '1' })).filter(({ id }) => Number.isSafeInteger(id) && id > 0);

/** A 'combos' reply's fields, one per combo: id~name~cards~gives~text~group. Gives are the plain bonus lines, as [kind, value]. */
export const parseCombos = (fields, kinds) => fields.filter(Boolean).map(field => {
    const [id, name, cards, gives, text, group] = field.split('~');
    return { id: Number(id), name, cards: parseIds(cards), gives: String(gives || '').split(',').filter(Boolean).map(pair => pair.split(':').map(Number)).filter(([kind]) => kinds[kind]), text: text || '', group: group || '' };
});

/** What a bulk deposit can take: each card in the bag that still needs copies, and how many. */
/** The counts a many-card reply carries, where 0 is a real answer: a card fully withdrawn. */
export function parseCounts(text) {
    return String(text).split(',').map(part => part.split(':').map(Number)).filter(([id, amount]) => id > 0 && amount >= 0);
}

export function bulkRows(bag, byId, counts, need, keepExtra = false) {
    const rows = [];
    for (const [id, amount] of bag) {
        const card = byId.get(id);
        if (!card) continue;
        const room = (keepExtra ? STORE_CAP : need[card.tier]) - (counts[id] || 0);
        if (room > 0) rows.push({ card, take: Math.min(room, amount), have: counts[id] || 0, full: need[card.tier] });
    }
    return rows.sort((a, b) => a.card.name.localeCompare(b.card.name));
}

/** Requests of at most `size` cards each, so none passes the client's 200 character cap. */
export function bulkBatches(rows, size = 15, longest = 170) {
    const out = [];
    let part = [];
    let length = 0;
    for (const row of rows) {
        const text = `${row.card.id}:${row.take}`;
        if (part.length && (part.length === size || length + text.length + 1 > longest)) { out.push(part.join(',')); part = []; length = 0; }
        part.push(text);
        length += text.length + 1;
    }
    if (part.length) out.push(part.join(','));
    return out;
}

/** The most copies of one card the collection holds when it may keep extras. */
export const STORE_CAP = 9999;

/** The item id in the client's ItemObtain popup, from its icon's class, or 0. */
export function obtainedItem(box) {
    return Number(box.querySelector?.('img[class*="item-"]')?.className.match(/item-(\d+)/)?.[1]) || 0;
}

/** The cards a view shows: state is 'all' or a card state, slot 'all' or a category. */
export function matchCards(cards, { state = 'all', slot = 'all', query = '', by = 'name', hiddenTiers = [] }, stateOf, bonusText = () => '') {
    const q = query.trim().toLowerCase();
    const hit = card => {
        if (!q) return true;
        if (by === 'effect') return String(card.description || '').toLowerCase().includes(q);
        if (by === 'bonus') return bonusText(card).toLowerCase().includes(q);
        return card.name.toLowerCase().includes(q) || String(card.id) === q;
    };
    return cards.filter(card => (state === 'all' || stateOf(card) === state)
        && (slot === 'all' || card.category === slot)
        && !hiddenTiers.includes(card.tier)
        && hit(card));
}

export default function init(parameters, api) {
    if (api?.version !== 1) throw new Error('Item Collection UI requires client API 1');
    const need = {
        normal: whole(parameters?.need_normal, 10, 1, 100),
        boss: whole(parameters?.need_boss, 3, 1, 100),
        mvp: whole(parameters?.need_mvp, 1, 1, 100),
    };
    const fee = { deposit: whole(parameters?.deposit_fee, 1000, 0, 1000000), withdraw: whole(parameters?.withdraw_fee, 10000, 0, 1000000) };
    const comboNeed = whole(parameters?.combo_need, 3, 1, 100);
    const bonusesOn = parameters?.bonuses !== false;
    const storeExtra = parameters?.store_extra === true;
    const here = file => new URL(file, import.meta.url).href;

    // A new id, so the size v1.0.0 remembered does not squeeze this layout.
    const win = api.ui.window({ id: 'item-collection-album', title: 'Item Collection', width: 830, height: 590, resizable: false });
    const body = win.body;
    body.style.padding = '0';
    const frame = body.getRootNode();
    if (frame !== document && frame.append) {
        const style = document.createElement('style');
        style.textContent = FRAME_STYLE;
        frame.append(style);
    }
    body.innerHTML = `<style>${SIZED_STYLE}</style><div class="root">
        <div class="glass head"><span class="count">Collected <b>0</b> / <span class="all">0</span></span><div class="bar"><i></i></div><span class="zeny">0</span>
            <label class="search"><input placeholder="Search card name or ID" maxlength="40" aria-label="Search cards"><button class="clear" type="button" title="Clear search" hidden>&times;</button></label><select class="stype" title="What to search" aria-label="What to search"><option value="name">Name</option><option value="effect">Effect</option>${bonusesOn ? '<option value="bonus">Bonus</option>' : ''}</select><button class="gear" title="Display options" aria-label="Display options">\u2699</button></div>
        <div class="main"><div class="rail"></div><div class="glass left"></div><div class="glass right"></div></div>
        <div class="foot"><div class="note">Item Collection is account-wide: every character on this account shares it. Renewal and pre-renewal each keep their own.</div>${parameters?.show_support !== false ? '<button class="coffee" title="Buy DaggerHashimoto a coffee">\u2615 Support the author</button>' : ''}</div></div>`;
    const $ = selector => body.querySelector(selector);
    const rail = $('.rail');
    const left = $('.left');
    const right = $('.right');
    const input = $('.search input');
    const clear = $('.clear');
    const rootBox = $('.root');

    // While the title bar is held, the frame moves as one picture (FRAME_STYLE .moving).
    const frameBox = frame.querySelector?.('.frame');
    frame.querySelector?.('.title')?.addEventListener('pointerdown', event => {
        if (event.target.closest?.('.close') || !frameBox) return;
        frameBox.classList.add('moving');
        const done = () => {
            frameBox.classList.remove('moving');
            removeEventListener('pointerup', done);
            removeEventListener('pointercancel', done);
        };
        addEventListener('pointerup', done);
        addEventListener('pointercancel', done);
    });

    // The window's own scrollbars. The browser's scrollbar holds the mouse while it is
    // dragged, so the game's drawn cursor stops following it; these use pointer events.
    const SCROLLERS = '.grid, .right, .info, .totals, .combos, .bulk-list, .rail';
    const scrollBars = new Map();
    let barFrame = 0;
    const scheduleBars = () => { barFrame ||= requestAnimationFrame(syncBars); };
    const sizeWatch = new ResizeObserver(scheduleBars);
    function placeBar(el, bar, base = rootBox.getBoundingClientRect()) {
        const room = el.scrollHeight - el.clientHeight;
        const box = el.getBoundingClientRect();
        bar.room = room;
        el.classList.toggle('overflowing', room > 1);
        if (room <= 1 || box.height < 30) { bar.track.hidden = true; return; }
        bar.track.hidden = false;
        const height = box.height - 8;
        const thumb = Math.max(24, height * el.clientHeight / el.scrollHeight);
        bar.span = height - thumb;
        Object.assign(bar.track.style, { left: `${box.right - base.left - 10}px`, top: `${box.top - base.top + 4}px`, height: `${height}px`, zIndex: el.closest('.bulk') ? '7' : '2' });
        bar.thumb.style.height = `${thumb}px`;
        bar.thumb.style.transform = `translateY(${bar.span * Math.min(1, el.scrollTop / room)}px)`;
    }
    function makeBar(el) {
        const track = document.createElement('div');
        // ro-custom-scrollbar: the client's own name for one, which its cursor shows as clickable.
        track.className = 'sbar ro-custom-scrollbar';
        track.innerHTML = '<i></i>';
        const bar = { track, thumb: track.firstChild, room: 0, span: 0 };
        bar.thumb.addEventListener('pointerdown', event => {
            event.preventDefault();
            event.stopPropagation();
            const from = event.clientY;
            const start = el.scrollTop;
            track.classList.add('drag');
            const move = e => { if (bar.span > 0) el.scrollTop = start + (e.clientY - from) * bar.room / bar.span; };
            const up = () => {
                track.classList.remove('drag');
                removeEventListener('pointermove', move);
                removeEventListener('pointerup', up);
                removeEventListener('pointercancel', up);
            };
            addEventListener('pointermove', move);
            addEventListener('pointerup', up);
            addEventListener('pointercancel', up);
        });
        // A click on the track pages toward it.
        track.addEventListener('pointerdown', event => {
            if (event.target !== track) return;
            event.preventDefault();
            const above = event.clientY < bar.thumb.getBoundingClientRect().top;
            el.scrollTop += (above ? -1 : 1) * el.clientHeight * 0.9;
        });
        track.addEventListener('wheel', event => { event.preventDefault(); el.scrollTop += event.deltaY; }, { passive: false });
        rootBox.append(track);
        sizeWatch.observe(el);
        return bar;
    }
    function syncBars() {
        barFrame = 0;
        const live = new Set(rootBox.querySelectorAll(SCROLLERS));
        for (const [el, bar] of scrollBars)
            if (!live.has(el)) { bar.track.remove(); sizeWatch.unobserve(el); scrollBars.delete(el); }
        const base = rootBox.getBoundingClientRect();
        for (const el of live) {
            if (!scrollBars.has(el)) scrollBars.set(el, makeBar(el));
            placeBar(el, scrollBars.get(el), base);
        }
    }
    rootBox.addEventListener('scroll', event => {
        const bar = scrollBars.get(event.target);
        if (bar) placeBar(event.target, bar);
    }, true);
    const contentWatch = new MutationObserver(scheduleBars);
    contentWatch.observe(rootBox, { childList: true, subtree: true });
    addEventListener('resize', scheduleBars);
    api.cleanup(() => {
        contentWatch.disconnect();
        sizeWatch.disconnect();
        cancelAnimationFrame(barFrame);
        removeEventListener('resize', scheduleBars);
    });

    let rules = null;
    let cards = [];
    let byId = new Map();
    let counts = {};
    let active = {};
    let comboFilter = 'all';
    let comboGroup = null;
    let pickedCombo = null;
    let zeny = 0;
    let tab = 'cards';
    let state = 'all';
    let slot = 'all';
    let query = '';
    let selected = null;
    let busy = false;
    let loading = null;
    let notice = null;
    // Per player, so they need no restart. Missing or unreadable means the default.
    const SHOW = [['fees', 'Show fees'], ['itemId', 'Show item ID'], ['bag', 'Show bag count'], ['alerts', 'Tell me when I get a needed card'], ['map', 'Show the map card list on screen']];
    let shown$ = {};
    try { shown$ = { ...(api.preferences?.get('display', {}) || {}) }; } catch {}
    const showing = key => shown$[key] !== false;
    const VIEWS = [['stats', 'Stats'], ...(bonusesOn ? [['collect', 'Collect']] : []), ['find', 'Drops']];
    const defaultView = () => (VIEWS.some(([key]) => key === shown$.defaultView) ? shown$.defaultView : bonusesOn ? 'collect' : 'stats');
    const saveShown = () => { try { api.preferences?.set('display', shown$); } catch {} };
    // Window, text and card sizes, per player, from the gear menu.
    const sizeOf = key => (Object.hasOwn(SIZES[key], shown$.size?.[key]) ? shown$.size[key] : 'normal');
    function applySize() {
        const [width, height] = SIZES.window[sizeOf('window')];
        frame.host?.style.setProperty('--icui-w', `${width}px`);
        frame.host?.style.setProperty('--icui-h', `${height}px`);
        rootBox.style.setProperty('--ts', String(SIZES.text[sizeOf('text')]));
        rootBox.style.setProperty('--card', `${SIZES.card[sizeOf('card')]}px`);
        scheduleBars();
    }
    applySize();
    let detailView = defaultView();
    let searchBy = 'name';
    let typesOpen = false;
    let confirmWithdraw = null;
    let bagCards = new Map();
    const dropCache = new Map();
    const bags = new Map();
    const pictures = new Map();

    const needOf = card => need[card.tier];
    const countOf = card => counts[card.id] || 0;
    const percent = (n, full) => `${Math.min(100, 100 * n / full).toFixed(0)}%`;
    const bonusText = card => describeBonus(cardBonus(card, rules), rules);
    const comboText = combo => combo.text || describeBonus(combo.gives.map(([kind, value]) => ({ kind, value })), rules);
    const goalText = goal => describeBonus(goal.gives.map(([kind, value]) => ({ kind, value })), rules);
    const reachedGoals = () => (bonusesOn ? milestonesReached(cards, counts, need, rules) : []);
    const goalNews = before => {
        const gained = reachedGoals().filter(goal => !before.includes(goal));
        return gained.length ? ` Milestone reached: ${gained.map(goal => `${goal.pct}%, ${goalText(goal)}`).join('; ')}!` : '';
    };
    const stateOf = card => { const n = countOf(card); return n >= needOf(card) ? 'done' : n > 0 ? 'partial' : 'missing'; };

    async function ask(text) {
        try {
            return parseReply(await api.server.request('icui', text, { timeout: 6000 }));
        } catch {
            return { ok: false, message: 'The server did not answer. Try again in a moment.' };
        }
    }

    // The card's picture from the game data, else its icon, else the plain back.
    function picture(card) {
        if (!pictures.has(card.id)) {
            pictures.set(card.id, (async () => {
                try {
                    const url = card.art ? await api.screens?.image?.(`cardbmp/${card.art}.bmp`) : null;
                    if (url) return { url, icon: false };
                } catch {}
                try {
                    const url = await api.items.icon(card.id);
                    if (url) return { url, icon: true };
                } catch {}
                return null;
            })());
        }
        return pictures.get(card.id);
    }
    // For the map list: the browser reads the file itself. The client's own loader converts
    // every picture on the game's thread, which was felt on each warp.
    const ART = `/data/texture/${encodeURIComponent('\u00C0\u00AF\u00C0\u00FA\u00C0\u00CE\u00C5\u00CD\u00C6\u00E4\u00C0\u00CC\u00BD\u00BA')}/cardbmp/`;
    function showArt(img, card) {
        if (!card.art) { showPicture(img, card); return; }
        img.decoding = 'async';
        img.addEventListener('load', () => img.classList.add('ready'), { once: true });
        img.addEventListener('error', () => showPicture(img, card), { once: true });
        img.src = `${ART}${encodeURIComponent(card.art)}.bmp`;
    }
    function showPicture(img, card) {
        picture(card).then(found => {
            if (!found) return;
            img.classList.toggle('icon', found.icon);
            img.addEventListener('load', () => img.classList.add('ready'), { once: true });
            img.src = found.url;
        });
    }

    // Tile pictures load as they scroll into view; only the grid uses this.
    let observer = null;
    function watchGrid(grid) {
        observer?.disconnect();
        observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                observer.unobserve(entry.target);
                const card = byId.get(Number(entry.target.dataset.art));
                if (card) showPicture(entry.target, card);
            }
        }, { root: grid, rootMargin: '160px' });
        grid.querySelectorAll('img[data-art]').forEach(img => observer.observe(img));
    }
    api.cleanup(() => observer?.disconnect());

    async function readAccount() {
        const sync = await ask('sync');
        if (!sync.ok) throw new Error(sync.message);
        zeny = Number(sync.fields[1]) || 0;
        const saved = await api.store.get('account', 'client.c');
        counts = {};
        for (const [id, n] of Object.entries(saved || {})) counts[id] = Number(n) || 0;
        active = { ...(await api.store.get('account', 'client.a') || {}) };
        await readBag();
        return sync.fields[0];
    }

    // What this character carries, for the highlights. It is read when the window
    // opens, on a tab change and after each move, so a pickup shows at the next of those.
    async function readBag() {
        const reply = await ask('bagall');
        if (reply.ok) bagCards = new Map(parseBag(reply.fields.join('|')));
        renderMap();
    }
    const bagOf = id => bagCards.get(id) || 0;
    const roomFor = card => (storeExtra ? STORE_CAP : needOf(card)) - countOf(card);
    // Copies in the bag this card could take, for its tile.
    const bagFor = card => (roomFor(card) > 0 ? bagOf(card.id) : 0);
    const memberRoom = card => Math.max(0, memberNeed(card) - countOf(card));
    const setCards = combo => combo.cards.map(id => byId.get(id)).filter(Boolean);
    const canFinish = combo => setCards(combo).every(card => bagOf(card.id) >= memberRoom(card));
    const bagTag = amount => (amount ? `<span class="bagtag" title="In your bag">+${commas(amount)}</span>` : '');

    async function refreshBagMarks() {
        await readBag();
        if (!rules) return;
        if (tab === 'combos') { redrawCombos(); return; }
        if (tab !== 'cards') return;
        left.querySelectorAll('.tile[data-id]').forEach(tile => {
            const card = byId.get(Number(tile.dataset.id));
            const amount = card ? bagFor(card) : 0;
            tile.classList.toggle('inbag', amount > 0);
            tile.querySelector('.bagtag')?.remove();
            if (amount) tile.insertAdjacentHTML('afterbegin', bagTag(amount));
        });
    }

    async function load() {
        if (!rules) left.innerHTML = '<div class="empty">Opening the collection…</div>';
        const era = await readAccount();
        if (rules) return;
        const file = era === 'pre-renewal' ? 'cards-pre' : 'cards-re';
        const [base, table, extra, extraReply, comboReply] = await Promise.all([
            fetch(here(`./${file}.json`)).then(r => r.json()),
            fetch(here('./rules.json')).then(r => r.json()),
            fetch(here(`./${file}-extra.json`)).then(r => r.json()).catch(() => []),
            ask('extras'),
            ask('combos'),
        ]);
        // Other mods' cards: only those the server found dropping (S_Extras).
        const extraOn = new Map((extraReply.ok ? parseExtras(extraReply.fields.join('|')) : []).map(({ id, rare }) => [id, rare]));
        const list = [...base, ...extra.filter(card => extraOn.has(card.id)).map(card => ({ ...card, rare: extraOn.get(card.id) }))];
        // The client's own item names first: they match what the player sees in game.
        cards = list.map(card => {
            const item = api.items.get(card.id);
            return { ...card, name: typeof item?.name === 'string' && item.name ? item.name : card.name, description: typeof item?.description === 'string' ? item.description : '' };
        }).sort((a, b) => a.name.localeCompare(b.name));
        byId = new Map(cards.map(card => [card.id, card]));
        // Combos come from the server (npc/item-collection-combos.txt and other mods); a set with a card this era lacks is left out.
        rules = { ...table, combos: comboReply.ok ? parseCombos(comboReply.fields, table.kinds).filter(combo => combo.cards.every(id => byId.has(id))) : [] };
    }

    function refresh() {
        // Drawing 900 tiles in a closed window froze the game on the first map.
        loading ||= load().then(() => (win.isOpen() ? render() : renderMap()), error => {
            left.innerHTML = `<div class="empty">${escape(error.message || error)}</div>`;
        }).finally(() => { loading = null; });
        return loading;
    }

    function renderHead(bump = false) {
        const all = counted(cards);
        const done = all.filter(card => stateOf(card) === 'done').length;
        const count = $('.count b');
        count.textContent = done;
        count.classList.toggle('bump', false);
        if (bump) { void count.offsetWidth; count.classList.add('bump'); }
        $('.count .all').textContent = all.length;
        $('.bar i').style.width = all.length ? `${(100 * done / all.length).toFixed(1)}%` : '0';
        const bar = $('.bar');
        bar.querySelectorAll('u').forEach(mark => mark.remove());
        if (bonusesOn) for (const goal of rules.milestones || []) {
            const mark = document.createElement('u');
            mark.style.left = `${goal.pct}%`;
            mark.title = `${goal.pct}%: ${goalText(goal)}`;
            mark.classList.toggle('got', done * 100 >= goal.pct * all.length);
            bar.append(mark);
        }
        $('.zeny').textContent = commas(zeny);
        renderMap();
    }

    const stateOfCombo = combo => comboState(combo, byId, counts, active, need, comboNeed);
    const memberNeed = card => Math.min(comboNeed, needOf(card));
    const STATUS = { incomplete: 'Incomplete', ready: 'Ready', active: 'Active' };

    const slotLabel = key => String(rules.categoryLabels[key] || key).replace(/ cards$/, '');

    function renderRail() {
        const keys = Object.keys(rules.categoryLabels).filter(key => cards.some(card => card.category === key));
        const tally = key => {
            const group = counted(cards).filter(card => key === 'all' || card.category === key);
            return `${group.filter(card => stateOf(card) === 'done').length}/${group.length}`;
        };
        const ready = (rules.combos || []).filter(combo => stateOfCombo(combo) === 'ready').length;
        rail.innerHTML = `<button class="nav${tab === 'cards' ? ' on' : ''}" data-tab="cards">Cards</button>
            <button class="nav${tab === 'combos' ? ' on' : ''}" data-tab="combos">Combos${ready ? `<small>${ready} ready</small>` : ''}</button>`
            + `
            <button class="nav${tab === 'totals' ? ' on' : ''}" data-tab="totals">Bonuses</button>
            ${tab === 'cards' ? `<hr>${['all', ...keys].map(key => `<button class="chip${slot === key ? ' on' : ''}" data-slot="${key}"><span>${key === 'all' ? 'All slots' : escape(slotLabel(key))}</span><small>${tally(key)}</small></button>`).join('')}` : ''}`;
        if (!bonusesOn) rail.querySelectorAll('[data-tab="combos"], [data-tab="totals"]').forEach(b => b.remove());
        rail.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', async () => {
            if (b.dataset.tab !== tab) { clearTimeout(typing); input.value = ''; query = ''; clear.hidden = true; }
            tab = b.dataset.tab;
            notice = null;
            render();
            await refreshBagMarks();
        }));
        rail.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => { slot = b.dataset.slot; renderRail(); renderGrid(); }));
    }

    function tileHtml(card) {
        const n = countOf(card);
        const s = stateOf(card);
        const carried = bagFor(card);
        return `<div class="tile ${card.tier} ${s}${carried ? ' inbag' : ''}${card.id === selected ? ' sel' : ''}" data-id="${card.id}" title="${escape(card.name)}">
            ${bagTag(carried)}<span class="badge"></span><div class="art"><img data-art="${card.id}" alt=""></div>
            <div class="name">${escape(card.name)}</div>
            <div class="prog"><i style="width:${percent(n, needOf(card))}"></i><span>${n} / ${needOf(card)}</span></div></div>`;
    }

    function renderGrid() {
        left.innerHTML = `<div class="filters">${[['all', 'All'], ['bag', 'In Bag'], ['missing', 'Missing'], ['partial', 'Partial'], ['done', 'Completed']]
            .map(([key, label]) => `<button class="pill${state === key ? ' on' : ''}" data-state="${key}">${label}</button>`).join('')}<span class="shown"></span><button class="pill${hiddenTiers().length ? ' on' : ''}" data-types title="Choose which card types to show">Types${hiddenTiers().length ? ` ${3 - hiddenTiers().length}/3` : ''}</button><button class="pill" data-bulk title="Deposit many cards from your bag at once">Bulk Deposit</button></div><div class="grid"></div>`;
        const grid = left.querySelector('.grid');
        const shown = matchCards(cards, { state, slot, query, by: searchBy, hiddenTiers: hiddenTiers() }, card => (state === 'bag' ? (bagFor(card) ? 'bag' : '') : stateOf(card)), bonusText);
        left.querySelector('.shown').textContent = `${shown.length} card${shown.length === 1 ? '' : 's'}`;
        grid.innerHTML = shown.length ? shown.map(tileHtml).join('') : `<div class="empty">No cards match${query ? ` "${escape(query)}"` : ' this filter'}.</div>`;
        left.querySelectorAll('[data-state]').forEach(b => b.addEventListener('click', () => { state = b.dataset.state; renderGrid(); }));
        left.querySelector('[data-bulk]').addEventListener('click', openBulk);
        left.querySelector('[data-types]').addEventListener('click', () => { typesOpen = !typesOpen; renderGrid(); });
        if (typesOpen) {
            const menu = document.createElement('div');
            menu.className = 'glass types';
            menu.innerHTML = Object.entries(RARITY).map(([tier, [label]]) => `<label><input type="checkbox" data-tier="${tier}"${hiddenTiers().includes(tier) ? '' : ' checked'}>${label} cards</label>`).join('');
            menu.querySelectorAll('[data-tier]').forEach(box => box.addEventListener('change', () => {
                shown$.hiddenTiers = Object.keys(RARITY).filter(tier => tier === box.dataset.tier ? !box.checked : hiddenTiers().includes(tier));
                saveShown();
                renderGrid();
            }));
            left.querySelector('.filters').append(menu);
        }
        grid.addEventListener('click', event => {
            const tile = event.target.closest('.tile');
            if (tile) select(Number(tile.dataset.id));
        });
        watchGrid(grid);
    }

    // One tile changed: swap it alone, so the list keeps its place and pictures.
    function updateTile(card, celebrate) {
        const tile = left.querySelector(`.tile[data-id="${card.id}"]`);
        if (!tile) return;
        const n = countOf(card);
        tile.classList.remove('done', 'partial', 'missing');
        tile.classList.add(stateOf(card));
        tile.querySelector('.prog i').style.width = percent(n, needOf(card));
        tile.querySelector('.prog span').textContent = `${n} / ${needOf(card)}`;
        if (celebrate) { tile.classList.remove('celebrate'); void tile.offsetWidth; tile.classList.add('celebrate'); }
    }

    async function refreshBag(id) {
        const bag = await ask(`bag ${id}`);
        if (!bag.ok) return;
        bags.set(id, Number(bag.fields[0]) || 0);
        const line = right.querySelector('.bag');
        if (line && selected === id) line.textContent = `In bag: ${commas(bags.get(id))}`;
    }

    function select(id) {
        selected = id;
        notice = null;
        confirmWithdraw = null;
        detailView = defaultView();
        left.querySelectorAll('.tile').forEach(tile => tile.classList.toggle('sel', Number(tile.dataset.id) === id));
        renderDetail();
    }

    function renderDetail() {
        const card = byId.get(selected);
        if (!card) {
            right.innerHTML = '<div class="side"><h4>Pick a card</h4>Choose a card to see its bonus, then deposit copies from your inventory to complete it.</div>';
            return;
        }
        const n = countOf(card);
        const full = needOf(card);
        const cap = storeExtra ? STORE_CAP : full;
        const [rarity, gems] = RARITY[card.tier];
        const bag = bags.has(card.id) ? commas(bags.get(card.id)) : '…';
        const scroll = right.querySelector('.info')?.scrollTop || 0;
        const sub = [showing('itemId') ? `<span>ID ${card.id}</span>` : '', showing('bag') ? `<span class="bag">In bag: ${bag}</span>` : ''].join('');
        right.innerHTML = `<div class="detail card-detail"><h3>${escape(card.name)}</h3>
            <div class="info${detailView === 'collect' ? '' : ' finding'}">
            <div class="art" data-zoom title="Click to enlarge"><img alt=""></div>
            <div class="rarity"><b>${gems}</b> ${rarity} · ${escape(slotLabel(card.category))}${card.from ? ` · <span class="from" title="Added by another mod">${escape(card.from)}</span>` : ''}</div>
            ${card.rare ? '<div class="quiet">No monster drops this card, so it does not count for milestones.</div>' : ''}
            <div class="prog ${n >= full ? 'done' : ''}"><i style="width:${percent(n, full)}"></i><span>${n} / ${full} deposited</span></div>
            ${sub ? `<div class="sub">${sub}</div>` : ''}
            <div class="views">${VIEWS.map(([key, label]) => `<button class="pill${detailView === key ? ' on' : ''}" data-view="${key}">${label}</button>`).join('')}</div>
            ${detailView === 'stats' ? `<h4>Card stats</h4><div class="stats-text">${escape(card.description || 'Your game files have no description for this card.')}</div>` : detailView === 'find' ? `<h4>Dropped by</h4><div class="drops"><div class="quiet">Asking the server…</div></div><div class="quiet">Rates on this server.</div>` : `<h4>Collection bonus</h4><div class="gain${bonusesOn ? '' : ' off'}">${bonusesOn ? escape(describeBonus(cardBonus(card, rules), rules)) : 'Bonuses are off in Settings'}</div>`}
            </div>
            <div class="actions">
            ${showing('fees') ? `<div class="sub" title="Zeny fee per card"><span>Deposit ${commas(fee.deposit)}z each</span><span>Withdraw ${commas(fee.withdraw)}z</span></div>` : ''}
            <div class="qty"><button class="step" data-step="-1" aria-label="One fewer">&minus;</button><input type="number" min="1" max="${storeExtra ? STORE_CAP : Math.max(full, n)}" value="1" aria-label="How many"><button class="step" data-step="1" aria-label="One more">+</button></div>
            <div class="pair"><button class="btn" data-op="dep"${n >= cap ? ' disabled' : ''}>Deposit</button>
            <button class="btn alt" data-op="all"${n >= cap ? ' disabled' : ''} title="Deposit every copy in your bag${storeExtra ? '' : ' that this card still needs'}">${storeExtra ? 'All' : 'Deposit All'}</button>
            ${storeExtra ? `<button class="btn alt" data-op="fill"${n >= full ? ' disabled' : ''} title="Deposit only what this card still needs">To Limit</button>` : ''}</div>
            <button class="btn warm" data-op="wd"${n < 1 ? ' disabled' : ''}>Withdraw</button>
            <div class="msg${notice?.error ? ' err' : ''}">${escape(notice?.text || '')}</div></div></div>`;
        right.querySelector('.info').scrollTop = scroll;
        showPicture(right.querySelector('.art img'), card);
        right.querySelector('[data-zoom]').addEventListener('click', () => zoomCard(card));
        right.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { detailView = b.dataset.view; notice = null; renderDetail(); }));
        if (showing('bag')) refreshBag(card.id);
        if (detailView === 'find') showDrops(card);
        const amountBox = right.querySelector('input');
        const most = storeExtra ? STORE_CAP : Math.max(full, n);
        const amount = () => whole(Math.trunc(Number(amountBox.value)), 1, 1, most);
        right.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { amountBox.value = whole(amount() + Number(b.dataset.step), 1, 1, most); }));
        right.querySelectorAll('[data-op]').forEach(b => b.addEventListener('click', () => {
            const op = b.dataset.op;
            if (op === 'wd') {
                const take = amount();
                // Dropping below complete pauses a bonus: ask once before doing it.
                if (bonusesOn && n >= full && n - take < full && confirmWithdraw !== `${card.id}:${take}`) {
                    confirmWithdraw = `${card.id}:${take}`;
                    const box = right.querySelector('.msg');
                    box.className = 'msg err';
                    box.textContent = `This drops the card below complete and pauses its bonus. Click Withdraw again to confirm.`;
                    return;
                }
            }
            confirmWithdraw = null;
            move(card, b, op === 'all' ? cap : op === 'fill' ? full - n : amount());
        }));
    }

    // The card at its full size, over the window. Any click closes it.
    async function zoomCard(card) {
        const found = await picture(card);
        if (!found || found.icon || selected !== card.id) return;
        closeZoom();
        const layer = document.createElement('div');
        layer.className = 'zoom';
        layer.innerHTML = `<img alt=""><span>${escape(card.name)}</span>`;
        layer.querySelector('img').src = found.url;
        layer.addEventListener('click', closeZoom);
        $('.root').append(layer);
    }
    function closeZoom() { $('.zoom')?.remove(); }

    function hiddenTiers() { return Array.isArray(shown$.hiddenTiers) ? shown$.hiddenTiers : []; }

    function toggleOptions() {
        const open = $('.options');
        if (open) { open.remove(); return; }
        const menu = document.createElement('div');
        menu.className = 'glass options';
        menu.innerHTML = `<b>Display</b>${SHOW.map(([key, label]) => `<label><input type="checkbox" data-show="${key}"${showing(key) ? ' checked' : ''}>${label}</label>`).join('')}
            <label>First tab <select data-default>${VIEWS.map(([key, label]) => `<option value="${key}"${defaultView() === key ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
            <b>Size</b><div class="size">${[['window', 'Window'], ['text', 'Text'], ['card', 'Cards']].map(([key, label]) => `<span>${label}</span><select data-size="${key}" aria-label="${label} size">${Object.keys(SIZES[key]).map(name => `<option value="${name}"${sizeOf(key) === name ? ' selected' : ''}>${SIZE_NAMES[name]}</option>`).join('')}</select>`).join('')}</div>`;
        menu.querySelectorAll('[data-size]').forEach(box => box.addEventListener('change', () => {
            shown$.size = { ...(shown$.size || {}), [box.dataset.size]: box.value };
            saveShown();
            applySize();
            renderMap();
        }));
        menu.querySelector('[data-default]').addEventListener('change', event => {
            shown$.defaultView = event.target.value;
            saveShown();
            detailView = defaultView();
            if (tab === 'cards') renderDetail();
        });
        menu.querySelectorAll('[data-show]').forEach(box => box.addEventListener('change', () => {
            shown$[box.dataset.show] = box.checked;
            saveShown();
            if (box.dataset.show === 'map') { renderMap(); scanMap(); }
            if (tab === 'cards') renderDetail();
        }));
        $('.root').append(menu);
    }

    // Rates only change when the server restarts, so a card is asked about once per page.
    async function showDrops(card) {
        if (!dropCache.has(card.id)) {
            const reply = await ask(`where ${card.id}`);
            if (!reply.ok) {
                const box = right.querySelector('.drops');
                if (box && selected === card.id) box.innerHTML = `<div class="quiet">${escape(reply.message)}</div>`;
                return;
            }
            dropCache.set(card.id, parseDrops(reply.fields));
        }
        const box = right.querySelector('.drops');
        if (!box || selected !== card.id || detailView !== 'find') return;
        const drops = dropCache.get(card.id);
        box.innerHTML = drops.length ? drops.map((drop, i) => `<div class="drop" style="animation-delay:${Math.min(i, 8) * 25}ms" title="${escape(drop.name)}"><span>${escape(drop.name)}</span><small>Lv ${drop.level}</small><b>${formatRate(drop.rate)}</b><button class="navi" data-navi="${escape(drop.name)}" title="Find ${escape(drop.name)} in the Navigation window">Navi</button></div>`).join('')
            : '<div class="quiet">No monster on this server drops this card.</div>';
        box.querySelectorAll('[data-navi]').forEach(b => b.addEventListener('click', async () => {
            const name = b.dataset.navi;
            const found = await naviTo(name);
            const line = right.querySelector('.msg');
            if (!line || selected !== card.id) return;
            line.className = found ? 'msg' : 'msg err';
            line.textContent = found ? `Searching Navigation for ${name}.` : 'Navigation did not open. Open it from the Basic Info menu, then click Navi again.';
        }));
    }

    // The game's Navigation window, searched for a monster. There is no API for it, so
    // this opens it with the Basic Info menu's own button and fills its search box.
    const navigation = () => (api.components?.current?.() || []).find(c => c?.name === 'Navigation' && c.root?.querySelector?.('.search-input'));
    const isShown = component => !!component?.host?.isConnected && getComputedStyle(component.host).display !== 'none';
    function menuNavigationButton() {
        for (const component of api.components?.current?.() || [])
            if (/^BasicInfo/.test(component?.name || '')) {
                const button = component.root?.querySelector?.('#navigation');
                if (button) return button;
            }
        return null;
    }
    async function naviTo(name) {
        let panel = navigation();
        if (!isShown(panel)) {
            const opener = menuNavigationButton();
            if (!opener) return false;
            // Menus answer a press or a click, never both. Not bubbling, so the menu window itself doesn't start a drag.
            for (const type of ['mousedown', 'click']) opener.dispatchEvent(new MouseEvent(type, { bubbles: false, cancelable: true, button: 0, view: window }));
            for (let i = 0; i < 20 && !isShown(panel = navigation()); i++) await new Promise(done => setTimeout(done, 50));
            if (!isShown(panel)) return false;
        }
        const root = panel.root;
        const type = root.querySelector('.search-type');
        if (type && [...type.options].some(option => option.value === 'MOB')) type.value = 'MOB';
        const box = root.querySelector('.search-input');
        const go = root.querySelector('.search-button');
        if (!box || !go) return false;
        box.value = name;
        go.click();
        return true;
    }

    // Bulk deposit: a list to confirm, in its own layer over the window.
    function closeBulk() { $('.bulk')?.remove(); }

    const BULK = {
        dep: { title: 'Bulk Deposit', verb: 'Deposit', doing: 'Depositing', done: 'Deposited', request: 'depm', sign: 1, cost: () => fee.deposit },
        wd: { title: 'Withdraw Set', verb: 'Withdraw', doing: 'Withdrawing', done: 'Withdrew', request: 'wdm', sign: -1, cost: () => fee.withdraw },
    };

    async function openBulk() {
        if (busy) return;
        closeBulk();
        await readBag();
        drawBulk(bulkRows([...bagCards], byId, counts, need, storeExtra), 'dep');
    }

    function showBulk(html) {
        closeBulk();
        const layer = document.createElement('div');
        layer.className = 'bulk';
        layer.innerHTML = `<div class="glass bulk-box">${html}</div>`;
        $('.root').append(layer);
        layer.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeBulk));
        return layer;
    }

    function nothingToDeposit() {
        const carried = [...bagCards].map(([id, amount]) => [byId.get(id), amount]).filter(([card]) => card);
        if (!carried.length) return 'Nothing to deposit: your bag has no collectable cards.';
        const names = carried.slice(0, 3).map(([card, amount]) => `${card.name} x${commas(amount)}`).join(', ');
        return `Nothing to deposit: the cards in your bag are already complete (${names}${carried.length > 3 ? ', and more' : ''}). To store extra copies, turn on "Let the collection store extra copies" in Settings, Mods, Item Collection UI.`;
    }

    function drawBulk(rows, mode) {
        const how = BULK[mode];
        if (!rows.length) {
            showBulk(`<h3>${how.title}</h3><p>${escape(mode === 'dep' ? nothingToDeposit() : 'Nothing to withdraw: none of these cards are deposited.')}</p><div class="bulk-acts"><button class="btn alt" data-close>Close</button></div>`);
            return;
        }
        const blurb = mode === 'wd' ? 'Untick any card to leave it in your collection. Dropping below a card\'s limit pauses its bonus and any combo that uses it.'
            : `Untick any card you want to keep, for slotting or selling. ${storeExtra ? 'Every copy in your bag is stored, including extras above the limit.' : 'Only what each card still needs is taken.'}`;
        const layer = showBulk(`<h3>${how.title}</h3><p>${escape(blurb)}</p>
            <div class="bulk-sum"><button class="linky" data-all>Untick all</button></div>
            <div class="bulk-list">${rows.map((row, i) => {
                const after = row.have + how.sign * row.take;
                const look = mode === 'wd' ? (row.have >= row.full && after < row.full ? ' drop-below' : '') : (after >= row.full ? ' full' : '');
                return `<label class="bulk-row${look}"><input type="checkbox" checked data-row="${i}"><img data-icon="${row.card.id}" alt=""><span class="who">${escape(row.card.name)}</span><small>${how.sign > 0 ? '+' : '\u2212'}${row.take} \u2192 ${after} / ${row.full}</small></label>`;
            }).join('')}</div>
            <div class="bulk-sum"><span class="sum"></span><span class="short"></span></div>
            <div class="bulk-acts"><button class="btn alt" data-close>Cancel</button><button class="btn" data-go>${how.verb}</button></div>`);
        layer.querySelectorAll('img[data-icon]').forEach(img => Promise.resolve(api.items.icon(Number(img.dataset.icon))).then(url => { if (url) img.src = url; }, () => {}));
        const boxes = [...layer.querySelectorAll('input[data-row]')];
        const go = layer.querySelector('[data-go]');
        const chosen = () => boxes.filter(box => box.checked).map(box => rows[Number(box.dataset.row)]);
        const update = () => {
            const picked = chosen();
            const copies = picked.reduce((sum, row) => sum + row.take, 0);
            const cost = copies * how.cost();
            layer.querySelector('.sum').textContent = `${commas(copies)} card${copies === 1 ? '' : 's'} for ${commas(cost)} Zeny`;
            layer.querySelector('.short').textContent = cost > zeny ? `You have ${commas(zeny)} Zeny` : '';
            layer.querySelector('[data-all]').textContent = picked.length ? 'Untick all' : 'Tick all';
            go.disabled = !copies || cost > zeny;
        };
        boxes.forEach(box => box.addEventListener('change', update));
        layer.querySelector('[data-all]').addEventListener('click', () => { const on = !chosen().length; boxes.forEach(box => { box.checked = on; }); update(); });
        go.addEventListener('click', () => runBulk(chosen(), mode, layer));
        update();
    }

    // With no layer it runs quietly and reports in the panel's message line.
    async function runBulk(rows, mode, layer = null) {
        if (busy) return;
        busy = true;
        const how = BULK[mode];
        const before = new Map(rows.map(row => [row.card.id, stateOf(row.card)]));
        const goalsBefore = reachedGoals();
        const was = zeny;
        const start = rows.map(row => counts[row.card.id] || 0);
        if (layer) layer.querySelector('.bulk-box').innerHTML = `<h3>${how.title}</h3><p class="progress">${how.doing}…</p>`;
        const line = layer?.querySelector('.progress');
        const batches = bulkBatches(rows);
        let refused = 0;
        let failed = false;
        for (let i = 0; i < batches.length; i++) {
            if (line) line.textContent = `${how.doing}, part ${i + 1} of ${batches.length}…`;
            if (mode === 'wd') quietUntil = Date.now() + 4000;
            const reply = await ask(`${how.request} ${batches[i]}`);
            if (!reply.ok) { failed = true; break; }
            zeny = Number(reply.fields[0]) || 0;
            refused += Number(reply.fields[1]) || 0;
            for (const [id, have] of parseCounts(reply.fields[2] || '')) counts[id] = have;
        }
        busy = false;
        const moved = rows.reduce((sum, row, i) => sum + Math.abs((counts[row.card.id] || 0) - start[i]), 0);
        const finished = rows.filter(row => before.get(row.card.id) !== 'done' && stateOf(row.card) === 'done');
        const paused = rows.filter(row => before.get(row.card.id) === 'done' && stateOf(row.card) !== 'done');
        bags.clear();
        await readBag();
        renderHead(finished.length > 0);
        renderRail();
        const lines = [`${how.done} ${commas(moved)} card${moved === 1 ? '' : 's'} for ${commas(Math.abs(was - zeny))} Zeny.`];
        if (finished.length) lines.push(`${finished.length} card${finished.length === 1 ? '' : 's'} completed!`);
        if (goalNews(goalsBefore)) lines.push(goalNews(goalsBefore).trim());
        if (paused.length) lines.push(`${paused.length} card${paused.length === 1 ? '' : 's'} dropped below complete, so ${paused.length === 1 ? 'its bonus is' : 'their bonuses are'} paused.`);
        if (refused) lines.push(`${refused} could not be moved. Check your Zeny${mode === 'wd' ? ' and carrying weight' : ' and bag'}.`);
        if (failed) lines.push('The server stopped answering, so the rest were not moved. Nothing was lost.');
        if (!layer) notice = { text: lines.join(' '), error: refused > 0 || failed };
        if (tab === 'cards') {
            const scroll = left.querySelector('.grid')?.scrollTop || 0;
            renderGrid();
            const grid = left.querySelector('.grid');
            if (grid) grid.scrollTop = scroll;
            for (const row of finished) updateTile(row.card, true);
            renderDetail();
        } else if (tab === 'combos') {
            redrawCombos();
        }
        if (layer) showBulk(`<h3>${how.title}</h3>${lines.map(text => `<p>${escape(text)}</p>`).join('')}<div class="bulk-acts"><button class="btn" data-close>Done</button></div>`);
    }

    async function move(card, button, amount) {
        if (busy) return;
        busy = true;
        const before = stateOf(card);
        const goalsBefore = reachedGoals();
        if (button.dataset.op === 'wd') quietUntil = Date.now() + 4000;
        button.classList.add('busy');
        right.querySelectorAll('.btn').forEach(b => { b.disabled = true; });
        const reply = await ask(`${button.dataset.op === 'wd' ? 'wd' : 'dep'} ${card.id} ${amount}`);
        busy = false;
        if (reply.ok) {
            counts[card.id] = Number(reply.fields[0]) || 0;
            zeny = Number(reply.fields[1]) || 0;
            notice = { text: reply.fields.slice(2).join('|') };
        } else {
            notice = { text: reply.message, error: true };
        }
        const completed = reply.ok && before !== 'done' && stateOf(card) === 'done';
        renderHead(completed);
        renderRail();
        updateTile(card, completed);
        if (completed) notice.text += ' Card complete!';
        if (reply.ok) notice.text += goalNews(goalsBefore);
        renderDetail();
        refreshBagMarks();
    }

    function comboRow(combo) {
        const s = stateOfCombo(combo);
        const members = combo.cards.map(id => byId.get(id)).filter(Boolean).map(card => {
            const n = Math.min(counts[card.id] || 0, memberNeed(card));
            const look = n >= memberNeed(card) ? 'done' : n > 0 ? 'partial' : 'missing';
            const carried = memberRoom(card) ? bagOf(card.id) : 0;
            return `<div class="tile ${card.tier} ${look}${carried ? ' inbag' : ''}" title="${escape(card.name)}">${bagTag(carried)}<span class="badge"></span><div class="art"><img data-art="${card.id}" alt=""></div>
                <div class="name">${escape(card.name.replace(/ Card$/, ''))}</div>
                <div class="prog"><i style="width:${(100 * n / memberNeed(card)).toFixed(0)}%"></i><span>${n} / ${memberNeed(card)}</span></div></div>`;
        }).join('');
        const finishable = s === 'incomplete' && canFinish(combo);
        return `<div class="combo ${s}${finishable ? ' frombag' : ''}${combo.id === pickedCombo ? ' sel' : ''}" data-combo="${combo.id}"><header><span>${escape(combo.name)}</span><span class="status ${finishable ? 'frombag' : s}">${finishable ? 'Complete it from your bag' : STATUS[s]}</span></header><div class="members">${members}</div></div>`;
    }

    function renderCombos() {
        // In the server's order, ungrouped sets last.
        const groups = [...new Set(rules.combos.map(combo => combo.group))].sort((a, b) => !a - !b);
        const grouped = groups.some(Boolean);
        const groupName = group => group || 'Other sets';
        const q = query.toLowerCase();
        const hit = combo => !q || [combo.name, combo.group, comboText(combo), ...setCards(combo).map(card => card.name)].some(text => text.toLowerCase().includes(q));
        left.innerHTML = `<div class="filters">${[['all', 'All'], ['incomplete', 'Incomplete'], ['ready', 'Ready'], ['active', 'Active']]
            .map(([key, label]) => `<button class="pill${comboFilter === key ? ' on' : ''}" data-filter="${key}">${label}</button>`).join('')}${groups.length > 1
            ? `<select class="stype gtype" title="Which group to show" aria-label="Which group to show"><option value="">All groups</option>${groups.map((group, i) => `<option value="${i}"${comboGroup === group ? ' selected' : ''}>${escape(groupName(group))}</option>`).join('')}</select>` : ''}<span class="shown"></span></div><div class="combos"></div>`;
        const shown = rules.combos.filter(combo => (comboFilter === 'all' || stateOfCombo(combo) === comboFilter)
            && (comboGroup === null || combo.group === comboGroup) && hit(combo));
        left.querySelector('.shown').textContent = `${shown.length} set${shown.length === 1 ? '' : 's'}`;
        const list = left.querySelector('.combos');
        const section = group => {
            const rows = shown.filter(combo => combo.group === group);
            if (!rows.length) return '';
            const all = rules.combos.filter(combo => combo.group === group);
            return `<div class="ghead"><span>${escape(groupName(group))}</span><b title="Active sets">${all.filter(combo => stateOfCombo(combo) === 'active').length} / ${all.length}</b></div>${rows.map(comboRow).join('')}`;
        };
        list.innerHTML = shown.length ? (grouped ? groups.map(section) : shown.map(comboRow)).join('')
            : `<div class="empty">No combos match${query ? ` "${escape(query)}"` : ' this filter'}.</div>`;
        left.querySelector('.gtype')?.addEventListener('change', event => {
            comboGroup = event.target.value === '' ? null : groups[Number(event.target.value)];
            renderCombos();
            left.querySelector('.gtype').focus();
        });
        left.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => { comboFilter = b.dataset.filter; renderCombos(); }));
        list.addEventListener('click', event => {
            const row = event.target.closest('.combo');
            if (!row) return;
            pickedCombo = Number(row.dataset.combo);
            notice = null;
            list.querySelectorAll('.combo').forEach(item => item.classList.toggle('sel', item === row));
            renderComboDetail();
        });
        watchGrid(list);
    }

    // Redraw after a change, keeping the list where the player left it.
    function redrawCombos() {
        const scroll = left.querySelector('.combos')?.scrollTop || 0;
        renderCombos();
        const list = left.querySelector('.combos');
        if (list) list.scrollTop = scroll;
        renderComboDetail();
    }

    function renderComboDetail() {
        const combo = rules.combos.find(item => item.id === pickedCombo);
        if (!combo) {
            right.innerHTML = `<div class="side"><h4>Pick a combo</h4>Deposit at least ${comboNeed} of each card in a set, or all a card needs if that is fewer, then activate it for an extra bonus. Your cards stay in your collection.</div>`;
            return;
        }
        const s = stateOfCombo(combo);
        const rows = combo.cards.map(id => byId.get(id)).filter(Boolean).map(card => {
            const n = Math.min(counts[card.id] || 0, memberNeed(card));
            const carried = memberRoom(card) ? bagOf(card.id) : 0;
            return `<button class="need${n >= memberNeed(card) ? ' met' : ''}" data-card="${card.id}" title="Open this card"><span>${escape(card.name)}</span>${carried ? `<small>+${commas(carried)} in bag</small>` : ''}<b>${n} / ${memberNeed(card)}</b></button>`;
        }).join('');
        // What this set still needs that the bag can give; extras stay in the bag.
        const fromBag = setCards(combo).map(card => ({ card, take: Math.min(memberRoom(card), bagOf(card.id)), have: countOf(card), full: needOf(card) })).filter(row => row.take > 0);
        const copies = fromBag.reduce((sum, row) => sum + row.take, 0);
        const cost = copies * fee.deposit;
        const stored = setCards(combo).filter(card => countOf(card) > 0);
        right.innerHTML = `<div class="detail"><h3>${escape(combo.name)}</h3><div class="quiet"><span class="status ${s}">${STATUS[s]}</span></div>
            <h4>Required cards</h4>${rows}
            <h4>Combo bonus</h4><div class="gain${bonusesOn ? '' : ' off'}">${bonusesOn ? escape(comboText(combo)) : 'Bonuses are off in Settings'}</div>
            <button class="btn" data-activate${s === 'ready' ? '' : ' disabled'}>${s === 'active' ? 'Active' : 'Activate Bonus'}</button>
            <div class="quiet">Cards remain in your collection.</div>
            <div class="set-acts">
            <button class="btn alt" data-set-dep${copies && cost <= zeny ? '' : ' disabled'} title="${copies ? `${commas(copies)} card${copies === 1 ? '' : 's'} for ${commas(cost)} Zeny` : 'Your bag has none of the cards this set still needs'}">Deposit from Bag${copies ? ` (${commas(copies)})` : ''}</button>
            <button class="btn warm" data-set-wd${stored.length ? '' : ' disabled'} title="Choose which of this set's cards to take back">Withdraw Set${stored.length ? '\u2026' : ''}</button>
            </div>
            <div class="msg${notice?.error ? ' err' : ''}">${escape(notice?.text || '')}</div></div>`;
        right.querySelector('[data-set-dep]').addEventListener('click', () => runBulk(fromBag, 'dep'));
        right.querySelector('[data-set-wd]').addEventListener('click', () => drawBulk(stored.map(card => ({ card, take: countOf(card), have: countOf(card), full: needOf(card) })), 'wd'));
        right.querySelectorAll('[data-card]').forEach(b => b.addEventListener('click', () => openCard(Number(b.dataset.card))));
        right.querySelector('[data-activate]').addEventListener('click', event => activate(combo, event.currentTarget));
    }

    async function activate(combo, button) {
        if (busy) return;
        busy = true;
        button.classList.add('busy');
        button.disabled = true;
        const reply = await ask(`act ${combo.id}`);
        busy = false;
        if (reply.ok) {
            active[combo.id] = 1;
            notice = { text: reply.fields.join('|') };
        } else {
            notice = { text: reply.message, error: true };
        }
        renderRail();
        redrawCombos();
        if (reply.ok) left.querySelector(`.combo[data-combo="${combo.id}"]`)?.classList.add('celebrate');
    }

    // From a combo's list to that card, with nothing filtering it out of view.
    function openCard(id) {
        tab = 'cards';
        slot = 'all';
        state = 'all';
        query = '';
        input.value = '';
        clear.hidden = true;
        selected = id;
        notice = null;
        render();
        left.querySelector(`.tile[data-id="${id}"]`)?.scrollIntoView({ block: 'center' });
    }

    function renderTotals() {
        const total = totalBonus(cards, counts, need, rules, active, comboNeed, true);
        const rows = rules.kinds.map((kind, i) => bonusesOn && total[i] ? `<div class="row" style="animation-delay:${i * 35}ms"><span>${escape(kind.label)}</span><b>+${commas(total[i])}</b></div>` : '').join('');
        // A combo whose bonus is a custom script can't be added into the rows above, so it gets its own line.
        const custom = bonusesOn ? rules.combos.filter(combo => !combo.gives.length && stateOfCombo(combo) === 'active').map(combo => `<div class="row"><span>${escape(combo.text)}</span><b>${escape(combo.name)}</b></div>`).join('') : '';
        const all = counted(cards);
        const finishedCards = all.filter(card => stateOf(card) === 'done').length;
        const goals = (rules.milestones || []).map(goal => {
            const target = Math.ceil(goal.pct * all.length / 100);
            const got = finishedCards >= target;
            return `<div class="row mile${got ? ' got' : ''}"><span><strong>${goal.pct}%</strong> ${escape(goalText(goal))}</span><b>${got ? 'Reached' : `${commas(finishedCards)} / ${commas(target)}`}</b></div>`;
        }).join('');
        left.innerHTML = `<div class="totals"><h4>Active collection bonuses</h4>${rows + custom || `<div class="empty">${bonusesOn ? 'Complete a card to earn its bonus.' : 'Collection bonuses are off in Settings.'}</div>`}<h4>Collection milestones</h4>${goals}</div>`;
        const keys = Object.keys(rules.categoryLabels).filter(key => all.some(card => card.category === key));
        right.innerHTML = `<div class="side"><h4>Completed by slot</h4>${keys.map(key => {
            const group = all.filter(card => card.category === key);
            return `<div class="line"><span>${escape(slotLabel(key))}</span><span>${group.filter(card => stateOf(card) === 'done').length} / ${group.length}</span></div>`;
        }).join('')}<div class="line"><span>Combos active</span><span>${(rules.combos || []).filter(combo => stateOfCombo(combo) === 'active').length} / ${(rules.combos || []).length}</span></div><br>Every character on this account gets these bonuses.</div>`;
    }

    // The one search box serves the card list and the combo list.
    function syncSearch() {
        const combos = tab === 'combos';
        $('.head .stype').hidden = combos;
        input.placeholder = combos ? 'Search combos' : SEARCH_HINT[searchBy];
        input.setAttribute('aria-label', combos ? 'Search combos' : 'Search cards');
    }

    function render() {
        if (!rules) return;
        syncSearch();
        renderHead();
        renderRail();
        if (tab === 'totals') { renderTotals(); return; }
        if (tab === 'combos') { renderCombos(); renderComboDetail(); return; }
        renderGrid();
        renderDetail();
    }

    // The app's game window refuses to open pages, so there the link is copied
    // instead. A friend playing in a browser gets the page itself.
    async function copyLink() {
        try {
            await navigator.clipboard.writeText(SUPPORT_URL);
            return true;
        } catch {}
        const box = document.createElement('textarea');
        box.value = SUPPORT_URL;
        box.style.cssText = 'position:fixed;left:-999px';
        document.body.append(box);
        box.select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch {}
        box.remove();
        return copied;
    }
    let supportReset = 0;
    $('.coffee')?.addEventListener('click', async event => {
        const button = event.currentTarget;
        const label = '\u2615 Support the author';
        let page = null;
        try { page = window.open(SUPPORT_URL, '_blank'); } catch {}
        if (page) { page.opener = null; return; }
        button.textContent = await copyLink() ? 'Link copied! Paste it in your browser' : SUPPORT_URL.replace('https://', '');
        clearTimeout(supportReset);
        supportReset = setTimeout(() => { button.textContent = label; }, 6000);
    });
    api.cleanup(() => clearTimeout(supportReset));

    $('.gear').addEventListener('click', toggleOptions);
    $('.root').addEventListener('pointerdown', event => {
        if (!event.target.closest('.options, .gear')) $('.options')?.remove();
        if (typesOpen && !event.target.closest('.types, [data-types]')) { typesOpen = false; left.querySelector('.types')?.remove(); }
    });

    // A soft ripple where any button is pressed.
    $('.root').addEventListener('pointerdown', event => {
        const button = event.target.closest('.btn:not(:disabled)');
        if (!button) return;
        const box = button.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.left = `${event.clientX - box.left}px`;
        ripple.style.top = `${event.clientY - box.top}px`;
        button.append(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
    });

    // Searching filters as you type; emptying the box brings the whole list back.
    function setQuery(text) {
        query = text.trim();
        clear.hidden = !input.value;
        if (!rules) return;
        if (tab === 'combos') { renderCombos(); return; }
        if (tab !== 'cards') { tab = 'cards'; render(); return; }
        renderGrid();
    }
    const SEARCH_HINT = { name: 'Search card name or ID', effect: 'Search card effects', bonus: 'Search collection bonus' };
    $('.stype').addEventListener('change', event => {
        searchBy = event.target.value;
        input.placeholder = SEARCH_HINT[searchBy];
        setQuery(input.value);
    });
    let typing = 0;
    input.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => setQuery(input.value), 120); });
    clear.addEventListener('click', () => { input.value = ''; setQuery(''); input.focus(); });
    api.cleanup(() => clearTimeout(typing));

    function open() {
        closeBulk();
        closeZoom();
        win.show();
        // Read the account again on every open: another character may have changed it.
        refresh();
    }

    // A needed card picked up. Neither the server nor the client API reports a pickup,
    // but every one (autoloot too) fills the client's ItemObtain popup with an icon
    // whose class names the item. Our own withdrawals fill it as well, so those are quiet.
    let quietUntil = 0;
    const alertTimers = new Map();
    const watched = new WeakSet();
    async function cardObtained(id) {
        if (!rules) await refresh();
        if (!byId.has(id)) return;
        if (win.isOpen() || mapHost) await refreshBagMarks();
        if (showing('alerts') && Date.now() >= quietUntil) await ask(`alert ${id}`);
    }
    function watchObtain(component) {
        if (component?.name !== 'ItemObtain') return;
        const box = component.root?.querySelector?.('.content');
        if (!box || watched.has(box)) return;
        watched.add(box);
        const watcher = new MutationObserver(() => {
            const id = obtainedItem(box);
            if (!id) return;
            clearTimeout(alertTimers.get(id));
            // Several of one card at once are one message.
            alertTimers.set(id, setTimeout(() => { alertTimers.delete(id); cardObtained(id); }, 400));
        });
        watcher.observe(box, { childList: true });
        api.cleanup(() => watcher.disconnect());
    }
    api.on('ui:append', watchObtain, { replay: true });
    api.cleanup(() => { for (const timer of alertTimers.values()) clearTimeout(timer); });

    const toggle = () => { if (win.isOpen()) win.hide(); else open(); };
    let inGame = false;
    let launcher = null;
    const menus = new Set();
    const showLauncher = () => launcher?.classList.toggle('ingame', inGame && !menus.size);
    // The cards this map's monsters drop that the collection still needs, pinned on the screen.
    // The server lists them from the monsters alive, so nothing has to be clicked. Only the
    // title takes the mouse: clicks on the rest reach the game.
    let mapId = '';
    let mapVisit = 0;
    let mapTitle = '';
    let mapHost = null;
    let mapTimer = 0;
    let mapHot = 0;
    let mapHtml = '';
    let mapDrops = new Map(); // card id -> the monsters here that drop it
    const mapSeen = new Map(); // map id -> its mapDrops, so a map seen before shows at once
    let mapStale = false; // mapDrops is from an earlier visit, until this visit's first answer
    const mapOn = () => inGame && showing('map');
    function hideMap() {
        mapHost?.remove();
        mapHost = null;
        mapHtml = '';
    }
    function placeMap() {
        const box = mapHost?.shadowRoot.querySelector('.map');
        if (!box) return;
        let at = shown$.mapAt;
        if (!Number.isFinite(at?.right) || !Number.isFinite(at?.top)) {
            // Below the minimap, or left of Falseworld's tracker when that is there.
            const tracker = [...document.body.children].map(host => host.shadowRoot?.querySelector('.fw-tracker')).find(Boolean)?.getBoundingClientRect();
            at = tracker?.width ? { right: innerWidth - tracker.left + 12, top: tracker.top } : { right: 12, top: 190 };
        }
        const { width, height } = box.getBoundingClientRect();
        box.style.right = `${Math.max(4, Math.min(at.right, innerWidth - width - 4))}px`;
        box.style.top = `${Math.max(4, Math.min(at.top, innerHeight - height - 4))}px`;
    }
    function renderMap() {
        const here = mapOn() && rules ? cards.filter(card => mapDrops.has(card.id)) : [];
        if (!here.length) { hideMap(); return; }
        const { left: needed, ready, done } = splitMap(here, counts, bagOf, need);
        const folded = shown$.mapFolded === true;
        if (!mapHost) {
            mapHost = document.createElement('div');
            mapHost.className = 'icui-map';
            mapHost.attachShadow({ mode: 'open' }).innerHTML = `<style>${SIZED_STYLE}</style><div class="root glass map"></div>`;
            const box = mapHost.shadowRoot.querySelector('.map');
            for (const type of ['pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu']) box.addEventListener(type, event => event.stopPropagation());
            box.addEventListener('mousedown', event => event.preventDefault()); // Keeps the keyboard with the game.
            box.addEventListener('pointerdown', dragMap);
            document.body.append(mapHost);
        }
        const box = mapHost.shadowRoot.querySelector('.map');
        box.style.setProperty('--ts', String(SIZES.text[sizeOf('text')]));
        box.classList.toggle('folded', folded);
        const names = list => list.map(row => escape(row.card.name.replace(/ Card$/, ''))).join(', ');
        const left = needed.length;
        const short = left ? `<b>${left} card${left === 1 ? '' : 's'}</b> left here` : ready.length ? 'Ready to deposit' : '\u2713 All cards here complete';
        const html = folded ? `<button class="grab" title="Show the list. Drag to move."><span>${short}</span>\u25be</button>`
            : `<button class="grab" title="Fold the list. Drag to move."><span>${escape(mapTitle || mapId)}</span>\u2212</button>
            <div class="sum"><span>Cards to find here</span><b>${left} left</b></div>
            ${needed.slice(0, 12).map(({ card, have, bag, full }) => `<div class="need1${mapDrops.get(card.id).has(mapHot) ? ' hot' : ''}" data-id="${card.id}"><div class="art"><img alt=""></div><div><span>${escape(card.name)}</span><p class="meter" style="margin-bottom:0"><i style="width:${percent(have, full)}"></i><i style="width:${percent(bag, full)}"></i></p></div>${bag ? `<em>+${bag}</em>` : ''}<b>${have}/${full}</b></div>`).join('')}
            <div class="fine">${[left > 12 ? `and ${left - 12} more` : '', ready.length ? `In your bag, ready to deposit: ${names(ready)}` : '', done.length ? `\u2713 ${done.length} complete: ${names(done)}` : ''].filter(Boolean).join('<br>')}</div>`;
        if (html === mapHtml) { placeMap(); return; }
        mapHtml = html;
        box.innerHTML = `${html}<button class="x" title="Hide the list. The gear menu in Item Collection brings it back.">\u00d7</button>`;
        box.querySelector('.x').addEventListener('click', () => {
            shown$.map = false;
            saveShown();
            hideMap();
            const box = $('.options [data-show="map"]');
            if (box) box.checked = false;
        });
        box.querySelectorAll('.need1').forEach(row => showArt(row.querySelector('img'), byId.get(Number(row.dataset.id))));
        placeMap();
    }
    // A press that moves drags it; one that does not folds or opens it.
    function dragMap(event) {
        if (event.button || !event.target.closest?.('.grab')) return;
        const box = mapHost.shadowRoot.querySelector('.map');
        const from = box.getBoundingClientRect();
        let moved = false;
        const move = e => {
            const x = e.clientX - event.clientX;
            const y = e.clientY - event.clientY;
            if (!moved && Math.hypot(x, y) < 4) return;
            moved = true;
            shown$.mapAt = { right: Math.round(innerWidth - from.right - x), top: Math.round(from.top + y) };
            placeMap();
        };
        const stop = () => {
            removeEventListener('pointermove', move, true);
            removeEventListener('pointerup', end, true);
            removeEventListener('pointercancel', stop, true);
            endDrag = null;
        };
        const end = () => {
            stop();
            if (!moved) shown$.mapFolded = shown$.mapFolded !== true;
            saveShown();
            renderMap();
        };
        endDrag?.();
        endDrag = stop;
        addEventListener('pointermove', move, true);
        addEventListener('pointerup', end, true);
        addEventListener('pointercancel', stop, true);
    }
    let endDrag = null;
    // Asked on arrival, again soon if nothing was there yet, and every 30 s after: monsters
    // respawn, and a boss may come late.
    // What was seen stays listed for the visit, so a cleared spawn does not flicker away.
    async function scanMap(first = false) {
        clearTimeout(mapTimer);
        if (!mapOn()) return;
        const visit = mapVisit;
        mapTimer = setTimeout(scanMap, 30000);
        const reply = await ask('here');
        if (visit !== mapVisit || !reply.ok) return;
        const found = parseBag(reply.fields[1] || '');
        if (!found.length && first) {
            clearTimeout(mapTimer);
            mapTimer = setTimeout(scanMap, 1500);
        }
        if (found.length && mapStale) { mapDrops.clear(); mapStale = false; }
        for (const [card, mob] of found) mapDrops.set(card, (mapDrops.get(card) || new Set()).add(mob));
        if (!mapDrops.size) return;
        renderMap();
        if (rules) await readBag();
        else await refresh();
    }
    async function enterMap(name) {
        const id = String(name || '').replace(/\.(gat|rsw)$/i, '').toLowerCase();
        const visit = ++mapVisit;
        if (id !== mapId) { 
            mapId = id;
            mapTitle = '';
            if (!mapSeen.has(id)) mapSeen.set(id, new Map());
            mapDrops = mapSeen.get(id);
            mapStale = true;
        }
        renderMap();
        clearTimeout(mapTimer);
        // The client tells the server it has arrived right after this event, so ask just behind it.
        mapTimer = setTimeout(scanMap, 50, true);
        if (mapOn() && !rules) refresh();
        const title = (await loadMapNames()).get(id);
        if (title && visit === mapVisit) { mapTitle = title; renderMap(); }
    }
    // The card of the monster being fought is lit up.
    const targetPoll = setInterval(() => {
        if (!mapHost) return;
        if (!shown$.mapAt) placeMap(); // Falseworld's tracker may appear after the list.
        let hot = 0;
        try { hot = Number(api.snapshot?.()?.target?.class) || 0; } catch {}
        if (hot === mapHot) return;
        mapHot = hot;
        mapHost.shadowRoot.querySelectorAll('.need1').forEach(row => row.classList.toggle('hot', !!mapDrops.get(Number(row.dataset.id))?.has(hot)));
    }, 300);
    addEventListener('resize', placeMap);
    api.cleanup(() => {
        mapVisit++;
        clearInterval(targetPoll);
        clearTimeout(mapTimer);
        removeEventListener('resize', placeMap);
        endDrag?.();
        hideMap();
    });

    api.on('map:enter', event => { inGame = true; showLauncher(); enterMap(event?.name); }, { replay: true });
    api.on('map:leave', () => { inGame = false; mapVisit++; clearTimeout(mapTimer); endDrag?.(); hideMap(); showLauncher(); if (win.isOpen()) win.hide(); });
    api.on('server:event', ({ command, text }) => { if (command === 'icui' && text === 'open' && inGame) open(); });

    // Our icon among the Basic Info window's menu icons. There is no API for this
    // menu, so it is added to the window directly. A window without id-keyed icons
    // (the oldest layouts) gets the small button below instead.
    function addMenuIcon(buttons) {
        if (buttons.querySelector(`#${MENU_ICON_ID}`)) return true;
        const sibling = buttons.querySelector('[id]');
        if (!sibling) return false;
        const icon = document.createElement(sibling.tagName);
        icon.id = MENU_ICON_ID;
        icon.className = 'event_add_cursor';
        icon.innerHTML = '<span class="name">Item Collection</span>';
        const picture = file => `url("${here(file)}")`;
        const paint = pressed => { icon.style.backgroundImage = picture(pressed ? './menu-icon-press.png' : './menu-icon.png'); };
        Object.assign(icon.style, { backgroundRepeat: 'no-repeat', backgroundColor: 'transparent', cursor: 'pointer', padding: '0', border: 'none' });
        paint(false);
        icon.addEventListener('pointerdown', () => paint(true));
        for (const type of ['pointerup', 'pointerleave', 'pointercancel']) icon.addEventListener(type, () => paint(false));
        icon.addEventListener('click', toggle);
        buttons.append(icon);
        return true;
    }
    function menuOf(component) {
        return /^BasicInfo/.test(component?.name || '') ? component.root?.querySelector?.('.buttons') : null;
    }
    if (parameters?.show_button !== false) {
        api.on('ui:append', component => {
            const buttons = menuOf(component);
            if (buttons && addMenuIcon(buttons)) { menus.add(buttons); showLauncher(); }
        }, { replay: true });
        api.on('ui:remove', component => {
            if (menus.delete(menuOf(component))) showLauncher();
        });
        api.cleanup(() => {
            for (const component of api.components?.current?.() || []) menuOf(component)?.querySelector(`#${MENU_ICON_ID}`)?.remove();
        });
    }

    if (parameters?.show_button !== false) {
        const host = document.createElement('div');
        const root = host.attachShadow({ mode: 'open' });
        // Below the in-game database's DB button (right: 145px, top: 66px), same edge.
        root.innerHTML = `<style>
            button { position: fixed; right: 145px; top: 90px; width: 43px; height: 22px; z-index: 8999; font: bold 10px Tahoma, sans-serif; padding: 0; color: #fff; cursor: pointer; display: none;
              border: 1px solid #fff; border-radius: 11px; background: linear-gradient(#6d97ee, #3559bd); box-shadow: 0 2px 5px rgba(30, 40, 110, .5); transition: transform .13s ease, filter .13s ease; }
            button:hover { transform: translateY(-1px) scale(1.06); filter: brightness(1.1); }
            button:active { transform: scale(.94); }
            button.ingame { display: block; }
            @container style(--ro-game-cursor: on) { * { cursor: none !important; } }</style><button title="Item Collection">Cards</button>`;
        launcher = root.querySelector('button');
        showLauncher();
        launcher.addEventListener('click', event => { event.stopPropagation(); toggle(); });
        launcher.addEventListener('pointerdown', event => event.stopPropagation());
        document.body.append(host);
        api.cleanup(() => host.remove());
    }
    api.cleanup(() => win.hide());
}
