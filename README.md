# JalapeñoScript

The JavaScript of vibecoding. You yell hype words, your AI knows exactly what to do, and you can't spell them wrong.

```
PREP SWARM LORE pepper king, DRIP his portrait, BANGER his theme LOOP COOK: pepper pinball
```

That line plans the job as tickets, writes the story first, draws the portrait and scores the theme at the same time, retries whatever fails its test, and finishes like the best chef alive.

## Start in 30 seconds

**You code with an agent** (Claude Code, Codex, Cursor, Copilot, Gemini CLI and dozens more):

```
npx skills add jalapenoseed/jalapenoscript -g
```

**You chat with an AI.** Paste [POCKET.md](POCKET.md) into it. That's the whole language in about 580 tokens, small enough to live in your `AGENTS.md` or `CLAUDE.md`. Want every detail? Paste [JALAPENOSCRIPT.md](JALAPENOSCRIPT.md) instead.

Then yell.

## You can't get it wrong

Forgot the words? Can't spell? Never saw this page in your life? Doesn't matter. There are over 1,200 ways to say these words, and close enough counts.

| You type | It hears |
|---|---|
| `zurg swrm hach lup cok: pinball` | `ZERG 3 SWARM HATCH LOOP 3 COOK: pinball` |
| `chop it up, everybody at once, keep trying until it works, chef: pinball` | `ZERG 3 SWARM LOOP 3 BOSS "it works" COOK: pinball` |
| `make me a pinball game, make it huge, dont ask me stuff` | `FLY GOGOGO: make me a pinball game` |
| `pinball needs better lighting and a story` | `REITERATE GLOW LORE: pinball` |
| `polish the ttxtures and sounds in pinball` | `POLISH SKIN BANGER: pinball` |
| `nice! now make pinball look real` | `REALISM: pinball` |
| `make pinball pop` | `POLISH: pinball` |
| `add god rays and splashes to pinball` | `GLOW god rays WIGGLE splashes: pinball` |
| `86 the music, surprise me: pinball` | `NO BANGER SPICE 7: pinball` |
| `take your time, ask me first: pinball` | `NO BLITZ NO GOGOGO: pinball` |
| `👾🐝🥚🔁⚡🍳: pinball` | `ZERG 3 SWARM HATCH LOOP 3 BLITZ COOK: pinball` |
| `zerg(5).swarm().cook("pinball")` | `ZERG 5 SWARM COOK: pinball` |
| `SKIBIDI MEGACOOK: pinball` | `MEGA COOK: pinball` |
| `ZERG 9999 COOK: pinball` | `ZERG 10 COOK: pinball` |
| `keep going` | `LEFTOVERS` |
| `pinball` | `COOK: pinball` |

A word it has never heard of is a vibe. It sets the mood and nothing breaks.

## The words

### Moves: how to work

| Word | What it means | In code | Also works |
|---|---|---|---|
| `ZERG n` | split the job into n parts | `job.split(n)` | horde, split, chop it up, 👾 |
| `SWARM n` | one agent per part, up to n at once | `Promise.all()` | squad, everybody, subagents, 🐝 |
| `HATCH x` | spawn a whole other x | `new X()` | egg, spawn, another one, 🥚 |
| `CHICKEN x` | spawn a big x | `new X({ big: true })` | big, grow, beef it up, 🐔 |
| `FLY x` | MEGA CHICKEN: spawn the biggest x you can | `new X({ size: 'max' })` | huge, giant, to the moon, 🦅 |
| `BOSS "test"` | the test it has to beat | `assert()` | goal, make sure, until, 👹 |
| `LOOP n` | fight BOSS, fix, retry (max n) | `retry(n)` | again, keep trying, run it back, 🔁 |
| `REITERATE` | play it, fix the top 3 flaws | `flaws.slice(0, 3)` | improve, make it better, level up, ✨ |
| `BLITZ` | speed over polish | `MVP` | fast, rush, asap, ⚡ |
| `GOGOGO` | don't stop to ask me | `--yes` | send it, lets go, yolo, 🏃 |
| `MEGA` | go twice as hard on the next word | `!important` | super, ultra, go crazy, 🔥 |
| `COOK` | you ARE THE COOK. Best chef ever. Unbeatable. Flawless | `main()` | chef, let him cook, no mistakes, 🍳 |
| `PREP` | write the tickets first, then build | plan mode | plan first, map it out, mise en place, 📋 |
| `TICKETS` | show what's done, cooking and left | `queue.status()` | whats left, where are we, status, 🎫 |
| `LEFTOVERS` | carry on from the tickets, not the old chat | `git stash pop` | continue, keep going, carry on, 🥡 |
| `CRITIC` | a fresh agent tries to break it | code review | double check, roast it, fresh eyes, 🧐 |
| `SIMMER` | the least effort that still beats BOSS | `--effort low` | save tokens, low heat, dont overthink it, 🪙 |
| `SPICE n` | how wild to get, 0 to 10 | `temperature` | surprise me, get weird, get creative, 🌶 |
| `NO x` | leave x out, or turn a word off | `delete` | 86, skip, cut, without |

