'use strict';
// Package checks: the server script and the window must agree. Run from the repository root.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');

const mod = path.resolve('mod');
const read = rel => fs.readFileSync(path.join(mod, rel), 'utf8');
const json = rel => JSON.parse(read(rel));
const manifest = json('mod.json');
const VERSION = manifest.version;
const rules = json('client/rules.json');
const npc = read(`npc/item-collection-v${VERSION}.txt`);
const code = npc.replace(/\/\/[^\n]*/g, '');
const results = [];
const check = async (label, fn) => { await fn(); results.push(label); };

function npcArray(name) {
    const m = code.match(new RegExp(`setarray \\.${name.replace('$', '\\$')}\\[0\\], ([^;]+);`));
    assert(m, `${name}: array`);
    return m[1].split(',').map(s => s.trim().replace(/^"|"$/g, ''));
}

// npc/item-collection-combos.txt: one F_ICUI_Combo line per combo.
const combosFile = read('npc/item-collection-combos.txt');
const combos = [...combosFile.matchAll(/^\t+callfunc "F_ICUI_Combo", (\d+), "([^"]*)", "([^"]*)", "([^"]*)"(?:, "([^"]*)")?;/gm)]
    .map(m => ({ id: Number(m[1]), name: m[2], cards: m[3].split(',').map(Number), script: m[4], text: m[5] || '' }));

function eraTable(folder) {
    const text = read(`${folder}/npc/item-collection-cards-v${VERSION}.txt`);
    const table = new Map();
    for (const m of text.matchAll(/\$@ICUI_tier\[(\d+)\] = (\d); \$@ICUI_cat\[\d+\] = (\d);/g)) {
        assert(!table.has(Number(m[1])), `${m[1]}: listed twice`);
        table.set(Number(m[1]), { tier: Number(m[2]), cat: Number(m[3]) });
    }
    return { text, table };
}

