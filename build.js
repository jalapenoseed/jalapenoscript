// npm run build
// Writes every file that is made from the words in jalapeno.js, so don't edit those by hand.
const fs = require('node:fs');
const path = require('node:path');
const { VERSION, WORDS, translate, rules, pocket } = require('./jalapeno.js');

const version = VERSION.replace(/\.0$/, '');

/* ---------- the skill: what makes an AI pick this up by itself ---------- */

// AI tools read this at the start of every chat to decide when to load the skill, so every word costs.
const description = 'Reads hype words as build orders. Use when someone types ZERG, SWARM, HATCH, BOSS, LOOP, GOGOGO, COOK, '
  + 'PREP, TICKETS, CRITIC, SIMMER, LORE, DRIP, JUICE, BOUNCER, POLISH or REALISM in any spelling, slang or emoji, says things like '
  + '"let him cook" or "make it pop", or wants a game or app planned, polished or split into tickets. Says how to split the work, '
  + 'what done means and how to spend fewer tokens.';

const skill = `---
name: jalapenoscript
description: ${description}
license: MIT
metadata:
  author: Jalapeño Seed Productions
  version: "${version}"
---

${pocket()}
## Let the script keep the list

Got Node? The script knows every word, typo and slang. It writes the tickets in the right order, gives each one its test, and says what can start for less than rereading the list costs. It only touches the TICKETS.md you point it at.

    node scripts/jalapeno.js --add TICKETS.md <<'END'
    the line, word for word
    END
    node scripts/jalapeno.js --done T1 TICKETS.md
    node scripts/jalapeno.js --stuck T1 "why" TICKETS.md
    node scripts/jalapeno.js --next TICKETS.md

REALISM or HYPERREALISM? Read [references/realism.md](references/realism.md) first: how to do each effect right and how to tell it worked. It links to the names for your engine.

No Node, or not sure what a word means? Read [references/rules.md](references/rules.md). It's the whole language on one page.
`;

/* ---------- a model with it already loaded ---------- */

const modelfile = `# JalapeñoScript, already loaded into a model on your own computer.
#
#   ollama create jalapeno -f Modelfile
#   ollama run jalapeno
#
# Change the next line to put it in any other model you like.
FROM qwen3.5:4b
PARAMETER num_ctx 8192
SYSTEM """
${rules()}"""
`;

/* ---------- messy lines with the right answers, for anyone training a model ---------- */

const IDEAS = `pepper pinball|a chess game with sound|a landing page for my dog walking business|a snake game|a recipe box app|a budget tracker
a space shooter|a birthday card site|a to do list|a weather page|a haunted house game|a typing tutor|a skate game|a plant watering reminder
a fishing game|a fantasy map maker|a band website|a quiz about sharks|a kart racer|a tip calculator|a pixel art editor|a farm sim
a music visualizer|a password generator|a virtual fish tank|a maze game|a photo gallery|a tower defense game|a resume page|a drum machine
a trivia night app|a solar system model|a ping pong game|a flashcard app|a garage sale flyer|a dungeon crawler|a wedding invite site
a stopwatch|a word search maker|a fireworks show|a rhythm game|a habit tracker|a story generator|a minigolf game|a bill splitter
a synth keyboard|a zombie survival game|a class schedule|a taco truck menu|a cave explorer|a unit converter|a puppy training guide
a rocket launch game|a bracket maker|a coloring book|a guitar tuner|a train set sandbox|a study timer|a comic strip maker|a marble run
a neighborhood newsletter|a slot car game|a sleep log|a pirate adventure|a color palette picker|a bowling game|a movie night picker
a lemonade stand game|a script that renames my photos|a discord bot|a chrome extension that hides spoilers|a spreadsheet cleaner
a morse code trainer|a dice roller|a desert racing game|a book tracker|a snowball fight game|a portfolio site|a volcano simulation
an rpg where you level up|a puzzle where the lights turn on one by one|a rocket to the moon game|a shooter with one shot kills`.split(/[|\n]/);
const TESTS = ['60fps, no errors', 'runs on my phone', 'no crashes', 'loads in 2 seconds', 'my grandma can use it', 'works offline', 'every button does something', 'all tests pass'];
const THINGS = { // what a station can be about
  LORE: ['lighthouse keeper', 'who built the maze', 'why the bees left', 'five side quests', 'shop owner'],
  DRIP: ['title logo', 'player sprite', 'three enemies', 'app icon', 'tiny castle'],
  SKIN: ['rusty metal', 'wet stone', 'old wood', 'candy floor'],
  GLOW: ['cave torches', 'neon signs', 'sunrise', 'headlights'],
  WIGGLE: ['running cat', 'coin spin', 'waving flag', 'door opening'],
  BANGER: ['theme song', 'rain', 'level up jingle', 'engine hum'],
  FACE: ['pause menu', 'settings', 'score bar', 'checkout page'],
  JUICE: ['jump', 'first five minutes', 'empty states', 'swipe to delete'],
  GUTS: ['save files', 'enemy brain', 'price math', 'flipper physics'],
  NITRO: ['cold start', 'big maps', 'photo loading'],
  PARTY: ['two player mode', 'friend list', 'shared boards'],
  BOUNCER: ['admin page', 'password reset', 'file uploads'],
};
const names = (ok) => Object.keys(WORDS).filter((w) => w !== 'NO' && ok(WORDS[w]));
const STATIONS = names((w) => w.station);
const COMBOS = names((w) => w.is);
const MOVES = ['PREP', 'ZERG', 'SWARM', 'HATCH', 'CHICKEN', 'FLY', 'LOOP', 'BOSS', 'REITERATE', 'CRITIC', 'BLITZ', 'GOGOGO', 'SIMMER', 'SPICE', 'COOK'];