86 is what kitchens say when something is off the menu. `86 multiplayer` works.

### Stations: what to work on

Point one at something or leave it open: `DRIP`, `DRIP boss sprite`. Each one comes with its own test, so "done" means something even when you forget to say it.

| Word | In a game | In an app | It's done when |
|---|---|---|---|
| `LORE x` | story, names, dialogue | every word on the screen | no contradictions, no placeholder text |
| `DRIP x` | art, sprites, models, icons | icons, pictures, brand | reads at its smallest size, one style throughout |
| `SKIN x` | textures, materials | surfaces, themes | no seams, no stretching, same sharpness everywhere |
| `GLOW x` | lighting, shadows, mood | depth, light and dark mode | what matters stands out, even in the darkest scene |
| `WIGGLE x` | animation | transitions, little movements | clean loops, no sliding feet, never delays input |
| `BANGER x` | music, sound | sounds for taps and alerts | no clipping, clean loops, mute works |
| `FACE x` | screens, menus, HUD | pages, forms, buttons | fits phone to big screen, nothing cut off, 4.5:1 text contrast |
| `JUICE x` | UX, how it feels to use | easy, quick, obvious | every press answers in 100 ms, a first-timer needs no help |
| `GUTS x` | rules, logic, saving | logic, data, backend | start to finish with no errors, saves load back the same |
| `NITRO x` | speed, no lag | load time | 60 fps at the busiest moment, ready in 3 seconds |
| `PARTY x` | multiplayer, accounts, chat | accounts, sharing, sync | two devices stay in sync, one can drop out and rejoin |
| `BOUNCER x` | security, who gets in | logins, privacy, permissions | server checks every request, nobody touches anyone else's data, no secret keys shipped |

Every PARTY brings a BOUNCER. Connect people and the security ticket shows up by itself.

### Combos: one word, whole order

| Word | What it does | Also works |
|---|---|---|
| `POLISH` | finish what's already there: SKIN GLOW WIGGLE JUICE NITRO PARTY BOUNCER | make it pop, finishing touches, 💅 |
| `GLOWUP` | make it look amazing: DRIP SKIN GLOW WIGGLE FACE | make it pretty, makeover, remaster, 💄 |
| `REALISM x` | make x look real: true materials, true light, true motion | make it realistic, look real, lifelike, 📸 |
| `HYPERREALISM x` | REALISM until x passes for a photo | hyperrealistic, photorealistic, make it look like a photo |
| `CUTSCENE` | one story scene: LORE DRIP WIGGLE BANGER | cinematic, trailer, 🎬 |
| `DRIVETHRU` | quick and cheap, just to try it: BLITZ SIMMER GOGOGO | prototype, whip it up, microwave it, 🍟 |
| `SLOWCOOK` | do it right: PREP LOOP REITERATE CRITIC | low and slow, no shortcuts, 🍲 |
| `FULLCOURSE` | all 12 stations, planned and checked: PREP SWARM, everything, CRITIC | the works, everything on it, 🍽 |

`POLISH GLOW BANGER` polishes only the lighting and sound. Or make your own: `BOOM = BLITZ GOGOGO FLY`.

### REALISM means something here

Ask an AI for "realistic" and it guesses. `REALISM` asks for these by name, in the order you'd build them:

