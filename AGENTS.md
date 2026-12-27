# JalapeñoScript

A language for telling AIs what to build by yelling hype words at them.

If the person you're working with types a line like `ZERG SWARM COOK: pepper pinball`, however badly it's spelled, follow [JALAPENOSCRIPT.md](JALAPENOSCRIPT.md). It's one page. Short on room? [POCKET.md](POCKET.md) is the same thing in six lines.

## Working on this repo

- The words, what they mean, their tests and all their slang live in the `WORDS` table at the top of `jalapeno.js`. Change them there and nowhere else.
- Slang people also use in normal sentences ("board", "level up", "at the same time") goes in `nouns` or `COMMON`, so it never gets pulled out of someone's idea.
- Slang that names one exact thing ("title screen", "water caustics") goes in `things`. The ticket keeps it word for word.
- Then run `npm run build`. It rewrites `JALAPENOSCRIPT.md`, `POCKET.md`, everything in `skills/`, `Modelfile` and `examples.jsonl`. Never edit those by hand.
- `REALISM.md`, `realism.html` and `lowrider.html` are written by hand and copied into the skill by the build, which gives each engine's names a file of their own. Check an engine name against its docs before you add it, they change every release.
- The word tables in `README.md` are written by hand, so update them too. The tests catch it if you forget.
- Run `npm test`. Everything passes before anything gets pushed.
- No dependencies, and `jalapeno.js` stays one file.
- It must never throw and never call anything a syntax error. Whatever someone types, find the closest thing they could have meant.
- `POCKET.md` and the skill get read over and over, so every word in them costs somebody tokens. The tests hold them to a size.
