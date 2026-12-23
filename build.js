// npm run build
// Writes every file that is made from the words in jalapeno.js, so don't edit those by hand.
const fs = require('node:fs');
const path = require('node:path');
const { VERSION, WORDS, translate, rules } = require('./jalapeno.js');

const version = VERSION.replace(/\.0$/, '');

/* ---------- the skill: what makes an AI pick this up by itself ---------- */

// AI tools read this at the start of every chat to decide when to load the skill.
const description = 'Turns hype into clear build orders. Use when someone yells hype words like '
  + Object.keys(WORDS).slice(0, -1).join(', ') + ' or COOK, or hypes you up with things like "let him cook", '
  + '"go crazy", "send it", "chop it up" or "make it huge", even misspelled or in emoji (👾🐝🥚🍳), or mentions '
  + 'JalapeñoScript. Tells you how to split the job, how many tries you get, what done means, and when not to stop and ask.';

const skill = `---
name: jalapenoscript
description: ${description}
license: MIT
metadata:
  author: Jalapeño Seed Productions
  version: "${version}"
---

${rules()}
## What you get out of it

Hype on its own leaves you guessing. One line of this tells you how many parts to split the job into, how many tries you get, what has to pass before you call it done, and when to keep moving instead of asking.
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
a morse code trainer|a dice roller|a desert racing game|a book tracker|a snowball fight game|a portfolio site|a volcano simulation`.split(/[|\n]/);
const TESTS = ['60fps, no errors', 'runs on my phone', 'no crashes', 'loads in 2 seconds', 'my grandma can use it', 'works offline', 'every button does something', 'all tests pass'];
const ORDER = ['ZERG', 'SWARM', 'HATCH', 'CHICKEN', 'FLY', 'LOOP', 'BOSS', 'REITERATE', 'BLITZ', 'GOGOGO', 'COOK'];

function examples(want = 1000) {
  let seed = 86;
  const roll = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const pick = (list) => list[roll(list.length)];
  const isEmoji = (s) => /\p{Extended_Pictographic}/u.test(s);
  const slip = (word) => { // one slip of the thumb
    const w = word.toLowerCase(); const i = 1 + roll(w.length - 1);
    return pick([w.slice(0, i) + w.slice(i + 1), w.slice(0, i) + w[i] + w.slice(i), w.slice(0, i - 1) + w[i] + w[i - 1] + w.slice(i + 1), w.replace(/[aeiou]/, '')]);
  };
  const styles = {
    caps: (word) => word,
    low: (word) => word.toLowerCase(),
    messy: (word) => (roll(3) ? slip(word) : word.toLowerCase()),
    slang: (word) => pick(WORDS[word].also.filter((a) => !isEmoji(a))),
    emoji: (word) => pick(WORDS[word].also.filter(isEmoji)),
  };

  const seen = new Set(); const lines = [];
  while (lines.length < want) {
    const idea = pick(IDEAS);
    const style = pick(['caps', 'low', 'messy', 'messy', 'slang', 'slang', 'talk', 'talk', 'emoji', 'idea']);
    const say = styles[style === 'talk' ? 'slang' : style];
    const size = 1 + roll(5);
    const words = style === 'idea' ? [] : ORDER.filter(() => roll(ORDER.length) < size);
    if (style !== 'idea' && !words.length) continue;

    const meant = []; const typed = [];
    for (const word of words) {
      const off = WORDS[word].not && !roll(9);
      if (off) { meant.push('NO ' + word); typed.push(style === 'caps' ? 'NO ' + word : pick(WORDS[word].not)); continue; }
      if (word === 'BOSS') {
        const test = pick(TESTS);
        meant.push(`BOSS "${test}"`);
        typed.push(style === 'slang' || style === 'talk' ? `make sure ${test.split(', ')[0].replace(/^(no|all|every)/, 'there are $1')}` : `${say('BOSS')} "${test}"`);
        if (style === 'slang' || style === 'talk') meant[meant.length - 1] = `BOSS "${test.split(', ')[0].replace(/^(no|all|every)/, 'there are $1')}"`;
        continue;
      }
      const counted = word === 'ZERG' || word === 'LOOP';
      const n = counted && roll(2) && style !== 'emoji' && style !== 'slang' && style !== 'talk' ? 2 + roll(8) : counted ? 3 : 0;
      const mega = word === 'COOK' && style !== 'slang' && style !== 'talk' && style !== 'emoji' && !roll(3);
      meant.push((mega ? 'MEGA ' : '') + word + (n ? ' ' + n : ''));
      typed.push((mega ? say('MEGA') + ' ' : '') + say(word) + (n && n !== 3 ? ' ' + n : ''));
    }

    if ((style === 'slang' || style === 'talk') && !roll(4)) { typed.push(pick(['go crazy', 'all out', 'go hard', 'to the max'])); meant.push('MEGA everything'); }

    const gap = style === 'slang' || style === 'talk' ? ', ' : style === 'emoji' ? '' : ' ';
    const text = style === 'idea' ? pick(['', 'make me ', 'build ']) + idea
      : style === 'talk' ? `${pick(['make me', 'build me', 'i want'])} ${idea}, ${typed.join(gap)}`
        : `${typed.join(gap)}: ${idea}`;

    const heard = `Heard: ${(meant.length ? meant : ['COOK']).join(', ')}. Making ${idea}.`;
    if (seen.has(text) || translate(text).heard !== heard) continue; // only keep the ones both sides agree on
    seen.add(text);
    lines.push(JSON.stringify({ messages: [{ role: 'user', content: text }, { role: 'assistant', content: heard }] }));
  }
  return lines.join('\n') + '\n';
}

const files = {
  'JALAPENOSCRIPT.md': rules(),
  'skills/jalapenoscript/SKILL.md': skill,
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