(async () => {
    await check('manifest: name, settings and era folders', () => {
        assert.equal(manifest.name, 'item-collection-ui');
        assert(manifest.settings.length <= 40);
        for (const folder of [manifest.renewalFolder, manifest.prerenewalFolder]) assert(fs.existsSync(path.join(mod, folder, 'npc')));
    });

    await check('npc: every F_ModSetting names this mod, a declared key, and its default', () => {
        const declared = new Map(manifest.settings.map(s => [s.key, s.default]));
        const uses = [...code.matchAll(/callfunc\("F_ModSetting", "([^"]+)", "([^"]+)", (\d+)\)/g)];
        assert(uses.length >= 7);
        for (const [, name, key, fallback] of uses) {
            assert.equal(name, manifest.name);
            assert(declared.has(key), key);
            assert.equal(Number(fallback), Number(declared.get(key)), `${key}: default`);
        }
    });

    await check('npc: braces balance and every called label exists', () => {
        assert.equal((code.match(/{/g) || []).length, (code.match(/}/g) || []).length);
        for (const [, label] of code.matchAll(/callsub\(?\s*(S_\w+)/g)) assert(new RegExp(`^${label}:`, 'm').test(code), label);
    });

    await check('npc: bonus flags are logout + permanent + duplicate, and the duration fits', () => {
        const m = code.match(/bonus_script "\{" \+ \.@s\$ \+ "\}", (\d+), (\d+);/);
        assert(m, 'bonus_script call');
        assert.equal(Number(m[2]), 8 + 512 + 2048);
        assert(Number(m[1]) * 1000 < 2 ** 31, 'the seconds are multiplied by 1000 into 32 bits');
    });

    await check('rules: server arrays match the window', () => {
        const listed = [...code.match(/setarray \.bonus\$\[0\], ([^;]+);/)[1].matchAll(/"([^"]*)"/g)].map(m => m[1]);
        assert.deepEqual(listed, rules.kinds.map(k => k.command));
        const keys = Object.keys(rules.categoryLabels);
        const [ka, va, kb, vb] = ['kindA', 'valueA', 'kindB', 'valueB'].map(n => npcArray(n).map(Number));
        keys.forEach((key, i) => {
            const expected = [[ka[i], va[i]]];
            if (kb[i] >= 0) expected.push([kb[i], vb[i]]);
            assert.deepEqual(rules.categories[key], expected, key);
        });
    });

    await check('milestones: server and window agree, goals ascend, and only known bonuses', () => {
        const at = code.match(/setarray \.mileAt\[0\], ([^;]+);/)[1].split(',').map(s => Number(s.trim()));
        assert.deepEqual(at, rules.milestones.map(g => g.pct));
        assert.deepEqual(at, [...at].sort((a, b) => a - b));
        const gives = [...code.match(/setarray \.mileGives\$\[0\], ([^;]+);/)[1].matchAll(/"([^"]*)"/g)].map(m => m[1]);
        assert.deepEqual(gives, rules.milestones.map(g => g.gives.map(x => x.join(':')).join(',')));
        for (const goal of rules.milestones) for (const [kind] of goal.gives) assert(rules.kinds[kind], String(goal.pct));
        for (const [folder, file] of [['renewal', 'cards-re.json'], ['pre-renewal', 'cards-pre.json']])
            assert(eraTable(folder).text.includes(`$@ICUI_total = ${json(`client/${file}`).length};`), folder);
    });

    await check('alerts: the server answers an alert request and only speaks for a card still needed', () => {
        assert(code.includes('.@op$ == "alert"'));
        assert(/if \(\.@have < \.@need\)\s+dispbottom "Item Collection: "/.test(code));
    });

    await check('combos: one file the server reads, every card in both eras, each switched on its own', () => {
        assert.equal(combos.length, (combosFile.match(/F_ICUI_Combo/g) || []).length - 1, 'every line parsed');
        assert.deepEqual(combos.map(c => c.id), combos.map((_, i) => i + 1));
        for (const file of ['cards-pre.json', 'cards-re.json']) {
            const ids = new Set(json(`client/${file}`).map(c => c.id));
            for (const combo of combos) for (const id of combo.cards) assert(ids.has(id), `${combo.name}: ${id} in ${file}`);
        }
        for (const combo of combos) assert(combo.script.length <= 440 && !/[|~]/.test(combo.name + combo.text), combo.name);
        assert.equal(rules.combos, undefined, 'the window asks the server for combos');
        assert(/donpcevent "::OnICUICombos";\s*callsub S_Combos;/.test(code));
        assert(/^function\tscript\tF_ICUI_Combo\t\{/m.test(npc));
        assert(/^OnICUICombos:/m.test(combosFile));
        assert(code.includes('"if (@icui_c" + .@c + ") { " + $@ICUI_cscript$[.@c] + " } "') && code.includes('bonus_script "{ " + .@pack$ + "}", 2000000, 520;'));
        assert(/^function\tscript\tF_ICUI_Header\t\{/m.test(npc));
        for (const key of ['stock_combos', 'skill_combos']) assert(combosFile.includes('"' + key + '", 1)') && manifest.settings.some(x => x.key === key && x.default === true), key);
        // rAthena runs both sides of && and ||, so neither can guard a division (v1.7.2 fix).
        for (const line of code.split('\n')) assert(!/(&&|\|\|).*\/ ?\.@fee/.test(line), line.trim());
        assert(/if \(\.@recalc\)\s*recalculatestat;/.test(code));
        // A label used as a value must never end in a bare return: rAthena then stops the script (v1.7.1 fix).
        for (const [, label] of code.matchAll(/callsub\((S_\w+)/g)) {
            const body = code.slice(code.search(new RegExp(`^${label}:`, 'm'))).split(/\n(?=S_\w+:|\})/)[0];
            assert(!/\breturn;/.test(body), `${label} is used as a value but has a bare return`);
        }
    });

    await check("bonus script: the largest possible total fits rAthena's 512 characters", () => {
        const longest = rules.kinds.reduce((sum, k) => sum + `${k.command},-99999;`.length, 2);
        assert(longest < 512, `${longest} characters`);
    });

    await check('era tables: match the window lists, one era each', () => {
        const keys = Object.keys(rules.categoryLabels);
        for (const [folder, file, era] of [['renewal', 'cards-re.json', 'renewal'], ['pre-renewal', 'cards-pre.json', 'pre-renewal']]) {
            const { text, table } = eraTable(folder);
            const mobs = new Map([...text.matchAll(/\$@ICUI_mobs\$\[(\d+)\] = "([\d,]+)";/g)].map(m => [Number(m[1]), m[2]]));
            assert.equal(mobs.size, table.size, `${era}: every card names its monsters`);
            const cards = json(`client/${file}`);
            assert.equal(table.size, cards.length);
            assert(text.includes(`$@ICUI_era$ = "${era}";`));
            for (const c of cards) {
                const row = table.get(c.id);
                assert(row, `${c.id}: missing`);
                assert.equal(row.tier, rules.tierMultiplier[c.tier]);
                assert.equal(keys[row.cat], c.category);
            }
        }
    });

    await check('extra cards: the window and the server list the same candidates, none already in the base list', () => {
        for (const [folder, era] of [['renewal', 're'], ['pre-renewal', 'pre']]) {
            const ids = [...eraTable(folder).text.matchAll(/\$@ICUI_xid\[\d+\] = (\d+);/g)].map(m => Number(m[1]));
            assert.deepEqual(ids, json('client/cards-' + era + '-extra.json').map(c => c.id), folder);
            const base = new Set(json('client/cards-' + era + '.json').map(c => c.id));
            assert(new Set(ids).size === ids.length && !ids.some(id => base.has(id)), folder);
        }
    });

    await check('requests: where to find and bulk deposit reach the server script', () => {
        for (const op of ['where', 'bagall', 'depm', 'wdm']) assert(code.includes(`.@op$ == "${op}"`), op);
        for (const label of ['S_Where', 'S_BagAll', 'S_MoveMany']) assert(new RegExp(`^${label}:`, 'm').test(code), label);
        assert(/if \(!\.@quiet\)\s+callsub S_Apply;/.test(code), 'a bulk deposit changes the bonus once, at the end');
    });

    await check('window: hides the system pointer with the game cursor, and keeps the lock icon centered', () => {
        const client = read('client/index.js');
        assert((client.match(/@container style\(--ro-game-cursor: on\) \{ \* \{ cursor: none !important; \} \}/g) || []).length >= 2, 'window and fallback button');
        assert(client.includes('.tile.missing .badge::before { content: \'\'; position: absolute; left: 5px;'));
    });

    await check('bonus2: only effects that add up, and the extras setting caps deposits', () => {
        for (const k of rules.kinds.filter(k => k.arg)) assert.equal(k.bonus, 'bAddRace', k.label);
        assert(code.includes('"store_extra", 0) ? 9999 : .@need'));
    });

    await check('card art: every card names a picture, in the byte-per-character form', () => {
        for (const file of ['cards-re.json', 'cards-pre.json'])
            for (const c of json(`client/${file}`)) {
                assert(c.art && !/[\\/.]/.test(c.art), `${c.id}: art`);
                assert(![...c.art].some(ch => ch.charCodeAt(0) > 255), `${c.id}: real Korean text finds no file in the client`);
            }
    });

    await check('store: a full renewal collection fits the account store and the read cap', () => {
        const cards = json('client/cards-re.json');
        const bytes = cards.reduce((sum, c) => sum + `client.c.${c.id}`.length + 8, 0);
        assert(bytes < 64 * 1024, `${bytes} bytes`);
        assert(JSON.stringify(Object.fromEntries(cards.map(c => [c.id, 100]))).length < 36 * 1024);
    });

    await check('menu icon: both pictures are 32x34 PNGs, and the tooltip is the plain name', () => {
        for (const file of ['client/menu-icon.png', 'client/menu-icon-press.png']) {
            const b = fs.readFileSync(path.join(mod, file));
            assert.equal(b.toString('latin1', 1, 4), 'PNG');
            assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [32, 34]);
        }
        assert(read('client/index.js').includes('<span class="name">Item Collection</span>'));
    });

    // A copy outside the mod so Node reads the plugin as a module.
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'icui-'));
    const copy = path.join(scratch, 'index.mjs');
    fs.copyFileSync(path.join(mod, 'client/index.js'), copy);
    const plugin = await import('file:///' + copy.replace(/\\/g, '/'));

    await check('window logic: replies, bonuses, filters and combo states', () => {
        assert.deepEqual(plugin.parseReply('ok|3|500|Deposited 1 Poring Card.'), { ok: true, fields: ['3', '500', 'Deposited 1 Poring Card.'] });
        assert.deepEqual(plugin.parseReply('err|No.'), { ok: false, message: 'No.' });
        assert.equal(plugin.parseReply(undefined).ok, false);
        const need = { normal: 10, boss: 3, mvp: 1 };
        const cards = [{ id: 1, tier: 'normal', category: 'weapon' }, { id: 2, tier: 'mvp', category: 'armor' }, { id: 3, tier: 'normal', category: 'armor' }];
        const total = plugin.totalBonus(cards, { 1: 10, 2: 1, 3: 9 }, need, rules);
        const at = bonus => total[rules.kinds.findIndex(k => k.bonus === bonus)];
        assert.equal(at('bBaseAtk'), 1);
        assert.equal(at('bMatk'), 1);
        assert.equal(at('bMaxHP'), 30);
        const named = [{ id: 7, name: 'Poring Card', category: 'armor' }, { id: 8, name: 'Lunatic Card', category: 'weapon' }];
        assert.equal(plugin.matchCards(named, { query: '  ' }, () => 'missing').length, 2);
        assert.equal(plugin.matchCards(named, { query: '8' }, () => 'missing')[0].id, 8);
        assert.deepEqual(plugin.parseDrops(['1002~1~1~Poring', '1113~300~3~Drops', '', 'bad']).map(d => d.name), ['Drops', 'Poring']);
        assert.deepEqual(plugin.parseCounts('4001:0,4002:3,'), [[4001, 0], [4002, 3]], 'a withdrawn card reports 0');
        assert.deepEqual(plugin.bulkRows([[1, 12]], new Map([[1, { id: 1, tier: 'normal', name: 'A' }]]), { 1: 10 }, need, true).map(r => r.take), [12], 'storing extras takes every copy');
        for (const part of plugin.bulkBatches(Array.from({ length: 15 }, (_, i) => ({ card: { id: 300000 + i }, take: 9999 })))) assert(`depm ${part}`.length <= 180, 'large amounts split earlier');
        const goalRules = { kinds: [{ label: 'A' }], categories: {}, tierMultiplier: { normal: 1 }, milestones: [{ pct: 50, gives: [[0, 2]] }, { pct: 100, gives: [[0, 3]] }] };
        const four = [1, 2, 3, 4].map(id => ({ id, tier: 'normal', category: 'x' }));
        const needs = { normal: 1 };
        assert.equal(plugin.milestonesReached(four, { 1: 1 }, needs, goalRules).length, 0);
        assert.equal(plugin.milestonesReached(four, { 1: 1, 2: 1 }, needs, goalRules).length, 1, 'exactly 50% reaches the goal');
        assert.deepEqual(plugin.totalBonus(four, { 1: 1, 2: 1, 3: 1, 4: 1 }, needs, goalRules, {}, 3, true), [5]);
        assert.deepEqual(plugin.totalBonus(four, { 1: 1, 2: 1, 3: 1, 4: 1 }, needs, goalRules), [0], 'only when asked for');
        assert.equal(plugin.milestonesReached([], {}, needs, goalRules).length, 0, 'no cards, no goals');
        assert.equal(plugin.obtainedItem({ querySelector: () => ({ className: 'item-4001' }) }), 4001);
        assert.equal(plugin.obtainedItem({ querySelector: () => null }), 0);
        assert.equal(plugin.formatRate(1), '0.01%');
        assert.equal(plugin.formatRate(100), '1%');
        assert.equal(plugin.formatRate(150), '1.5%');
        assert.deepEqual(plugin.parseBag('4001:12,4002:3,'), [[4001, 12], [4002, 3]]);
        const pool = new Map([[1, { id: 1, tier: 'normal', name: 'B' }], [2, { id: 2, tier: 'mvp', name: 'A' }], [3, { id: 3, tier: 'normal', name: 'C' }]]);
        assert.deepEqual(plugin.bulkRows([[1, 12], [2, 5], [3, 2], [9, 1]], pool, { 1: 4, 2: 1 }, need).map(r => [r.card.id, r.take]), [[1, 6], [3, 2]]);
        const many = Array.from({ length: 31 }, (_, i) => ({ card: { id: 300000 + i }, take: 100 }));
        const parts = plugin.bulkBatches(many);
        assert.equal(parts.length, 3);
        for (const part of parts) assert(`depm ${part}`.length <= 180, 'under the 200 character request cap');
        assert.deepEqual(plugin.parseCombos(['1~A~4001,4002~8:5,13:3,~~', '1000~Pack Mule~4031~~Max weight +100~Field Zones', '7~B~4001~99:1,~', ''], rules.kinds), [
            { id: 1, name: 'A', cards: [4001, 4002], gives: [[8, 5], [13, 3]], text: '', group: '' },
            { id: 1000, name: 'Pack Mule', cards: [4031], gives: [], text: 'Max weight +100', group: 'Field Zones' },
            { id: 7, name: 'B', cards: [4001], gives: [], text: '', group: '' },
        ], 'an unknown bonus number is dropped');
        assert.deepEqual(plugin.parseExtras('4005:1,300017,'), [{ id: 4005, rare: true }, { id: 300017, rare: false }]);
        assert.equal(plugin.milestonesReached([...four, { id: 9, tier: 'normal', category: 'x', rare: true }], { 1: 1, 2: 1 }, needs, goalRules).length, 1, 'a card nothing drops does not move the goals');
        assert.deepEqual(Object.values(plugin.splitMap([{ id: 1, tier: 'normal' }, { id: 2, tier: 'mvp' }, { id: 3, tier: 'mvp' }], { 2: 1 }, id => (id === 3 ? 1 : 0), need)).map(list => list.map(x => x.card.id)), [[1], [3], [2]], 'map list: still to find, ready to deposit, complete');
        const byId = new Map([[1, { id: 1, tier: 'normal' }], [2, { id: 2, tier: 'mvp' }]]);
        const set = { id: 5, cards: [1, 2], gives: [[0, 4]] };
        assert.equal(plugin.comboState(set, byId, { 1: 2, 2: 1 }, {}, need, 3), 'incomplete');
        assert.equal(plugin.comboState(set, byId, { 1: 3, 2: 1 }, {}, need, 3), 'ready', 'an MVP card only needs its own 1');
        assert.equal(plugin.comboState(set, byId, { 1: 3, 2: 1 }, { 5: 1 }, need, 3), 'active');
        assert.equal(plugin.comboState(set, byId, { 1: 2, 2: 1 }, { 5: 1 }, need, 3), 'incomplete', 'too few cards pauses an active combo');
    });
    fs.rmSync(scratch, { recursive: true, force: true });

    console.log(results.map(r => `ok - ${r}`).join('\n'));
})().catch(error => { console.error(results.map(r => `ok - ${r}`).join('\n')); console.error(error); process.exit(1); });