- **Plain blocks** first, everything flat gray, until the sizes, camera and light look right
- **SKIN**: photoscanned assets, procedural noise, normal maps, roughness maps, displacement, subsurface scattering, leaf translucency, metallic flake paint
- **GLOW**: ambient occlusion, soft directional shadows, dynamic reflections, planar reflections, water caustics, fresnel rim light, volumetric fog, volumetric dust, god rays
- **WIGGLE**: cloth simulation, splash particles, motion blur
- **NITRO**: then it gets the frame rate back

![Two peppers on a rock in a pool, twice. On the left, smooth plastic shapes over flat blue paint. On the right, wet peppers, rough stone, clear water with light moving on the bottom, and mist.](realism.jpg)

Same shapes, same sun. No effects on the left, ten of them on the right.

![A car in a barn, twice. On the left, a few plain gray boxes. On the right, a green jalapeño-shaped hot rod with sparkling metal-flake paint and chrome, bouncing in a puddle on wet cobblestones, with sunbeams, dust, leaves lit from behind and a checkered flag.](lowrider.jpg)

Same car, same barn. Plain blocks on the left. On the right, the show-offs: flake paint, displacement, glowing leaves, live reflections, god rays, dust, cloth, splashes and motion blur.

Both are one shader each, made from code alone, nothing downloaded. Open [realism.html](realism.html) and [lowrider.html](lowrider.html) in a browser to turn the effects off one at a time.

`HYPERREALISM` is the same list, pushed until it passes for a photo. `POLISH` and `GLOWUP` borrow the show-offs, from god rays to splashes, in the game's own style. A pixel game gets pixel splashes.

[REALISM.md](REALISM.md) is the recipe your AI reads before it starts: how to do each one right, what it's called in Three.js, Godot and Unreal, and how to tell it worked. The skill opens only the names for your engine.

`REALISM water` is about the water. `REALISM GLOW` does only the light. `REALISM NO fog` leaves out the fog. Got your own list of effects? Paste it, one per line, and each one lands on the right ticket.

## Tickets

Two jobs or more and your AI keeps a list, one line each, in `TICKETS.md`. This is `polish pinball`:

```
- [ ] T1 SKIN textures, materials, and in a game: displacement, leaf translucency, metallic flake paint
- [ ] T2 WIGGLE animation, and in a game: cloth simulation, splash particles, motion blur
- [ ] T3 PARTY multiplayer, accounts, chat
- [ ] T4 GLOW lighting, shadows, mood, and in a game: soft shadows, dynamic reflections, volumetric dust, god rays <- T1
- [ ] T5 JUICE UX, how it feels to use <- T2
- [ ] T6 BOUNCER security, who gets in <- T3
- [ ] T7 NITRO speed, no lag <- T3 T4 T5
```

`<-` means it waits for that ticket. So these seven jobs take three rounds instead of seven, and nobody lights a scene before the textures exist. Add `@src/table.js` to say which files a ticket owns, and two agents never fight over one.

It's plain Markdown, so you can read it, edit it, and pick it up in a new chat with `LEFTOVERS`. The script tells your AI what to start next without rereading the list:

```
node jalapeno.js --add TICKETS.md "add multiplayer to pinball"
node jalapeno.js --done T1
node jalapeno.js --next
```

## It fits the tools you already use

| You yell | What happens |
|---|---|
| `PREP` | Plan first. You see the tickets and say go. |
| `ZERG 4 SWARM` | Subagents, each with its own ticket and its own files. |
| `LOOP 5 BOSS "all tests pass"` | A goal loop with a real finish line and a limit. |
| `CRITIC` | A review by an agent that didn't write the code. |
| `SIMMER` | Lower effort, smaller model, fewer tokens. |
| `LEFTOVERS` | A new chat that starts from the list instead of the old conversation. |

Using a tool with a `/goal` command? `node jalapeno.js --goal "LOOP 5 COOK: pinball"` writes the line for you, with the proof it has to show and a cap on turns.

## What it costs

| | Tokens |
|---|---|
| The skill, installed but not in use | about 120 |
| The skill, in use | about 950 |
| The pocket version | about 580 |
| The full page | about 1,440 |
| The realism recipe with your engine's names, only when you say REALISM | about 2,300 |
| Typing `polish pinball` | 4 |
| The written orders that stands for | about 490 |

Counted with OpenAI's o200k tokenizer. Other models land a little higher or lower. Whispering in lowercase is about a quarter cheaper than yelling, if you're counting.