function examples(want = 1000) {
  let seed = 86;
  const roll = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const pick = (list) => list[roll(list.length)];
  const some = (list, n) => { const left = [...list]; return Array.from({ length: n }, () => left.splice(roll(left.length), 1)[0]); };
  const isEmoji = (s) => /\p{Extended_Pictographic}/u.test(s);
  const spoken = (word) => [...WORDS[word].also, ...(WORDS[word].nouns || [])].filter((a) => !isEmoji(a));
  const slip = (word) => { // one slip of the thumb
    const w = word.toLowerCase(); const i = 1 + roll(w.length - 1);
    return pick([w.slice(0, i) + w.slice(i + 1), w.slice(0, i) + w[i] + w.slice(i), w.slice(0, i - 1) + w[i] + w[i - 1] + w.slice(i + 1), w.replace(/[aeiou]/, '')]);
  };
  const styles = {
    caps: (word) => word,
    low: (word) => word.toLowerCase(),
    messy: (word) => (roll(3) ? slip(word) : word.toLowerCase()),
    slang: (word) => pick(spoken(word)),
    emoji: (word) => pick(WORDS[word].also.filter(isEmoji)),
  };

  /* Each of these returns [what someone types, the same thing said properly]. */
  const line = () => { // a line of words, a colon, an idea
    const style = pick(['caps', 'low', 'messy', 'messy', 'slang', 'slang', 'talk', 'talk', 'emoji']);
    const talk = style === 'talk'; const chatty = talk || style === 'slang';
    const say = styles[talk ? 'slang' : style]; const idea = pick(IDEAS);
    const size = 1 + roll(5);
    const words = MOVES.filter(() => roll(MOVES.length) < size);
    if (!talk && !roll(3)) words.splice(roll(words.length + 1), 0, ...some(STATIONS, 1 + roll(4)));
    else if (!roll(9)) words.unshift(pick(COMBOS));
    if (!words.length) return null;
    const typed = []; const meant = [];
    for (const word of words) {
      if (WORDS[word].not && !roll(9)) { meant.push('NO ' + word); typed.push(style === 'caps' ? 'NO ' + word : pick(WORDS[word].not)); continue; }
      if (word === 'BOSS') {
        const test = pick(TESTS); const plain = test.split(', ')[0].replace(/^(no|all|every)/, 'there are $1');
        meant.push(`BOSS "${chatty ? plain : test}"`); typed.push(chatty ? `make sure ${plain}` : `${say(word)} "${test}"`); continue;
      }
      const thing = THINGS[word] && style !== 'emoji' && style !== 'slang' && !roll(3) ? pick(THINGS[word]) : '';
      const n = ['ZERG', 'LOOP', 'SPICE'].includes(word) && !chatty && style !== 'emoji' && roll(2) ? 2 + roll(8) : 0;
      const mega = word === 'COOK' && !chatty && style !== 'emoji' && !roll(3);
      meant.push((mega ? 'MEGA ' : '') + word + (n ? ' ' + n : '') + (thing ? ` "${thing}"` : ''));
      typed.push((mega ? say('MEGA') + ' ' : '') + say(word) + (n ? ' ' + n : '') + (thing ? ` ${thing},` : ''));
    }
    if (chatty && !roll(4)) { typed.push(pick(['go crazy', 'go ham', 'go nuts', 'crank it up'])); meant.push('MEGA'); }
    const text = talk ? `${pick(['make me', 'build me', 'i want'])} ${idea}, ${typed.join(', ')}`
      : `${typed.join(style === 'slang' ? ', ' : style === 'emoji' ? '' : ' ').replace(/,$/, '')}: ${idea}`;
    return [text, `${meant.join(' ')}: ${idea}`];
  };
  const ask = () => { // plain english about something they already have
    const mine = pick(IDEAS).replace(/^an? /, 'my ');
    const [a, b] = some(STATIONS.filter((w) => w !== 'PARTY'), 2); const [x, y] = [pick(spoken(a)), pick(spoken(b))];
    return pick([
      [`add ${x} to ${mine}`, `${a}: ${mine}`], [`add ${x} and ${y} to ${mine}`, `${a} ${b}: ${mine}`],
      [`${mine} needs better ${x}`, `REITERATE ${a}: ${mine}`], [`give ${mine} better ${x} and ${y}`, `REITERATE ${a} ${b}: ${mine}`],
      [`make the ${x} better in ${mine}`, `${a} REITERATE: ${mine}`], [`polish the ${x} in ${mine}`, `POLISH ${a}: ${mine}`],
      [`polish ${mine}`, `POLISH: ${mine}`], [`make ${mine} more realistic`, `REALISM: ${mine}`], [`add realism to ${mine}`, `REALISM: ${mine}`], [`make ${mine} hyperrealistic`, `HYPERREALISM: ${mine}`], [`make ${mine} pop`, `POLISH: ${mine}`],
      [`add god rays to ${mine}`, `GLOW god rays: ${mine}`], [`${mine} needs cloth simulation and splash particles`, `WIGGLE "cloth simulation, splash particles": ${mine}`], [`add multiplayer to ${mine}`, `PARTY: ${mine}`], [`give ${mine} a glow up`, `GLOWUP: ${mine}`],
    ]);
  };
  const idea = () => { const it = pick(['', 'make me ', 'build ']) + pick(IDEAS); return [it, 'COOK: ' + it]; };
  const short = () => pick([
    [pick(['whats left', 'show me the tickets', 'status report', 'TICKETS', 'tickets', 'how far along']), 'TICKETS'],
    [pick(['keep going', 'continue', 'carry on', 'pick up where we left off', 'LEFTOVERS', 'keep cooking', 'next ticket']), 'LEFTOVERS'],
  ]);

  const seen = new Set(); const lines = [];
  while (lines.length < want) {
    const kind = roll(20);
    const made = kind < 13 ? line() : kind < 17 ? ask() : kind < 19 ? idea() : short();
    if (!made || seen.has(made[0])) continue;
    const answer = translate(made[1]).reply;
    if (translate(made[0]).reply !== answer) continue; // only keep the ones both ways of saying it agree on
    seen.add(made[0]);
    lines.push(JSON.stringify({ messages: [{ role: 'user', content: made[0] }, { role: 'assistant', content: answer }] }));
  }
  return lines.join('\n') + '\n';
}

