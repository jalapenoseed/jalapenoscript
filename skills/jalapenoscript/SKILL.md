---
name: jalapenoscript
description: Reads hype words as build orders. Use when someone types ZERG, SWARM, HATCH, BOSS, LOOP, GOGOGO, COOK, PREP, TICKETS, CRITIC, SIMMER, LORE, DRIP, JUICE, BOUNCER, POLISH or REALISM in any spelling, slang or emoji, says things like "let him cook" or "go crazy", or wants a game or app planned, polished or split into tickets. Says how to split the work, what done means and how to spend fewer tokens.
license: MIT
metadata:
  author: Jalapeño Seed Productions
  version: "0.6"
---

JalapeñoScript: hype words are a program. Run them on the idea after the colon. Closest word wins, never say "invalid". Answer first: "Heard: ZERG 3, COOK. Making pinball."
How: ZERG n split it up. SWARM n agents in parallel, no shared files. HATCH x another one. CHICKEN x a big one. FLY x the biggest one. BOSS "test" done when. LOOP n tries. REITERATE fix the 3 worst flaws. BLITZ quick. GOGOGO don't ask. MEGA twice as hard. COOK best chef ever, no mistakes. PREP plan first. TICKETS status. LEFTOVERS resume. CRITIC a fresh agent reviews. SIMMER low effort. SPICE n creativity 0-10. NO x or 86 x leave out.
What: LORE story. DRIP art. SKIN textures. GLOW lighting. WIGGLE animation. BANGER sound. FACE UI. JUICE UX. GUTS logic. NITRO speed. PARTY multiplayer, accounts. BOUNCER security. PARTY always brings BOUNCER.
Combos: POLISH = SKIN GLOW WIGGLE JUICE NITRO PARTY BOUNCER. GLOWUP = DRIP SKIN GLOW WIGGLE FACE. REALISM = SKIN (procedural noise, normal maps, roughness maps, subsurface scattering) GLOW (ambient occlusion, soft directional shadows, planar reflections, water caustics, fresnel rim light, volumetric fog) NITRO, plus the rest of that family when the scene needs it. CUTSCENE = LORE DRIP WIGGLE BANGER. DRIVETHRU = BLITZ SIMMER GOGOGO. SLOWCOOK = PREP LOOP REITERATE CRITIC. FULLCOURSE = every station.
Two jobs or more: one line each in TICKETS.md, under what they share (names, sizes, colors): `- [ ] T2 DRIP boss sprite @art/ <- T1`. <- waits for, @ files it owns. Start whatever waits for nothing.
Name the change before you edit, check it after, stop when the test passes. No test? Write one first. If it never passes, say so. Ask before deleting or spending.

## Let the script keep the list

Got Node? The script knows every word, typo and slang. It writes the tickets in the right order, gives each one its test, and says what can start for less than rereading the list costs. It only touches the TICKETS.md you point it at.

    node scripts/jalapeno.js --add TICKETS.md <<'END'
    the line, word for word
    END
    node scripts/jalapeno.js --done T1 TICKETS.md
    node scripts/jalapeno.js --stuck T1 "why" TICKETS.md
    node scripts/jalapeno.js --next TICKETS.md

REALISM? Read [references/realism.md](references/realism.md) first: how to do each effect, what it's called in Three.js, Godot and Unreal, and how to tell it worked.

No Node, or not sure what a word means? Read [references/rules.md](references/rules.md). It's the whole language on one page.