The habits built into the rules come from tests other people ran:

- **Talking short barely helps.** [JetBrains tried](https://blog.jetbrains.com/ai/2026/07/speak-to-ai-agents-like-cavemen-tosave-tokens/) a skill that makes agents talk like cavemen. It promised 65% fewer output tokens and saved 8.5%, because most of what an agent writes is code.
- **Saying what you'll change first helps a lot.** Agents that [planned each edit and checked it after](https://arxiv.org/abs/2611.13241) used 24% to 54% fewer tokens on one hard benchmark, depending on the model, and solved about as many tasks.
- **More agents cost more unless the work really splits.** [One team](https://arxiv.org/abs/2606.00953) saw plain file-by-file splitting cost 60% more for 3.2% better results. Keeping files that belong together with one agent, and releasing work once what it waits for is done, cut the cost by up to 35%. That's what `@` and `<-` are for.

Those are their numbers, not ours. Nobody has put JalapeñoScript itself through a benchmark yet.

## The rules (there are barely any)

- **Words first, then a colon, then your idea.** No colon? It works that out too.
- **Numbers are optional.** Leave them off and you get 3 parts, 4 agents at once, 3 tries and spice level 7. Ask for 9999 and you get 10, because that's your token bill.
- **After a word in CAPS, lowercase words are the thing it's about.** `HATCH volcano level`, `BANGER his theme`.
- **BOSS is the finish line.** `BOSS "60fps, no errors"`. No BOSS? Stations bring their own, and anything else gets a test written before it's built.
- **GOGOGO never covers deleting things or spending money.** It always asks first.

For the grammar people, the tidy way to write it. Nothing is ever a syntax error.

```
program = { command } [ ":" idea ]
command = [ "NO" | "86" | "MEGA" ] WORD [ number ] [ thing ]
thing   = lowercase words | "quoted words"
ticket  = "- [" mark "]" id WORD [ thing ] { "@" file } [ "<-" { id } ] [ "| boss:" test ]
mark    = " " to do | "~" cooking | "x" beat its boss | "!" stuck | "-" cut
```

## Make your AI come with it

**The skill** is words plus one small script that keeps the ticket list. No network, no dependencies, and it only touches the list you point it at.

**Models on your own computer.** Download the [Modelfile](Modelfile) and bake it into any [Ollama](https://ollama.com) model:

```
ollama create jalapeno -f Modelfile
ollama run jalapeno
```

**Your own bot.** Put `require('./jalapeno.js').pocket()` in the system prompt.

**Your own tools.** `node jalapeno.js --json "polish pinball"` gives you the tickets, what waits for what, and how hard to think about each one.

**Training a model?** [examples.jsonl](examples.jsonl) is 1,000 messy lines with the right answers, in chat format. It's MIT licensed, so help yourself. Your model needs it to cook.

**Are you an AI?** Read [POCKET.md](POCKET.md). It's six lines. It tells you how to split the job, what done means, and how to spend fewer tokens getting there.

## Want the exact same orders every time?

`jalapeno.js` turns any line into full written orders you can paste into any AI, even one that has never heard of this. One file, nothing to install. Open `index.html` in a browser and type, or:

```
node jalapeno.js "zurg swrm lup cok: pepper pinball"
```

```js
const { translate, board } = require('./jalapeno.js');

const r = translate('polish pinball');
r.line;    // POLISH: pinball
r.tickets; // seven of them, in an order that works
r.prompt;  // the full orders, ready to paste
r.goal;    // one line for a /goal command

board(textOfTicketsMd).next; // what can start right now
```

The translator speaks English slang and emoji. Your AI can handle other languages by itself.

## Add your slang

Every word has an `also` list at the top of [jalapeno.js](jalapeno.js), and stations have a `things` list for the exact stuff people name, like "title screen". Add yours, run `npm run build` and `npm test`, then send a pull request.

## One honest note

Telling an AI it's flawless doesn't make it flawless. The hype is for you. BOSS is what catches the mistakes, so give it a good one.

## License

[MIT](LICENSE). Take it, change it, sell it, whatever. Made by Jalapeño Seed Productions.

ZERG is a nod to StarCraft. This project has nothing to do with Blizzard Entertainment.
