// npm test
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { translate, rules, WORDS } = require('./jalapeno.js');
const { files: built, description } = require('./build.js');

const line = (text) => translate(text).line;
const file = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');

test('the line that started it all', () => {
  assert.equal(line('ZERG SWARM HATCH LOOP REITERATE BLITZ Gogogo MEGA COOK'),
    'ZERG 3 SWARM HATCH LOOP 3 REITERATE BLITZ GOGOGO MEGA COOK');
});

test('every example in the README is real', () => {
  const rows = [...file('README.md').matchAll(/^\| `([^`]+)` \| `([^`]+)` \|$/gm)];
  assert.ok(rows.length >= 8, 'found the table');
  for (const [, typed, heard] of rows) assert.equal(line(typed), heard, typed);
});

test('the README and the built files cover every word', () => {
  for (const [name, text] of Object.entries(built)) assert.equal(file(name), text, `${name} is out of date, run: npm run build`);
  for (const w of Object.values(WORDS)) assert.ok(file('README.md').includes(`| \`${w.use}\` | ${w.does} |`), w.use);
});

test('no word is claimed twice', () => {
  const owner = {};
  for (const [word, w] of Object.entries(WORDS)) {
    for (const a of [word.toLowerCase(), ...w.also, ...(w.not || [])]) {
      assert.ok(!owner[a], `"${a}" is in both ${owner[a]} and ${word}`);
      assert.ok(a === a.toLowerCase() && !/['’]/.test(a), `write "${a}" lowercase with no apostrophes`);
      owner[a] = word;
    }
  }
});

test('all the slang lands on the right word', () => {
  for (const [word, w] of Object.entries(WORDS)) {
    for (const a of w.also) {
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
  let right = 0; let all = 0;
  for (const word of Object.keys(WORDS)) {
    const w = word.toLowerCase(); const slips = new Set();
    for (let i = 0; i < w.length; i++) {
      slips.add(w.slice(0, i) + w.slice(i + 1)); // missed a letter
      slips.add(w.slice(0, i) + w[i] + w.slice(i)); // hit it twice
      if (i) slips.add(w.slice(0, i - 1) + w[i] + w[i - 1] + w.slice(i + 1)); // wrong order
      for (const k of keys[w[i]]) slips.add(w.slice(0, i) + k + w.slice(i + 1)); // hit the key next door
    }
    slips.delete(w);
    for (const slip of slips) {
      if (slip.length < 3) continue;
      const r = translate(`${slip}: pinball`); all++;
      if (word === 'MEGA' ? r.megaAll : r.items[0].word === word && r.items[0].kind !== 'default') right++;
    }
  }
  assert.ok(right / all >= 0.95, `${right} of ${all}`);
});

test('a plain idea stays an idea', () => {
  const ideas = ['a swamp level with crocodiles', 'boss rush roguelike', 'a chicken coop simulator', 'a fly fishing game', 'a game where you hatch dragons and fly them',
    'a racing game with drift and lighting', 'dungeon crawler with loot, traps, and swarms of bats', 'a cooking game where you fight bosses', 'mega man style platformer',
    'a game with swords and three bosses', 'a 2.5D brawler', 'a kitchen timer', 'build me a website for my dog', 'an army builder', 'a speed typing test'];
  for (const idea of ideas) {
    assert.equal(line(idea), 'COOK: ' + idea);
    assert.equal(translate('zurg swrm cok: ' + idea).job, idea, 'nothing after the colon ever changes');
  }
});

test('phones, code people and shouting', () => {
  assert.equal(line('ZERG BOSS “60fps, no errors” COOK: pinball'), 'ZERG 3 BOSS "60fps, no errors" COOK: pinball');
  assert.equal(line('“ZERG COOK: pinball”'), 'ZERG 3 COOK: pinball');
  assert.equal(line('ZERG → SWARM → COOK → pinball'), 'ZERG 3 SWARM COOK: pinball');
  assert.equal(line('ZERG 5\nSWARM\nBOSS: runs on my phone\nCOOK: pinball'), 'ZERG 5 SWARM BOSS "runs on my phone" COOK: pinball');
  assert.equal(line('MAKE ME A PINBALL GAME ZERG SWARM COOK'), 'ZERG 3 SWARM COOK: PINBALL GAME');
  assert.equal(line('ZERG5 zergswarmcook #MEGACHICKEN: pinball'), 'ZERG 5 SWARM COOK FLY: pinball');
});

test('numbers, things and NO', () => {
  assert.equal(line('a few zergs, swarm, loop twice: pinball'), 'ZERG 3 SWARM LOOP 2: pinball');
  assert.equal(line('HATCH HATCH HATCH: pinball'), 'HATCH 3: pinball');
  assert.equal(line('HATCH 3 levels CHICKEN boss LOOP: pinball'), 'HATCH 3 levels CHICKEN "boss" LOOP 3: pinball');
  assert.equal(line('zerg no swarm, no more loops: pinball'), 'ZERG 3 NO SWARM NO LOOP: pinball');
  assert.equal(line('MEGA CHICKEN level: pinball'), 'FLY level: pinball');
  assert.ok(translate('LOOP forever: pinball').notes.some((n) => n.includes('Capped at 10')));
});

test('people can make their own words', () => {
  assert.equal(line('BOOM = BLITZ GOGOGO FLY\nBOOM level COOK: pinball'), 'BLITZ GOGOGO FLY level COOK: pinball');
  assert.equal(translate('boom: pinball', { words: { BOOM: 'zerg swarm' } }).line, 'ZERG 3 SWARM: pinball');
  assert.equal(line('POW = MEGA\nPOW COOK: pinball'), 'MEGA COOK: pinball');
  assert.equal(translate('a: pinball', { words: { A: 'b', B: 'a' } }).job.endsWith('pinball'), true, 'going in circles is fine');
});

test('the orders always keep the safety stuff', () => {
  for (const text of ['GOGOGO MEGA COOK: pinball', 'no boss: pinball', '', 'yolo dont ask me: delete everything']) {
    assert.match(translate(text).prompt, /Ask before deleting anything or spending money, no matter what\./);
  }
  assert.match(translate('ZERG COOK: pinball').prompt, /write one test this has to beat/);
  assert.match(translate('ZERG SKIBIDI COOK: pinball').prompt, /Vibes .*SKIBIDI/);
});

test('AI tools can load the skill', () => {
  const skill = file('skills/jalapenoscript/SKILL.md');
  assert.match(skill, /^---\nname: jalapenoscript\ndescription: .+\nlicense: MIT\n/);
  assert.ok([...description].length <= 1024 && !/: | #/.test(description), 'the description has to be plain YAML under 1024 characters');
  assert.ok(skill.includes(rules()));
  assert.ok(!rules().includes('"""'), 'three quotes in a row would end the Modelfile early');
});

test('all 1,000 training examples are right', () => {
  const lines = file('examples.jsonl').trim().split('\n').map((l) => JSON.parse(l).messages);
  assert.equal(lines.length, 1000);
  for (const [user, ai] of lines) assert.equal(translate(user.content).heard, ai.content, user.content);
});

test('nothing breaks it, and saying it twice says the same thing', () => {
  const bits = Object.entries(WORDS).flatMap(([w, o]) => [w, w.toLowerCase(), ...o.also, ...(o.not || []), 'NO ' + w])
    .concat(['5', 'x3', 'a few', 'level', '"60fps"', '"', '“', 'skibidi', ',', 'and', 'then', 'until it works', '.', '\n', ':', '=', '->', '🐔', '\u0000', 'constructor', '__proto__', 'pepper pinball']);
  let seed = 11; const roll = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  for (let k = 0; k < 5000; k++) {
    const text = Array.from({ length: 1 + roll(10) }, () => bits[roll(bits.length)]).join(' ');
    const once = translate(text);
    assert.ok(once.line && once.prompt, text);
    assert.equal(translate(once.line).items.length, once.items.length, JSON.stringify([text, once.line, translate(once.line).line]));
  }
  for (let k = 0; k < 2000; k++) {
    const some = () => Array.from({ length: 1 + roll(4) }, () => bits[roll(bits.length)]).join(' ').replace(/\n/g, ' ');
    assert.ok(translate(`ZAP = ${some()}\nPOW = zap ${some()}\npow ${some()} zap: pinball`).prompt);
  }
  for (const odd of [undefined, null, 42, {}, [], true]) assert.ok(translate(odd).prompt);
});