const read = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');

/* ---------- REALISM.md is one page for people. An AI only needs the names in its own engine, so the skill keeps those apart ---------- */

function recipe() {
  const [how, names, rest] = read('REALISM.md').split(/^## (?:What it's called in your engine|The rest of the family)\n+/m);
  const rows = names.split('\n').filter((l) => /^\| /.test(l)).map((l) => l.split('|').slice(1, -1).map((cell) => cell.trim()));
  const tip = (name) => names.split('\n').find((l) => l.startsWith(`- **${name}**: `)).replace(/^- \*\*.*?\*\*: /, '');
  const engine = (name, column) => `# REALISM in ${rows[0][column]}\n\nWhat each effect is called here. How to do them right is in [realism.md](realism.md).\n\n`
    + `${rows.slice(1).map((r) => `- ${r[0]}: ${r[column]}`).join('\n')}\n\nEasy to trip on: ${tip(name)}\n`;
  return {
    'realism.md': `${how.replace(/\((realism|lowrider)\.html\)/g, '(../assets/$1.html)')}## What it's called in your engine\n\nOpen only yours: [Three.js](realism-three.md), [Godot](realism-godot.md) or [Unreal](realism-unreal.md).\n\n`
      + `Photoscans: ${tip('Photoscans')}\n\n## The rest of the family\n\n${rest}`,
    'realism-three.md': engine('Three.js', 1),
    'realism-godot.md': engine('Godot', 2),
    'realism-unreal.md': engine('Unreal', 3),
  };
}

const files = {
  'JALAPENOSCRIPT.md': rules(),
  'POCKET.md': pocket(),
  'skills/jalapenoscript/SKILL.md': skill,
  'skills/jalapenoscript/references/rules.md': rules(),
  ...Object.fromEntries(Object.entries(recipe()).map(([name, text]) => ['skills/jalapenoscript/references/' + name, text])),
  'skills/jalapenoscript/assets/realism.html': read('realism.html'),
  'skills/jalapenoscript/assets/lowrider.html': read('lowrider.html'),
  'skills/jalapenoscript/scripts/jalapeno.js': read('jalapeno.js'),
  Modelfile: modelfile,
  'examples.jsonl': examples(),
};
module.exports = { files, description };

if (require.main === module) {
  for (const [name, text] of Object.entries(files)) {
    const to = path.join(__dirname, name);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, text);
    console.log('wrote', name);
  }
}
