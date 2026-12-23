# JalapeñoScript

A language for telling AIs what to build by yelling hype words at them.

If the person you're working with types a line like `ZERG SWARM COOK: pepper pinball`, however badly it's spelled, follow [JALAPENOSCRIPT.md](JALAPENOSCRIPT.md). It's one page.

## Working on this repo

- The words, what they mean and all their slang live in the `WORDS` table at the top of `jalapeno.js`. Change them there and nowhere else.
- Then run `npm run build`. It rewrites `JALAPENOSCRIPT.md`, `skills/jalapenoscript/SKILL.md`, `Modelfile` and `examples.jsonl`. Never edit those four by hand.
- The word table in `README.md` is written by hand, so update it too. The tests catch it if you forget.
- Run `npm test`. Everything passes before anything gets pushed.
- No dependencies, and `jalapeno.js` stays one file.
- It must never throw and never call anything a syntax error. Whatever someone types, find the closest thing they could have meant.
