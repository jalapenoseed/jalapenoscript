// npm test
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { translate, rules, pocket, board, tick, add, WORDS } = require('./jalapeno.js');
const { files: built, description } = require('./build.js');

const line = (text) => translate(text).line;
const file = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');
const names = Object.keys(WORDS).filter((w) => w !== 'NO');
const stations = names.filter((w) => WORDS[w].station);
const dice = (seed) => (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };

test('the line that started it all', () => {
  assert.equal(line('ZERG SWARM HATCH LOOP REITERATE BLITZ Gogogo MEGA COOK'),
    'ZERG 3 SWARM HATCH LOOP 3 REITERATE BLITZ GOGOGO MEGA COOK');
});

test('every example in the README is real', () => {
  const rows = [...file('README.md').matchAll(/^\| `([^`]+)` \| `([^`]+)` \|$/gm)];
  assert.ok(rows.length >= 12, 'found the table');
  for (const [, typed, heard] of rows) assert.equal(line(typed), heard, typed);
});

test('the README and the built files cover every word', () => {
  for (const [name, text] of Object.entries(built)) assert.equal(file(name), text, `${name} is out of date, run: npm run build`);
  const readme = file('README.md');
  for (const w of Object.values(WORDS)) assert.ok(readme.includes(`| \`${w.use}\` | ${w.does} |${w.station ? ` ${w.app} | ${w.boss} |` : ''}`), w.use);
});

test('the tickets in the README are real', () => {
  const [, shown] = file('README.md').match(/This is `polish pinball`:\n\n```\n([\s\S]*?)\n```/);
  assert.equal(translate('polish pinball').reply.split('\n\n')[1], shown);
});

