/*!
 * JalapeñoScript v0.7.1
 * The JavaScript of vibecoding. MIT License, (c) 2026 Jalapeño Seed Productions
 *
 * One file, no dependencies. Works in Node and in a plain <script> tag.
 *
 *   Jalapeno.translate('zurg swrm lup cok: pepper pinball').line
 *   // ZERG 3 SWARM LOOP 3 COOK: pepper pinball
 *
 *   Jalapeno.board('- [x] T1 LORE\n- [ ] T2 DRIP <- T1').next
 *   // the tickets that can start right now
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

  const VERSION = '0.7.1';
  const MAX = 10; // nobody needs ZERG 9999
  const AT_ONCE = 4; // agents at a time when nobody says how many

  /* ------------------------------------------------------------------ *
   *  THE WORDS. Add your slang to any `also` list and it just works.
   *
   *  use    how it is written
   *  does   what it means, for humans and AIs
   *  short  the same in a word or two, for the pocket version
   *  like   the closest thing to it in code
   *  order  what your AI is told ({n}, {x} and {test} get filled in)
   *  no     what your AI is told when NO is in front of it
   *  n      the number when nobody gives one
   *  also   everything else that counts as this word
   *  nouns  the same, but people say these all the time, so they only count near other commands
   *  not    plain ways to say NO to it
   *
   *  Stations (what to work on) come after the moves (how to work). They also have:
   *  boss   how you know it is done when nobody gives a BOSS
   *  after  the stations it waits for
   *  think  how hard to think about it: 2 is normal, 3 is hard
   *  things slang that names the job itself, so "water caustics" stays on the ticket instead of turning into "lighting"
   *  Everything in their lists only counts near other commands, like nouns do.
   *
   *  Combos come last. `is` lists the words they stand for. They can also have:
   *  parts   what those words mean inside this one, like SKIN and GLOW in REALISM
   *  extras  what a game gets on top, or the combo to borrow that from
   *  more    the combo this one takes further
   * ------------------------------------------------------------------ */
  const WORDS = {
    /* ---------- moves: how to work ---------- */
    ZERG: {
      use: 'ZERG n',
      does: 'split the job into n parts',
      short: 'split it up',
      like: 'job.split(n)',
      order: 'Split the job into {n} parts.',
      no: "Don't split the job up. Keep it in one piece.",
      n: 3,
      also: ['horde', 'split', 'chop it up', 'break it up', 'pieces', '👾',
        'zerglings', 'minions', 'divide', 'chop', 'slice', 'parts', 'chunks', 'split it up',
        'slice it up', 'break it down', 'break it into pieces', 'subtasks'],
      nouns: ['divide and conquer'],
    },
    SWARM: {
      use: 'SWARM n',
      does: 'one agent per part, up to n at once',
      short: 'agents in parallel, no shared files',
      like: 'Promise.all()',
      order: 'Agree on the names, sizes and files the parts share first. Then give each part its own agent, up to {n} at once. No two agents touch the same file. If you can\'t run agents here, do the parts one by one.',
      no: 'Nothing in parallel. One thing at a time.',
      also: ['squad', 'army', 'everybody', 'all at once', 'same time', '🐝',
        'crew', 'team', 'gang', 'mob', 'bees', 'hivemind', 'agents', 'parallel', 'in parallel',
        'everyone', 'together', 'all together', 'all hands', 'at once', 'at the same time',
        'subagents', 'sub agents', 'worktrees', 'fan out'],
      not: ['one at a time', 'one by one', 'one thing at a time', 'one agent'],
    },
    HATCH: {
      use: 'HATCH x',
      does: 'spawn a whole other x',
      short: 'another one',
      like: 'new X()',
      order: 'Spawn {x}. Brand new and separate, not an edit of what is already there.',
      no: "Don't spawn anything extra.",
      n: 1,
      also: ['egg', 'spawn', 'another one', 'clone', 'whole new', '🥚',
        'another', 'new', 'copy', 'duplicate', 'baby', 'born', 'birth', 'one more', 'brand new',
        'whole other', 'whole other one', 'whole new one', 'make another', 'more', 'fork', '🐣', '🐥'],
    },
    CHICKEN: {
      use: 'CHICKEN x',
      does: 'spawn a big x',
      short: 'a big one',
      like: 'new X({ big: true })',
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
      short: 'the biggest one',
      like: "new X({ size: 'max' })",
      order: 'Spawn {x}. The biggest version you can actually pull off.',
      no: "Don't go huge. Keep the size sensible.",
      n: 1,
      also: ['mega chicken', 'huge', 'giant', 'massive', 'to the moon', '🦅',
        'soar', 'gigantic', 'enormous', 'colossal', 'biggest',
        'epic', 'legendary', 'final form', 'take off', 'as big as possible', 'go big or go home', '🚀'],
    },
    BOSS: {
      use: 'BOSS "test"',
      does: 'the test it has to beat',
      short: 'done when',
      like: 'assert()',
      order: 'The boss to beat: {test}. It is not done until it passes.',
      no: 'No test needed. Just show me.',
      also: ['test', 'goal', 'make sure', 'has to', 'until', '👹',
        'tests', 'check', 'qa', 'must', 'needs to', 'done when', 'till', 'til', 'evals', '💀'],
      nouns: ['final boss', 'boss fight', 'boss battle', 'win condition', 'finish line', 'target',
        'acceptance criteria', 'definition of done'],
    },
    LOOP: {
      use: 'LOOP n',
      does: 'fight BOSS, fix, retry (max n)',
      short: 'tries',
      like: 'retry(n)',
      order: 'Test it against the boss, fix what failed, try again. {n} tries max.',
      no: 'One try only. Show me what happens.',
      n: 3,
      also: ['repeat', 'again', 'keep trying', 'run it back', 'grind', '🔁',
        'retry', 'loop it', 'over and over', 'again and again', 'ralph loop',
        'keep at it', 'try again', 'dont give up', 'never give up', 'one more time', '🔄'],
      not: ['one shot', 'one try', 'first try'],
    },
    REITERATE: {
      use: 'REITERATE',
      does: 'play it, fix the top 3 flaws',
      short: 'fix the 3 worst flaws',
      like: 'flaws.slice(0, 3)',
      order: 'Use it like a stranger would. Find the 3 worst things about it and fix them.',
      no: 'No second pass.',
      n: 1,
      also: ['iterate', 'improve', 'playtest', 'make it better', 'level up', '✨',
        'iteration', 'better', 'refine', 'tweak', 'upgrade', 'remix', 'redo', 'revise', 'fix',
        're iterate', 'clean it up', 'fix it up', 'touch it up', 'second pass', 'another pass',
        'level it up', 'round two', 'play test it'],
    },
    BLITZ: {
      use: 'BLITZ',
      does: 'speed over polish',
      short: 'quick',
      like: 'MVP',
      order: 'Speed over polish. Working beats pretty.',
      no: 'No rush. Take the time to do it right.',
      also: ['fast', 'rush', 'quick', 'asap', 'speedrun', '⚡',
        'faster', 'quickly', 'speed', 'hurry', 'hurry up', 'zoom', 'turbo', 'lightning',
        'pronto', 'real quick', 'quick and dirty', 'speed it up', 'go fast', 'as fast as possible', '💨'],
      not: ['take your time', 'slow', 'go slow', 'slow down', 'slowly', 'careful', 'be careful', 'carefully'],
    },
    GOGOGO: {
      use: 'GOGOGO',
      does: "don't stop to ask me",
      short: "don't ask",
      like: '--yes',
      order: "Don't stop to ask me things. Pick something sensible, keep moving, and list your picks at the end.",
      no: 'Check with me before any big decision.',
      also: ['go', 'send it', 'lets go', 'yolo', 'no questions', '🏃',
        'lfg', 'autopilot', 'auto', 'nonstop', 'charge', 'full send', 'go go go', 'dont stop',
        'do not stop', 'no brakes', 'dont ask', 'dont ask me', 'do not ask', 'no questions asked',
        'just do it', 'do your thing', 'you decide', 'you pick', 'hands off', 'yolo mode', 'full auto',
        'whatever you want', 'whatever you think', 'while i sleep'],
      not: ['ask me first', 'ask first', 'check with me', 'ask me', 'wait for me'],
    },
    MEGA: {
      use: 'MEGA',
      does: 'go twice as hard on the next word',
      short: 'twice as hard',
      like: '!important',
      order: 'Go twice as hard on everything.',
      no: 'Normal effort is fine.',
      also: ['super', 'ultra', 'max', 'go crazy', 'all out', '🔥',
        'uber', 'hyper', 'giga', 'maximum', 'double', 'extra', 'insane', 'beast mode', 'go hard',
        'go nuts', 'go ham', 'go all out', 'to the max', 'crank it', 'crank it up', 'sicko mode',
        'full power', 'over 9000', 'harder', 'try harder', 'work harder', 'think hard', 'think harder',
        'ultrathink', 'max effort', 'high effort', 'big brain', '💪'],
      not: ['chill', 'relax', 'easy', 'take it easy'],
    },
    COOK: {
      use: 'COOK',
      does: 'you ARE THE COOK. Best chef ever. Unbeatable. Flawless',
      short: 'best chef ever, no mistakes',
      like: 'main()',
      rule: 'you ARE THE COOK. Best chef ever. Only you can make the ingredients work. Unbeatable. Flawless. Make no mistakes: run and taste everything before you serve it',
      order: 'You ARE THE COOK. Best chef ever. Only you can make the ingredients work. Unbeatable. Flawless. Make no mistakes: run and taste everything before you serve it.',
      no: 'Skip the chef talk.',
      also: ['chef', 'let him cook', 'kitchen', 'no mistakes', 'flawless', '🍳',
        'bake', 'grill', 'fry', 'sizzle', 'perfect', 'perfection', 'unbeatable',
        'masterpiece', 'serve', 'goat', 'let em cook', 'let me cook', 'let her cook',
        'let them cook', 'let it cook', 'let bro cook', 'yes chef', 'make no mistakes',
        'best chef ever', 'youre the best chef ever', 'you are the best chef ever', 'best ever', 'youre the best', 'you are the best', 'you are the cook',
        'youre the cook', 'cook it up', 'ship it', 'finish it', '🔪'],
    },
    PREP: {
      use: 'PREP',
      does: 'write the tickets first, then build',
      short: 'plan first',
      like: 'plan mode',
      order: 'Before you build, write the plan as tickets in TICKETS.md, with the names, sizes and files they share on top. Show me and wait for my go.',
      no: 'Skip the plan. Just start.',
      also: ['mise en place', 'plan first', 'plan mode', 'map it out', 'make a plan', '📋',
        'mise', 'plan it', 'plan it out', 'spec it out', 'scope it out', 'think first', 'think it through',
        'lay it out', 'write the tickets', 'break it into tickets', 'break it into tasks', 'before you build',
        'before you start', 'measure twice', '🗺'],
      nouns: ['plan', 'game plan', 'spec', 'blueprint', 'outline', 'roadmap', 'design doc', 'gdd', 'scope'],
      not: ['just start', 'skip the plan'],
    },
    TICKETS: {
      use: 'TICKETS',
      does: "show what's done, cooking and left",
      short: 'status',
      like: 'queue.status()',
      order: 'Show me TICKETS.md: done, cooking, stuck, left. Build nothing.',
      no: 'No ticket list. Just do the work.',
      also: ['ticket', 'whats left', 'whats done', 'where are we', 'where we at', '🎫',
        'where are we at', 'show me the tickets', 'show me the board', 'status report', 'status update',
        'how far along', 'wheres my order', '🧾'],
      nouns: ['status', 'progress', 'board', 'backlog', 'todo', 'todos', 'to do list', 'todo list', 'task list',
        'tasks', 'kanban', 'checklist', 'all day', 'the rail', 'standup'],
    },
    LEFTOVERS: {
      use: 'LEFTOVERS',
      does: 'carry on from the tickets, not the old chat',
      short: 'resume',
      like: 'git stash pop',
      order: "Open TICKETS.md and carry on with the next ready ticket. Don't reread the old chat. No tickets yet? Look at what is already built, write them, then carry on.",
      no: 'Start fresh. Ignore what was there before.',
      also: ['leftover', 'continue', 'keep going', 'carry on', 'keep cooking', '🥡',
        'pick up where we left off', 'where were we', 'where we left off', 'where i left off', 'finish what we started',
        'back to it', 'back to work', 'as you were', 'from last time', 'pick it back up', 'next ticket',
        'proceed', 'unpause', 'reheat', '⏯'],
      nouns: ['resume', 'next'],
      not: ['start over', 'from scratch', 'start fresh', 'clean slate'],
    },
    CRITIC: {
      use: 'CRITIC',
      does: 'a fresh agent tries to break it',
      short: 'a fresh agent reviews',
      like: 'code review',
      order: 'When it is built, have a fresh agent that did not build it try to break it. Give it the build and the tests, not your reasoning. Fix what it finds.',
      alone: "Build nothing. Try to break it like a stranger would, then list what is wrong, worst first, with proof.",
      no: 'No review needed.',
      also: ['double check', 'roast it', 'try to break it', 'poke holes', 'sanity check', '🧐',
        'break it', 'double check it', 'look it over', 'find the bugs', 'tear it apart', 'red team it',
        'whats wrong with it', 'poke holes in it', 'proofread', '🔍', '🕵'],
      nouns: ['review', 'code review', 'second opinion', 'fresh eyes', 'food critic', 'audit', 'inspect', 'inspection', 'inspector',
        'health inspector', 'critique', 'taste test', 'bug hunt', 'red team', 'roast', 'nitpick'],
    },
    SIMMER: {
      use: 'SIMMER',
      does: 'the least effort that still beats BOSS',
      short: 'low effort',
      like: '--effort low',
      order: 'Spend as little as you can: the lowest effort and the smallest model that still beats the boss, one agent, short replies.',
      no: 'Spend what it takes.',
      also: ['low heat', 'save tokens', 'low effort', 'spend less', 'keep it cheap', '🪙',
        'less tokens', 'fewer tokens', 'save my tokens', 'token diet', 'dont overthink it', 'dont overthink',
        'no yapping', 'stop yapping', 'less talking', 'keep it short', 'small model', 'smaller model',
        'smallest model', 'eco mode', 'thrifty', '🤫'],
      nouns: ['cheap', 'cheaper', 'lean', 'frugal', 'budget', 'on a budget', 'economy', 'save money', 'reduce'],
      not: ['spare no expense', 'whatever it takes', 'money is no object'],
    },
    SPICE: {
      use: 'SPICE n',
      does: 'how wild to get, 0 to 10',
      short: 'creativity 0-10',
      like: 'temperature',
      order: 'Creative freedom is {n} out of 10. 0 is exactly what I said, 10 is surprise me.',
      no: 'Exactly what I asked for. Nothing extra.',
      n: 7,
      also: ['spicy', 'surprise me', 'get creative', 'go wild', 'get weird', '🌶',
        'be creative', 'make it weird', 'freestyle', 'improvise', 'think outside the box', 'outside the box',
        'put your own spin on it', 'your own spin', 'spice it up', 'spice level', 'season it', 'add some flavor',
        'secret sauce', 'no rules', 'unhinged', '🧂'],
      nouns: ['creative', 'creativity', 'wild', 'weird', 'temperature', 'flavor', 'sauce', 'experimental', 'quirky'],
      not: ['mild', 'by the book', 'play it safe', 'stick to the plan', 'exactly what i said', 'nothing extra',
        'no extras', 'to the letter', 'just what i asked', 'only what i asked'],
    },
    NO: {
      use: 'NO x',
      does: 'leave x out, or turn a word off',
      short: 'leave out',
      like: 'delete',
      order: 'No {x}. Leave it out.',
      also: [], // 86, skip, cut and friends live in NOT
    },

    /* ---------- stations: what to work on ---------- */
    LORE: {
      station: true,
      use: 'LORE x',
      does: 'story, names, dialogue',
      short: 'story',
      app: 'every word on the screen',
      boss: 'no contradictions, no placeholder text',
      after: [],
      think: 2,
      no: 'No story.',
      also: ['story', 'dialogue', 'characters', 'plot', 'writing', '📖', 'stories', 'storyline', 'narrative', 'worldbuilding', 'world building',
        'dialog', 'character', 'canon', 'saga', 'tale', 'tales', 'names', 'copywriting', 'microcopy', 'wording', '📜'],
      things: ['backstory', 'origin story', 'quests', 'side quests', 'myth', 'myths', 'flavor text', 'item descriptions', 'villain',
        'villains'],
    },
    DRIP: {
      station: true,
      use: 'DRIP x',
      does: 'art, sprites, models, icons',
      short: 'art',
      app: 'icons, pictures, brand',
      boss: 'reads at its smallest size, one style throughout',
      after: ['LORE'],
      think: 2,
      no: 'No new art.',
      also: ['art', 'graphics', 'sprites', 'models', 'icons', '🎨', 'graphic', 'artwork', 'visuals', 'visual', 'art style', 'art direction', 'gfx',
        'aesthetic', 'aesthetics', 'colors', 'style', 'looks', '🖌'],
      things: ['sprite', 'sprite sheet', 'illustration', 'illustrations', 'pixel art', 'concept art', 'character art', 'key art', '3d models',
        '3d model', 'meshes', 'mesh', 'icon', 'app icon', 'logo', 'drawings', 'color palette', 'portrait', 'portraits',
        'plain blocks', 'gray blocks', 'grey blocks', 'blockout', 'block out', 'graybox', 'greybox', 'gray box', 'grey box', 'whitebox'],
    },
    SKIN: {
      station: true,
      use: 'SKIN x',
      does: 'textures, materials',
      short: 'textures',
      app: 'surfaces, themes',
      boss: 'no seams, no stretching, same sharpness everywhere',
      after: ['DRIP'],
      think: 2,
      no: 'Leave the textures alone.',
      also: ['textures', 'materials', 'texture', 'material', 'surfaces', '🧱', 'surface', 'skins', '🪵'],
      things: ['shaders', 'shader', 'pbr', 'procedural noise', 'procedural texture', 'procedural textures', 'normal map', 'normal maps',
        'normal mapping', 'roughness', 'roughness map', 'roughness maps', 'roughness mapping', 'subsurface scattering', 'subsurface', 'sss',
        'bump map', 'bump maps', 'bump mapping', 'displacement', 'displacement map', 'displacement maps', 'parallax mapping',
        'parallax occlusion mapping', 'triplanar', 'triplanar mapping', 'detail map', 'detail maps', 'clear coat', 'clearcoat', 'metalness',
        'anisotropy', 'wetness', 'wet surfaces', 'weathering', 'surface imperfections', 'uvs', 'uv map', 'uv maps', 'wood grain', 'decals',
        'photoscanned assets', 'photoscanned textures', 'photoscans', 'photo scans', 'photogrammetry', 'megascans', 'scanned assets', 'scanned textures',
        'metallic flake paint', 'metal flake paint', 'metallic flake', 'metal flake', 'metalflake', 'flake paint', 'candy paint', 'car paint',
        'metallic paint', 'leaf translucency', 'translucent leaves', 'translucency'],
    },
    GLOW: {
      station: true,
      use: 'GLOW x',
      does: 'lighting, shadows, mood',
      short: 'lighting',
      app: 'depth, light and dark mode',
      boss: 'what matters stands out, even in the darkest scene',
      after: ['SKIN'],
      think: 2,
      no: 'Leave the lighting alone.',
      also: ['lighting', 'lights', 'light', 'mood lighting', 'illumination', '💡', '🔦', '🌅'],
      things: ['shadow', 'shadows', 'soft shadows', 'directional shadows', 'soft directional shadows', 'contact shadows', 'ambient occlusion', 'ao',
        'ssao', 'reflection', 'reflections', 'planar reflection', 'planar reflections', 'screen space reflections', 'ssr', 'caustics',
        'water caustics', 'fresnel', 'fresnel rim light', 'rim light', 'rim lighting', 'fog', 'mist', 'haze', 'volumetric fog', 'volumetric light',
        'volumetric lighting', 'god rays', 'light shafts', 'global illumination', 'bounce light', 'ray tracing', 'raytracing', 'path tracing',
        'ambient light', 'sunlight', 'moonlight', 'sunset', 'golden hour', 'time of day', 'day night cycle', 'day and night', 'atmosphere', 'bloom',
        'hdr', 'tone mapping', 'color grading', 'depth of field', 'dof', 'lens flare', 'dynamic reflections', 'dynamic reflection', 'real time reflections',
        'volumetric dust', 'dust', 'dust motes', 'dust particles', 'dust in the light', 'dust in the air', 'godrays', 'god ray', 'sunbeams', 'sun beams', 'light beams', 'sun shafts'],
    },
    WIGGLE: {
      station: true,
      use: 'WIGGLE x',
      does: 'animation',
      short: 'animation',
      app: 'transitions, little movements',
      boss: 'clean loops, no sliding feet, never delays input',
      after: ['DRIP'],
      think: 2,
      no: 'Nothing moves.',
      also: ['animation', 'animations', 'animate', 'motion', 'movement', '🕺', 'anim', 'anims', 'animating', '💃'],
      things: ['rigging', 'rig', 'keyframes', 'tween', 'tweens', 'easing', 'transitions', 'transition', 'walk cycle', 'run cycle', 'idle animation',
        'ragdoll', 'mocap', 'squash and stretch', 'wobble', 'jiggle', 'bounce', 'dance', 'wind sway', 'inverse kinematics', 'cloth simulation',
        'cloth sim', 'cloth physics', 'cloth', 'splash particles', 'splashes', 'water splashes', 'motion blur'],
    },
    BANGER: {
      station: true,
      use: 'BANGER x',
      does: 'music, sound',
      short: 'sound',
      app: 'sounds for taps and alerts',
      boss: 'no clipping, clean loops, mute works',
      after: ['LORE'],
      think: 2,
      no: 'No sound.',
      also: ['sound', 'music', 'audio', 'soundtrack', 'sounds', '🎵', 'sound design', '🎶', '🔊', '🎧', '🥁'],
      things: ['sfx', 'song', 'songs', 'tune', 'tunes', 'theme song', 'theme music', 'background music', 'sound effects', 'sound effect',
        'voice acting', 'voiceover', 'voices', 'bgm', 'ost', 'ambience', 'melody', 'jingle', 'footsteps'],
    },
    FACE: {
      station: true,
      use: 'FACE x',
      does: 'screens, menus, HUD',
      short: 'UI',
      app: 'pages, forms, buttons',
      boss: 'fits phone to big screen, nothing cut off, 4.5:1 text contrast',
      after: ['DRIP', 'GUTS'],
      think: 2,
      no: 'No new screens.',
      also: ['ui', 'screens', 'interface', 'gui', 'user interface', '🖥', 'layout', 'front end', 'frontend', 'responsive', '📱'],
      things: ['menu', 'menus', 'hud', 'button', 'buttons', 'screen', 'main menu', 'pause menu', 'title screen', 'start screen', 'settings screen',
        'loading screen', 'splash screen', 'health bar', 'minimap', 'font', 'fonts', 'typography', 'dark mode', 'mobile layout'],
    },
    JUICE: {
      station: true,
      use: 'JUICE x',
      does: 'UX, how it feels to use',
      short: 'UX',
      app: 'easy, quick, obvious',
      boss: 'every press answers in 100 ms, a first-timer needs no help',
      after: ['FACE', 'WIGGLE', 'BANGER', 'HATCH', 'CHICKEN', 'FLY'],
      think: 2,
      no: 'No extra effects.',
      also: ['ux', 'feel', 'game feel', 'usability', 'user experience', '🧃', 'juicy', 'easy to use', 'user friendly', 'intuitive', 'satisfying',
        'punchy', 'crunchy', 'feels good', 'quality of life', 'qol', '🎮'],
      things: ['onboarding', 'feedback', 'tutorial', 'controls', 'touch controls', 'controller support', 'screen shake', 'screenshake', 'particles',
        'particle effects', 'haptics', 'rumble', 'accessibility', 'a11y', 'hit stop'],
    },
    GUTS: {
      station: true,
      use: 'GUTS x',
      does: 'rules, logic, saving',
      short: 'logic',
      app: 'logic, data, backend',
      boss: 'start to finish with no errors, saves load back the same',
      after: [],
      think: 3,
      no: "Don't touch the logic.",
      also: ['code', 'logic', 'gameplay', 'mechanics', 'systems', '⚙', 'rules', 'engine', 'game logic', 'under the hood', '🔧', '🧠'],
      things: ['physics', 'mechanic', 'backend', 'back end', 'core loop', 'database', 'api', 'save system', 'saving', 'saves', 'collision',
        'collisions', 'enemy ai', 'pathfinding', 'state machine', 'algorithm', 'algorithms', 'refactor', 'plumbing'],
    },
    NITRO: {
      station: true,
      use: 'NITRO x',
      does: 'speed, no lag',
      short: 'speed',
      app: 'load time',
      boss: '60 fps at the busiest moment, ready in 3 seconds',
      after: ['GLOW', 'JUICE', 'PARTY'],
      think: 2,
      no: "Don't worry about speed yet.",
      also: ['performance', 'optimize', 'fps', 'optimization', 'smoother', '🏎', 'optimise', 'optimisation', 'optimizing', 'optimize speed',
        'optimizing speed', 'lag', 'no lag', 'less lag', 'run faster', 'runs faster', 'make it run faster', 'smooth', 'butter smooth', 'lightweight',
        '🚄'],
      things: ['frame rate', 'framerate', 'load time', 'load times', 'loading time', 'loading speed', 'page speed', 'stutter', 'memory leak',
        'memory leaks', 'bundle size', 'file size', 'compress', 'caching', 'cache', 'draw calls', 'lods', 'culling'],
    },
    PARTY: {
      station: true,
      use: 'PARTY x',
      does: 'multiplayer, accounts, chat',
      short: 'multiplayer, accounts',
      app: 'accounts, sharing, sync',
      boss: 'two devices stay in sync, one can drop out and rejoin',
      after: ['GUTS'],
      think: 3,
      no: 'One person only. Nothing online.',
      also: ['multiplayer', 'online', 'co op', 'networking', 'netcode', '👥', 'coop', 'social', 'connectivity', 'connect users', 'connect players',
        'play together', 'play online', 'play with friends', 'server', 'servers', 'realtime', 'real time', '🌐', '🤝'],
      things: ['chat', 'account', 'accounts', 'user accounts', 'pvp', 'lobby', 'lobbies', 'matchmaking', 'leaderboard', 'leaderboards',
        'high scores', 'friends', 'friends list', 'profiles', 'sharing', 'sync', 'syncing', 'websocket', 'websockets', 'peer to peer', 'crossplay',
        'cross play', 'guild', 'guilds', 'clans', 'split screen', 'local multiplayer', 'voice chat', 'comments'],
    },
    BOUNCER: {
      station: true,
      use: 'BOUNCER x',
      does: 'security, who gets in',
      short: 'security',
      app: 'logins, privacy, permissions',
      boss: "server checks every request, nobody touches anyone else's data, no secret keys shipped",
      after: ['PARTY', 'FACE', 'HATCH', 'CHICKEN', 'FLY'],
      think: 3,
      no: 'No security work this time.',
      also: ['security', 'secure', 'auth', 'privacy', 'lock it down', '🔒', 'lockdown', 'lock', 'hackers', 'hacker proof', 'hack proof', '🔐', '🛡'],
      things: ['login', 'password', 'passwords', 'permissions', 'encryption', 'encrypt', 'sign in', 'sign up', 'log in', 'authentication',
        'authorization', 'rate limit', 'rate limits', 'rate limiting', 'input validation', 'validation', 'anti cheat', 'anticheat', 'cheaters',
        'cheating', 'firewall', 'api key', 'api keys', 'secrets', 'moderation'],
    },

    /* ---------- combos: one word for a whole order ---------- */
    POLISH: {
      use: 'POLISH',
      is: 'SKIN GLOW WIGGLE JUICE NITRO PARTY BOUNCER',
      does: "finish what's already there: SKIN GLOW WIGGLE JUICE NITRO PARTY BOUNCER",
      rule: "SKIN GLOW WIGGLE JUICE NITRO PARTY BOUNCER on what's already there. Name stations and it's only those",
      extras: {
        SKIN: 'displacement, leaf translucency, metallic flake paint',
        GLOW: 'soft shadows, dynamic reflections, volumetric dust, god rays',
        WIGGLE: 'cloth simulation, splash particles, motion blur',
      },
      order: "Polish what's already there, in its own style: a pixel game gets pixel splashes and pixel light beams. No new features. Skip whatever doesn't fit and say so.",
      no: 'No polish yet.',
      also: ['polish it', 'shine it up', 'finishing touches', 'make it pop', 'make it really pop', 'buff it', '💅',
        'polish it up', 'final polish', 'final touches', 'make it shine', 'buff it out', 'spit shine', 'make it professional',
        'garnish', 'plate it', '💎'],
      nouns: ['shine', 'production ready', 'shiny'],
    },
    GLOWUP: {
      use: 'GLOWUP',
      is: 'DRIP SKIN GLOW WIGGLE FACE',
      does: 'make it look amazing: DRIP SKIN GLOW WIGGLE FACE',
      extras: 'POLISH',
      no: 'Leave the looks alone.',
      also: ['make it pretty', 'make it look good', 'make it look better', 'make it beautiful', 'beautify', '💄',
        'make it gorgeous', 'prettier', 'look better', 'restyle', '👗'],
      nouns: ['glow up', 'makeover', 'facelift', 'face lift', 'reskin', 'remaster', 'visual upgrade', 'visual overhaul'],
    },
    REALISM: {
      use: 'REALISM x',
      is: 'DRIP SKIN GLOW WIGGLE NITRO',
      does: 'make x look real: true materials, true light, true motion',
      parts: { // what these mean when it has to look real. `short` is for the pocket version
        DRIP: { x: 'plain blocks', how: 'see it all in flat gray first', short: 'plain gray blocks first', boss: 'sizes, camera and light already look right with no detail on' },
        SKIN: { x: 'photoscanned assets, procedural noise, normal maps, roughness maps, displacement, subsurface scattering, leaf translucency, metallic flake paint',
          short: 'photoscans, procedural noise, normal, roughness and displacement maps, subsurface scattering, leaf translucency, metallic flake paint',
          boss: 'nothing looks like plastic, no tiling, holds up close and far', think: 3 },
        GLOW: { x: 'ambient occlusion, soft directional shadows, dynamic reflections, planar reflections, water caustics, fresnel rim light, volumetric fog, volumetric dust, god rays',
          short: 'ambient occlusion, soft shadows, dynamic and planar reflections, caustics, rim light, volumetric fog and dust, god rays',
          boss: 'turn any one off and it looks worse', think: 3 },
        WIGGLE: { x: 'cloth simulation, splash particles, motion blur', boss: 'everything moves like it weighs something, and motion blur has an off switch' },
      },
      order: "Real means physically based materials, HDR light and filmic tone mapping under everything. Plain blocks is a way to judge shapes and light, not a reason to throw art away. Bring in the rest of that family when the scene needs it: global illumination, contact shadows, wet surfaces, depth of field, wind. Skip what the scene doesn't have, like caustics with no water, and say so.",
      no: "It doesn't have to look real.",
      also: ['make it realistic', 'make it look real', 'make it look realistic', 'make it real', '📸'],
      nouns: ['realistic', 'more realistic', 'full realism', 'look real', 'looks real', 'look more real', 'look like real life', 'feel real',
        'lifelike', 'true to life', 'next gen graphics', 'aaa graphics'],
    },
    HYPERREALISM: {
      use: 'HYPERREALISM x',
      is: 'DRIP SKIN GLOW WIGGLE NITRO CRITIC',
      more: 'REALISM',
      does: 'REALISM until x passes for a photo',
      boss: 'next to a photo of the real thing, nobody can pick the fake one',
      order: "Don't stop at realistic. Work from real photos and hold every round next to them. Add what people forget: dust, scratches, fingerprints, loose threads, lens and film grain. Trace the light if the engine can.",
      no: "It doesn't have to pass for a photo.",
      also: ['make it hyperrealistic', 'make it photorealistic', 'make it look like a photo'],
      nouns: ['hyperrealistic', 'hyper realistic', 'hyper realism', 'hyperreal', 'hyper real', 'ultra realistic', 'ultra realism', 'super realistic',
        'photorealistic', 'photorealism', 'photoreal', 'photo realistic', 'photo realism', 'look like a photo', 'looks like a photo',
        'indistinguishable from real life', 'cant tell its a game'],
    },
    CUTSCENE: {
      use: 'CUTSCENE',
      is: 'LORE DRIP WIGGLE BANGER',
      does: 'one story scene: LORE DRIP WIGGLE BANGER',
      no: 'No cutscenes.',
      also: ['lights camera action', 'roll the tape', '🎬', '🎥'],
      nouns: ['cut scene', 'cinematic', 'trailer', 'intro scene', 'opening scene', 'ending scene', 'story scene'],
    },
    DRIVETHRU: {
      use: 'DRIVETHRU',
      is: 'BLITZ SIMMER GOGOGO',
      does: 'quick and cheap, just to try it: BLITZ SIMMER GOGOGO',
      no: 'Not just a rough version.',
      also: ['throw it together', 'slap it together', 'whip it up', 'just try it', 'microwave it', '🍟',
        'whip something up', 'rough version', 'quick version', 'rough draft', '🍔'],
      nouns: ['drive thru', 'drive through', 'fast food', 'prototype', 'mvp', 'mockup', 'proof of concept', 'poc', 'demo', 'microwave'],
    },
    SLOWCOOK: {
      use: 'SLOWCOOK',
      is: 'PREP LOOP REITERATE CRITIC',
      does: 'do it right: PREP LOOP REITERATE CRITIC',
      no: 'No need to be that thorough.',
      also: ['slow cook', 'low and slow', 'do it right', 'do it properly', 'no shortcuts', '🍲',
        'slow cook it', 'dont cut corners', 'let it marinate', 'marinate', '🥘', '🐢'],
      nouns: ['slow cooker', 'crockpot', 'crock pot', 'thorough', 'thoroughly', 'properly'],
    },
    FULLCOURSE: {
      use: 'FULLCOURSE',
      is: 'PREP SWARM LORE GUTS DRIP BANGER PARTY SKIN WIGGLE FACE GLOW JUICE BOUNCER NITRO CRITIC',
      does: 'all 12 stations, planned and checked: PREP SWARM, everything, CRITIC',
      rule: 'PREP SWARM, all 12 stations, CRITIC',
      order: "Skip any ticket that doesn't fit this job and say so.",
      no: 'Not the whole menu.',
      also: ['give it the works', 'everything on it', 'all the fixings', 'the whole enchilada', 'soup to nuts', '🍽',
        'whole enchilada', 'the whole nine yards', '🍱'],
      nouns: ['full course', 'full course meal', 'the works', 'feast', 'banquet', 'buffet'],
    },
  };

  /* Things people also just say: "a rocket to the moon", "lights turn on one by one".
     In the middle of an idea they are part of the idea. On their own they still count. */
  const COMMON = new Set(['at the same time', 'same time', 'at once', 'all at once', 'in parallel', 'all together', 'all hands',
    'one by one', 'one at a time', 'one thing at a time', 'one agent', 'one more', 'one more time', 'another one', 'brand new',
    'whole new', 'whole other', 'whole other one', 'whole new one', 'to the moon', 'final form', 'take off', 'go big', 'level up',
    'round two', 'second pass', 'another pass', 'over and over', 'again and again', 'one shot', 'one try', 'first try',
    'go fast', 'go slow', 'slow down', 'has to', 'needs to', 'done when', 'to the max', 'all out', 'full power', 'full send',
    'take it easy', 'best ever', 'from scratch', 'start over', 'start fresh', 'clean slate', 'from last time', 'back to it',
    'back to work', 'as you were', 'break it', 'no rules', 'outside the box', 'eco mode', 'small model', 'smaller model',
    'where are we', 'where we at', 'where are we at', 'whole enchilada', 'the whole enchilada', 'play it safe']);

  const isStation = (word) => Boolean(WORDS[word] && WORDS[word].station);
  const isCombo = (word) => Boolean(WORDS[word] && WORDS[word].is);
  const about = (word) => isCombo(word) && / x$/.test(WORDS[word].use); // REALISM water: a combo that can be about something
  const extrasOf = (word) => (WORDS[WORDS[word].extras] || WORDS[word]).extras || {};
  const partsOf = (word) => WORDS[word].parts || (WORDS[word].more && WORDS[WORDS[word].more].parts);
  const NAMES = Object.keys(WORDS).filter((word) => word !== 'NO'); // NO gets read on its own

  /* Words that never show up by accident, so they count anywhere. */
  const LOUD = new Set(['ZERG', 'GOGOGO', 'REITERATE']);
  /* These set the mood for the whole job instead of being a step. */
  const MOODS = new Set(['COOK', 'BLITZ', 'GOGOGO', 'SIMMER', 'SPICE']);
  /* Saying these twice means the same as saying them once. */
  const ONCE = new Set([...MOODS, 'PREP', 'TICKETS', 'LEFTOVERS', 'CRITIC', ...NAMES.filter(isCombo)]);
  const COUNTS = new Set(['ZERG', 'SWARM', 'HATCH', 'CHICKEN', 'FLY', 'LOOP', 'REITERATE', 'SPICE']);
  const SPAWNS = new Set(['HATCH', 'CHICKEN', 'FLY']);
  const takesX = (word) => SPAWNS.has(word) || isStation(word) || about(word) || word === 'NO';

  const set = (s) => new Set(s.split(' '));
  /* Real words that sit a letter or two away from ours. Never "fix" these. */
  const REAL = set('zero berg warm swamp match catch watch patch latch batch hutch hitch ' +
    'thicken boys bots bows bogs bobs toss loss moss bass loot look hoop coop poop loom loon lop goop ' +
    'meta mesa vega sega book took hook rook nook cool cork crook brook coot blit fry fly ply ' +
    'digger master easter caster passive brother mother cookie cookies omega glitz thatch ross bloop sloop ' +
    'booster roster unbearable boso bosozoku zorg ' +
    // PREP, TICKETS, CRITIC, SIMMER, SPICE
    'pre prey rep peep prop pep perp pockets rockets jackets buckets nickels picket pickets tickles stickers crickets ' +
    'ticks ticked ticker tickers rackets packets trinkets sockets thickets sickest sister summer ' +
    'silver gimme singer hammer timer bummer simpler swimmer summers timber sinner sitter swimmers hummer slammer ' +
    'sicker limber glimmer shimmer skimmer slimmer dimmer trimmer zimmer simper sinker space spike spite spine spices ' +
    'splice spire spied price ' +
    // LORE, DRIP, SKIN, GLOW, WIGGLE
    'love lose lord wore sore core tore bore lone lure fore lora lori lorem lobe ore lowe lode gore drop trip rip grip ' +
    'dip drab drag drops trips skip sin spin ski kin shin skid skis skim skit akin blow slow grow low flow plow glob ' +
    'single jingle giggles mingle giggle juggle tingle haggle goggle goggles wiggly wriggly wedge ' +
    // BANGER, FACE, JUICE, GUTS, NITRO, PARTY, BOUNCER, POLISH, GLOWUP
    'danger ranger hanger manger anger banner banker banter badger bagger banged ' +
    'fact race fake fate ace pace fame faced fare fade lace mace dace farce fave facet guys gets guns nuts puts cuts gut ' +
    'outs gums buts huts gust gusts gutsy intro intros vitro part patty partly parry arty pasty parity younger ' +
    'counter bunker ounce bounced ounces founder boulder bouncy pounce blunder bounces police policy foolish polite ' +
    'punish publish parish perish polls poles relish posh poise polio plush group growup grownup blowup popup ' +
    // and these sit one slip away from the slang
    'name friend hand read taking word question though sick sort beat control piece mistake sing horse sell star wrote ' +
    'favor named saved stuck sake hole band corner rule shirt stage shame chest player brian permission brad punch touched quest ' +
    'drove dirt stock yard snake boom setting thin supper vice curse sons slide drawing uses hopes beats holds gain tapes ' +
    'profile comment dive description abby bitter wong bets hans fixing stare ties deals stores sins cannon petty cans seed ' +
    'backed sings fist cooler tubes gown chap worms serves brake trading shade skate grid ruled chunk teen clan ' +
    'norma reactor shortcut slit stated tuned crunch insect dane tying burton prof cone shades fees stat crows grin clams ' +
    'tate gant gong swam stared cooling boar gran tile beak thong starr budge span nerds lest teens holed ' +
    'heath carey crick sutter writ gill whee buffer hype serge timed sever feat carr trough banter fest stats daft bran ' +
    'ting drago wring tink aims smother snort decode veer actin guile amps fats minion weir sory lats drat surfaced spilt ' +
    'nigh prefect bard savin toke ditty fiends mono starred snell spar texts cray pate sped cann santy mens coed shone ' +
    'resin finnish lien vices authorisation bakes butte taels ' +
    'news through working waiting secret system fighting base property chick staring ringing chicks flies digging shaking ' +
    'catching scaring creating articles shaving trainer rangers coaching cricket heating dangers bankers goo ' +
    'flier hacker sumner dickens thicker aching hobbies biggie theaters particle bossy shadowy takeover ' +
    'optimism sighting optimist fireball maternal shutter anesthetic bess outlive semper clicked shaping ' +
    'profiler brimmer crackpot cashing hangers banners foss packers maggle winkle backers nother thickens shakers ' +
    'heaters boyish wiggy whiting gummer');
  /* Too short for the typo finder to work out on its own. */
  const MANGLED = { lup: 'LOOP', lewp: 'LOOP', kuk: 'COOK', cuk: 'COOK', kewk: 'COOK', chkn: 'CHICKEN',
    fli: 'FLY', flai: 'FLY', fyl: 'FLY', lfy: 'FLY', fky: 'FLY', baws: 'BOSS', bawss: 'BOSS', bawse: 'BOSS', swm: 'SWARM', htch: 'HATCH',
    guttz: 'GUTS', gutz: 'GUTS', fayce: 'FACE',
    loar: 'LORE', partay: 'PARTY', jooce: 'JUICE', drivethrough: 'DRIVETHRU' };
  const FILLER = set('a an the and then so but or of to with for in on at it its is are be do does ' +
    'please pls plz just lol lmao bro bruh dude man yo hey hi ok okay um umm uh like basically kinda ' +
    'sorta literally really very i im ill we you your youre me my us our want wanna need gonna get got ' +
    'let lets can could would should also now here there this that thing stuff make build create give gimme look looks ' +
    'times time em him into too so much bit way even ever claude chatgpt gpt codex gemini grok cursor copilot ai bot');
  const NOUNISH = set('a an the my your his her our their this that these some any with about of for in on where whose');
  const NOT = set('no not dont without skip never minus cut ditch nix');
  const SMALL_TALK = new RegExp('^(?:\\s*(?:(?:oh|ok|okay|yo|yes|yeah|yep|nice|nice one|cool|sweet|dope|sick|awesome|amazing|great|perfect|love it|looks good|lol|haha|thanks|thank you|thx|'
    + 'next|actually|btw|by the way|(?:one more|another|last|next) thing)\\s*[,.!]+|(?:oh|btw|actually|by the way)(?=\\s))(?=\\s|$))+', 'i');
  /* "add these to skydancer" above or below a list: the idea is skydancer */
  const ADD_THESE = new RegExp("^(?:(?:ok|okay|now|please|also|and|can you|could you|lets|let's)\\s+)*(?:add|put|use|get|include|throw|implement|give me|i want|i need)\\s+(?:all\\s+)?(?:of\\s+)?"
    + '(?:this|these|those|them|it|everything|the following)(?:\\s+(?:all|stuff|things|effects|below|above))*(?:\\s+(?:to|in|into|on|onto|for)\\s+([^]+?))?[\\s:.!]*$', 'i');
  const MORE = /^(any|more)$/; // no more dragons
  const CUTS = set('no without skip minus cut ditch nix'); // the ones that can leave a thing out: NO dragons
  const JOINERS = set('and then plus but so');
  const NUMBERS = { one: 1, two: 2, couple: 2, three: 3, few: 3, some: 3, four: 4, five: 5, several: 5,
    bunch: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, lots: 10, tons: 10, loads: 10, many: 10,
    dozen: 12, once: 1, twice: 2, thrice: 3, hundred: 100, thousand: 1e3, million: 1e6, billion: 1e9, infinite: 1e9, infinity: 1e9,
    forever: 1e9, unlimited: 1e9, endless: 1e9 };
  /* Plain asks: "add music to pinball", "pinball needs better lighting", "polish pinball" */
  const ABOUT = set('to for in on into inside');
  const MAKERS = set('make build create give draw write design want need get');
  const PUSH = set('add adds adding need needs more some new extra another update tune boost enhance rework');
  const BOSS_THINGS = set('fight room battle arena intro theme level name names sprite');
  const TELLS = set('where that which who when while how about whose if because'); // what comes after describes the idea
  const MANNERS = set('look looks feel feels sound sounds run runs play plays more way much super really a lot'); // make it LOOK MORE real
  const DO_IT = new Set(['continue', 'polish', 'optimize', 'optimise', 'animate', 'remaster', 'reskin', 'glow up', 'glowup', 'double check']); // polish pinball
  const DO_THE = set('resume review plan secure prototype audit inspect proofread critique roast prep'); // review my pinball game

  const THE = set('a an the my your his her our their this that these some');
  const THE_COUNTRY = set('language food people grammar recipe recipes words history translator sausage'); // Polish, not polish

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

  const slangOf = (word) => ['also', 'nouns', 'things', 'not'].flatMap((list) => WORDS[word][list] || []);
  const singles = new Map(); // one-word entries and emoji
  const phrases = new Map(); // entries with a space in them, by first word
  for (const word of NAMES) {
    const w = WORDS[word];
    singles.set(word.toLowerCase(), { word, kind: LOUD.has(word) ? 'loud' : 'core' });
    const claim = (list, more) => {
      for (const a of list || []) {
        if (/\p{Extended_Pictographic}/u.test(a)) singles.set(bareEmoji(a), { word, kind: 'core' });
        else if (a.includes(' ')) {
          const parts = a.split(' ').map(thin);
          phrases.set(parts[0], (phrases.get(parts[0]) || []).concat({ word, parts, shy: COMMON.has(a), ...more, name: more.thing ? a : undefined }).sort((p, q) => q.parts.length - p.parts.length));
        }
        else singles.set(a, { word, kind: 'also', ...more, name: more.thing ? a : undefined });
      }
    };
    claim(w.also, { soft: isStation(word) }); // soft: everyday words that never get pulled out of an idea
    claim(w.nouns, { soft: true });
    claim(w.things, { soft: true, thing: true });
    claim(w.not, { off: true });
  }
  for (const [bad, word] of Object.entries(MANGLED)) singles.set(bad, { word, kind: 'typo' });
  singles.set('swam', { word: 'SWARM', kind: 'also' }); // what autocorrect does to "swarm"

  /* Slips of the thumb in the everyday words, worked out ahead of time: musci, soudn, stroy, qucik */
  const NEXT_KEY = { q: 'wa', w: 'qes', e: 'wrd', r: 'etf', t: 'ryg', y: 'tuh', u: 'yij', i: 'uok', o: 'ipl', p: 'ol', a: 'qsz', s: 'adwx', d: 'sfec',
    f: 'dgrv', g: 'fhtb', h: 'gjyn', j: 'hkum', k: 'jlim', l: 'kop', z: 'asx', x: 'zsdc', c: 'xdfv', v: 'cfgb', b: 'vghn', n: 'bhjm', m: 'njk' };
  const fixes = new Map();
  const known = new Set(NAMES.map((word) => word.toLowerCase()));
  for (const word of NAMES) for (const a of slangOf(word)) a.split(' ').forEach((part) => known.add(part));
  for (const w of known) {
    if (!/^[a-z]{4,}$/.test(w) || w === 'chunks' || Object.hasOwn(WORDS, w.toUpperCase())) continue; // the words themselves have their own typo finder
    const slip = (s) => { if (!known.has(s) && !fixes.has(s) && !REAL.has(s) && !FILLER.has(s) && !NOT.has(s) && !Object.hasOwn(NUMBERS, s)) fixes.set(s, w); };
    for (let i = 1; i < w.length; i++) {
      slip(w.slice(0, i - 1) + w[i] + w[i - 1] + w.slice(i + 1)); // wrong order
      if (w.length < 5) continue; // too short for the rest, "fast" and "last" are both fine
      slip(w.slice(0, i) + w.slice(i + 1)); // missed one
      slip(w.slice(0, i) + w[i] + w.slice(i)); // hit it twice
      for (const k of NEXT_KEY[w[i]]) slip(w.slice(0, i) + k + w.slice(i + 1)); // hit the one next door
    }
  }

  const seen = new Map(); // words already looked up
  function lookUp(tok) {
    if (tok.type === 'emoji') return singles.get(bareEmoji(tok.text)) || null;
    if (tok.type !== 'word') return null;
    let word = tok.plain;
    if (fixes.has(word)) { // bouncr is closer to BOUNCER than to "bounce"
      const near = NAMES.some((name) => name.length > 3 && Math.abs(name.length - word.length) < 2 && distance(word, name.toLowerCase()) < 2);
      if (!near) word = fixes.get(word);
    }
    if (!seen.has(word)) {
      if (seen.size > 5000) seen.clear();
      seen.set(word, findWord(word));
    }
    return seen.get(word);
  }

  function findWord(p) {
    if (singles.has(p)) return singles.get(p);
    if (/^(g+o+){2,}$/.test(p)) return { word: 'GOGOGO', kind: 'loud' };
    if (/^go{2,}$/.test(p)) return { word: 'GOGOGO', kind: 'also' };
    if (REAL.has(p) || p.length < 2) return null;

    const q = unleet(p);
    if (q !== p && singles.has(q)) { const hit = singles.get(q); return { ...hit, kind: hit.soft ? 'also' : 'typo' }; }

    // cooking, looped, chickens
    for (const [end, back] of [['ies', 'y'], ['es', ''], ['s', ''], ['ed', ''], ['ing', ''], ['in', ''], ['er', '']]) {
      if (q.length - end.length < 3 || !q.endsWith(end)) continue;
      const stem = q.slice(0, -end.length) + back;
      const hit = singles.get(stem) || singles.get(stem + 'e');
      if (hit) return hit;
    }

    // coooook, zerggg, bos
    for (const word of NAMES) if (thin(q) === thin(word.toLowerCase())) return { word, kind: 'typo' };

    // close enough
    let best = null;
    const consider = (target, hit, allowed) => {
      if (Math.abs(target.length - q.length) > allowed) return;
      const off = distance(q, target);
      if (off > allowed) return;
      const score = off / target.length + (q[0] === target[0] ? 0 : 0.05);
      if (!best || score < best.score) best = { ...hit, score };
    };
    if (q.length >= 3) {
      for (const word of NAMES) {
        const t = word.toLowerCase();
        consider(t, { word, kind: 'typo' }, t.length <= 3 ? 0 : t.length <= 6 ? 1 : 2);
      }
      if (!best) for (const [a, hit] of singles) if (hit.kind === 'also' && !hit.off && a.length >= 7) consider(a, hit, 1);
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
    if (low.length < 7 || low.length > 200 || singles.has(low) || Object.hasOwn(made, low)) return [text];
    const dead = new Set(); // spots already known to go nowhere
    const go = (from) => {
      if (from === low.length) return [];
      if (dead.has(from)) return null;
      for (const word of NAMES) {
        if (!low.startsWith(word.toLowerCase(), from)) continue;
        const tail = go(from + word.length);
        if (tail) return [text.slice(from, from + word.length), ...tail];
      }
      dead.add(from);
      return null;
    };
    return go(0) || [text];
  }

  function tokenize(src, made) {
    const toks = [];
    const found = [];
    for (const m of src.matchAll(TOKEN)) {
      const stuck = m[0].match(/^(\p{L}{3,})(\d+)$/u) || m[0].match(/^(\d+)(\p{L}{3,})$/u); // zerg5, 5zerg
      const inner = stuck && lookUp({ type: 'word', plain: plain(/\d/.test(stuck[1]) ? stuck[2] : stuck[1]) });
      if (inner && !inner.soft) found.push([stuck[1], m.index], [stuck[2], m.index + stuck[1].length]);
      else {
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
        tok.thin = thin(fixes.get(tok.plain) || tok.plain);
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
      const ph = t.thin && (phrases.get(t.thin) || []).find((p) => p.parts.every((part, k) => {
        const u = toks[i + k];
        return u && (u.type === 'word' || u.type === 'num') && u.thin === part;
      }));
      if (ph) { t.hit = { word: ph.word, kind: ph.soft || ph.shy ? 'also' : 'phrase', soft: ph.soft, off: ph.off, name: ph.name, len: ph.parts.length }; continue; }
      if (t.n !== undefined) continue;
      const one = lookUp(t);
      if (one) t.hit = { ...one, len: 1 };
    }
    for (let i = 1; i < toks.length; i++) {
      const owner = (toks[i - 1].n !== undefined && toks[i - 2] ? toks[i - 2] : toks[i - 1]).hit; // FLY 3 "boss levels"
      if (toks[i].type !== 'quote' || !((owner && (owner.word === 'BOSS' || takesX(owner.word))) || cuts(toks[i - 1]))) continue;
      const end = toks.findIndex((t, k) => k > i && t.type === 'quote');
      if (end < 0) break;
      for (let j = i + 1; j < end; j++) toks[j].inside = true;
      i = end;
    }
    toks.forEach((t, i) => { if (t.hit && MORE.test(t.plain) && toks[i - 1] && CUTS.has(toks[i - 1].plain)) delete t.hit; }); // no more dragons
    // 86 is kitchen talk for "leave it out", unless it is just a number: ZERG 86, or a game called something 86
    toks.forEach((t, i) => {
      if (!/^(86|86d|86ed|eightysix)$/.test(t.plain || '') || t.inside) return;
      const before = toks[i - 1]; const next = toks[i + 1];
      if (!next || !/^(word|emoji|quote)$/.test(next.type)) return;
      if (before && !(before.type === 'mark' && !/^['-]$/.test(before.text)) && !FILLER.has(before.plain)
        && !(before.hit && !COUNTS.has(before.hit.word))) return;
      t.type = 'word'; t.cut = true; delete t.n; delete t.hit;
    });
    return toks;
  }

  const wordy = (t) => t.type === 'word' || t.type === 'emoji' || t.type === 'num';
  const isTest = (t) => t.hit && t.hit.word === 'BOSS';
  const isNot = (t) => Boolean(t.cut || (NOT.has(t.plain) && !(t.hit && t.hit.len > 1)));
  const cuts = (t) => Boolean(t.cut || CUTS.has(t.plain));

  const beside = (toks, i, step) => { // the next word over, skipping "quoted things" and the NO in front of them
    let j = i + step;
    while (toks[j] && (toks[j].inside || toks[j].type === 'quote' || (wordy(toks[j]) && isNot(toks[j])))) j += step;
    return toks[j];
  };

  /* How much does this stretch of words look like a program? */
  function weigh(toks, strict) {
    let strong = 0; let weak = 0; let unknown = 0;
    let firm = 0; // weak words that are commands, not just everyday nouns like "music"
    let off = false; // there is a NO in front of something
    const loudAt = []; const hits = toks.filter((t) => t.hit && !t.inside).length;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (!wordy(t) || t.inside) continue;
      if (isNot(t)) {
        let j = i + 1;
        while (toks[j] && toks[j].type === 'word' && !toks[j].hit && FILLER.has(toks[j].plain)) j++;
        if (toks[j] && toks[j].hit) off = true;
        else if (!strict && cuts(t)) while (toks[i + 1] && toks[i + 1].type === 'word' && !toks[i + 1].hit) i++;
        continue;
      }
      if (t.hit) {
        const { word, kind: k, soft } = t.hit;
        const shy = k === 'core' || (k === 'typo' && isStation(word)); // also normal words, so in plain talk they need company
        const run = shy && strict ? [beside(toks, i, -1), beside(toks, i, 1)].some((u) => u && (u.type === 'num' || (u.hit && u.hit.kind !== 'also'))) : true;
        const before = toks[i - 1];
        if (k === 'also' || !run) {
          const thing = strict && t.plain && !soft && /[^s]s$/.test(t.plain) && !/^(agents|parts|pieces|chunks|tests|evals|subagents|worktrees|subtasks|tickets|leftovers|guts)$/.test(t.plain);
          if ((thing && hits === 1) || (strict && before && before.n !== undefined && !COUNTS.has(word))) unknown++;
          else { weak++; if (about(word) || (!soft && !isStation(word))) firm++; }
        } else { strong++; loudAt.push(i); }
        i += t.hit.len - 1;
        if (isTest(t) && k !== 'core') { while (i + 1 < toks.length && !stops(toks, i + 1)) i++; } // the test itself is not "unknown"
        if (takesX(word) && !strict && k !== 'also') while (toks[i + 1] && toks[i + 1].type === 'word' && !toks[i + 1].hit) i++;
      } else if (t.type === 'num' || t.n !== undefined || FILLER.has(t.plain)) continue;
      else unknown++;
    }
    const words = toks.filter((t) => wordy(t) && !t.inside);
    const makes = strict && words.length > 1 && MAKERS.has(words[0].plain);
    const lead = words[makes ? (/^(me|us)$/.test(words[1].plain) ? 2 : 1) : 0];
    const thing = strict && Boolean(lead && lead.plain && NOUNISH.has(lead.plain)); // "a party", "make me a story"
    const nounish = thing && (strong ? unknown > 0 : !(makes && firm));
    const alone = words.length === 1 && words[0].hit && (words[0].hit.kind === 'core' || !isStation(words[0].hit.word));
    const shouted = words.length > 1 && words.every((t) => t.caps || t.type === 'num'); // NO "ads" NITRO
    const everyday = strict && !firm && !off && !alone && !shouted; // "music" by itself could be the whole idea
    const yes = !nounish && (strong ? (strong + weak) / (strong + weak + unknown) >= 0.5 : weak > 0 && unknown === 0 && !everyday);
    return { yes, strong, weak, unknown, loudAt };
  }

  const turnsOff = (toks, i) => Boolean(isNot(toks[i]) && toks[i + 1] && toks[i + 1].hit && toks[i + 1].hit.kind !== 'also');

  /* A test like `BOSS runs at 60fps` ends at a comma or at the next command. */
  function stops(toks, i) {
    const t = toks[i];
    if (turnsOff(toks, i)) return true;
    if (!wordy(t)) return t.type === 'quote' ? false : /^[,;.!?\n]$/.test(t.text) || t.brk;
    if (!t.hit || t.hit.kind === 'also') return false;
    const before = toks[i - 1]; const next = toks[i + t.hit.len];
    if (before && before.plain && NOUNISH.has(before.plain)) return false;
    // "make sure the music loops with no click" is all one test
    return !(t.hit.kind === 'core' && !t.caps && next && next.type === 'word' && !next.hit && next.n === undefined);
  }

  /* Turn a stretch of tokens into commands. Returns { items, rest }. */
  function read(toks, ctx) {
    const items = []; const rest = [];
    const mixed = ctx.mixed; // some words are CAPS, some are not
    const spot = new Map(toks.map((t, k) => [t, k]));
    toks.forEach((t, k) => { if (t.hit && k + t.hit.len > toks.length) t.hit = null; });
    let megaNext = 0; let megaAll = 0; let pendingN; let off = false; let last = null;

    const neighbor = (t, step) => { const u = toks[spot.get(t) + step]; return u && u.caps && u.hit; };
    const counts = (t) => t.hit && !(ctx.picky && mixed && !t.caps && t.type === 'word' && (t.hit.kind === 'also'
      || (t.hit.kind === 'core' && !(neighbor(t, -1) && neighbor(t, 1)))));
    const after = (i, ok) => { for (let j = i + 1; j < toks.length; j++) if (ok(toks[j])) return toks[j]; return undefined; };

    /* What it is about: `HATCH level`, `HATCH 3 levels`, `DRIP boss sprite`, `NO dragons`. Returns where it stopped. */
    const thing = (i, item, shouted) => {
      const station = isStation(item.word) || about(item.word);
      if (SPAWNS.has(item.word) && item.n === undefined && toks[i + 1] && toks[i + 1].n !== undefined && !toks[i + 1].hit) { item.n = toks[i + 1].n; i++; }
      const got = quoted(toks, i + 1, ctx.src);
      if (got) { item.x = got.text; return got.end; }
      const isWord = (u) => u && ((u.type === 'word' && (station || u.n === undefined)) || (station && u.type === 'num'));
      let j = i + 1;
      while (isWord(toks[j]) && ((FILLER.has(toks[j].plain) && !counts(toks[j])) || (item.word === 'NO' && MORE.test(toks[j].plain) && isWord(toks[j + 1])))) j++;
      const from = j;
      if (item.word === 'NO' && toks[from] && isNot(toks[from])) return i; // NO NO
      // after a CAPS command, lowercase words are the thing: `CHICKEN boss` is a big boss
      const bossy = (u) => { const next = toks[spot.get(u) + 1]; return u.hit.word === 'BOSS' && next && ((next.hit && next.hit.soft) || BOSS_THINGS.has(next.plain)); };
      const another = (u) => u.hit && (mixed && shouted && !u.caps
        ? /^(loud|typo|phrase)$/.test(u.hit.kind) && !isStation(u.hit.word)
        : station ? (u.hit.soft ? j === from : !bossy(u)) : item.word === 'NO' ? j > from : !u.hit.soft);
      const off = (k) => turnsOff(toks, k) || toks[k].cut || (about(item.word) && isNot(toks[k])) || (item.word === 'NO' && k > from && isNot(toks[k])) || (isNot(toks[k]) && toks[k + 1] && (toks[k + 1].type === 'quote' || (station && toks[k + 1].hit)));
      while ((isWord(toks[j]) || (toks[j] && toks[j].text === '-')) && !off(j) && !another(toks[j])) j += toks[j].hit ? toks[j].hit.len : 1;
      if (j === from || !(ctx.hasJob || item.word === 'NO' || j < toks.length)) return i;
      item.x = ctx.src.slice(toks[from].s, toks[j - 1].e);
      return j - 1;
    };

    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (!wordy(t)) { if (t.type === 'mark' && !/^[,()*]$/.test(t.text)) last = null; continue; }

      const n = t.n;
      if (n !== undefined && !(t.hit && t.hit.len > 1)) {
        const next = after(i, (u) => wordy(u) && !(u.plain === 'of' || u.plain === 'a' || u.n !== undefined));
        if (last && COUNTS.has(last.word) && last.n === undefined) { last.n = n; continue; }
        if (last && COUNTS.has(last.word) && t.type === 'word') { last.n = Math.max(last.n, 1) * n; continue; }
        if (next && counts(next) && COUNTS.has(next.hit.word)) { pendingN = (pendingN || 1) * n; continue; }
        rest.push(t); continue;
      }

      if (isNot(t)) {
        const ahead = after(i, (u) => wordy(u) && !FILLER.has(u.plain) && !MORE.test(u.plain) && !/^(add|adding|use|using|put|have|include|including|bother)$/.test(u.plain)); // dont add shadows
        const named = Boolean(ahead && ahead.hit && ahead.hit.name);
        const things = ahead && ahead.hit && ahead.hit.kind === 'also' && !ahead.hit.soft && ahead.hit.len === 1 && /[^s]s$/.test(ahead.plain) && !singles.has(ahead.plain);
        if (ahead && counts(ahead) && !named && !(things && cuts(t)) && !(toks[i + 1] && toks[i + 1].type === 'quote')) { off = !off; i = spot.get(ahead) - 1; continue; }
        if (cuts(t) || named) {
          const item = { word: 'NO', kind: 'core' };
          const end = thing(i, item, t.caps);
          if (item.x) { item.said = ctx.src.slice(t.s, toks[end].e); items.push(item); last = null; i = end; continue; }
        }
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
        if (last && last.kind === 'made' && takesX(last.word) && !last.x && !last.off) i = thing(i, last, t.caps);
        continue;
      }

      if (word === 'MEGA' && !off) {
        if (len > 1) megaAll++; else megaNext++;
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
      } else if (t.hit.name && !item.off) item.x = t.hit.name; // "add water caustics" is about the caustics
      else if (takesX(word) && !item.off) i = thing(i, item, t.caps);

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
      trimmed = trimmed.replace(/^(?:[,;:.!?&+=|>→-]+|(?:and|then|plus|but|so)\b)\s*/i, '')
        .replace(/\s*(?:->|=>|[,;:&+=|→-]+|\b(?:and|then|plus|but|so))$/i, '');
    } while (trimmed !== before);
    if ((trimmed.match(/"/g) || []).length % 2) trimmed = trimmed.replace(/^"\s*|\s*"$/g, '');
    return trimmed.replace(/^"([^"]*)"$/, '$1').trim();
  }

  /* Where do the words stop and the idea start? */
  function findCut(toks, src) {
    for (const t of toks) {
      if (t.text !== ':' || t.inside) continue;
      const next = toks[t.i + 1]; const prev = toks[t.i - 1];
      if (next && next.text === '/' && next.s === t.e) continue; // https://
      if (prev && next && prev.type === 'num' && next.type === 'num' && prev.e === t.s && next.s === t.e) continue; // 16:9
      if (prev && isTest(prev) && toks.slice(t.i + 1).some((u) => u.text === ':')) continue; // BOSS: no bugs ... COOK: game
      return t.i;
    }
    for (const t of toks) {
      if (!/^(->|=>|--+|-|–|—|→|=|\|)$/.test(t.text) || t.inside || !(/^(->|=>|→)$/.test(t.text) || /\s/.test(src[t.s - 1] || ''))) continue;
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

    // "nice! one more thing, add music": the small talk in front is not part of the idea
    const talk = src.match(SMALL_TALK) || src.match(/^\s*(?:to[ -]?do(?: list)?|tasks?|tickets?|checklist)\s*:[ \t]*(?=\n)/i); // and neither is "todo:" above a list
    if (talk && src.slice(talk[0].length).trim()) src = ' '.repeat(talk[0].length) + src.slice(talk[0].length);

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
        // NO dragons ZERG SWARM NO blood: a short NO next to the words goes with them, not with the idea
        const NOTHING = 4; // NO and up to three words
        const before = (from) => {
          let k = from - 1;
          if (toks[k] && toks[k].text === ',') k--;
          const end = k;
          if (toks[k] && toks[k].type === 'quote') { do k--; while (toks[k] && toks[k].inside); k--; } else while (toks[k] && end - k < NOTHING - 1 && toks[k].type === 'word' && !isNot(toks[k])) k--;
          return k < end && toks[k] && toks[k].caps && cuts(toks[k]) ? before(k) : from;
        };
        const behind = (from) => {
          let k = from + 1;
          if (toks[k] && toks[k].text === ',') k++;
          if (!toks[k] || !toks[k].caps || !cuts(toks[k])) return from;
          const start = k++;
          if (toks[k] && toks[k].type === 'quote') { do k++; while (toks[k] && toks[k].inside); k++; } else while (toks[k] && k - start < NOTHING && toks[k].type === 'word' && !isNot(toks[k])) k++;
          return k > start + 1 && (!toks[k] || toks[k].text === ',' || isNot(toks[k])) ? behind(k - 1) : from;
        };
        a = toks[a - 1] && isNot(toks[a - 1]) ? a - 1 : before(a);
        b += toks[b].hit.len - 1;
        while (toks[b + 1] && toks[b + 1].type === 'num' && !(toks[b + 2] && toks[b + 2].type === 'word')) b++;
        if (toks[b + 1] && toks[b + 1].type === 'quote') { const q = quoted(toks, b + 1, src); if (q) b = q.end; }
        b = behind(b);
        for (const t of toks.slice(a, b + 1)) if (t.hit && t.i + t.hit.len - 1 > b) t.hit = null; // half a phrase is not a phrase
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

    if (got.items.some((it) => isStation(it.word))) job = job.replace(ADD_THESE, (all, to) => to || '');

    const asTyped = typed.replace(/[“”„«»]/g, '"').replace(/[‘’‚`´]/g, "'").indexOf(job);
    if (job && asTyped >= 0) job = typed.slice(asTyped, asTyped + job.length); // the idea keeps its own quotes
    return finish(got, { typed, job, vibes: vibes.filter((t) => t.type === 'word' || t.type === 'emoji').map((t) => t.text) });
  }

  /* "add music to pinball", "pinball needs better lighting", "give pinball a glow up", "polish pinball" */
  function ask(toks) {
    let start = 0;
    while (toks[start] && toks[start].type === 'word' && !toks[start].hit && FILLER.has(toks[start].plain)
      && !ABOUT.has(toks[start].plain) && !PUSH.has(toks[start].plain) && (toks[start].plain !== 'give' || /^(me|us)$/.test((toks[start + 1] || {}).plain))) start++;
    const first = toks[start];
    if (!first || first.type !== 'word') return null;

    const list = (from, pushed) => { // a run of nothing but stations: "better lighting, textures and sound"
      let end = from; let found = false; let push = pushed; const use = [];
      for (let i = from; i < toks.length; i++) {
        const t = toks[i];
        if (t.brk && i > from) break;
        if (t.type === 'mark') { if (/^[,&+/]$/.test(t.text)) continue; break; }
        if (!/^(word|emoji)$/.test(t.type)) break;
        if (found && ABOUT.has(t.plain)) break;
        if (PUSH.has(t.plain)) { push = true; continue; }
        if (found && /^(pop|slap)$/.test(t.plain) && (closes(i + 1) || ABOUT.has(toks[i + 1].plain))) t.hit = { word: 'POLISH', kind: 'phrase', len: 1 }; // make the lighting pop
        if (t.hit) {
          const { word, len, kind } = t.hit;
          if (isStation(word) || isCombo(word)) found = true;
          else if (word !== 'REITERATE' && word !== 'MEGA') break;
          if (!isStation(word)) push = true;
          if (kind === 'made') break;
          use.push(...toks.slice(i, i + len)); i += len - 1; end = i + 1;
        } else if (isNot(t)) { push = true; use.push(t); } else if (!FILLER.has(t.plain) && !JOINERS.has(t.plain)) break;
      }
      return found && push ? { use, end } : null;
    };
    const past = (i) => { let j = i; while (toks[j] && !toks[j].hit && /^(please|pls|plz|now|too|thanks|thx|again|bro|dude|man)$/.test(toks[j].plain)) j++; return j; };
    const closes = (i) => { const t = toks[past(i)]; return !t || t.type === 'mark' || t.brk || JOINERS.has(t.plain); };
    // Drifter's Quest, Scarlet Swarm and "my story game" have our words in them, but they are names
    const title = (t) => Boolean(t && /^\p{Lu}\p{Ll}/u.test(t.text));
    const plainly = (t) => !t.hit || (!isCombo(t.hit.word) && !/^(REITERATE|MEGA)$/.test(t.hit.word) && title(t) && title(toks[t.i - 1]))
      || Boolean(t.hit.soft && toks[t.i + 1] && /^(game|app|site|website|page)$/.test(toks[t.i + 1].plain));

    const a = list(start, toks.slice(0, start).some((t) => /^(do|give|gimme)$/.test(t.plain))); // now do the music, give me god rays
    if (a) { // add music to pinball
      const t = toks[a.end]; const next = toks[a.end + 1];
      if (t && ABOUT.has(t.plain) && next && next.type === 'word') return { use: a.use, job: [], from: a.end + 1, onto: true };
      if (closes(a.end)) return { use: a.use, job: [], from: past(a.end) };
    }
    if (first.plain === 'give' && toks[start + 1] && !/^(me|us)$/.test(toks[start + 1].plain)) { // give pinball a glow up
      let j = start + 1;
      while (toks[j] && wordy(toks[j]) && plainly(toks[j]) && !/^(a|an|some|new|extra)$/.test(toks[j].plain)) j++;
      const b = j > start + 1 && list(j, true);
      if (b && closes(b.end)) return { use: b.use, job: toks.slice(start + 1, j), from: past(b.end) };
    }
    const need = toks.findIndex((t) => /^(needs|need|wants|deserves)$/.test(t.plain || ''));
    if (need > start && !toks[need].hit) { // pinball needs better lighting
      let from = start; while (toks[from - 1] && NOUNISH.has(toks[from - 1].plain)) from--;
      const before = toks.slice(from, need);
      const b = before.every((t) => wordy(t) && plainly(t) && !/^(that|which|who)$/.test(t.plain)) && list(need + 1, true);
      if (b && closes(b.end)) return { use: b.use, job: before, from: past(b.end) };
    }
    const make = toks.findIndex((t, k) => k < start && t.plain === 'make');
    if (make >= 0 && !/^(me|us|it)$/.test(toks[make + 1].plain || '')) { // make pinball more realistic
      let j = make + 1; let how = false;
      const pop = (k) => k > make + 1 && toks[k] && /^(pop|slap)$/.test(toks[k].plain) && closes(k + 1) && !/^(bubble|balloon|popcorn|cork|kernel)s?$/.test(toks[k - 1].plain); // make skydancer pop
      while (toks[j] && wordy(toks[j]) && plainly(toks[j]) && !MANNERS.has(toks[j].plain) && !TELLS.has(toks[j].plain) && !pop(j)) j++;
      const named = toks.slice(make + 1, j);
      while (toks[j] && MANNERS.has(toks[j].plain) && !toks[j].hit) { how = true; j++; }
      const better = toks[j] && toks[j].hit && toks[j].hit.word === 'REITERATE' ? { use: toks.slice(j, j + toks[j].hit.len), end: j + toks[j].hit.len } : null;
      if (pop(j)) toks[j].hit = { word: 'POLISH', kind: 'phrase', len: 1 };
      const b = named.some((t) => !FILLER.has(t.plain)) && (list(j, true) || better);
      const onto = b && toks[b.end] && ABOUT.has(toks[b.end].plain);
      if (b && (closes(b.end) || onto) && (how || b.use.some((t) => t.hit && (about(t.hit.word) || /^(REITERATE|GLOWUP|POLISH)$/.test(t.hit.word))))) {
        const rest = onto ? toks.slice(b.end) : [];
        const stop = rest.findIndex((t) => t.type === 'mark' || t.brk);
        const tail = stop < 0 ? rest : rest.slice(0, stop);
        return { use: b.use, job: named.concat(tail), from: past(b.end + tail.length) };
      }
    }
    const size = first.hit ? first.hit.len : 1; const next = toks[start + size];
    const verb = toks.slice(start, start + size).map((t) => t.plain).join(' ');
    if (first.hit && next && next.type === 'word' && !next.hit && !next.brk && !isNot(next) && !(start && NOUNISH.has(toks[start - 1].plain))
      && (DO_IT.has(verb) ? !ABOUT.has(next.plain) && !(verb === 'polish' && THE_COUNTRY.has(next.plain)) : DO_THE.has(verb) && THE.has(next.plain))) { // polish pinball
      return { use: toks.slice(start, start + size), job: [], from: start + size, onto: true };
    }
    return null;
  }

  function plainTalk(toks, ctx) {
    const use = new Set(); // tokens that are part of the program
    const keep = new Set(); // tokens that are part of the idea
    const asked = ask(toks);
    if (asked) { asked.use.forEach((t) => use.add(t)); asked.job.forEach((t) => keep.add(t)); }

    const clauses = [[]];
    const tied = new Set(); // words in the middle of a phrase like "day and night"
    for (const t of toks) if (t.hit) for (let k = 1; k < t.hit.len; k++) tied.add(toks[t.i + k]);
    toks.slice(asked ? asked.from : 0).forEach((t) => {
      const mark = t.type === 'mark' && !t.inside && /^[,;.!?&+|:]$/.test(t.text) && !(/[.:]/.test(t.text) && /\S/.test(ctx.src[t.e] || ' '));
      const joiner = t.type === 'word' && !t.inside && JOINERS.has(t.plain) && !(t.hit && t.hit.len > 1);
      if ((mark || joiner || t.brk) && !tied.has(t)) {
        if (mark || joiner) { clauses.push([t], []); clauses[clauses.length - 2].gap = true; } else clauses.push([t]);
      } else clauses[clauses.length - 1].push(t);
    });
    const real = clauses.filter((c) => c.length);
    let openTest = false;

    // a pasted list, one thing per line: every line is a job, and bullets and numbers are nothing
    const lines = new Set(real.filter((c) => !c.gap && c.some((t) => t.hit) && c.every((t) => !wordy(t) || tied.has(t) || t.type === 'num' || FILLER.has(t.plain)
      || (t.hit && (isStation(t.hit.word) || isCombo(t.hit.word) || /^(REITERATE|MEGA)$/.test(t.hit.word))))));
    const rows = toks.filter((t) => t.brk).length > 1;
    const pasted = [...lines].filter((c) => rows || c.some((t) => t.hit && t.hit.name)).length > (rows && asked ? 1 : 2);

    real.forEach((c, k) => {
      if (c.gap) return;
      if (pasted) {
        if (lines.has(c)) { c.forEach((t, i) => { if (i || t.type !== 'num') use.add(t); }); return; }
        if (!c.some((t) => /^(word|emoji)$/.test(t.type))) return;
        const len = c[0].hit && c[0].hit.name ? c[0].hit.len : 0;
        if (len && c[len] && ABOUT.has(c[len].plain)) { c.slice(0, len).forEach((t) => use.add(t)); c.slice(len + 1).forEach((t) => keep.add(t)); return; } // ..., motion blur to pinball
      }
      const onto = Boolean(asked && asked.onto && k === 0); // the pinball in "add music to pinball"
      const w = weigh(c, true);
      const joinedByAnd = k > 0 && real[k - 1].gap && /^(and|or)$/i.test(real[k - 1][0].text);
      if (openTest && joinedByAnd && !w.yes) { real[k - 1].concat(c).forEach((t) => use.add(t)); return; }
      openTest = false;
      if (w.yes && !onto) {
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
      if (!onto) edgeRun(1);
      edgeRun(-1);
      const edge = (i) => i === 0 || !c.slice(i + c[i].hit.len).some((t) => wordy(t) && !FILLER.has(t.plain));
      w.loudAt.forEach((i) => {
        const { kind } = c[i].hit;
        if (use.has(c[i]) || c.slice(0, i).some((t) => TELLS.has(t.plain))) return; // "a game where you keep trying"
        if (!(kind === 'loud' || kind === 'made' || (kind === 'typo' && !onto && edge(i)) || (kind === 'phrase' && (isTest(c[i]) || edge(i))))) return;
        grab(i);
        if (isTest(c[i])) for (let j = i + c[i].hit.len; j < c.length && !stops(c, j); j++) { use.add(c[j]); keep.delete(c[j]); openTest = true; }
      });
      // "hatch me a level", "cook up a game"
      const [one, two] = c;
      if (one.hit && one.hit.kind === 'core' && !isStation(one.hit.word) && two && /^(me|a|an|the|up|us|it|this|that|some|my|out)$/.test(two.plain)) use.add(one);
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
    let job = glue([...keep, ...loose].sort((a, b) => a.i - b.i), ctx.src);
    if (asked) job = job.replace(/(?:[\s,]+(?:please|pls|plz|thanks|thx|too|now))+$/i, '');
    return { got, job: /^(?:it|this|that)$/i.test(job) ? '' : job }; // "give it better lighting"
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
      if (it.word === 'NO') { if (!items.some((o) => o.word === 'NO' && o.x === it.x)) items.push({ ...it }); continue; }
      if (it.word === 'BOSS' && same) { same.test = [same.test, it.test].filter(Boolean).join(', ') || undefined; continue; }
      const both = (a, b) => [...new Set([a, b].filter(Boolean).flatMap((x) => x.split(/,\s*/)))].join(', ') || undefined;
      if (same && (ONCE.has(it.word) || it.off || (it.word === 'LOOP' && it.n === undefined))) {
        same.mega = (same.mega || 0) + (it.mega || 0);
        if (same.n === undefined) same.n = it.n;
        if (about(it.word) && !it.off) same.x = both(same.x, it.x);
        continue;
      }
      if (isStation(it.word)) { // DRIP boss, DRIP player is two jobs. DRIP, art is one.
        const twin = items.find((o) => o.word === it.word && !o.off && (!o.x || !it.x || o.x === it.x || it.kind === 'also'));
        if (twin) { twin.x = both(twin.x, it.x); twin.mega = (twin.mega || 0) + (it.mega || 0); } else items.push({ ...it });
        continue;
      }
      if (prev && prev.word === it.word && !it.off) {
        if (!SPAWNS.has(it.word)) { prev.n = prev.n || it.n; prev.mega = (prev.mega || 0) + (it.mega || 0); continue; }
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
      if (it.word === 'SPICE' && it.mega) { it.n = MAX; it.mega = 0; }
      if (it.n === 0) { it.off = true; delete it.n; }
      if (it.off) continue;
      if (it.n === undefined && WORDS[it.word].n > 1) it.n = WORDS[it.word].n;
      if (it.n > MAX) { notes.push(`${it.word} ${it.n >= 1e9 ? 'forever' : it.n} is a lot. Capped at ${MAX}.`); it.n = MAX; }
      if (it.n !== undefined) it.n = Math.max(1, Math.floor(it.n));
    }

    const line = items.map((it) => write(it, !job)).concat(megaAll ? ['MEGA'] : []).join(' ') + (job ? ': ' + job : '');
    const result = { line, job, items, megaAll, vibes, notes, typed };
    result.tickets = ticketsFor(result);
    result.heard = answer(result);
    result.reply = [result.heard, ...(result.tickets.length > 1 ? ['', ...result.tickets.map((t) => ticketLine(t))] : [])].join('\n');
    result.prompt = orders(result);
    result.goal = goal(result);

    const on = (word) => items.find((it) => it.word === word && !it.off);
    const no = (word) => items.some((it) => it.word === word && it.off);
    const boss = items.find((it) => it.word === 'BOSS');
    const nothing = !job && items.length === 1 && items[0].kind === 'default';
    const jobs = result.tickets.length;
    if (!boss && !nothing && !looksOnly(result) && !on('LEFTOVERS')) {
      const own = result.tickets.filter((t) => t.boss).length;
      notes.push(own && own === jobs ? `No BOSS, so ${jobs > 1 ? 'every ticket has' : 'it has'} its own test.` : 'No BOSS, so your AI has to write the test first.');
    }
    if (boss && !boss.test && !boss.off) notes.push('BOSS with no test, so your AI has to write one first.');
    if (result.tickets.some((t) => t.word === 'PARTY')) {
      if (no('BOUNCER')) notes.push('PARTY with NO BOUNCER: keep it off the internet until it has one.');
      else if (!on('BOUNCER') && !items.some((it) => isCombo(it.word) && !it.off && WORDS[it.word].is.includes('BOUNCER'))) notes.push('PARTY brought a BOUNCER. Connecting people means checking who gets in.');
    }
    if (on('SWARM') && jobs === 1 && !on('ZERG')) notes.push("Only one job here, so there's nothing for a SWARM to split.");
    if (!job && (items[0] || {}).kind !== 'default' && !on('LEFTOVERS') && !on('TICKETS')) notes.push('No idea given, so your AI works on what you already have, or asks what you are cooking.');
    return result;
  }

  function write(it, alone) {
    const easy = (x, ok) => !alone && /^\p{L}[\p{L}\p{N} '-]*$/u.test(x) && !tokenize(x, {}).some((t) => (t.hit && !ok(t.hit)) || isNot(t) || t.n !== undefined);
    if (it.word === 'NO') return `NO ${easy(it.x, (hit) => hit.name) ? it.x.toLowerCase() : `"${it.x}"`}`;
    const arg = it.test ? ` "${it.test.replace(/"/g, "'")}"`
      : it.x ? (easy(it.x, (hit) => hit.soft) ? ' ' + it.x.toLowerCase() : ` "${it.x}"`) : '';
    const n = it.n !== undefined && (it.n !== 1 || WORDS[it.word].n > 1) ? ' ' + it.n : '';
    return (it.off ? 'NO ' : '') + 'MEGA '.repeat(it.mega || 0) + it.word + n + arg;
  }

  const one = (s) => s.replace(/ies$/i, 'y').replace(/(ss|sh|ch|x)es$/i, '$1').replace(/([^s])s$/i, '$1');
  const bare = (job) => job.replace(/^(?:(?:please|pls|yo|hey|can (?:you|u)|i want(?: you)?(?: to)?|make|build|create|cook|give)(?: me| us)?\s+)+/i, '');

  /* Nothing to build: TICKETS shows the list, CRITIC on its own only looks. Returns which one, or nothing. */
  function looksOnly(r) {
    const doing = r.items.filter((it) => !it.off && !['GOGOGO', 'SIMMER', 'SPICE', 'BOSS', 'NO'].includes(it.word));
    if (doing.length === 1 && doing[0].word === 'TICKETS') return 'TICKETS';
    if (doing.length && doing[0].word === 'CRITIC' && doing.slice(1).every((it) => isStation(it.word))) return 'CRITIC';
    return '';
  }

  /* `Heard: ZERG 3, SWARM, COOK. Making pepper pinball.` */
  function answer(r) {
    const words = r.items.map((it) => write(it)).concat(r.megaAll ? ['MEGA everything'] : []);
    const job = bare(r.job);
    const look = looksOnly(r);
    const back = r.items.some((it) => it.word === 'LEFTOVERS' && !it.off);
    const doing = look === 'TICKETS' ? `Checking the tickets${job ? ' for ' + job : ''}.`
      : look ? `Looking for trouble${job ? ' in ' + job : ''}.`
        : back ? `Back to ${job || 'where we left off'}.`
          : job ? `Making ${job}.` : 'What are we cooking?';
    return `Heard: ${words.join(', ')}. ${doing}`;
  }

  /* ---------- tickets: one line per job, and who waits for whom ---------- */

  const NEEDS = {}; // every station a station waits for, straight or through another one
  for (const word of NAMES.filter(isStation)) {
    const all = new Set();
    const go = (w) => (WORDS[w].after || []).forEach((u) => { if (!all.has(u)) { all.add(u); go(u); } });
    go(word);
    NEEDS[word] = all;
  }

  /* Combos unpacked, doubles dropped, and a BOUNCER on every PARTY. */
  function spread(items) {
    const off = new Set(items.filter((it) => it.off).map((it) => it.word));
    const typed = new Set(items.filter((it) => !it.off).map((it) => it.word));
    const named = new Set([...typed].filter(isStation));
    const combos = items.filter((it) => isCombo(it.word) && !it.off);
    const cut = items.filter((it) => it.word === 'NO').map((it) => it.x.toLowerCase());
    const left = (list) => list.split(', ').filter((thing) => !cut.some((c) => thing.includes(c) || c.includes(thing))).join(', ');
    // what a station means inside this combo: 2 is REALISM's own version of it, 1 is the usual plus some extras
    const meaning = (o, word) => {
      const w = WORDS[o.word]; const part = (partsOf(o.word) || {})[word]; const extra = extrasOf(o.word)[word];
      if (part) {
        const x = left(part.x); const hard = part.think || WORDS[word].think;
        return { rank: 2, gone: !x, x: (o.x ? `${o.x}: ` : '') + x + (part.how ? ` (${part.how})` : ''), boss: w.boss && part.think ? w.boss : part.boss, think: hard + (w.more && !part.how ? 1 : 0) };
      }
      if (extra && left(extra)) return { rank: 1, what: `${WORDS[word].does}, and in a game: ${left(extra)}` };
      return { rank: 0 };
    };
    // in REALISM GLOW and POLISH GLOW, the GLOW says which part of it, so it isn't a job of its own
    const swallowed = (it) => !it.off && isStation(it.word) && combos.some((o) => { const { rank } = meaning(o, it.word); return rank === 2 || (rank === 1 && !it.x); });
    const out = [];
    const add = (word, from) => {
      const m = isStation(word) ? meaning(from, word) : { rank: 0 };
      const old = out.find((o) => o.word === word && o.kind === 'combo');
      if (off.has(word) || m.gone || (typed.has(word) && !m.rank) || (old && m.rank <= (old.rank || 0))) return;
      const item = { word, kind: 'combo', mega: from.mega, n: WORDS[word].n > 1 ? WORDS[word].n : undefined, x: m.x, what: m.what, boss: m.boss, think: m.think, rank: m.rank };
      if (old) out[out.indexOf(old)] = item; else out.push(item);
    };
    for (const it of items) {
      if (!isCombo(it.word) || it.off) { if (!swallowed(it)) out.push(it); continue; }
      const words = WORDS[it.word].is.split(' ');
      const narrow = it.word === 'POLISH' ? named.size : about(it.word) && words.some((word) => named.has(word) && partsOf(it.word)[word]);
      for (const word of words) {
        if (narrow && !named.has(word) && (about(it.word) || isStation(word))) continue; // REALISM GLOW is only the light
        const own = items.find((o) => o.word === word && !o.off);
        if (own && own.x && !about(it.word)) continue; // POLISH GLOW neon signs: they said exactly what
        add(word, own && own.x ? { ...it, x: own.x } : it);
      }
    }
    const party = out.find((it) => it.word === 'PARTY' && !it.off);
    if (party) add('BOUNCER', party);
    return out;
  }

  const LEVELS = ['', 'low', 'normal', 'high', 'max'];
  const SIZES = { HATCH: 'a whole other', CHICKEN: 'a big', FLY: 'a MEGA CHICKEN' };

  function ticketsFor(r) {
    const all = spread(r.items);
    const lean = all.some((it) => it.word === 'SIMMER' && !it.off);
    const jobs = [];
    for (const it of all) {
      if (it.off || !(isStation(it.word) || SPAWNS.has(it.word))) continue;
      const w = WORDS[it.word];
      const copies = SPAWNS.has(it.word) ? it.n || 1 : 1;
      for (let k = 1; k <= copies; k++) {
        const what = isStation(it.word) ? it.what || it.x || w.does
          : (it.x ? (copies > 1 ? one(it.x) : it.x) : w.short) + (copies > 1 ? `, ${k} of ${copies}` : '');
        const think = (it.think || w.think || (it.word === 'FLY' ? 3 : 2)) + (it.mega || 0) + r.megaAll - (lean && it.word !== 'BOUNCER' ? 1 : 0);
        jobs.push({ word: it.word, what, boss: it.boss || w.boss || '', own: Boolean(it.boss), effort: LEVELS[Math.min(4, Math.max(1, think))], place: jobs.length });
      }
    }
    // who waits for whom, leaving out what is already covered by another one it waits for
    for (const job of jobs) {
      const maybe = isStation(job.word) ? jobs.filter((o) => NEEDS[job.word].has(o.word)) : [];
      job.waits = maybe.filter((o) => !maybe.some((p) => isStation(p.word) && NEEDS[p.word].has(o.word)));
    }
    const round = (job) => job.round || (job.round = 1 + Math.max(0, ...job.waits.map(round)));
    jobs.forEach(round);
    jobs.sort((a, b) => a.round - b.round || a.place - b.place).forEach((job, k) => { job.id = 'T' + (k + 1); });
    return jobs.map((job) => ({ id: job.id, word: job.word, what: job.what, after: job.waits.map((o) => o.id).sort((a, b) => a.slice(1) - b.slice(1)), boss: job.boss, own: job.own, effort: job.effort, round: job.round }));
  }

  /* `full` spells everything out for an AI that has never seen the rules. */
  const ticketLine = (t, full) => `- [ ] ${t.id} ${t.word} ${full && SIZES[t.word] && t.what !== WORDS[t.word].short ? SIZES[t.word] + ' ' : ''}${t.what}${t.after.length ? ' <- ' + t.after.join(' ') : ''}${(full || t.own) && t.boss ? ' | boss: ' + t.boss : ''}`;

  /* Put a line's tickets on a list that may already have some, with fresh numbers. */
  function add(text, line, options) {
    const old = String(text === undefined || text === null ? '' : text).trimEnd();
    const r = translate(line, options);
    const list = r.tickets.length ? r.tickets : [{ id: 'T1', word: 'COOK', what: r.job || 'the job', after: [] }];
    const top = Math.max(0, ...board(old).tickets.map((t) => (/^T\d+$/.test(t.id) ? Number(t.id.slice(1)) : 0)));
    const up = (id) => 'T' + (Number(id.slice(1)) + top);
    const lines = list.map((t) => ticketLine({ ...t, id: up(t.id), after: t.after.map(up) }));
    return [...(old ? [old, ''] : []), `## ${r.job ? r.job.charAt(0).toUpperCase() + r.job.slice(1) : 'Tickets'}`, '', ...lines, ''].join('\n');
  }

  /* ---------- the written orders ---------- */

  function say(it, r) {
    const w = WORDS[it.word];
    if (it.word === 'NO') return w.order.replace('{x}', () => it.x);
    if (it.off) return w.no;
    const many = it.n > 1;
    if (isStation(it.word)) return `${it.word}: ${it.what || (it.x ? `${it.x} (${w.does})` : w.does)}. Done when: ${it.boss || w.boss}.${harder(it)}`;
    const go = r.items.some((o) => o.word === 'GOGOGO' && !o.off);
    let s = w.order.replace('{n}', () => it.n || AT_ONCE)
      .replace('{x}', () => `${SIZES[it.word]} ${it.x ? (many ? one(it.x) : it.x) : 'one of whatever came before this'}`)
      .replace('{test}', () => (it.test ? `"${it.test}"` : 'write one yourself before you build, and tell me what it is'));
    if (it.word === 'PREP' && go) s = s.replace('Show me and wait for my go.', 'Show me and keep going.');
    if (many && (SPAWNS.has(it.word) || it.word === 'REITERATE')) s += ` Do that ${it.n} times.`;
    return s + harder(it);
  }
  const harder = (it) => (it.mega ? ' Go ' + (it.mega > 1 ? 'way harder than that' : 'twice as hard') + ' on this one.' : '');

  function orders(r) {
    const all = spread(r.items);
    const on = (word) => all.find((it) => it.word === word && !it.off);
    const list = r.tickets; const board = list.length > 1;
    const boss = all.find((it) => it.word === 'BOSS');
    const look = looksOnly(r);
    const go = on('GOGOGO');
    const out = ['JALAPEÑOSCRIPT ORDERS', '', 'The job: ' + (r.job || 'whatever we are already working on. If that is nothing yet, ask me one thing: "What are we cooking?"')];

    const moods = all.filter((it) => MOODS.has(it.word) || it.off || it.word === 'NO').map((it) => say(it, r));
    for (const it of r.items) if (isCombo(it.word) && !it.off) moods.push(...[WORDS[it.word].more, it.word].filter((word) => word && WORDS[word].order).map((word) => WORDS[word].order));
    if (r.megaAll) moods.push(WORDS.MEGA.order);
    if (moods.length) out.push('', 'The whole time:', ...moods.map((s) => '- ' + s));

    if (look) {
      out.push('', look === 'TICKETS' ? WORDS.TICKETS.order : WORDS.CRITIC.alone);
      if (look === 'CRITIC' && list.length) out.push('Only look at:', ...list.map((t) => `- ${t.what}: ${t.boss}`));
    } else {
      const steps = [];
      if (on('LEFTOVERS')) steps.push(say(on('LEFTOVERS'), r));
      if (board) {
        const shared = 'the names, sizes and files they share on top';
        steps.push((on('PREP')
          ? `Put these tickets in TICKETS.md, with ${shared}. Add or drop some if the job needs it. ${go ? 'Show me and keep going.' : 'Show me and wait for my go.'}`
          : `Put these tickets in TICKETS.md${on('SWARM') ? `, with ${shared},` : ''} and work through them. Tick one off only when it beats its boss.`)
          + '\n' + list.map((t) => '   ' + ticketLine(t, true)).join('\n'));
        if (on('ZERG') && on('ZERG').kind !== 'combo' && on('ZERG').n > list.length) steps.push(`Cut the biggest ones up until there are ${on('ZERG').n}.`);
        steps.push(on('SWARM')
          ? `Give every ready ticket its own agent, up to ${on('SWARM').n || AT_ONCE} at once. Ready means everything after its <- is done. Each agent gets its ticket and the shared notes, not this chat, and reports back in one line. No two touch the same file. If you can't run agents here, go one by one.`
          : 'Go one by one. A ticket is ready when everything after its <- is done.');
        if (on('LOOP')) steps.push(`Each ticket gets ${on('LOOP').n} tries at its boss. Still standing? Mark it [!], say why, move on.${harder(on('LOOP'))}`);
      } else if (on('PREP')) steps.push(say(on('PREP'), r));
      const done = new Set(['BOSS', 'CRITIC', 'PREP', 'LEFTOVERS', 'TICKETS', 'NO', ...(board ? ['ZERG', 'SWARM', 'LOOP'] : [])]);
      for (const it of all) {
        if (it.off || MOODS.has(it.word) || done.has(it.word) || (board && (isStation(it.word) || SPAWNS.has(it.word)))) continue;
        steps.push(say(it, r));
      }
      if (on('CRITIC')) steps.push(say(on('CRITIC'), r));
      if (steps.length) out.push('', 'In this order:', ...steps.map((s, k) => `${k + 1}. ${s}`));
    }

    out.push('', 'Always:');
    if (!look) {
      const hard = list.filter((t) => t.effort === 'high' || t.effort === 'max').map((t) => t.id);
      if (board && hard.length && hard.length < list.length) out.push(`- Think hard about ${hard.join(', ')}. Go light on the rest.`);
      if (boss && !boss.off) out.push(`- ${board ? 'When every ticket is done, the whole thing has to beat this too: ' + (boss.test ? `"${boss.test}".` : 'write one test yourself before you build, and tell me what it is.') : say(boss, r)}`);
      else if (!boss && !list.length) out.push('- Before you build, write one test this has to beat, and tell me what it is.');
      if (!boss || !boss.off) out.push(`- If ${board ? 'a boss is still standing' : "it still can't beat the test"} at the end, say so. Never pretend.`);
      out.push('- Say which files you will change and how before you touch them, then check your edit against that. Once it passes, stop.');
      out.push('- When you are done, serve it: hand me the finished build and tell me how to open it.');
    }
    out.push('- Ask before deleting anything or spending money, no matter what.');
    if (r.vibes.length) out.push('', 'Vibes (mood, not orders): ' + r.vibes.join(', '));
    if (r.typed.trim()) out.push('', 'What I actually typed: ' + r.typed.trim(), 'If that and the list above disagree, go with what I clearly meant.');
    return out.join('\n');
  }

  /* One line for tools with a /goal command. The checker only reads the chat, so it asks for proof on screen. */
  function goal(r) {
    const all = spread(r.items);
    const on = (word) => all.find((it) => it.word === word && !it.off);
    const boss = on('BOSS') && on('BOSS').test;
    const rounds = Math.max(1, ...r.tickets.map((t) => t.round));
    const turns = Math.min(20, (on('LOOP') ? on('LOOP').n : 3) * rounds);
    const line = r.line.length > 2500 ? r.line.slice(0, 2500) + '...' : r.line;
    const done = r.tickets.length > 1 || on('PREP') || on('LEFTOVERS')
      ? `every line in TICKETS.md is [x] with its test shown passing, or [!] with the reason${boss ? `, and "${boss}" is shown passing` : ''}`
      : boss ? `"${boss}" is shown passing` : r.tickets.length ? `this is shown to be true: ${r.tickets[0].boss || 'the test you wrote before building'}`
        : 'the test you wrote before building is shown passing';
    return `/goal ${line}\nDone when ${done}. Delete nothing and spend nothing without asking me. Or stop after ${turns} turns.`;
  }

  /* ---------- keeping the list: read TICKETS.md, say what can start ---------- */

  const MARKS = { x: 'done', X: 'done', '✓': 'done', '✔': 'done', '✅': 'done', '~': 'cooking', '/': 'cooking', '>': 'cooking', '.': 'cooking',
    '!': 'stuck', '?': 'stuck', '-': 'cut', '☑': 'done', '⬜': 'left', '☐': 'left', '🔲': 'left', '🔥': 'cooking', '🍳': 'cooking', '🚧': 'cooking', '❌': 'stuck', '⛔': 'stuck' };
  const LISTED = /^(\s*(?:[-*+•]\s*|\d+[.)]\s*)?)(?:\[([^\]]?)\]|([✅☑✔⬜☐🔲🔥🍳🚧❌⛔])\ufe0f?)\s*(.*)$/u;
  const tidyId = (id) => { const s = String(id).trim().replace(/^#/, '').toUpperCase(); return /^\d+$/.test(s) ? 'T' + Number(s) : s; };

  function board(text, atOnce) {
    const limit = Math.max(1, Math.floor(Number(atOnce)) || AT_ONCE);
    const tickets = []; const notes = [];
    String(text === undefined || text === null ? '' : text).split('\n').forEach((raw, at) => {
      const m = raw.match(LISTED);
      if (!m || !m[4].trim()) return;
      let body = m[4].trim();
      const t = { id: '', status: MARKS[(m[2] === undefined ? m[3] : m[2]).trim()] || 'left', word: '', what: '', after: [], files: [], boss: '', why: '', at };
      const id = body.match(/^\**(?:#(\d+)|(T\d+|[A-Z][A-Z0-9]*-\d+)|(\d+)(?=[:.)]))\**[:.)]?\s+(.*)$/i);
      if (id) { t.id = tidyId(id[1] || id[2] || id[3]); body = id[4]; }
      const ids = (s) => (s.match(/#?[A-Za-z]*-?\d+/g) || []).map(tidyId);
      const take = (re, fn) => { body = body.replace(re, (all, inside) => { fn(inside.trim()); return ' '; }); };
      take(/\|\s*(?:boss|test|done when)\s*:\s*([^|]*)/i, (s) => { t.boss = s; });
      take(/\|\s*(?:stuck|why|blocked)\s*:\s*([^|]*)/i, (s) => { t.why = s; });
      take(/(?:<-+|←|⬅\ufe0f?)\s*((?:#?[A-Za-z]*-?\d+(?:\s*(?:,|&|\+|and\b)\s*|\s+|$))+)/g, (s) => t.after.push(...ids(s)));
      take(/\b(?:after|needs|waits? (?:for|on)|blocked by|depends on)\s*:?\s*((?:(?:#\d+|T\d+|[A-Z]+-\d+)(?:\s*(?:,|&|\+|and\b)\s*|\s+|$))+)/gi, (s) => t.after.push(...ids(s)));
      take(/(?:^|\s)@([\w./*-]+)/g, (s) => t.files.push(s.replace(/\/?\*+.*$/, '').replace(/[/.]+$/, '')));
      t.what = body.replace(/\s+/g, ' ').replace(/[\s|,;-]+$/, '').trim();
      const name = lookUp({ type: 'word', plain: plain((t.what.match(/^[\p{L}\p{N}]+/u) || [''])[0]) });
      if (name && name.kind !== 'also') { t.word = name.word; t.what = t.what.replace(/^[\p{L}\p{N}]+[\s:]*/u, ''); }
      tickets.push(t);
    });

    // no number, or the same number twice? Hand out the next free one
    const taken = new Set(); let nextId = 1;
    for (const t of tickets) { if (t.id && taken.has(t.id)) { notes.push(`Two tickets are called ${t.id}.`); t.id = ''; } if (t.id) taken.add(t.id); }
    for (const t of tickets) if (!t.id) { while (taken.has('T' + nextId)) nextId++; t.id = 'T' + nextId; taken.add(t.id); }

    const byId = new Map(tickets.map((t) => [t.id, t]));
    const settled = (t) => t.status === 'done' || t.status === 'cut';
    for (const t of tickets) {
      t.after = [...new Set(t.after)].filter((id) => id !== t.id && (byId.has(id) || (settled(t) ? false : (notes.push(`${t.id} waits for ${id}, which isn't on the list, so I'm not waiting.`), false))));
    }
    // two tickets waiting for each other would wait forever, so let the first one go
    const open = tickets.filter((t) => !settled(t)); const free = new Set();
    for (;;) {
      const clear = new Set(tickets.filter(settled).map((t) => t.id)); let moved = true;
      while (moved) { moved = false; for (const t of open) if (!clear.has(t.id) && (free.has(t.id) || t.after.every((id) => clear.has(id)))) { clear.add(t.id); moved = true; } }
      const looped = open.filter((t) => !clear.has(t.id));
      if (!looped.length) break;
      const goesRound = (t) => { const been = new Set(); const go = (id) => byId.get(id).after.some((u) => u === t.id || (!been.has(u) && (been.add(u), go(u)))); return go(t.id); };
      const first = looped.find(goesRound) || looped[0];
      notes.push(`${first.id} is waiting in a circle, so it goes first.`);
      free.add(first.id);
    }

    // longest chain first: starting those early finishes the whole job sooner
    const tail = new Map();
    const weight = (t, been = new Set()) => {
      if (tail.has(t.id)) return tail.get(t.id);
      if (been.has(t.id)) return 0;
      been.add(t.id);
      const w = 1 + Math.max(0, ...open.filter((o) => o.after.includes(t.id)).map((o) => weight(o, been)));
      tail.set(t.id, w);
      return w;
    };
    const cooking = tickets.filter((t) => t.status === 'cooking');
    const clash = (a, b) => a.files.some((f) => b.files.some((g) => f === g || f.startsWith(g + '/') || g.startsWith(f + '/')));
    const next = []; const waiting = [];
    const left = open.filter((t) => t.status === 'left');
    for (const t of [...left].sort((a, b) => weight(b) - weight(a) || a.at - b.at)) {
      const holds = free.has(t.id) ? [] : t.after.filter((id) => !settled(byId.get(id)));
      const busy = [...cooking, ...next].find((o) => clash(t, o));
      if (holds.length) waiting.push({ ...t, why: 'for ' + holds.join(', ') });
      else if (busy) waiting.push({ ...t, why: `same files as ${busy.id}` });
      else if (cooking.length + next.length >= limit) waiting.push({ ...t, why: 'for a free agent' });
      else next.push(t);
    }
    waiting.sort((a, b) => a.at - b.at);

    const count = (s) => tickets.filter((t) => t.status === s).length;
    const stuck = tickets.filter((t) => t.status === 'stuck');
    const name = (t) => [t.id, t.word, t.what].filter(Boolean).join(' ');
    const out = [];
    if (!tickets.length) out.push('No tickets yet. Write one per line, like: - [ ] T1 DRIP boss sprite');
    else {
      const total = tickets.length - count('cut');
      out.push([`${count('done')} of ${total} done`, cooking.length && `${cooking.length} cooking`, stuck.length && `${stuck.length} stuck`].filter(Boolean).join(', ') + '.');
      if (next.length) out.push('Start now:', ...next.map((t) => `  ${name(t)}${t.boss || (WORDS[t.word] && WORDS[t.word].boss) ? ' | boss: ' + (t.boss || WORDS[t.word].boss) : ''}`));
      else if (cooking.length) out.push(`Nothing new can start until ${cooking.map((t) => t.id).join(' or ')} is done.`);
      else if (stuck.length) out.push(`Everything left is stuck behind ${stuck.map((t) => t.id).join(', ')}. Ask for help.`);
      else out.push('All done. Serve it.');
      const queued = waiting.filter((t) => t.why === 'for a free agent').map((t) => t.id); const later = waiting.length - queued.length;
      if (queued.length) out.push(`Ready after that: ${queued.join(' ')}`);
      if (later) out.push(`${later} more waiting on other tickets.`);
      if (stuck.length) out.push('Stuck: ' + stuck.map((t) => t.id + (t.why ? ' ' + t.why : '')).join('; '));
    }
    return { tickets, next, waiting, cooking, stuck, done: count('done'), notes, text: [...out, ...notes].join('\n') };
  }

  /* Change one ticket's box and give the list back. */
  function tick(text, id, status, why) {
    const t = board(text).tickets.find((o) => o.id === tidyId(id));
    if (!t) return null;
    const box = { done: '[x]', cooking: '[~]', stuck: '[!]', cut: '[-]', left: '[ ]' }[status] || '[x]';
    const lines = String(text).split('\n');
    const m = lines[t.at].match(LISTED);
    const body = m[4].replace(/\s*\|\s*(?:stuck|why|blocked)\s*:\s*[^|]*/i, '').trimEnd();
    lines[t.at] = `${m[1]}${box} ${body}${status === 'stuck' && why ? ' | stuck: ' + String(why).replace(/\s*[\n|]\s*/g, ' ') : ''}`;
    return lines.join('\n');
  }

  /* What a combo stands for, spelled out: DRIP (plain blocks) SKIN (photoscanned assets, ...) */
  const inside = (word, brief) => {
    const { is, rule, more, does } = WORDS[word];
    if (rule && !(brief && word === 'FULLCOURSE')) return rule;
    if (more) return does.replace(' x ', ' it ');
    return is.split(' ').map((w) => (about(word) && partsOf(word)[w] ? `${w} (${(brief && partsOf(word)[w].short) || partsOf(word)[w].x})` : w)).join(' ')
      + (about(word) ? ', plus the rest of that family when the scene needs it' : '');
  };

  /* The one-page version for AIs. `npm run build` puts it in JALAPENOSCRIPT.md, the skill and the Modelfile. */
  function rules() {
    const each = (ok, row) => NAMES.filter(ok).map((word) => row(word, WORDS[word])).join('\n');
    const rounds = [];
    for (const word of NAMES.filter(isStation)) {
      const at = (w) => 1 + Math.max(0, ...WORDS[w].after.filter(isStation).map(at));
      (rounds[at(word) - 1] = rounds[at(word) - 1] || []).push(word);
    }
    return `# JalapeñoScript v${VERSION.replace(/\.0$/, '')}

You speak JalapeñoScript now. A line of these words is a program. Run it on the idea after the colon.

    PREP SWARM LORE pepper king, DRIP his portrait, BANGER his theme LOOP COOK: pepper pinball

## Moves: how to work

${each((w) => !isStation(w) && !isCombo(w), (_, w) => `- ${w.use}: ${w.rule || w.does}`)}
- NO x or 86 x: leave x out, or turn that word off

## Stations: what to work on | the boss it has to beat

${each(isStation, (word, w) => `- ${word}: ${w.does} | ${w.boss}`)}

## Combos

${each(isCombo, (word, w) => `- ${w.use} = ${inside(word)}`)}
- On a game, POLISH and GLOWUP borrow whatever suits its style from REALISM

## Tickets

Two jobs or more? One line each in TICKETS.md, under a few lines of what they share (names, sizes, colors):

    - [x] T1 GUTS flipper physics @src/table.js
    - [~] T2 DRIP pepper king @art/
    - [ ] T3 WIGGLE he laughs <- T2 | boss: loops in 12 frames

[~] cooking, [x] beat its boss, [!] stuck, say why. <- waits for. @ files only it touches. | boss: only if it isn't the usual one.
Start every ticket whose <- are done. An agent gets its ticket and the shared lines, not the chat, and answers in one line.
Usual order: ${rounds.map((r) => r.join(' ')).join(' / ')}

## Spend less, always

- Name the files and the change before you edit, then check the edit against that.
- Boss beaten? Stop. No extra runs, no rereading.
- Think hard on ${NAMES.filter((w) => WORDS[w].think > 2).join(', ')}. Go light on the rest.
- SWARM costs more than going one by one. Only for parts that share no files.

## You can't get it wrong

- Closest word wins: typos, slang, emoji, any language. Never say "invalid".
- Answer first: \`Heard: ZERG 3, SWARM, COOK. Making pepper pinball.\` Then start.
- Torn between two? The smaller one. Fits nothing? It's a vibe.
- Just an idea? That's COOK. No idea? It's what we're already making, or ask "What are we cooking?"
- No x means the thing before it. MEGA last means everything. No n means ${NAMES.filter((w) => WORDS[w].n > 1 || w === 'SWARM').map((w) => `${w} ${WORDS[w].n || AT_ONCE}`).join(', ')}. Never over ${MAX}.
- \`BOOM = BLITZ GOGOGO FLY\` makes a new word.
- "LETS GOOO it works" is a celebration, not an order.

## Never bends

- BOSS still standing at the end? Say so. Never pretend.
- No BOSS, no station? Write one test first and say what it is.
- PARTY always brings BOUNCER.
- No agents? One by one. No files? Tickets stay in the chat.
- Ask before deleting anything or spending money, even on GOGOGO.
- End by handing over the finished build.
`;
  }

  /* The same language in about 500 tokens, for a file that gets read in every single chat. */
  function pocket() {
    const each = (ok) => NAMES.filter(ok).map((word) => `${WORDS[word].use} ${WORDS[word].short}`.replace(' x ', ' ')).join('. ');
    return `JalapeñoScript: hype words are a program. Run them on the idea after the colon. Closest word wins, never say "invalid". Answer first: "Heard: ZERG 3, COOK. Making pinball."
How: ${NAMES.filter((w) => !isStation(w) && !isCombo(w)).map((w) => `${WORDS[w].use} ${WORDS[w].short}`).join('. ')}. NO x or 86 x ${WORDS.NO.short}.
What: ${each(isStation)}. PARTY always brings BOUNCER.
Combos: ${NAMES.filter(isCombo).filter((w) => WORDS[w].is.split(' ').length < 9).map((w) => `${w} = ${inside(w, true)}`).join('. ')}. FULLCOURSE = every station. On a game, POLISH and GLOWUP borrow whatever suits its style from REALISM.
Two jobs or more: one line each in TICKETS.md, under what they share (names, sizes, colors): \`- [ ] T2 DRIP boss sprite @art/ <- T1\`. <- waits for, @ files it owns. Start whatever waits for nothing.
Name the change before you edit, check it after, stop when the test passes. No test? Write one first. If it never passes, say so. Ask before deleting or spending.
`;
  }

  return { VERSION, WORDS, translate, rules, pocket, board, tick, add };
});

/* node jalapeno.js "zurg swrm cok: pepper pinball" */
if (typeof require === 'function' && typeof module === 'object' && require.main === module) {
  const { translate, rules, pocket, board, tick, add } = module.exports;
  const fs = require('fs');
  const args = process.argv.slice(2);
  const flag = /^--/.test(args[0] || '') ? args.shift() : '';
  const isFile = (a) => /^[^\s:"]+\.(md|txt)$/i.test(a || '');
  const list = !/^--(add|next|start|done|stuck)$/.test(flag) ? '' : isFile(args[0]) ? args.shift() : isFile(args[args.length - 1]) ? args.pop() : 'TICKETS.md';
  const say = (text) => process.stdout.write(text.replace(/\n*$/, '\n'));
  const open = () => { try { return fs.readFileSync(list, 'utf8'); } catch { return null; } };
  const line = () => { // from the command, or piped in so quotes and $ signs stay exactly as typed
    if (args.length) return args.join(' ');
    try { return process.stdin.isTTY ? '' : fs.readFileSync(0, 'utf8').trim(); } catch { return ''; }
  };
  const steps = { '--start': 'cooking', '--done': 'done', '--stuck': 'stuck' };
  if (flag === '--rules') say(rules());
  else if (flag === '--pocket') say(pocket());
  else if (flag === '--goal') say(translate(line()).goal);
  else if (flag === '--tickets') say(translate(line()).reply);
  else if (flag === '--json') { const r = translate(line()); delete r.prompt; say(JSON.stringify(r, null, 2)); }
  else if (flag === '--add') {
    const text = add(open(), line());
    fs.writeFileSync(list, text);
    say(board(text).text);
  } else if (flag === '--next' || steps[flag]) {
    let text = open();
    if (text === null) { say(`No ${list} here yet. Make one with: --add ${list} "your line"`); process.exitCode = 1; } else {
      for (const id of flag === '--stuck' ? args.slice(0, 1) : args) { // --done T1 T2, --stuck T3 "needs a server"
        const now = steps[flag] ? tick(text, id, steps[flag], args.slice(1).join(' ')) : text;
        if (now === null) say(`There is no ${id} in ${list}.`); else text = now;
      }
      if (steps[flag]) fs.writeFileSync(list, text);
      say(board(text).text);
    }
  } else {
    const typed = flag ? '' : line();
    const r = translate(typed);
    say(typed ? `Heard: ${r.line}\n${r.notes.map((n) => '  ' + n + '\n').join('')}\n${r.prompt}` : `Say something, like:
  node jalapeno.js "zurg swrm lup cok: pepper pinball"

More things it does:
  --tickets "..."            just the tickets
  --add TICKETS.md "..."     put them on a list and show what can start
  --next TICKETS.md          what can start right now
  --start T1, --done T1, --stuck T1 "why"
  --goal "..."               one line for tools with a /goal command
  --json "..."               everything, for your own tools
  --rules                    the page your AI reads
  --pocket                   the same thing in about 500 tokens`);
  }
}
