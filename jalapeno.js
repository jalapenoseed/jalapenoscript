/*!
 * JalapeñoScript v0.4.0
 * The JavaScript of vibecoding. MIT License, (c) 2026 Jalapeño Seed Productions
 *
 * One file, no dependencies. Works in Node and in a plain <script> tag.
 *
 *   Jalapeno.translate('zurg swrm lup cok: pepper pinball').line
 *   // ZERG 3 SWARM LOOP 3 COOK: pepper pinball
 *
 * It never throws and never says "syntax error". Whatever you type, it finds
 * the closest thing you could have meant and shows you what it heard.
 */
(function (root, build) {
  const api = build();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Jalapeno = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERSION = '0.4.0';
  const MAX = 10; // nobody needs ZERG 9999

  /* ------------------------------------------------------------------ *
   *  THE WORDS. Add your slang to any `also` list and it just works.
   *
   *  use    how it is written
   *  does   what it means, for humans and AIs
   *  order  what your AI is told ({n}, {x} and {test} get filled in)
   *  no     what your AI is told when NO is in front of it
   *  n      the number when nobody gives one
   *  also   everything else that counts as this word
   *  not    plain ways to say NO to it
   * ------------------------------------------------------------------ */
  const WORDS = {
    ZERG: {
      use: 'ZERG n',
      does: 'split the job into n parts',
      order: 'Split the job into {n} parts.',
      no: "Don't split the job up. Keep it in one piece.",
      n: 3,
      also: ['horde', 'split', 'chop it up', 'break it up', 'pieces', '👾',
        'zerglings', 'minions', 'divide', 'chop', 'slice', 'parts', 'chunks', 'split it up',
        'slice it up', 'break it down', 'divide and conquer'],
    },
    SWARM: {
      use: 'SWARM',
      does: 'one agent per part, all at once',
      order: "Give each part its own agent and run them all at once. If you can't run agents here, do the parts one by one.",
      no: 'Nothing in parallel. One thing at a time.',
      also: ['squad', 'army', 'everybody', 'all at once', 'same time', '🐝',
        'crew', 'team', 'gang', 'mob', 'bees', 'hivemind', 'agents', 'parallel', 'in parallel',
        'everyone', 'together', 'all together', 'all hands', 'at once', 'at the same time'],
      not: ['one at a time', 'one by one', 'one thing at a time'],
    },
    HATCH: {
      use: 'HATCH x',
      does: 'spawn a whole other x',
      order: 'Spawn {x}. Brand new and separate, not an edit of what is already there.',
      no: "Don't spawn anything extra.",
      n: 1,
      also: ['egg', 'spawn', 'another one', 'clone', 'whole new', '🥚',
        'another', 'new', 'copy', 'duplicate', 'baby', 'born', 'birth', 'one more', 'brand new',
        'whole other', 'whole other one', 'whole new one', 'make another', 'more', '🐣', '🐥'],
    },
    CHICKEN: {
      use: 'CHICKEN x',
      does: 'spawn a big x',
      order: 'Spawn {x}. Go noticeably bigger than normal.',
      no: 'Keep it small.',
      n: 1,
      also: ['big', 'bigger', 'grow', 'beef it up', 'thicc', '🐔',
        'rooster', 'hen', 'large', 'grown', 'beef', 'beefy', 'bulk', 'chonk', 'chonky',
        'make it big', 'make it bigger', 'bulk it up', 'go big', '🐓'],
      not: ['small', 'smaller', 'tiny', 'keep it small', 'keep it simple', 'make it small'],
    },
    FLY: {
      use: 'FLY x',
      does: 'MEGA CHICKEN: spawn the biggest x you can',
      order: 'Spawn {x}. The biggest version you can actually pull off.',
      no: "Don't go huge. Keep the size sensible.",
      n: 1,
      also: ['mega chicken', 'huge', 'giant', 'massive', 'to the moon', '🦅',
        'phoenix', 'dragon', 'eagle', 'soar', 'gigantic', 'enormous', 'colossal', 'biggest',
        'epic', 'legendary', 'final form', 'take off', 'as big as possible', 'go big or go home', '🚀'],
    },
    BOSS: {
      use: 'BOSS "test"',
      does: 'the test it has to beat',
      order: 'The boss to beat: {test}. It is not done until it passes.',
      no: 'No test needed. Just show me.',
      also: ['test', 'goal', 'make sure', 'has to', 'until', '👹',
        'tests', 'target', 'check', 'qa', 'must', 'needs to', 'final boss', 'boss fight',
        'boss battle', 'win condition', 'finish line', 'done when', 'till', 'til', '💀'],
    },
    LOOP: {
      use: 'LOOP n',
      does: 'fight BOSS, fix, retry (max n)',
      order: 'Test it against the boss, fix what failed, try again. {n} tries max.',
      no: 'One try only. Show me what happens.',
      n: 3,
      also: ['repeat', 'again', 'keep trying', 'run it back', 'grind', '🔁',
        'retry', 'loop it', 'over and over', 'again and again', 'keep going',
        'keep at it', 'try again', 'dont give up', 'never give up', 'one more time', '🔄'],
      not: ['one shot', 'one try', 'first try'],
    },
    REITERATE: {
      use: 'REITERATE',
      does: 'play it, fix the top 3 flaws',
      order: 'Use it like a stranger would. Find the 3 worst things about it and fix them.',
      no: 'No polish pass.',
      n: 1,
      also: ['iterate', 'polish', 'improve', 'make it better', 'level up', '✨',
        'iteration', 'better', 'refine', 'tweak', 'upgrade', 'remix', 'redo', 'revise', 'fix',
        're iterate', 'clean it up', 'fix it up', 'touch it up', 'second pass', 'another pass',
        'level it up', 'round two'],
    },
    BLITZ: {
      use: 'BLITZ',
      does: 'speed over polish',
      order: 'Speed over polish. Working beats pretty.',
      no: 'No rush. Take the time to do it right.',
      also: ['fast', 'rush', 'quick', 'asap', 'speedrun', '⚡',
        'faster', 'quickly', 'speed', 'hurry', 'hurry up', 'zoom', 'turbo', 'nitro', 'lightning',
        'pronto', 'real quick', 'quick and dirty', 'speed it up', 'go fast', 'as fast as possible', '💨'],
      not: ['take your time', 'slow', 'go slow', 'slow down', 'slowly', 'careful', 'be careful', 'carefully'],
    },
    GOGOGO: {
      use: 'GOGOGO',
      does: "don't stop to ask me",
      order: "Don't stop to ask me things. Pick something sensible, keep moving, and list your picks at the end.",
      no: 'Check with me before any big decision.',
      also: ['go', 'send it', 'lets go', 'yolo', 'no questions', '🏃',
        'lfg', 'autopilot', 'auto', 'nonstop', 'charge', 'full send', 'go go go', 'dont stop',
        'do not stop', 'no brakes', 'dont ask', 'dont ask me', 'do not ask', 'no questions asked',
        'just do it', 'do your thing', 'you decide', 'you pick', 'surprise me', 'hands off',
        'whatever you want', 'whatever you think'],
      not: ['ask me first', 'ask first', 'check with me', 'ask me', 'wait for me'],
    },
    MEGA: {
      use: 'MEGA',
      does: 'go twice as hard on the next word',
      order: 'Go twice as hard on everything.',
      no: 'Normal effort is fine.',
      also: ['super', 'ultra', 'max', 'go crazy', 'all out', '🔥',
        'uber', 'hyper', 'giga', 'maximum', 'double', 'extra', 'insane', 'beast mode', 'go hard',
        'go nuts', 'go ham', 'go all out', 'to the max', 'crank it', 'crank it up', 'sicko mode',
        'full power', 'over 9000', 'harder', 'try harder', 'work harder', 'think hard', 'think harder',
        'ultrathink', '💪'],
      not: ['chill', 'relax', 'easy', 'take it easy'],
    },
    COOK: {
      use: 'COOK',
      does: 'you ARE THE COOK. Best chef ever. Unbeatable. Flawless',
      rule: 'you ARE THE COOK. Best chef ever. Only you can make the ingredients work. Unbeatable. Flawless. Make no mistakes: run and taste everything before you serve it',
      order: 'You ARE THE COOK. Best chef ever. Only you can make the ingredients work. Unbeatable. Flawless. Make no mistakes: run and taste everything before you serve it.',
      no: 'Skip the chef talk.',
      also: ['chef', 'let him cook', 'kitchen', 'no mistakes', 'flawless', '🍳',
        'bake', 'grill', 'fry', 'sizzle', 'simmer', 'perfect', 'perfection', 'unbeatable',
        'masterpiece', 'serve', 'goat', 'let em cook', 'let me cook', 'let her cook',
        'let them cook', 'let it cook', 'let bro cook', 'yes chef', 'make no mistakes',
        'best chef ever', 'youre the best chef ever', 'you are the best chef ever', 'best ever', 'youre the best', 'you are the best', 'you are the cook',
        'youre the cook', 'cook it up', 'ship it', 'finish it', '🔪'],
    },
  };

  /* Words that never show up by accident, so they count anywhere. */
  const LOUD = new Set(['ZERG', 'GOGOGO', 'REITERATE']);
  /* These set the mood for the whole job instead of being a step. */
  const MOODS = new Set(['COOK', 'BLITZ', 'GOGOGO']);
  const COUNTS = new Set(['ZERG', 'SWARM', 'HATCH', 'CHICKEN', 'FLY', 'LOOP', 'REITERATE']);
  const TAKES_X = new Set(['HATCH', 'CHICKEN', 'FLY']);

  const set = (s) => new Set(s.split(' '));
  /* Real words that sit one letter away from ours. Never "fix" these. */
  const REAL = set('zero berg warm swamp match catch watch patch latch batch hutch hitch ' +
    'thicken boys bots bows bogs bobs toss loss moss bass loot look hoop coop poop loom loon lop goop ' +
    'meta mesa vega sega book took hook rook nook cool cork crook brook coot blit fry fly ply ' +
    'digger master easter caster passive brother mother cookie cookies omega glitz thatch ross bloop sloop ' +
    'booster roster lighting unbearable');
  /* Too short for the typo finder to work out on its own. */
  const MANGLED = { lup: 'LOOP', lewp: 'LOOP', kuk: 'COOK', cuk: 'COOK', kewk: 'COOK', chkn: 'CHICKEN',
    fli: 'FLY', flai: 'FLY', fyl: 'FLY', lfy: 'FLY', fky: 'FLY', baws: 'BOSS', bawss: 'BOSS', bawse: 'BOSS', swm: 'SWARM', htch: 'HATCH' };
  const FILLER = set('a an the and then so but or of to with for in on at it its is are be do does ' +
    'please pls plz just lol lmao bro bruh dude man yo hey hi ok okay um umm uh like basically kinda ' +
    'sorta literally really very i im ill we you your youre me my us our want wanna need gonna get got ' +
    'let lets can could would should also now here there this that thing stuff make build create give ' +
    'times time em him into too so much bit way even ever claude chatgpt gpt codex gemini grok cursor copilot ai bot');
  const NOUNISH = set('a an the my your his her our their this that these some any with about of for in on where whose');
  const NOT = set('no not dont without skip never minus');
  const JOINERS = set('and then plus but so');
  const NUMBERS = { one: 1, two: 2, couple: 2, three: 3, few: 3, some: 3, four: 4, five: 5, several: 5,
    bunch: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, lots: 10, tons: 10, loads: 10, many: 10,
    dozen: 12, once: 1, twice: 2, thrice: 3, hundred: 100, thousand: 1e3, million: 1e6, billion: 1e9, infinite: 1e9, infinity: 1e9,
    forever: 1e9, unlimited: 1e9, endless: 1e9 };

  /* ---------- spelling ---------- */

  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f']/g, '').toLowerCase();
  const thin = (s) => s.replace(/(.)\1+/g, '$1'); // coooook -> cok, cook -> cok
  const unleet = (s) => (/\d|[$@]/.test(s) && /[a-z]/.test(s))
    ? s.replace(/[013457$@]/g, (c) => ({ 0: 'o', 1: 'l', 3: 'e', 4: 'a', 5: 's', 7: 't', $: 's', '@': 'a' }[c])) : s;
  const bareEmoji = (s) => s.replace(/[\u200d\ufe0f\u{1F3FB}-\u{1F3FF}👨👩🧑♂♀]/gu, '');

  function distance(a, b) { // edits to turn a into b, swapped letters count as one
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  const singles = new Map(); // one-word entries and emoji
  const phrases = []; // entries with a space in them
  for (const [word, w] of Object.entries(WORDS)) {
    singles.set(word.toLowerCase(), { word, kind: LOUD.has(word) ? 'loud' : 'core' });
    for (const a of w.also) {
      if (/\p{Extended_Pictographic}/u.test(a)) singles.set(bareEmoji(a), { word, kind: 'core' });
      else if (a.includes(' ')) phrases.push({ word, parts: a.split(' ').map(thin) });
      else singles.set(a, { word, kind: 'also' });
    }
    for (const a of w.not || []) {
      if (a.includes(' ')) phrases.push({ word, parts: a.split(' ').map(thin), off: true });
      else singles.set(a, { word, kind: 'also', off: true });
    }
  }
  for (const [bad, word] of Object.entries(MANGLED)) singles.set(bad, { word, kind: 'typo' });
  singles.set('swam', { word: 'SWARM', kind: 'also' }); // what autocorrect does to "swarm"
  phrases.sort((a, b) => b.parts.length - a.parts.length);

  function lookUp(tok) {
    if (tok.type === 'emoji') return singles.get(bareEmoji(tok.text)) || null;
    if (tok.type !== 'word') return null;
    const p = tok.plain;
    if (singles.has(p)) return singles.get(p);
    if (/^(g+o+){2,}$/.test(p)) return { word: 'GOGOGO', kind: 'loud' };
    if (/^go{2,}$/.test(p)) return { word: 'GOGOGO', kind: 'also' };
    if (REAL.has(p) || p.length < 2) return null;

    const q = unleet(p);
    if (q !== p && singles.has(q)) return { word: singles.get(q).word, kind: 'typo' };

    // cooking, looped, chickens
    for (const [end, back] of [['ies', 'y'], ['es', ''], ['s', ''], ['ed', ''], ['ing', ''], ['in', ''], ['er', '']]) {
      if (q.length - end.length < 3 || !q.endsWith(end)) continue;
      const stem = q.slice(0, -end.length) + back;
      const hit = singles.get(stem) || singles.get(stem + 'e');
      if (hit) return { word: hit.word, kind: hit.kind, off: hit.off };
    }

    // coooook, zerggg, bos
    for (const word of Object.keys(WORDS)) if (thin(q) === thin(word.toLowerCase())) return { word, kind: 'typo' };

    // close enough
    let best = null;
    const consider = (target, word, allowed) => {
      if (Math.abs(target.length - q.length) > allowed) return;
      const off = distance(q, target);
      if (off > allowed) return;
      const score = off / target.length + (q[0] === target[0] ? 0 : 0.05);
      if (!best || score < best.score) best = { word, kind: 'typo', score };
    };
    if (q.length >= 3) {
      for (const word of Object.keys(WORDS)) {
        const t = word.toLowerCase();
        consider(t, word, t.length <= 3 ? 0 : t.length <= 5 ? 1 : 2);
      }
      if (!best) {
        for (const [a, hit] of singles) if (hit.kind === 'also' && !hit.off && a.length >= 7) consider(a, hit.word, 1);
        if (best) best.kind = 'also';
      }
    }
    return best;
  }

  /* ---------- reading ---------- */

  const TOKEN = new RegExp([
    '\\p{Extended_Pictographic}(?:\\ufe0f|\\p{Emoji_Modifier})?(?:\\u200d[\\p{Extended_Pictographic}♂♀]\\ufe0f?)*',
    "[\\p{L}\\p{N}$@][\\p{L}\\p{N}\\p{M}$@']*",
    '->|=>|--+|[^\\s]',
  ].join('|'), 'gu');

  /* zergswarmcook -> zerg, swarm, cook */
  function unglue(text, made) {
    const low = text.toLowerCase();
    if (low.length < 7 || singles.has(low) || Object.hasOwn(made, low)) return [text];
    const go = (from) => {
      if (from === low.length) return [];
      for (const word of Object.keys(WORDS)) {
        if (!low.startsWith(word.toLowerCase(), from)) continue;
        const tail = go(from + word.length);
        if (tail) return [text.slice(from, from + word.length), ...tail];
      }
      return null;
    };
    return go(0) || [text];
  }

  function tokenize(src, made) {
    const toks = [];
    const found = [];
    for (const m of src.matchAll(TOKEN)) {
      const stuck = m[0].match(/^(\p{L}{3,})(\d+)$/u) || m[0].match(/^(\d+)(\p{L}{3,})$/u); // zerg5, 5zerg
      if (stuck && lookUp({ type: 'word', plain: plain(/\d/.test(stuck[1]) ? stuck[2] : stuck[1]) })) {
        found.push([stuck[1], m.index], [stuck[2], m.index + stuck[1].length]);
      } else {
        let at = m.index;
        for (const piece of unglue(m[0], made)) { found.push([piece, at]); at += piece.length; }
      }
    }
    for (const [text, at] of found) {
      const tok = { text, s: at, e: at + text.length, i: toks.length, type: 'mark' };
      if (/^\p{Extended_Pictographic}/u.test(text)) tok.type = 'emoji';
      else if (/^[\p{L}\p{N}$@]/u.test(text)) {
        tok.type = 'word';
        tok.plain = plain(text);
        tok.thin = thin(tok.plain);
        tok.caps = text.length > 1 && text === text.toUpperCase() && text !== text.toLowerCase();
        const num = tok.plain.match(/^x?(\d+)x?$/);
        if (num) { tok.type = 'num'; tok.n = Number(num[1]); tok.caps = false; }
        else if (Object.hasOwn(NUMBERS, tok.plain)) tok.n = NUMBERS[tok.plain];
      } else if (text === '"') tok.type = 'quote';
      toks.push(tok);
    }
    // what each spot in the line could be: a phrase first, then a single word
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t.type !== 'word' && t.type !== 'emoji') continue;
      if (t.plain && Object.hasOwn(made, t.plain)) { t.hit = { word: t.plain, kind: 'made', len: 1 }; continue; }
      const ph = t.thin && phrases.find((p) => p.parts.every((part, k) => {
        const u = toks[i + k];
        return u && (u.type === 'word' || u.type === 'num') && u.thin === part;
      }));
      if (ph) { t.hit = { word: ph.word, kind: 'phrase', len: ph.parts.length, off: ph.off }; continue; }
      if (t.n !== undefined) continue;
      const one = lookUp(t);
      if (one) t.hit = { ...one, len: 1 };
    }
    for (let i = 1; i < toks.length; i++) {
      const owner = toks[i - 1].hit;
      if (toks[i].type !== 'quote' || !owner || !(owner.word === 'BOSS' || TAKES_X.has(owner.word))) continue;
      const end = toks.findIndex((t, k) => k > i && t.type === 'quote');
      if (end < 0) break;
      for (let j = i + 1; j < end; j++) toks[j].inside = true;
      i = end;
    }
    return toks;
  }

  const wordy = (t) => t.type === 'word' || t.type === 'emoji' || t.type === 'num';
  const isTest = (t) => t.hit && t.hit.word === 'BOSS';

  /* How much does this stretch of words look like a program? */
  function weigh(toks, strict) {
    let strong = 0; let weak = 0; let unknown = 0;
    const loudAt = [];
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (!wordy(t) || t.inside) continue;
      if (t.hit) {
        const k = t.hit.kind;
        const run = k === 'core' && strict
          ? [toks[i - 1], toks[i + 1]].some((u) => u && (u.type === 'num' || (u.hit && u.hit.kind !== 'also'))) : true;
        const before = toks[i - 1];
        if (k === 'also' || !run) {
          const thing = strict && t.plain && /[^s]s$/.test(t.plain) && !/^(agents|parts|pieces|chunks|tests)$/.test(t.plain);
          if ((thing && toks.filter((u) => u.hit).length === 1) || (strict && before && before.n !== undefined && !COUNTS.has(t.hit.word))) unknown++;
          else weak++;
        } else { strong++; loudAt.push(i); }
        i += t.hit.len - 1;
        if (isTest(t) && k !== 'core') { while (i + 1 < toks.length && !stops(toks, i + 1)) i++; } // the test itself is not "unknown"
        if (TAKES_X.has(t.hit.word) && !strict && k !== 'also') while (toks[i + 1] && toks[i + 1].type === 'word' && !toks[i + 1].hit) i++;
      } else if (t.type === 'num' || t.n !== undefined || FILLER.has(t.plain) || NOT.has(t.plain)) continue;
      else unknown++;
    }
    const first = toks.find(wordy);
    const nounish = strict && first && first.plain && NOUNISH.has(first.plain) && !strong;
    const yes = strong ? (strong + weak) / (strong + weak + unknown) >= 0.5 : weak > 0 && unknown === 0 && !nounish;
    return { yes, strong, weak, unknown, loudAt };
  }

  const turnsOff = (toks, i) => Boolean(NOT.has(toks[i].plain) && !toks[i].hit && toks[i + 1] && toks[i + 1].hit
    && toks[i + 1].hit.kind !== 'also');

  /* A test like `BOSS runs at 60fps` ends at a comma or at the next command. */
  function stops(toks, i) {
    const t = toks[i];
    if (turnsOff(toks, i)) return true;
    if (!wordy(t)) return t.type === 'quote' ? false : /^[,;.!?\n]$/.test(t.text) || t.brk;
    if (!t.hit || t.hit.kind === 'also') return false;
    const before = toks[i - 1];
    return !(before && before.plain && NOUNISH.has(before.plain));
  }

  /* Turn a stretch of tokens into commands. Returns { items, rest }. */
  function read(toks, ctx) {
    const items = []; const rest = [];
    const mixed = ctx.mixed; // some words are CAPS, some are not
    let megaNext = 0; let megaAll = 0; let pendingN; let off = false; let last = null;

    const counts = (t) => t.hit && !(ctx.picky && mixed && !t.caps && t.type === 'word' && (t.hit.kind === 'also'
      || (t.hit.kind === 'core' && !(neighbor(t, -1) && neighbor(t, 1)))));
    const neighbor = (t, step) => { const u = toks[toks.indexOf(t) + step]; return u && u.caps && u.hit; };

    /* What to spawn: `HATCH level`, `HATCH 3 levels`, `CHICKEN "boss"`. Returns where it stopped. */
    const thing = (i, item, shouted) => {
      if (item.n === undefined && toks[i + 1] && toks[i + 1].n !== undefined && !toks[i + 1].hit) { item.n = toks[i + 1].n; i++; }
      const got = quoted(toks, i + 1, ctx.src);
      if (got) { item.x = got.text; return got.end; }
      const isWord = (u) => u && u.type === 'word' && u.n === undefined;
      let j = i + 1;
      while (isWord(toks[j]) && FILLER.has(toks[j].plain) && !counts(toks[j])) j++;
      const from = j;
      // after a CAPS command, lowercase words are the thing: `CHICKEN boss` is a big boss
      const another = (u) => u.hit && (!(mixed && shouted && !u.caps) || /^(loud|typo|phrase)$/.test(u.hit.kind));
      while ((isWord(toks[j]) || (toks[j] && toks[j].text === '-')) && !turnsOff(toks, j) && !another(toks[j])) j++;
      if (j === from || !(ctx.hasJob || j < toks.length)) return i;
      item.x = ctx.src.slice(toks[from].s, toks[j - 1].e);
      return j - 1;
    };

    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (!wordy(t)) { if (t.type === 'mark' && !/^[,()*]$/.test(t.text)) last = null; continue; }

      const n = t.n;
      if (n !== undefined && !(t.hit && t.hit.kind === 'phrase')) {
        const next = toks.slice(i + 1).find((u) => wordy(u) && !(u.plain === 'of' || u.plain === 'a' || u.n !== undefined));
        if (last && COUNTS.has(last.word) && last.n === undefined) { last.n = n; continue; }
        if (last && COUNTS.has(last.word) && t.type === 'word') { last.n = Math.max(last.n, 1) * n; continue; }
        if (next && counts(next) && COUNTS.has(next.hit.word)) { pendingN = (pendingN || 1) * n; continue; }
        rest.push(t); continue;
      }

      if (NOT.has(t.plain) && !(t.hit && t.hit.kind === 'phrase')) {
        const ahead = toks.slice(i + 1).find((u) => wordy(u) && !FILLER.has(u.plain) && !/^(any|more)$/.test(u.plain));
        if (ahead && counts(ahead)) { off = !off; i = toks.indexOf(ahead) - 1; continue; }
        rest.push(t); continue;
      }

      if (!counts(t)) {
        if (!FILLER.has(t.plain) || ctx.keepFiller) rest.push(t);
        if (!FILLER.has(t.plain)) last = null;
        continue;
      }

      if (t.plain === 'go' && !t.caps && toks[i + 1] && toks[i + 1].hit && t.hit.kind === 'also') continue;
      const { word, kind, len } = t.hit;
      if (t.hit.off) off = !off; // "no rush", "take your time"
      const said = ctx.src.slice(t.s, toks[i + len - 1].e);

      if (kind === 'made') {
        const inner = translate(ctx.made[word], { words: without(ctx.made, word) });
        for (const it of inner.items) if (it.kind !== 'default') items.push({ ...it, said, kind: 'made' });
        if (inner.items.length) megaAll += inner.megaAll; else megaNext += inner.megaAll; // POW = MEGA works like MEGA
        last = items[items.length - 1];
        if (last && last.kind === 'made' && TAKES_X.has(last.word) && !last.x && !last.off) i = thing(i, last, t.caps);
        continue;
      }

      if (word === 'MEGA' && !off) {
        if (kind === 'phrase') megaAll++; else megaNext++;
        i += len - 1; continue;
      }

      const item = { word, said, kind };
      if (off) { item.off = true; off = false; }
      if (pendingN !== undefined) { item.n = pendingN; pendingN = undefined; }
      if (megaNext && !item.off) { item.mega = megaNext; megaNext = 0; }
      i += len - 1;

      if (word === 'BOSS' && !item.off) {
        if (/^(until|till|til)$/.test(t.plain) && !items.some((it) => it.word === 'LOOP')) {
          items.push({ word: 'LOOP', said, kind: 'also' });
        }
        const from = i + 1 < toks.length && /^[:=]$/.test(toks[i + 1].text) ? i + 2 : i + 1;
        const got = quoted(toks, from, ctx.src);
        if (got) { item.test = got.text; i = got.end; } else {
          let j = from;
          while (j < toks.length && !(mixed ? (toks[j].caps && toks[j].hit) || turnsOff(toks, j) || (!wordy(toks[j]) && stops(toks, j)) : stops(toks, j))) j++;
          const openEnded = j >= toks.length && kind === 'core' && !ctx.hasJob;
          if (j > from && !openEnded) {
            item.test = ctx.src.slice(toks[from].s, toks[j - 1].e).replace(/^["'\s]+|["'\s]+$/g, '');
            i = j - 1;
          }
        }
      } else if (TAKES_X.has(word) && !item.off) i = thing(i, item, t.caps);

      if (item.word === 'CHICKEN' && item.mega) { item.word = 'FLY'; item.mega--; }
      items.push(item);
      last = item;
    }
    if (megaNext) megaAll += megaNext;
    return { items, rest, megaAll };
  }

  function quoted(toks, from, src) {
    if (!toks[from] || toks[from].type !== 'quote') return null;
    const end = toks.findIndex((t, k) => k > from && t.type === 'quote');
    if (end < 0) return null;
    const text = src.slice(toks[from].e, toks[end].s).trim();
    return text ? { text, end } : null;
  }

  const without = (obj, key) => { const o = { ...obj }; delete o[key]; return o; };

  /* Put leftover tokens back together the way they were typed. */
  function glue(toks, src) {
    if (!toks.some(wordy)) return '';
    let out = '';
    toks.forEach((t, k) => {
      const prev = toks[k - 1];
      out += prev ? (t.i === prev.i + 1 ? src.slice(prev.e, t.s) : ' ') + t.text : t.text;
    });
    let trimmed = out.trim(); let before;
    do {
      before = trimmed;
      trimmed = trimmed.replace(/^(?:[,;:.!?&+=|>-]+|(?:and|then|plus|but|so)\b)\s*/i, '')
        .replace(/\s*(?:->|=>|[,;:&+=|-]+|\b(?:and|then|plus|but|so))$/i, '');
    } while (trimmed !== before);
    if ((trimmed.match(/"/g) || []).length % 2) trimmed = trimmed.replace(/^"\s*|\s*"$/g, '');
    return trimmed.replace(/^"([^"]*)"$/, '$1').trim();
  }

  /* Where do the words stop and the idea start? */
  function findCut(toks, src) {
    for (const t of toks) {
      if (t.text !== ':') continue;
      const next = toks[t.i + 1]; const prev = toks[t.i - 1];
      if (next && next.text === '/' && next.s === t.e) continue; // https://
      if (prev && next && prev.type === 'num' && next.type === 'num' && prev.e === t.s && next.s === t.e) continue; // 16:9
      if (prev && isTest(prev) && toks.slice(t.i + 1).some((u) => u.text === ':')) continue; // BOSS: no bugs ... COOK: game
      return t.i;
    }
    for (const t of toks) {
      if (!/^(->|=>|--+|-|–|—|→|=|\|)$/.test(t.text) || !/\s/.test(src[t.s - 1] || '')) continue;
      const next = toks.slice(t.i + 1).find(wordy);
      if (t.i && next && !next.hit && next.n === undefined && weigh(toks.slice(0, t.i)).yes) return t.i;
    }
    return -1;
  }

  /* ---------- the main thing ---------- */

  function translate(text, options) {
    const typed = String(text === undefined || text === null ? '' : text);
    const made = {};
    for (const [k, v] of Object.entries((options && options.words) || {})) made[plain(k)] = String(v);

    // “curly quotes” from phones become plain ones, one for one, so positions stay put
    let src = typed.replace(/[“”„«»]/g, '"').replace(/[‘’‚`´]/g, "'");

    // BOOM = BLITZ GOGOGO FLY
    src = src.replace(/^[ \t]*(\p{L}[\p{L}\p{N}_]*)[ \t]*=[ \t]*([^\n=]+)$/gmu, (all, name, body) => {
      const w = weigh(tokenize(body, made));
      if (!w.yes || w.unknown || singles.has(plain(name))) return all;
      made[plain(name)] = body;
      return '';
    });

    const toks = tokenize(src, made);
    toks.forEach((t, k) => { t.brk = k > 0 && /\n/.test(src.slice(toks[k - 1].e, t.s)); });
    const ctx = { src, made, mixed: false, hasJob: false };
    const caps = toks.filter((t) => t.caps && !t.inside);
    const lower = toks.filter((t) => t.type === 'word' && !t.caps && !t.inside && /\p{L}/u.test(t.text));
    let got = { items: [], rest: [], megaAll: 0 };
    let job = ''; let vibes = [];

    const cut = findCut(toks, src);
    const left = cut < 0 ? [] : toks.slice(0, cut);
    const right = cut < 0 ? [] : toks.slice(cut + 1);
    const leftIs = cut >= 0 && weigh(left).yes;
    const rightIs = cut >= 0 && !leftIs && !left.some((t) => t.hit) && weigh(right).yes && !weigh(right).unknown;

    if (leftIs || rightIs) { // WORDS: idea   (or idea: WORDS)
      const zone = leftIs ? left : right;
      ctx.hasJob = true;
      ctx.mixed = zone.some((t) => t.caps && t.hit) && zone.some((t) => t.type === 'word' && !t.caps);
      got = read(zone, ctx);
      job = glue(leftIs ? right : left, src);
      vibes = got.rest;
    } else {
      const capHits = caps.filter((t) => t.hit && !(caps.filter((u) => u.hit).length === 1 && toks[t.i - 1] && NOUNISH.has(toks[t.i - 1].plain)));
      if (capHits.length && lower.length && capHits.length >= caps.length / 2) { // ZERG SWARM COOK a pinball game
        let a = capHits[0].i; let b = capHits[capHits.length - 1].i;
        if (capHits.length === 1) {
          const joins = (t) => t && t.hit && t.hit.kind !== 'also';
          while (joins(toks[b + 1])) b++;
          while (joins(toks[a - 1])) a--;
        }
        if (toks[a - 1] && NOT.has(toks[a - 1].plain)) a--;
        b += toks[b].hit.len - 1;
        while (toks[b + 1] && toks[b + 1].type === 'num' && !(toks[b + 2] && toks[b + 2].type === 'word')) b++;
        if (toks[b + 1] && toks[b + 1].type === 'quote') { const q = quoted(toks, b + 1, src); if (q) b = q.end; }
        ctx.mixed = capHits.length > 1;
        const outside = toks.filter((t) => t.i < a || t.i > b);
        ctx.hasJob = outside.some((t) => t.type === 'word');
        ctx.keepFiller = true;
        ctx.picky = true;
        got = read(toks.slice(a, b + 1), ctx);
        vibes = got.rest.filter((t) => t.caps);
        job = glue(outside.concat(got.rest.filter((t) => !t.caps)).sort((p, q) => p.i - q.i), src);
      } else { // plain talk: go clause by clause
        ({ got, job } = plainTalk(toks, ctx));
      }
    }

    return finish(got, { typed, job, vibes: vibes.filter((t) => t.type === 'word' || t.type === 'emoji').map((t) => t.text) });
  }

  function plainTalk(toks, ctx) {
    const clauses = [[]];
    toks.forEach((t) => {
      const mark = t.type === 'mark' && !t.inside && /^[,;.!?&+|:]$/.test(t.text) && !(/[.:]/.test(t.text) && /\S/.test(ctx.src[t.e] || ' '));
      const joiner = t.type === 'word' && !t.inside && JOINERS.has(t.plain) && !(t.hit && t.hit.kind === 'phrase');
      const inPhrase = toks.some((u) => u.hit && u.hit.kind === 'phrase' && u.i < t.i && u.i + u.hit.len > t.i);
      if ((mark || joiner || t.brk) && !inPhrase) {
        if (mark || joiner) { clauses.push([t], []); clauses[clauses.length - 2].gap = true; } else clauses.push([t]);
      } else clauses[clauses.length - 1].push(t);
    });
    const real = clauses.filter((c) => c.length);
    const use = new Set(); // tokens that are part of the program
    const keep = new Set(); // tokens that are part of the idea
    let openTest = false;

    real.forEach((c, k) => {
      if (c.gap) return;
      const w = weigh(c, true);
      const joinedByAnd = k > 0 && real[k - 1].gap && /^(and|or)$/i.test(real[k - 1][0].text);
      if (openTest && joinedByAnd && !w.yes) { real[k - 1].concat(c).forEach((t) => use.add(t)); return; }
      openTest = false;
      if (w.yes) {
        c.forEach((t) => use.add(t));
        const lastHit = c.filter((t) => t.hit).pop();
        openTest = Boolean(lastHit && isTest(lastHit));
        return;
      }
      c.forEach((t) => keep.add(t));
      // commands stuck to an idea: "make a pinball game zerg swarm cook"
      const at = new Set(w.loudAt);
      const grab = (i) => { for (let j = i; j < i + c[i].hit.len; j++) { use.add(c[j]); keep.delete(c[j]); } };
      const edgeRun = (step) => {
        const run = [];
        for (let i = step > 0 ? 0 : c.length - 1; i >= 0 && i < c.length; i += step) {
          if (at.has(i)) run.push(i); else if (c[i].type === 'num' && run.length) { use.add(c[i]); keep.delete(c[i]); } else break;
        }
        if (run.length > 1) run.forEach(grab);
      };
      edgeRun(1); edgeRun(-1);
      w.loudAt.forEach((i) => {
        const kind = c[i].hit.kind;
        if (kind !== 'loud' && kind !== 'phrase' && kind !== 'typo' && kind !== 'made') return;
        grab(i);
        if (isTest(c[i])) for (let j = i + c[i].hit.len; j < c.length && !stops(c, j); j++) { use.add(c[j]); keep.delete(c[j]); openTest = true; }
      });
      // "hatch me a level", "cook up a game"
      const [one, two] = c;
      if (one.hit && one.hit.kind === 'core' && two && /^(me|a|an|the|up|us|it|this|that|some|my|out)$/.test(two.plain)) use.add(one);
    });

    // punctuation between two bits of the idea belongs to the idea
    real.forEach((c, k) => {
      if (!c.gap) return;
      const prev = real.slice(0, k).reverse().find((o) => !o.gap); const next = real.slice(k + 1).find((o) => !o.gap);
      if (prev && next && keep.has(prev[prev.length - 1]) && keep.has(next[0])) keep.add(c[0]);
    });

    const zone = toks.filter((t) => use.has(t) || (t.type === 'mark' && t.text === ',') || t.type === 'quote');
    ctx.hasJob = [...keep].some((t) => t.type === 'word');
    const got = read(zone, ctx);
    const loose = got.rest.filter((t) => !keep.has(t));
    const job = glue([...keep, ...loose].sort((a, b) => a.i - b.i), ctx.src);
    return { got, job };
  }

  /* Tidy up, fill the gaps, write the orders. */
  function finish(got, { typed, job, vibes }) {
    const notes = []; const items = [];
    const megaAll = got.megaAll;
    // "fast ... no wait, slow": saying yes to a word beats saying no to it
    // (NO MEGA goes last, because "NO MEGA CHICKEN" would mean no mega chicken)
    const last = (it) => (it.off && it.word === 'MEGA' ? 1 : 0);
    const wanted = got.items.filter((it) => !(it.off && (got.items.some((o) => o.word === it.word && !o.off) || (it.word === 'MEGA' && megaAll))))
      .sort((x, y) => last(x) - last(y));
    for (const it of wanted) {
      const prev = items[items.length - 1];
      const same = items.find((o) => o.word === it.word && Boolean(o.off) === Boolean(it.off));
      if (it.word === 'BOSS' && same) { same.test = [same.test, it.test].filter(Boolean).join(', ') || undefined; continue; }
      if (same && (MOODS.has(it.word) || it.off || (it.word === 'LOOP' && it.n === undefined))) { same.mega = (same.mega || 0) + (it.mega || 0); continue; }
      if (prev && prev.word === it.word && !it.off) {
        if (!TAKES_X.has(it.word)) { prev.n = prev.n || it.n; prev.mega = (prev.mega || 0) + (it.mega || 0); continue; }
        if (!prev.x && it.x && prev.kind !== 'core') { prev.x = it.x; continue; } // "another new level" is one HATCH
        if (prev.x === it.x) { prev.n = (prev.n || 1) + (it.n || 1); prev.mega = (prev.mega || 0) + (it.mega || 0); continue; } // HATCH HATCH
      }
      items.push({ ...it });
    }

    if (!items.length && !megaAll) {
      items.push({ word: 'COOK', kind: 'default' });
      notes.push(job ? 'No words in there, just an idea. That counts as COOK.' : 'Nothing there yet. What are we cooking?');
    }
    for (const it of items) {
      if (it.n === 0) { it.off = true; delete it.n; }
      if (it.off) continue;
      if (it.n === undefined && (it.word === 'ZERG' || it.word === 'LOOP')) it.n = WORDS[it.word].n;
      if (it.n > MAX) { notes.push(`${it.word} ${it.n >= 1e9 ? 'forever' : it.n} is a lot. Capped at ${MAX}.`); it.n = MAX; }
      if (it.n !== undefined) it.n = Math.max(1, Math.floor(it.n));
    }
    const boss = items.find((it) => it.word === 'BOSS');
    const nothing = !job && items.length === 1 && items[0].kind === 'default';
    if (!boss && !nothing) notes.push('No BOSS, so your AI has to write the test first.');
    if (boss && !boss.test && !boss.off) notes.push('BOSS with no test, so your AI has to write one first.');
    if (!job && (items[0] || {}).kind !== 'default') notes.push('No idea given, so your AI will ask what you are cooking.');

    const line = items.map((it) => write(it, !job)).concat(megaAll ? ['MEGA'] : []).join(' ') + (job ? ': ' + job : '');
    const result = { line, job, items, megaAll, vibes, notes, typed };
    result.heard = answer(result);
    result.prompt = orders(result);
    return result;
  }

  function write(it, alone) {
    const arg = it.test ? ` "${it.test.replace(/"/g, "'")}"`
      : it.x ? (!alone && /^\p{L}[\p{L}\p{N} '-]*$/u.test(it.x) && !tokenize(it.x, {}).some((t) => t.hit || NOT.has(t.plain) || t.n !== undefined) ? ' ' + it.x.toLowerCase() : ` "${it.x}"`) : '';
    const n = it.n !== undefined && (it.n !== 1 || WORDS[it.word].n > 1) ? ' ' + it.n : '';
    return (it.off ? 'NO ' : '') + 'MEGA '.repeat(it.mega || 0) + it.word + n + arg;
  }

  const one = (s) => s.replace(/ies$/i, 'y').replace(/(ss|sh|ch|x)es$/i, '$1').replace(/([^s])s$/i, '$1');

  /* `Heard: ZERG 3, SWARM, COOK. Making pepper pinball.` */
  function answer(r) {
    const words = r.items.map((it) => write(it)).concat(r.megaAll ? ['MEGA everything'] : []);
    const job = r.job.replace(/^(?:(?:please|pls|yo|hey|can (?:you|u)|i want(?: you)?(?: to)?|make|build|create|cook|give)(?: me| us)?\s+)+/i, '');
    return `Heard: ${words.join(', ')}. ${job ? `Making ${job}.` : 'What are we cooking?'}`;
  }

  function say(it) {
    const w = WORDS[it.word];
    if (it.off) return w.no;
    const many = it.n > 1;
    const size = { HATCH: 'a whole other', CHICKEN: 'a big', FLY: 'a MEGA CHICKEN' }[it.word];
    let s = w.order.replace('{n}', () => it.n)
      .replace('{x}', () => `${size} ${it.x ? (many ? one(it.x) : it.x) : 'one of whatever came before this'}`)
      .replace('{test}', () => (it.test ? `"${it.test}"` : 'write one yourself before you build, and tell me what it is'));
    if (it.word === 'SWARM' && many) s = s.replace('Give each part its own agent', `Use ${it.n} agents`);
    if (many && (TAKES_X.has(it.word) || it.word === 'REITERATE')) s += ` Do that ${it.n} times.`;
    if (it.mega) s += ' Go ' + (it.mega > 1 ? 'way harder than that' : 'twice as hard') + ' on this one.';
    return s;
  }

  function orders(r) {
    const steps = r.items.filter((it) => !MOODS.has(it.word) && it.word !== 'BOSS' && !it.off);
    const moods = r.items.filter((it) => MOODS.has(it.word) || it.off);
    const boss = r.items.find((it) => it.word === 'BOSS');
    const out = ['JALAPEÑOSCRIPT ORDERS', '', 'The job: ' + (r.job || 'not said yet. Ask me one thing, "What are we cooking?", then start.')];
    if (moods.length || r.megaAll) {
      out.push('', 'The whole time:', ...moods.map((it) => '- ' + say(it)), ...(r.megaAll ? ['- ' + WORDS.MEGA.order] : []));
    }
    if (steps.length) out.push('', 'In this order:', ...steps.map((it, k) => `${k + 1}. ${say(it)}`));
    out.push('', 'Always:');
    if (!boss) out.push('- Before you build, write one test this has to beat, and tell me what it is.');
    else if (!boss.off) out.push('- ' + say(boss));
    if (!boss || !boss.off) out.push("- If it still can't beat the test at the end, say so. Never pretend.");
    out.push('- When you are done, serve it: hand me the finished build and tell me how to open it.');
    out.push('- Ask before deleting anything or spending money, no matter what.');
    if (r.vibes.length) out.push('', 'Vibes (mood, not orders): ' + r.vibes.join(', '));
    if (r.typed.trim()) out.push('', 'What I actually typed: ' + r.typed.trim(), 'If that and the list above disagree, go with what I clearly meant.');
    return out.join('\n');
  }

  /* The one-page version for AIs. `npm run build` puts it in JALAPENOSCRIPT.md, the skill and the Modelfile. */
  function rules() {
    const row = ([, w]) => `| \`${w.use}\` | ${w.rule || w.does} | ${w.also.slice(0, 6).join(', ')} |`;
    return `# JalapeñoScript v${VERSION.replace(/\.0$/, '')}

You speak JalapeñoScript now. A line of these words is a program. Run it left to right on the idea after the colon.

    ZERG SWARM HATCH LOOP REITERATE BLITZ GOGOGO MEGA COOK: pepper pinball

## The words

| Word | What it means | Also counts |
|---|---|---|
${Object.entries(WORDS).map(row).join('\n')}

## You can't get it wrong

People will spell these badly, forget them, or make up their own. That is the point.

1. Closest word wins. Typos, slang, plain English, other languages and emoji all count.
2. Never say "invalid" and never make anyone retype it.
3. Say what you heard in one line, then start: \`Heard: ZERG 3, SWARM, COOK. Making pepper pinball.\`
4. Torn between two words? Pick the smaller one and say so.
5. A word that fits nothing is a vibe. Let it set the mood.
6. Just an idea and no words? That's COOK.
7. No idea? Ask one thing: "What are we cooking?"
8. "LETS GOOO it works" is a party, not an order. If there is nothing to build, don't start building.

## Filling the gaps

- No number on ZERG or LOOP means 3. Over ${MAX} means ${MAX}, and say so.
- No x means the thing that came before it.
- MEGA with nothing after it means everything.
- NO turns a word off. \`NO SWARM\` means one thing at a time. Plain talk works too: "take your time" is \`NO BLITZ\`, "ask me first" is \`NO GOGOGO\`.
- \`NAME = words\` makes a new word: \`BOOM = BLITZ GOGOGO FLY\`.

## The part that never bends

- No BOSS? Write the test first and say what it is.
- BOSS still standing at the end? Say so. Never pretend.
- Can't run agents? Do the parts one by one.
- End of the line means serve it: hand over the finished build.
- Ask before deleting anything or spending money, even on GOGOGO.
`;
  }

  return { VERSION, WORDS, translate, rules };
});

/* node jalapeno.js "zurg swrm cok: pepper pinball" */
if (typeof require === 'function' && typeof module === 'object' && require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === '--rules') process.stdout.write(module.exports.rules());
  else if (!args.length) console.log('Say something, like:\n  node jalapeno.js "zurg swrm lup cok: pepper pinball"\n\nOr print the rules for your AI:\n  node jalapeno.js --rules');
  else {
    const r = module.exports.translate(args.join(' '));
    console.log(`Heard: ${r.line}\n${r.notes.map((n) => '  ' + n + '\n').join('')}\n${r.prompt}`);
  }
}
