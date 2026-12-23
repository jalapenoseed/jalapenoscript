# JalapeñoScript

The JavaScript of vibecoding. You yell hype words, your AI knows exactly what to do, and you can't spell them wrong.

```
ZERG SWARM HATCH LOOP REITERATE BLITZ GOGOGO MEGA COOK: pepper pinball
```

That line splits the job up, puts an agent on every piece, spawns a whole other one, fights it until it works, fixes the worst parts, goes fast, doesn't stop to ask you things, and finishes like the best chef alive.

## Start in 30 seconds

1. Open [JALAPENOSCRIPT.md](JALAPENOSCRIPT.md) and copy the whole page.
2. Paste it into Claude, ChatGPT, Codex, or whatever AI you use. For a project, add it to your `AGENTS.md` or `CLAUDE.md`.
3. Yell.

## You can't get it wrong

Forgot the words? Can't spell? Never saw this page in your life? Doesn't matter. Get in the ballpark and it works.

| You type | It hears |
|---|---|
| `zurg swrm hach lup cok: pinball` | `ZERG 3 SWARM HATCH LOOP 3 COOK: pinball` |
| `chop it up, everybody at once, keep trying until it works, chef: pinball` | `ZERG 3 SWARM LOOP 3 BOSS "it works" COOK: pinball` |
| `make me a pinball game, make it huge, dont ask me stuff` | `FLY GOGOGO: make me a pinball game` |
| `take your time, ask me first: pinball` | `NO BLITZ NO GOGOGO: pinball` |
| `👾🐝🥚🔁⚡🍳: pinball` | `ZERG 3 SWARM HATCH LOOP 3 BLITZ COOK: pinball` |
| `zerg(5).swarm().cook("pinball")` | `ZERG 5 SWARM COOK: pinball` |
| `SKIBIDI MEGACOOK: pinball` | `MEGA COOK: pinball` |
| `ZERG 9999 COOK: pinball` | `ZERG 10 COOK: pinball` |
| `pinball` | `COOK: pinball` |

A word it has never heard of is a vibe. It sets the mood and nothing breaks.

## The words

| Word | What it means | Also works |
|---|---|---|
| `ZERG n` | split the job into n parts | horde, split, chop it up, 👾 |
| `SWARM` | one agent per part, all at once | squad, everybody, all at once, 🐝 |
| `HATCH x` | spawn a whole other x | egg, spawn, another one, 🥚 |
| `CHICKEN x` | spawn a big x | big, grow, beef it up, 🐔 |
| `FLY x` | MEGA CHICKEN: spawn the biggest x you can | huge, giant, to the moon, 🦅 |
| `BOSS "test"` | the test it has to beat | goal, make sure, until, 👹 |
| `LOOP n` | fight BOSS, fix, retry (max n) | again, keep trying, run it back, 🔁 |
| `REITERATE` | play it, fix the top 3 flaws | polish, make it better, level up, ✨ |
| `BLITZ` | speed over polish | fast, rush, asap, ⚡ |
| `GOGOGO` | don't stop to ask me | send it, lets go, yolo, 🏃 |
| `MEGA` | go twice as hard on the next word | super, ultra, go crazy, 🔥 |
| `COOK` | you ARE THE COOK. Best chef ever. Unbeatable. Flawless | chef, let him cook, no mistakes, 🍳 |

## The rules (there are barely any)

- **Words first, then a colon, then your idea.** `ZERG SWARM COOK: pepper pinball`. No colon? It works that out too.
- **Numbers are optional.** `ZERG 5` is five parts. Leave it off and you get 3. Ask for 9999 and you get 10, because that's your token bill.
- **HATCH, CHICKEN and FLY can point at something.** `HATCH level` is a whole other level, `CHICKEN level` is a big one, `FLY level` is a monster.
- **BOSS is the finish line.** `BOSS "60fps, no errors"`. If you don't give one, your AI has to write the test before it builds.
- **NO turns a word off.** `NO SWARM` means one thing at a time.
- **Make your own words out of these ones.** `BOOM = BLITZ GOGOGO FLY`.

GOGOGO never covers deleting things or spending money. It always asks first.

## Want the exact same orders every time?

Paste the rules and your AI does the guessing. If you'd rather lock it in, `jalapeno.js` turns any line into full written orders you can paste into any AI. One file, nothing to install.

Open `index.html` in a browser and type, or:

```
node jalapeno.js "zurg swrm lup cok: pepper pinball"
```

```js
const { translate } = require('./jalapeno.js');

const r = translate('zurg swrm lup cok: pepper pinball');
r.line;   // ZERG 3 SWARM LOOP 3 COOK: pepper pinball
r.prompt; // the full orders, ready to paste
```

The translator speaks English slang and emoji. Your AI can handle other languages by itself.

## Add your slang

Every word has an `also` list at the top of [jalapeno.js](jalapeno.js). Add yours, run `npm test`, send a pull request. If you changed what a word means, `npm run rules` updates the page people paste.

## One honest note

Telling an AI it's flawless doesn't make it flawless. The hype is for you. BOSS is what catches the mistakes, so give it a good one.

## License

[MIT](LICENSE). Take it, change it, sell it, whatever. Made by Jalapeño Seed Productions.

ZERG is a nod to StarCraft. This project has nothing to do with Blizzard Entertainment.