test('no word is claimed twice', () => {
  const owner = {};
  for (const [word, w] of Object.entries(WORDS)) {
    for (const a of [word.toLowerCase(), ...w.also, ...(w.nouns || []), ...(w.things || []), ...(w.not || [])]) {
      assert.ok(!owner[a], `"${a}" is in both ${owner[a]} and ${word}`);
      assert.ok(a === a.toLowerCase() && !/['’]/.test(a), `write "${a}" lowercase with no apostrophes`);
      owner[a] = word;
    }
  }
});

test('all the slang lands on the right word', () => {
  for (const [word, w] of Object.entries(WORDS)) {
    for (const a of [...w.also, ...(w.nouns || []), ...(w.things || [])]) {
      const r = translate(`${a}: pinball`);
      const heard = [...r.items.filter((i) => !i.off).map((i) => i.word), ...(r.megaAll ? ['MEGA'] : [])];
      assert.ok(heard.includes(word), `"${a}" should be ${word}, heard ${r.line}`);
    }
    for (const a of w.not || []) assert.ok(line(`${a}: pinball`).startsWith(`NO ${word}`), `"${a}" should be NO ${word}`);
  }
});

test('spelling does not matter', () => {
  const keys = { q: 'wa', w: 'qes', e: 'wrd', r: 'etf', t: 'ryg', y: 'tuh', u: 'yij', i: 'uok', o: 'ipl', p: 'ol', a: 'qsz', s: 'adwx', d: 'sfec',
    f: 'dgrv', g: 'fhtb', h: 'gjyn', j: 'hkum', k: 'jlim', l: 'kop', z: 'asx', x: 'zsdc', c: 'xdfv', v: 'cfgb', b: 'vghn', n: 'bhjm', m: 'njk' };
  // these slips are normal words themselves, and "a race game" should not turn into FACE
  const real = new Set(('warm bows poop lop glitz blit meta rep pep perp peep pre tickers dimmer summer slice ore lord rip dip drop kin akin sin ski skim ' +
    'low flow blow anger hanger banter ace dace race fade fave huts buts gust guys gut intro arty patty parry part bounce blowup flu').split(' '));
  let right = 0; let all = 0; const missed = [];
  for (const word of names) {
    const w = word.toLowerCase(); const slips = new Set();
    for (let i = 0; i < w.length; i++) {
      slips.add(w.slice(0, i) + w.slice(i + 1)); // missed a letter
      slips.add(w.slice(0, i) + w[i] + w.slice(i)); // hit it twice
      if (i) slips.add(w.slice(0, i - 1) + w[i] + w[i - 1] + w.slice(i + 1)); // wrong order
      for (const k of keys[w[i]]) slips.add(w.slice(0, i) + k + w.slice(i + 1)); // hit the key next door
    }
    slips.delete(w);
    for (const slip of slips) {
      if (slip.length < 3 || real.has(slip)) continue;
      const r = translate(`${slip}: pinball`); all++;
      if (word === 'MEGA' ? r.megaAll : r.items[0].word === word && r.items[0].kind !== 'default') right++; else missed.push(slip);
    }
  }
  assert.ok(right / all >= 0.98, `${right} of ${all}, missed ${missed.join(' ')}`);
});

test('a plain idea stays an idea', () => {
  const ideas = ['a swamp level with crocodiles', 'boss rush roguelike', 'a chicken coop simulator', 'a fly fishing game', 'a game where you hatch dragons and fly them',
    'a racing game with drift and lighting', 'dungeon crawler with loot, traps, and swarms of bats', 'a cooking game where you fight bosses', 'mega man style platformer',
    'a game with swords and three bosses', 'a 2.5D brawler', 'a kitchen timer', 'build me a website for my dog', 'an army builder', 'a speed typing test',
    // words that sound like commands but describe the game
    'an rpg where you level up', 'a rocket to the moon game', 'a plane that can take off and land', 'a puzzle where lights turn on one by one', 'two players jump at the same time',
    'a brand new kind of puzzle', 'a game where the frog has to cross the road', 'an app that will ask me questions every morning', 'a shooter with one shot kills',
    'a boss fight with a giant squid', 'a timer that goes off again and again', 'a game where you keep going until you run out of gas', 'a robot chef that can cook it up',
    // words that are also stations
    'a race game', 'danger zone', 'a park ranger sim', 'a burger shop game', 'a movie critic app', 'a party game for 4 people', 'make me a story', 'a chat app with login and dark mode', 'a todo list', 'make me a resume', 'a music player', 'skin care quiz',
    'juice bar website', 'a glow in the dark maze game', 'a menu for my taco truck', 'polish language flashcards', 'lorem ipsum generator', 'a game about a bouncer at a club',
    'a card game with 86 cards', 'a plan for my garden', 'intro page for my band'];
  for (const idea of ideas) {
    assert.equal(line(idea), 'COOK: ' + idea);
    assert.equal(translate('zurg swrm cok: ' + idea).job, idea, 'nothing after the colon ever changes');
  }
  assert.equal(translate('ZERG COOK: it’s a “pinball” game').job, 'it’s a “pinball” game', 'not even the quotes');
});

test('plain asks work too', () => {
  const asks = {
    'add music and better lighting to pepper pinball': 'BANGER REITERATE GLOW: pepper pinball',
    'my game needs a story, some music and a menu': 'LORE BANGER FACE menu: my game',
    'add a leaderboard and login to pinball': 'PARTY leaderboard BOUNCER login: pinball',
    'better ttxtures, msterial, lighting and animation for my racer': 'REITERATE SKIN GLOW WIGGLE: my racer',
    'give my racer a glow up, dont ask me': 'GLOWUP GOGOGO: my racer',
    'make the lighting better in my racer': 'GLOW REITERATE: my racer',
    'polish my racer': 'POLISH: my racer',
    'polish the lighting in my racer': 'POLISH GLOW: my racer',
    'secure my login page': 'BOUNCER: my login page',
    'make my racer better': 'REITERATE: my racer',
    'make my racer look more realistic': 'REALISM: my racer',
    'dont add shadows, chef: my racer': 'NO shadows COOK: my racer',
    'nice! one more thing, now make my racer look real pls': 'REALISM: my racer',
    "make Drifter's Quest look more realistic": "REALISM: Drifter's Quest",
    'Scarlet Swarm needs better lighting now': 'REITERATE GLOW: Scarlet Swarm',
    'NO dragons ZERG SWARM COOK a pinball game': 'NO dragons ZERG 3 SWARM COOK: a pinball game',
    'SWARM COOK NO dragons, a pinball game': 'SWARM COOK NO dragons: a pinball game',
    'whats left': 'TICKETS',
    'keep going': 'LEFTOVERS',
  };
  for (const [typed, heard] of Object.entries(asks)) assert.equal(line(typed), heard);
});

test('phones, code people and shouting', () => {
  assert.equal(line('ZERG BOSS “60fps, no errors” COOK: pinball'), 'ZERG 3 BOSS "60fps, no errors" COOK: pinball');
  assert.equal(line('“ZERG COOK: pinball”'), 'ZERG 3 COOK: pinball');
  assert.equal(line('ZERG → SWARM → COOK → pinball'), 'ZERG 3 SWARM COOK: pinball');
  assert.equal(line('LORE→DRIP→BANGER→pinball'), 'LORE DRIP BANGER: pinball');
  assert.equal(line('ZERG 5\nSWARM\nBOSS: runs on my phone\nCOOK: pinball'), 'ZERG 5 SWARM BOSS "runs on my phone" COOK: pinball');
  assert.equal(line('MAKE ME A PINBALL GAME ZERG SWARM COOK'), 'ZERG 3 SWARM COOK: MAKE ME A PINBALL GAME');
  assert.equal(line('ZERG5 zergswarmcook #MEGACHICKEN: pinball'), 'ZERG 5 SWARM COOK FLY: pinball');
});

test('numbers, things and NO', () => {
  assert.equal(line('a few zergs, swarm, loop twice: pinball'), 'ZERG 3 SWARM LOOP 2: pinball');
  assert.equal(line('HATCH HATCH HATCH: pinball'), 'HATCH 3: pinball');
  assert.equal(line('HATCH 3 levels CHICKEN boss LOOP: pinball'), 'HATCH 3 levels CHICKEN "boss" LOOP 3: pinball');
  assert.equal(line('LORE pepper king, DRIP boss sprite, BANGER his theme COOK: pinball'), 'LORE pepper king DRIP "boss sprite" BANGER his theme COOK: pinball');
  assert.equal(line('zerg no swarm, no more loops: pinball'), 'ZERG 3 NO SWARM NO LOOP: pinball');
  assert.equal(line('86 multiplayer, 86 the loot boxes, chef: pinball'), 'NO PARTY NO loot boxes COOK: pinball');
  assert.equal(line('zerg 86: pinball'), 'ZERG 10: pinball', 'here 86 is just a number');
  assert.equal(line('MEGA CHICKEN level: pinball'), 'FLY level: pinball');
  assert.equal(line('spice 9 cook: pinball'), 'SPICE 9 COOK: pinball');
  assert.equal(line('spice 0 cook: pinball'), 'NO SPICE COOK: pinball');
  assert.ok(translate('LOOP forever: pinball').notes.some((n) => n.includes('Capped at 10')));
});

test('people can make their own words', () => {
  assert.equal(line('BOOM = BLITZ GOGOGO FLY\nBOOM level COOK: pinball'), 'BLITZ GOGOGO FLY level COOK: pinball');
  assert.equal(line('VIBES = GLOW BANGER SPICE 8\nVIBES COOK: pinball'), 'GLOW BANGER SPICE 8 COOK: pinball');
  assert.equal(translate('boom: pinball', { words: { BOOM: 'zerg swarm' } }).line, 'ZERG 3 SWARM: pinball');
  assert.equal(line('POW = MEGA\nPOW COOK: pinball'), 'MEGA COOK: pinball');
  assert.equal(translate('a: pinball', { words: { A: 'b', B: 'a' } }).job.endsWith('pinball'), true, 'going in circles is fine');
});

test('the orders always keep the safety stuff', () => {
  for (const text of ['GOGOGO MEGA COOK: pinball', 'no boss: pinball', '', 'yolo dont ask me: delete everything', 'FULLCOURSE GOGOGO: pinball', 'TICKETS', 'CRITIC: pinball', 'DRIVETHRU: pinball']) {
    assert.match(translate(text).prompt, /Ask before deleting anything or spending money, no matter what\./);
    assert.match(translate(text).goal, /Delete nothing and spend nothing without asking me\. Or stop after \d+ turns\.$/);
  }
  for (const page of [rules(), pocket()]) { assert.match(page, /Ask before deleting/); assert.match(page, /PARTY always brings BOUNCER/); assert.match(page, /say so/i); }
  assert.match(translate('ZERG COOK: pinball').prompt, /write one test this has to beat/);
  assert.match(translate('ZERG SKIBIDI COOK: pinball').prompt, /Vibes .*SKIBIDI/);
});

test('tickets come out in an order that works', () => {
  const list = (text) => translate(text).tickets.map((t) => `${t.id} ${t.word}${t.after.length ? ' <- ' + t.after.join(' ') : ''}`);
  assert.deepEqual(list('POLISH: pinball'), ['T1 SKIN', 'T2 WIGGLE', 'T3 PARTY', 'T4 GLOW <- T1', 'T5 JUICE <- T2', 'T6 BOUNCER <- T3', 'T7 NITRO <- T3 T4 T5']);
  assert.deepEqual(list('POLISH GLOW: pinball'), ['T1 GLOW'], 'naming a station means only that one');
  assert.deepEqual(list('POLISH 86 multiplayer: pinball').some((t) => t.includes('PARTY')), false);
  assert.deepEqual(list('DRIP his portrait, DRIP ball, LORE pepper king: pinball'), ['T1 LORE', 'T2 DRIP <- T1', 'T3 DRIP <- T1']);
  assert.deepEqual(list('add multiplayer to pinball'), ['T1 PARTY', 'T2 BOUNCER <- T1'], 'PARTY always brings a BOUNCER');
  assert.ok(translate('PARTY NO BOUNCER: pinball').notes.some((n) => n.includes('keep it off the internet')));
  const all = translate('FULLCOURSE: pinball').tickets;
  assert.deepEqual(all.map((t) => t.word).sort(), [...stations].sort());
  for (const t of all) for (const id of t.after) assert.ok(all.findIndex((o) => o.id === id) < all.indexOf(t), 'nothing comes before what it waits for');
  assert.equal(translate('SIMMER BOUNCER DRIP: pinball').tickets.find((t) => t.word === 'BOUNCER').effort, 'high', 'security never goes cheap');
  assert.equal(translate('SIMMER BOUNCER DRIP: pinball').tickets.find((t) => t.word === 'DRIP').effort, 'low');
});

test('REALISM means these effects, in the order you would build them', () => {
  const skin = ['photoscanned assets', 'procedural noise', 'normal maps', 'roughness maps', 'displacement', 'subsurface scattering', 'leaf translucency', 'metallic flake paint'];
  const glow = ['ambient occlusion', 'soft directional shadows', 'dynamic reflections', 'planar reflections', 'water caustics', 'fresnel rim light', 'volumetric fog', 'volumetric dust', 'god rays'];
  const wiggle = ['cloth simulation', 'splash particles', 'motion blur'];
  const jobs = (text) => translate(text).tickets.map((t) => `${t.word} ${t.what}`);
  const all = ['DRIP plain blocks (see it all in flat gray first)', `SKIN ${skin.join(', ')}`, `WIGGLE ${wiggle.join(', ')}`, `GLOW ${glow.join(', ')}`, 'NITRO speed, no lag'];
  for (const text of ['REALISM: pinball', 'make pinball realistic', 'pinball needs realism', 'add realism to pinball', 'realisim: pinball']) assert.deepEqual(jobs(text), all, text);
  assert.deepEqual(jobs('REALISM GLOW: pinball'), [all[3]], 'naming a part means only that part');
  assert.deepEqual(jobs('REALISM water: pinball')[1], `SKIN water: ${skin.join(', ')}`);
  assert.deepEqual(jobs('REALISM NO fog 86 caustics NO dust: pinball')[3], `GLOW ${glow.filter((x) => !/fog|caustics|dust/.test(x)).join(', ')}`);
  assert.equal(line('make me a realistic fishing game'), 'COOK: make me a realistic fishing game', 'a new game is still an idea');

  // HYPERREALISM is the same list, taken further
  for (const text of ['HYPERREALISM: pinball', 'make pinball hyperrealistic', 'photorealistic: pinball', 'hyper realism: pinball', 'hyperealism: pinball']) {
    const r = translate(text);
    assert.equal(r.line, 'HYPERREALISM: pinball', text);
    assert.deepEqual(jobs(text), all, text);
    assert.deepEqual(r.tickets.map((t) => t.effort), ['normal', 'max', 'high', 'max', 'normal']);
    assert.match(r.prompt, /next to a photo of the real thing/);
  }
  assert.equal(line('make me a hyperrealistic roping game'), 'COOK: make me a hyperrealistic roping game');

  // POLISH and GLOWUP borrow the show-offs, and say it's only for games
  for (const text of ['POLISH: pinball', 'make pinball pop', 'GLOWUP: pinball']) {
    const said = jobs(text).join('\n');
    for (const x of ['displacement', 'leaf translucency', 'metallic flake paint', 'soft shadows', 'dynamic reflections', 'volumetric dust', 'god rays', ...wiggle]) assert.ok(said.includes(x), `${text} has no ${x}`);
    assert.ok(!/photoscan|plain blocks/.test(said) && /in a game: /.test(said), text);
  }
  assert.deepEqual(jobs('POLISH NO god rays GLOW: pinball'), ['GLOW lighting, shadows, mood, and in a game: soft shadows, dynamic reflections, volumetric dust']);
  assert.deepEqual(jobs('POLISH GLOW neon signs: pinball'), ['GLOW neon signs'], 'they said exactly what');

  // naming the effects yourself works too, and every one of them stays on the ticket
  const said = 'Add procedural noise, normal mapping,  roughness map, ambient occlusion, soft directional shadows, subsurface scattering, planar reflection, water caustics, fresnel rim light, some volumetric fog/mist to pinball';
  assert.deepEqual(jobs(said), ['SKIN procedural noise, normal mapping, roughness map, subsurface scattering',
    'GLOW ambient occlusion, soft directional shadows, planar reflection, water caustics, fresnel rim light, volumetric fog, mist']);
  assert.deepEqual(jobs('Plain blocks\nPhotoscanned assets\nMetallic flake paint\nCloth simulation\nDynamic reflections\nDisplacement\nLeaf translucency\nSoft shadows\nSplash particles\nVolumetric dust\nGod rays\nMotion blur'),
    ['DRIP plain blocks', 'SKIN photoscanned assets, metallic flake paint, displacement, leaf translucency', 'WIGGLE cloth simulation, splash particles, motion blur', 'GLOW dynamic reflections, soft shadows, volumetric dust, god rays']);

  // the recipe covers all of them, in every engine, and the scene has what it says it has
  const page = file('REALISM.md').toLowerCase(); const scene = file('realism.html');
  for (const x of ['plain blocks', ...skin, ...glow, ...wiggle]) assert.ok(page.includes(x), `REALISM.md has nothing on ${x}`);
  ['procedural', 'normal', 'roughness', 'subsurface', 'ambient', 'soft', 'planar', 'water', 'fresnel', 'volumetric'].forEach((x, k) => assert.ok(scene.includes(`${k + 1}. ${x}`), `realism.html has no part marked ${k + 1}. ${x}`));
  const car = file('lowrider.html').toLowerCase();
  for (const x of ['plain blocks', 'displacement', 'leaf translucency', 'metallic flake paint', 'soft shadows', 'dynamic reflections', 'volumetric dust', 'god rays', ...wiggle]) assert.ok(car.includes(`---------- ${x}`), `lowrider.html has no part called ${x}`);
  for (const engine of ['three', 'godot', 'unreal']) assert.ok(file(`skills/jalapenoscript/references/realism-${engine}.md`).split('\n').filter((l) => /^- .+: .+/.test(l)).length > 20, engine);
});

test('the /goal line can be checked and always ends', () => {
  const g = translate('SWARM LORE DRIP LOOP 5 BOSS "a stranger beats level 1" COOK: pinball').goal;
  assert.match(g, /^\/goal SWARM LORE DRIP/); assert.match(g, /every line in TICKETS\.md is \[x\]/); assert.match(g, /"a stranger beats level 1" is shown passing/);
  assert.ok(translate('COOK: ' + 'x'.repeat(9000)).goal.length <= 4000, 'the limit in Claude Code');
});

test('the list knows what can start', () => {
  const text = ['- [x] T1 GUTS flippers @src/table.js', '- [~] T2 DRIP pepper king @art/', '- [ ] T3 WIGGLE he laughs <- T2', '- [ ] T4 DRIP ball @art/ball.png',
    '- [ ] T5 PARTY scores <- T1 @src/net.js', '- [!] T6 FACE title | stuck: no logo', '- [ ] T7 BOUNCER <- T5, T6'].join('\n');
  const b = board(text);
  assert.deepEqual(b.next.map((t) => t.id), ['T5']);
  assert.deepEqual(b.waiting.map((t) => `${t.id} ${t.why}`), ['T3 for T2', 'T4 same files as T2', 'T7 for T5, T6']);
  assert.match(b.text, /Stuck: T6 no logo/);
  assert.match(tick(text, 't2', 'done'), /- \[x\] T2 DRIP pepper king @art\//);
  assert.match(tick(text, 6, 'done'), /- \[x\] T6 FACE title$/m, 'the reason goes away when it is done');
  assert.equal(tick(text, 'T99', 'done'), null);
  const more = add(text, 'add multiplayer to pinball');
  assert.match(more, /- \[ \] T8 PARTY .*\n- \[ \] T9 BOUNCER .* <- T8/);
  assert.deepEqual(board('✅ story\n⬜ art after T1\n* [ ] music').next.map((t) => t.what), ['art', 'music'], 'any kind of checklist works');
  assert.deepEqual(board('- [ ] T1 a <- T3\n- [ ] T2 b <- T1\n- [ ] T3 c <- T2').next.map((t) => t.id), ['T1'], 'waiting in a circle still starts');
});

test('any list can be played to the end', () => {
  const roll = dice(5);
  for (let k = 0; k < 400; k++) {
    const n = 1 + roll(12);
    let text = Array.from({ length: n }, (_, i) => `- [ ] T${i + 1} job${roll(3) ? '' : ' @f' + roll(4)}${roll(2) ? ' <- ' + Array.from({ length: 1 + roll(3) }, () => 'T' + (1 + roll(n))).join(' ') : ''}`).join('\n');
    for (let turn = 0; ; turn++) {
      const b = board(text);
      if (!b.next.length && !b.cooking.length) { assert.equal(b.done, n, text); break; }
      assert.ok(b.next.length + b.cooking.length <= 4 && turn < 60, text);
      for (const t of b.next) text = tick(text, t.id, 'cooking');
      const busy = board(text).cooking;
      text = tick(text, busy[roll(busy.length)].id, 'done');
    }
  }
});

test('the script AI tools run keeps the list', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jalapeno-'));
  const run = (args, input) => execFileSync(process.execPath, [path.join(__dirname, 'skills/jalapenoscript/scripts/jalapeno.js'), ...args], { cwd: dir, input: input || '', encoding: 'utf8' });
  assert.match(run(['--add', 'TICKETS.md'], 'LORE king, DRIP portrait COOK: a $5 `pinball` game'), /0 of 2 done\.\nStart now:\n {2}T1 LORE king/);
  assert.match(run(['--done', 'T1', 'TICKETS.md']), /1 of 2 done\.\nStart now:\n {2}T2 DRIP portrait \| boss: /);
  assert.match(run(['--stuck', 'T2', 'needs paint', 'TICKETS.md']), /stuck behind T2/);
  assert.match(fs.readFileSync(path.join(dir, 'TICKETS.md'), 'utf8'), /## A \$5 `pinball` game\n\n- \[x\] T1 LORE king\n- \[!\] T2 DRIP portrait <- T1 \| stuck: needs paint/);
  assert.match(run(['zurg cok: pinball']), /^Heard: ZERG 3 COOK: pinball/);
  fs.rmSync(dir, { recursive: true });
});

test('AI tools can load the skill, and it stays small', () => {
  const skill = file('skills/jalapenoscript/SKILL.md');
  assert.match(skill, /^---\nname: jalapenoscript\ndescription: .+\nlicense: MIT\n/);
  assert.ok([...description].length <= 1024 && !/: | #/.test(description), 'the description has to be plain YAML under 1024 characters');
  assert.ok(skill.includes(pocket()) && skill.includes('references/rules.md') && skill.includes('scripts/jalapeno.js'));
  assert.ok(!rules().includes('"""'), 'three quotes in a row would end the Modelfile early');
  // about 4 characters to a token. These get read over and over, so think twice before raising a limit
  assert.ok(description.length < 540 && pocket().length < 2100 && skill.length < 3800 && rules().length < 5100,
    `description ${description.length}, pocket ${pocket().length}, skill ${skill.length}, rules ${rules().length}`);
});

test('all 1,000 training examples are right', () => {
  const lines = file('examples.jsonl').trim().split('\n').map((l) => JSON.parse(l).messages);
  assert.equal(lines.length, 1000);
  for (const [user, ai] of lines) assert.equal(translate(user.content).reply, ai.content, user.content);
  for (const word of names) assert.ok(lines.some(([, ai]) => ai.content.includes(word)), `${word} never shows up`);
});

test('nothing breaks it, and saying it twice says the same thing', () => {
  const bits = Object.entries(WORDS).flatMap(([w, o]) => [w, w.toLowerCase(), ...o.also, ...(o.nouns || []), ...(o.not || []), 'NO ' + w])
    .concat(Object.values(WORDS).flatMap((o) => o.things || []), ['5', 'x3', 'a few', 'level', '"60fps"', '"', '“', 'skibidi', ',', 'and', 'then', 'until it works', '.', '\n', ':', '=', '->', '🐔', '86', 'to', 'needs', 'give', 'add', '\u0000', 'constructor', '__proto__', 'pepper pinball']);
  const roll = dice(11);
  for (let k = 0; k < 5000; k++) {
    const text = Array.from({ length: 1 + roll(10) }, () => bits[roll(bits.length)]).join(' ');
    const once = translate(text);
    assert.ok(once.line && once.prompt && once.goal, text);
    assert.equal(translate(once.line).items.length, once.items.length, JSON.stringify([text, once.line, translate(once.line).line]));
    board(once.prompt); board(text);
  }
  for (let k = 0; k < 2000; k++) {
    const some = () => Array.from({ length: 1 + roll(4) }, () => bits[roll(bits.length)]).join(' ').replace(/\n/g, ' ');
    assert.ok(translate(`ZAP = ${some()}\nPOW = zap ${some()}\npow ${some()} zap: pinball`).prompt);
  }
  for (const odd of [undefined, null, 42, {}, [], true]) { assert.ok(translate(odd).prompt); assert.ok(board(odd).text); assert.equal(tick(odd, 'T1', 'done'), null); assert.ok(add(odd, odd)); }
});
