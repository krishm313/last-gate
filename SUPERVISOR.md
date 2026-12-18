# Last Gate — Supervisor plan (Phase 10 onward)

Started 2026-11-27. The owner asked for this to run from start to end without needing to step in.
This file is the source of truth for that work: every wake reads it, takes the next open item, and
records what happened. Chat memory is never the plan.

## Direction (decided — not re-litigated each cycle)
The game is feature-rich and polished. Its real gaps are (1) nobody but the owner has played it,
(2) "it feels like I finished it / repetitive" — a run-structure problem, not a juice problem,
(3) the codebase is heavy (render.ts is over 7,000 lines), which slows every change.
So: get it ready for real players first, then deepen replayability, keep game feel and code health
as steady lanes, and grow content on a rhythm.

## Stages
**Stage A — Ready for players (short term)**
- A0 Dated checks missed while idle: Nov 23 (Endless "Tidal Week" twist + weekly quest pool),
  Nov 24 (daily `CLERIC_FROM`). Verify they behave on today's date.
- A1 First five minutes: play a fresh save like a new player (real taps, phone viewport, bot
  personas: careless / rusher / turtle). Fix every confusing, flat or slow moment until chapter 1's
  first two nights feel great.
- A2 Stability: low-end phone perf (CPU-throttled fights, quality tiers), save robustness (fuzzed and
  old saves load; every save field survives sanitizeSave), finish Phase 7 leftovers S3/S4 if open.
- A3 Shareable: proper app name/icon/splash, installable, share-link preview (title, image).
- A4 Player stats — PARKED: sending any data off the device needs the owner's explicit OK
  (privacy). Do not build external telemetry. Local-only insight is fine.

**Stage B — Replay depth (medium term)**
- B0 Audit first: list every run-to-run variety system that exists (blessings, rule cards, night
  events, visitors, weather, layouts, heat, elites, weapons, pets…) and how often each actually
  changes decisions. Design from the gaps, not from scratch.
- B1 Runs that play differently: choices that define a run's strategy (build archetypes that
  change how you play, not just bigger numbers).
- B2 Reasons to come back after chapter 10: long goals, Endless/weekly rewards that matter.
- B3 Refactor while touching: split render.ts by area as code is changed (no big-bang rewrite).

**B0 audit (2026-11-27)** — variety that exists: 44 blessings (8 rule-changers + combos), tower paths,
night events, visitors (merchant/shrine), weather, mirrored layouts, Heat, elites, weekly/daily twists,
hero weapons, pets, building masteries. Finding: almost all of it changes *numbers* or *the moment*,
not *strategy*. Every run unlocks the same buildings on the same nights at the same prices, so the best
build order is the same every run — the root of "I finished it / repetitive". Gap to fill: a choice
before the run that changes what you build and how you play.
**B1 design — War Banners**: in the chapter sheet (next to Heat, once chapter 1 is cleared; never a
mid-game prompt), pick one banner for the run — each a real strategic fork with an upside and a
cost: Iron Bastion (walls), Hunter's Pact (hero economy), Siege Engineers (catapults/mage early,
towers capped), Golden Hoard (rich start, tougher foes), Levy (soldiers), Pyre Lords (burning arrows).
Unlock gradually by stars. Each validated with campsim (bot win rate near the no-banner baseline).

**Stage C — Grow (long term, on a rhythm)**
- C1 New content on a cadence (a chapter / enemy / hero per batch), each with a designed hook.
- C2 Revisit priorities with whatever signal exists (owner reactions, bot fun metrics).

**C1 batch 2 — Chapter 11 "The Storm Coast" (design, 2026-11-27)** — built behind `CH11_ENABLED`
(src/core/features.ts) and switched on only when every slice is done.
- Hook: a wind-lashed sea cliff where storms roll in most nights — lightning can smoke out a tower,
  so you spread your defence; the boss calls the storm down on purpose.
- Affixes: "Squall: storms most nights" (storm weather odds high) · "Gale: flyers +20% speed".
- Waves: the late-game cast in new combinations (Siege Towers, Bombers, Shield Walls, Climbers,
  Stalkers, Wraiths, Imps); a mid-chapter mini-boss (Bone Dragon, reduced HP) and the finale.
- Boss — **The Thunder Giant**: the walking boss body tinted storm-blue with a crackling aura;
  signature (enraged) "thunder": three telegraphed lightning strikes on towers / wall ahead of it
  (stun + wall damage), plus the arena theme (rain-grey tint, blue sparks).
- Terrain: new "coast" palette (grey-green windswept pines, pale sand, sea spray) via the
  propgen tint pipeline; mood 11 everywhere a chapter mood is mapped.
- Kingdom: an 11th landmark, a 3D **Storm Lighthouse** on the cliff edge.
- Plumbing: heatAllowed / endless scenery / weekly pools take chapter 11; chapter 11 unlocks after
  10; achievements stay "chapters 1–10" (no retroactive goalpost moves).
Slices: (1) flag + chapter data + plumbing [hidden] → (2) terrain palette + mood → (3) boss +
signature + arena → (4) lighthouse landmark + Bestiary/portraits → (5) balance + full playtest →
switch on, ROADMAP line.

**C1 batch 3 — decision (2026-11-27): a new building, the Ballista.** A new hero was considered and
deferred: heroes use painted character art cut from the owner's artwork; KayKit 3D renders would not
match it. A building fits the 3D prop pipeline and adds a real decision. Ballista: a mounted bolt
thrower on a new pad behind the wall; slow, very heavy bolts that pierce every foe in a line (great
against Shield Walls / packed columns, weak against spread swarms); 3 levels with distinct 3D looks;
mastery at max level. Bot builds it like any plot → tune cost/damage with campsim A/B.

**C1 batch 5 — Chapter 12 "The Blossom Pass" (design, 2026-11-27)** — chosen over a new hero (still
blocked on painted hero art) and over more small drops (banners/buildings just landed). Built behind
`CH12_ENABLED` (src/core/features.ts), switched on only when every slice is done.
- Hook: a spring mountain pass, petals on the wind — the horde's last two generals come at you
  *together*. The first chapter with two bosses at once.
- Affixes: "Warbands: tighter packs" (chapter.warbands: 3 of every 6 foes arrive clustered) · "Fury:
  gate damage +50%" (gateDamageMult 1.5). (Rockslide dropped in slice 5: no mechanic worth its art.)
- Waves: the full late cast, packs weighted to mixed melee + support (Banner-bearers, Shamans with
  Shield Walls); mini-boss night 5 (Ogre Champion + Marsh Troll together, reduced HP — a rehearsal).
- Boss — **The Twin Generals**: two boss bodies (jade and crimson tints) sharing one boss bar
  (summed HP). Each has a half-strength signature (jade: summons a Banner-bearer escort; crimson:
  charges a wall segment). When one falls the survivor enrages: +30% speed and damage, signature
  every 6 s, and a short "vengeance" roar (camera pan + banner). Arena theme: petal motes, warm rose tint.
- Terrain: palette 12 "blossom" (fresh spring green, pink-blossom canopies by HSV-tinting the summer
  props), mood 12 everywhere a mood is mapped; petals as the chapter's leaf fall.
- Kingdom: a 12th landmark, a 3D **Blossom Shrine** (small timber gazebo under a pink tree).
- Plumbing: like ch11 — isCampaignChapter, Endless scenery/boss rotation, weekly pool, heat; HP table
  entry (CAMP_CHAPTER_HP[12] ≈ 3.2 — tune); achievements unchanged + a "Twinbreaker" trophy.
Slices: (1) flag + chapter data + plumbing [hidden] → (2) terrain palette + mood + petals → (3) Twin
Generals (two-boss bar, enrage-on-partner-death, signatures, arena) → (4) shrine landmark + Bestiary /
portraits + trophy → (5) affixes + balance (campsim L8/L10 vs ch11) + full playtest → switch on.

## Lanes inside every batch (rough share)
40% current stage item · 30% game feel & animation · 20% bugs / perf / code health · 10% wild idea.

## Each cycle
1. Read this file + ROADMAP "Shipped". Pick the next open item (stage order; lane mix per batch).
2. Check: typecheck, all tests, phone-viewport screenshots with real taps.
3. Build one small, complete slice. Verify by LOOKING (frame strips at phone scale).
4. Gates — revert instead of shipping if any fails:
   - tests + typecheck green;
   - balance: campsim A/B within noise on affected chapters (sim changes only); siegesim
     100/100/100/66/28/47; chapter 1 stays easily winnable;
   - perf: late-game chapter 10 draw median ≤ ~6 ms at 1×, no new stutter;
   - clarity: effects never hide threats or text; nothing to read mid-fight beyond a few words;
   - new plots/pads: clear of every other plot (≥ 2 × plotHalf) and of the tree lines, in both layouts.
5. Commit + push (goes live), add a ROADMAP "Shipped" line, tick the item here, log below.
6. Re-arm the wake-up. At the end of each batch (about every 12–24 h) write the owner a summary.

## Hard rules
Side mini-games stay off · never remove a feature the owner liked without asking · no external data
collection · balance-neutral unless the item is about balance · nothing unrelated to this game lives
in this repo.

## Log (newest first)
- 2026-12-18 (loop) No owner feedback yet; 2f7314a deploy green. M5: RELIC_ELITE_CHANCE 0.08 (hashed per foe id, not in Siege Lord); RunSummary.missions / relics → end-screen rows. Test +1 (relics 7). campsim L3 ch3/ch5 identical (few elites on Normal). Browser: end screen rows + codex toast, no errors.
- 2026-12-18 (loop) No owner feedback yet on Phase 14; aab482b deploy green. M4 shipped: escort mission (cart 100 hp, rolls 34 px/s while the King is within 70, foes beside it deal 0.5× wall damage/s; to the gate then through). Mission mix hunt 27 / shrine 24 / rescue 24 / escort 25%. Tests +2 (missions 9). campsim L3 40: ch3 57%, ch5 5% (noise vs 65 / 8); bot delivers ~60% of carts. Browser: cart + health bar render, no errors.
- 2026-12-18 M3 Relics shipped: src/camp/relics.ts (12 relics, nextRelic hashed — no run RNG), granted on each mission success (grantRelic: stat relics apply via mods / abilityCooldown; others checked where they act: dash cd, dash hit heal + lightning fork, hunter's mark in damageEnemy, phoenix in damageHero, midas / dawnbanner in endMission, lantern in rollMission + shrine rate). save.relics (sanitised) = Relic Codex: +40 gold per first find, +500 full set (not in dailies / Siege Lord). HUD relic column (right edge), find banner + codex toast, Trophies-tab Codex grid. Tests: tests/relics.test.ts (6). campsim L3 40 runs: ch3 68%, ch5 8%, ch8 0% (unchanged within noise). Browser: banner, relic column, Codex page, no errors. Phase 14 done.
- 2026-12-18 M2 dash-strike shipped: DASH {dist 120, time 0.16 s, cd 4 s, 3.5× shot damage, radius 26, knock 16}; invulnerable mid-lunge (damageHero), the wall still blocks; Dash button left of the ability (cooldown fill), Shift / E, gamepad LB; afterimages, wind streak, hit sparks, whoosh sfx; help list lines for dash + missions. Bot never dashes → balance sims unchanged (ch3 identical, 65%). Caught + fixed a dropped `h.moving` reset (NaN after a dash) via tests/dash.test.ts (3). Browser check: no errors.
- 2026-12-18 OWNER: "the game is getting boring" → picked nights feel the same + too passive + nothing new to chase; scope "do whatever u think". Phase 14 "Play, not watch": M1 Night Missions → M2 hero dash-strike → M3 Relics. M1 shipped: rollMission (hashed, 70% of eligible nights from night 2; never boss / breather / final nights, dailies, Siege Lord, Boss Rush); hunt = toughest walker on tonight's roster ×1.5 HP, warded (non-hero damage ×0.5, burns too), fails if he reaches the wall; shrine = 9 s in a ground ellipse (52×26); rescue = reach the villager (lumberjack sprite) within 45 s, they follow, saved past the gate. Reward 14+4·wave gold + full ability charge. Bot does missions only when nothing to spend (first tries: bot neglected spending → ch3 48→25%). campsim 40 runs L3: ch1 100%, ch3 65% (was 48), ch5 8% (was 10) — within noise; bot completes some, fails some. HUD mission chip, toast, success banner, shrine rune circle + stone, champion gold ring + crown chevron, villager "!" bubble, night light pools, edge arrows. Tests: tests/missions.test.ts (7). Checked each type in the browser, no errors.
- 2026-12-07 Daily check: deploys green (last 3 runs success), tsc + vitest pass, tree clean. No owner feedback yet; holding the bigger new-art items (robed-caster animation, distinct boss silhouettes) for owner direction.
- 2026-12-06 Graphics review: combat close-ups (ch3 night: hit sparks, coin glints, foe glows, floating text) read well — no glaring offender left. Graphics pass so far: Shiba hound, Bone Dragon / Frost Wyrm, moonlit nights, per-boss looks, animated Knight / Shield, caster flame flicker. Further big wins need new art (true robed-caster animation, distinct boss silhouettes) or owner direction. Loop slowed to daily pending owner feedback.
- 2026-12-06 Graphics: robed casters reviewed in motion (frame strips): Hag / Shaman read fine gliding at game scale; what looked dead was the painted hand flame. drawSprite now lays a live flickering additive glow over the flame / wisp of elite_mage (Shaman, Hag), Wraith and Stalker (HAND_FLAME table, positions measured from the sprites). Checked in game, no errors.
- 2026-12-06 Graphics: six foes still walked as a single still sprite with sheared legs (shield, knight, shaman, wraith, stalker, hag) beside fully frame-animated ones. Knight + Shield now use knight_anim — the horned footman's sheet gradient-mapped to steel and red (scripts/anim/bosses.py EXTRA; recolor.py's luminance LUT gave monochrome mud, rejected) — with real walk / attack / hit / death frames; the Shield carries the tower shield like the Phalanx. Robed casters (shaman, wraith, stalker, hag) have no matching sheet: left as is. Checked in game, no errors.
- 2026-12-06 Graphics review: daytime build phase in ch1 / 4 / 8 / 12 — reads well (distinct chapter palettes, props, ponds, blossom trees); no glaring offender. Regular-foe close-ups via spawning were inconclusive (defenders kill them before the crop) — next time draw sheets in-page. Loop slowed to 6 h pending owner feedback on the graphics pass (hound, dragon, nights, boss looks).
- 2026-12-05 Graphics: boss close-up review found 10 bosses (troll, warlord, golem, colossus, magma, drowned, blood lord, thunder giant, both generals) all drew the same ogre sheet. Each now has its own look: scripts/anim/bosses.py gradient-maps boss_anim.webp per boss (shadow→mid→highlight ramp keeps the painted shading) and repaints the loincloth / cape (saturated-red mask, cleaned by a morphological opening so skin doesn't speckle); baked foot light patch left alone. First tries (hue-split skin / gear / cloth) were blotchy — the sheet is all warm browns. +4.1 MB (webp q82; each sheet loads only when its boss appears). Checked every row (walk / attack / hit / death) and in game, no errors.
- 2026-12-05 Graphics: night is moonlit instead of a flat navy wash — darkness layer is a radial gradient (thinnest toward the moon top-left where foes approach, deepest in the bottom corners, cooler blue) plus a faint additive moon sheen. A/B screenshots with weather forced clear (ch1, ch9): field and foes read clearer up top, less green murk. Also reviewed ch3/6/9/11 nights: no other glaring offender.
- 2026-12-05 Graphics: tried Quaternius "Ultimate Stylized Nature" (CC0) trees/bushes/rocks as prop replacements — rendered with our camera/light per tint, but at game scale (~90 px) they read as speckly and sparse beside the chunky smooth props (their bushes and rocks clearly worse); not adopted, nothing committed. Bone Dragon rebuilt (worst-looking boss in in-game review: stick-line wings, box skull): horned tapered skull with glowing sockets and fangs, spiked neck, ribs arching over a glowing core, spiked tail with blade; wing now jointed (arm, forearm, four fingers, thumb claw) with a scalloped, faintly lit membrane that reads at night; atlas ~2x resolution. Frost Wyrm regenerated as its ice recolour. propgen exposes __pivot. Checked in game (ch5 spawn), no errors.
- 2026-12-05 OWNER: "work on graphics — employ tools and other connections to get the best graphics possible". Started a graphics phase. Asset sourcing: plain git clones of public repos work from here (the GitHub API is limited to this session's repos); CC0 Quaternius packs are mirrored in public game repos (found via gh code search). creaturegen.ts can now load rigged glTF models and sample their real clips (rigged()). The hound is now the Quaternius Shiba Inu (artist-made rig: Gallop / Idle / Idle_2_HeadLow), source in art/models (render input only, not in the build; CREDITS.md). Quaternius chicken rejected (blocky cube style clashes) — hand-built hen kept. Falcon: no CC0 raptor found yet.
- 2026-11-30 Daily Siege fortified too (it was 96–100% for the strong bot): DailySiege.fortified from a per-chapter table DAILY_FORT measured at 24 runs (≈45–75%; ch1 / ch8 guessed between measured points; ch4 stays easy — few buildings open before push 1, extra gold buys nothing). In-game check: the daily castle starts with six towers at Lv 1–2 + hall, no errors. Test added.
- 2026-11-30 OWNER REQUEST ("siege is too easy still — maybe have the defenders start at higher levels"): fortified siege castles. SiegeDef.fortified = a gold head start the defenders have already spent before push 1 (hall first, then cheapest next level among the defences — the bot's own order; towers at spec level get frost / fire / volley). Tried "every defence at level N" first: level 1 alone made all 12 untakeable (every building at once) — the gold budget gives a fine knob, though with steps where the budget tips into another building. Tuned with siegesim STRAT=focus (FORT=… override), 40 runs: 1 80% · 2 60 · 3 48 · 4 68 · 5 53 · 6 20 · 7 15 · 8 23 · 9 23 · 10 3 · 11 5 · 12 0 (was 100 / 100 / 100 / ~70 / 81 / 88 / 81 / 22 / 25 / 3 / 6 / 0). Hub card lists the head start. Test added.
- 2026-11-29 Ch10 frame review (tier 0, night 7, rain): banner-bearers, brutes, wraiths, graves all read; no change. All 12 chapters now frame-reviewed at tier 0 this cycle. Idle mode until the owner reviews the 3D creatures.
- 2026-11-29 Ch3 frame review (tier 0, night 6 — rolled a Starfall Night: star glow in camp, violet off-screen arrow, rams, dust devils, rain): reads well, no change. Barracks soldiers: owner's painted sprites, seen fine in every night review; not redrawn. Chapters left for review: 10. Waiting on the owner's review of the 3D creatures before converting more.
- 2026-11-29 OWNER REQUEST ("a lot of your animations are below-par 2D — make them 3D and good"; scope chosen by owner: the worst offenders first, then review). New pipeline: src/lookdev/creaturegen.ts (+ creaturegen.html) builds small jointed 3D models posed per frame with the props' lighting; tools/creatures.mjs renders strips; scripts/pack_creatures.py crops + packs static/sprites/anim/creatures.webp and src/camp/creatureAtlas.ts; src/camp/creatures.ts drawCreature(). Converted: hound (gallop / stand / sit, shadow baked), falcon (top-down flap / glide / stoop, turned to heading), meadow hens (walk with head-bob / peck / flustered flap), Kite Rider kite + cut-loose kite (billowing sail, streaming tail). Vector versions stay as load fallback. Kite gets its own moonlight at night. Painted King/horde/knights untouched (owner's art). Next if the owner likes it: butterflies / birds / visitors via the same pipeline.
- 2026-11-29 Look audit (c) chickens at 4× (chick.mjs): shapes fine; motion was weak — pecking now tips the whole bird forward, fleeing shows both wings beating above the back (bigger, outlined) and a puff of feathers as it bolts.
- 2026-11-29 Look audit (b) visitors: the deal spot was the visitor's own centre, so the King stood inside the merchant cart / on the shrine stone / on top of the Sellsword (both hidden). Deal spot moved beside and a step in front (VISITOR.side 46 / front 20) with a dashed, pulsing ring in the visitor's colour marking where to stand (solid when you are on it). Tests updated.
- 2026-11-29 Look audit (a) hero weapon shots, at 4× (weap.mjs): crossbow bolt fine; the arcane orb's core was a flat white disc with a thick purple ring (read as a donut) → glowing radial core (white → lilac → violet, no outline) with two circling motes.
- 2026-11-29 OWNER REQUEST ("make sure pets are looking correct — they look dumb, move really bad, don't do as intended"): pets redone. Art: the baked 3D sprites (tiny, shadow baked in, faked motion by bouncing/squashing the whole image) replaced by vector rigs in companions.ts — hound with a bounding gallop (legs in pairs), wag / streaming tail, flapping ears, sits with a folded haunch when the King stands still, coin glint in its mouth on a fetch, landing dust; falcon seen from above, heading where it flies, broad swept wings with dark primaries and real strokes, glides on its circle, tucks to stoop; both ×1.25, falcon above the coin stack + its own small night light. Behaviour: hound keeps its heel side through quick turns (sideHold 0.7 s), rests until the King drifts 22 px (no jitter), steps aside if walked onto, never fetches across the wall and crosses only through the gate; falcon wheels in a circle over the King instead of hovering. Tests: wall/gate/side rules.
- 2026-11-29 OWNER REQUEST ("add challenging version to siege lord… impossible version, more levels, way too easy"): Siege Lord ladder 6 → 12. New per-siege knobs (SiegeDef: legacy = Royal Legacy on the defenders, wall ×, pushes, income ×; siegeSetup shared by game + siegesim; stars scale with pushes). Sieges 7–12: Storm Watch, Iron Gate, Blossom Bastion, Burning Crown, Unbroken Wall, **The Impossible Keep** (L10 + Legacy 10, walls ×1.3, 6 pushes, chest −15%, horde −15% HP). siegesim gained SIEGE=n and STRAT=focus (a stronger attacker: saved-up combined push down the gate) — it showed the old ladder really was easy (focus wins siege 6 88%, by push 2–3). Tuned with focus (32 runs): 7 81% · 8 22% · 9 25% · 10 3% · 11 6% · 12 0%. Save fix: MINI_IDS lacked siege7–12 (records would have been wiped on reload) + round-trip test. Hub shows each hard siege's handicaps (also while locked).
- 2026-11-29 Ch2 frame review (tier 0, night 4 swarm): reads well. Fix: "LEVEL N!" floated 112 above the King — into mid-screen banners when he holds the gate (seen hidden under "It got away…"); now drawn below him like the blessing name.
- 2026-11-29 Ch6 frame review (tier 0, night 7 = Kite Rider debut) + perf (late boss night 19–21 ms at 4× throttle, fine). Fix: two kites dropping together stacked "Raiders inside! inside!" — callout throttled to one per second.
- 2026-11-29 Ch4 frame review (tier 0, night 5 with the Warlord): mist banks, grave wisps and foes all read; no change. Chapters reviewed at tier 0 so far: 1, 4, 5, 7, 8, 9, 11, 12.
- 2026-11-29 Health: kingdom layout tests — a horizon flag spot for every War Banner (the 7th banner would have crashed the card unnoticed) and a landmark for every campaign chapter; flag positions hoisted to KINGDOM_FLAG_X.
- 2026-11-29 Wild-idea slice: Frostpeak (ch6) has a snowman by the plaza — walk into him by day and he topples into a heap (snow burst, "Oops!", the King apologises to Sir Frosty); rebuilt each dawn. Render-only (SNOWMAN table). Cadence slowed to ~90 min wakes (no owner signal; avoid churn).
- 2026-11-28 Decision: no extra mid-chapter mini-event for ch3–5 for now — they just gained Starfall Night, the Sellsword (n2–8) and the Kite Rider next door (ch6); more would be clutter. Revisit after a signal (owner reaction) or a fresh-player playtest that finds the mid-game flat. Hub review (map with ch12, Bestiary, foe card listing chapters): reads well, no change.
- 2026-11-28 Game-feel slice: Starfall stars that land off screen now get a violet edge arrow with a star icon (max 2, after threats) — players learn there is something to run for.
- 2026-11-28 Ch1 night-2 frame review (tier 0): reads well, no change. Code health: export audit (646 exports) — removed 4 dead ones (WORLD_H, FIELD_MARGIN, WAVES_PER_RUN, animFrames); SIDE_GAME_IDS kept with the switched-off side games.
- 2026-11-28 Fresh-player playtests after Starfall + Sellsword (rusher, newbie): same flow as before (tips, fight nudge, first pick), no errors.
- 2026-11-28 C (early-game freshness): **the Sellsword**, a third daytime visitor (nights 2–8; visitor split shrine 35% / sellsword 25% / merchant): a knight-for-hire with a planted greatsword and pennant; pay 8 + 1.5/night coins coin by coin and he fights at the gate that night as a soldier with 4× HP and 2.5× damage (no respawn), leaving at dawn. SELLSWORD table; Ally.sword; drawn a head taller than barracks knights. Test in visitors.test.ts; checked in-game (arrive → pay → hired → at the gate).
- 2026-11-28 C (mid-game freshness): **Starfall Night**, a new night event for every chapter (from night 3; event split treasure 40% / swarm 35% / stars 25%): a star streaks down every ~7 s, half of them beyond the wall, lies glowing (a night light) for 9 s and pays 6 + 1/night coins to a King who reaches it — a risk/reward pull out of the gate. STARFALL table; land / grab rings, sparks, chimes. Tests: starfall + night-event kinds.
- 2026-11-28 C2 priorities check (signal: owner silent; bot metrics): two days of fast content (ch11, ch12, Ballista, 2 banners, Siege Tower, Kite Rider) almost all sits in chapters 9–12, which most players never reach. Rebalance toward the mid-game: (1) Kite Rider now debuts on ch6 night 7 (light on n9; ch12 keeps it in the mix) — ch6 L4 14% → 14% (96), ch12 L10 20%. Next: give early/mid chapters fresh moments too (ideas: a ch3–5 night event, a mid-game banner), and keep refactors to "while touching" (drawDayNight is too entangled for a clean env adapter — 25 renderer members — so it stays until touched). Ch9 frame review: reads well, no change.
- 2026-11-28 Ch7 frame review (tier 0): reads well (moonlit foes, Bone Dragon, storm) — no change. Content: **Kite Rider** (new flyer, procedural kite + two goblin_anim riders on ropes, ribbon tail): glides over the wall and drops 2 goblins inside the camp, then the empty kite flutters off (no gold; shot down first, nothing drops). Debuts ch12 night 6 (intro pair), light in ch12 n7 and Endless; "Raiders inside!" + cloth-flap sound. Ch12 rebalanced with it: HP table 2.65 → L8 8% / L10 21% (96). Test in newFoes.
- 2026-11-27 Perf check: ch12 late boss night vs ch11, same run (4× throttle): draw median 42–46 ms vs 51 ms (both higher than this morning — machine load); no regression from two bosses + petals.
- 2026-11-27 Twin Generals join the Endless boss rotation (a TWIN_PARTNER entry brings Crimson along with Jade on their boss night; test).
- 2026-11-27 Fix: the switch-on commit had one failing test (later chapters must have a higher hpMult; my tuning put ch12 at 4.5 < ch11 4.6) — my test gate grepped output instead of checking the exit code. ch12 hpMult 4.65, HP table 2.55 to hold balance. Rule: gate commits on `npx vitest run` exit status.
- 2026-11-27 Ch12 ✅ SHIPPED (switch on): The Blossom Pass + the Twin Generals. Balance L8 6% / L10 20%; finale flow checked live (shared bar 100% → 33% after a general falls, vengeance banner + roar, no errors); suite passes in both switch states. Not done (noted): twins are not in the Endless boss rotation (Endless spawns one boss per boss night).
- 2026-11-27 Ch12 slice 5b (hidden) balance confirmed (96): L8 2% → softer nights 6 / 9 → L8 6%, L10 20% (ch11: 7% / 31%) — a step harder than ch11, as a later chapter should be. Next: full autoplay run with the switch on (errors, flow), then switch on.
- 2026-11-27 Ch12 slice 5a (hidden) balance: first pass 0% / 0% (L8 / L10, 96). Tuned: chapter HP 3.2 → 2.6, hpMult 4.8 → 4.5, gate ×1.5 → ×1.4, softer night 3 / 6 mixes, generals 1900 → 1500 HP. Diagnosis by A/B: escorts off 6%, one general alone 35% → the pair hitting the wall at once doubled boss DPS; generals' gate damage 55 / 60 → 32 / 36 → L10 23% (48). Confirm run (96, L8 + L10) next.
- 2026-11-27 Ch12 slice 4 (hidden): 3D Blossom Shrine landmark (propgen gazeboModel: timber gazebo, tiled roof, lantern, pink tree; packed as "gazebo" in buildings.webp) as the kingdom's 13th landmark; "Twinbreaker" trophy (clear ch12, 2000); Bestiary / portraits via enemyEnabled + boss portrait. Kingdom checked with the switch on.
- 2026-11-27 Ch12 slice 3 (hidden): the Twin Generals — jadegeneral (Banner-bearer escort, war cry) + crimsongeneral (Brutes, quake), 1900 HP each; WaveDef.boss2 spawns them side by side; one shared "The Twin Generals" boss bar (summed HP, fallen share kept via twinLost); when one falls the survivor takes vengeance (TWIN: speed ×1.2, damage ×1.3, signature every 0.6×, enrage) with banner, double shock ring, flash, roar sound; jade / crimson halos, rose petal arena. Test twinGenerals; checked in-game with the switch on.
- 2026-11-27 Ch12 slice 2 (hidden): blossom look — scripts/tint_props.py (new, reproducible prop recolours) makes blossom.webp (pink-blossom round trees, spring-green pines / bushes), gen_terrain palette 12 → ground_12.webp, mood 12 wired (prop tint, painted ground, pink treeline burst, 18 drifting petals). Checked in-game with the switch on locally.
- 2026-11-27 Ch12 slice 1 (hidden): CH12_ENABLED switch (off), BLOSSOM_PASS chapter data (10 nights, Ogre mini-boss n5, placeholder finale boss), CAMP_CHAPTER_HP[12] = 3.2; suite passes with the switch off and on.
- 2026-11-27 Content batch 5 decided: Chapter 12 "The Blossom Pass" (two bosses at once — the Twin Generals), 5 slices behind CH12_ENABLED. Hero still deferred (art).
- 2026-11-27 B3 slice: day life (cloud shadows, grass gusts, butterflies + crown perch, leaves, bird flocks) → src/camp/dayLife.ts (drawDayLife + DayLifeEnv + PERCH; render.ts −190 lines).
- 2026-11-27 Game-feel slice (ch8 n5 rain, full quality): foes out in the dark field nearly vanished (bats, brutes). Moonlit thinning of the darkness around each foe 0.5 → MOONLIT 0.78 (radius ×1.8/2.2): the horde reads, night mood kept.
- 2026-11-27 Wild-idea slice: stand still by day for 3 s and the blue butterfly swoops in and perches on the King's crown (wings folded, opening lazily); it flits off as soon as he moves. Render-only (PERCH table), full-quality tier only like the other day life.
- 2026-11-27 B3 slice: weather (rain + pond rings + splashes, summer sun shafts, endless crystal glints, dry-plains grit + dust devils, hollow-night mist + grave wisps, lightning with its flash/bolt state) → src/camp/weather.ts (WeatherFx + WeatherEnv; render.ts −237 lines). Checked ch2 rain, ch5 forced strike, ch4 mist.
- 2026-11-27 C content: **Banner of the Week** — one unlocked banner featured per week (hashed rotation over the banners the player has unlocked); the first campaign win flying it that week pays +400 (save.bannerWeek, sanitized). Gold badge on its picker card ("✓" once claimed), end-screen row, run toast. Tests: rotation, one claim/week, save round-trip.
- 2026-11-27 Game-feel/clarity slice: mid-game night frame review (ch5 n5). Fix: the "foes are hitting the wall — walk over" tip fired for ranged foes shooting from deep in the field (e.g. while the Siege Golem bombards), even with the King at the gate. Now only foes within 70 px of the palisade count (+ test).
- 2026-11-27 C content batch 4: **Bolt Masters**, a 7th War Banner (18★): Ballista opens night 1 at −40% cost, bolts +50% (new ballistaDamage mod); King shoots 25% slower. Banner blessing Iron-Shod Bolts (+40%, needs a Ballista). Bot builds the Ballista only under this banner. campsim bot wins 6 / 10 / 18% (ch5 L3 / ch8 L5 / ch10 L8) vs baselines ≈10 / 13 / 16% — fair fork. Kingdom card gained a 7th flag spot; save sanitizer now accepts any listed banner.
- 2026-11-27 B3 slice: the five boss halos (Drowned, Blood Moon Warlord, Hollow King, Magma, Thunder Giant) were five near-copies in render.ts → one AURA table + drawBossAura in bossFx.ts (same numbers; render.ts −45 lines).
- 2026-11-27 Playtest polish round (fresh player · rusher · ch11 endgame autoplay): flows clean, no errors. Fix: the picked blessing's floating name rose into the dawn / "New building!" banner — now drawn under the hero.
- 2026-11-27 Ch11 boss-night perf follow-up: same-scene A/B (aura on → off → on) shows the Thunder Giant aura is not the cost (19.7–28 ms at 4× throttle, swinging with foe/fill count; lite 2 already skips its additive glow). Aura sparks switched to cheap dots. Closed.
- 2026-11-27 Perf regression caught by the late-game gate: arena vignette full-screen gradient (≈ 6 ms in software raster) → cached small canvas (ch10 boss night 10.5 → 5.4 ms). Ch11 boss night still ≈ 8.8 ms with weather/arena off vs ch10 5.4 — look into it later (Thunder Giant aura sparks / coast terrain?). Rule: run late.mjs after any per-frame effect.
- 2026-11-27 Polish round: banner win end screen checked (Conquest lines, Ch 11 unlock, Next: Storm Coast) — added the missing Conquest row to the gold breakdown.
- 2026-11-27 Ballista pad moved (overlapped the Barracks). New gate for future buildings: list all plot positions and check clearance (scratchpad plots.ts) before placing a pad.
- 2026-11-27 C1 batch 3 ✅ Ballista. Balance detour: the bot's cheapest-first rule targeted the new pad but kept getting pulled off by loose coins and other pads, stalling whole nights (ch10 16% → 2–9% even though it never built it); bisected (locked → 16%, unaffordable → 16%) and excluded it from the bot like the Forge. Strength measured by force-building: 28% of damage at first (way over) → 15.7% (vs catapults 14.2%).
- 2026-11-27 Content batch 3 decided: Ballista building (hero deferred — art style).
- 2026-11-27 Game-feel slice: sounds for all phase-9/10 events (were silent). Next: choose content batch 3 (new hero vs chapter 12).
- 2026-11-27 B3 slice 3: companions.ts. Note: the Vite dev server dies between wakes — always run tools/shots/ensure.sh in the same command as a screenshot script.
- 2026-11-27 Ch11 ✅ SHIPPED (flag on): balance L8 7% / L10 31%, Endless rotation + Stormbreaker trophy, both flag states pass the suite. Next content batch: a new hero (needs hero art pipeline review) or chapter 12 — decide after a lanes round (feel + health).
- 2026-11-27 Ch11 slice 4 (hidden): 3D Storm Lighthouse kingdom landmark (12th, only when CH11 is on) with a pulsing lamp; flag-on check: map pin, chapter sheet (boss named), kingdom 12/12.
- 2026-11-27 Ch11 slice 3 (hidden): The Thunder Giant boss (walking boss body, storm-blue crackling aura, summons ravens → climbers when enraged; signature "thunder": 3 jagged lightning strikes on the nearest towers (stun) / the wall in front (scorch), screen flash, arena theme), telegraph colours for all phase-2 kinds, Bestiary gated by enemyEnabled() until CH11 ships.
- 2026-11-27 Ch11 slice 2 (hidden): coast palette — painted ground_11.webp (grey-green grass, pale sand) from gen_terrain.py palette 11, coast.webp props (summer atlas HSV-shifted to windswept sea-green), mood 11 wired (prop tint, painted ground, leaf colour). Checked in-game with the flag on locally.
- 2026-11-27 Ch11 slice 1 (hidden, flag off): CH11_ENABLED switch, Storm Coast chapter data (10 waves, storm-heavy weather, Bone Dragon mini-boss, placeholder finale boss), isCampaignChapter() replaces hard-coded ≤10 in Heat / Endless scenery / weekly pools, CAMP_CHAPTER_HP[11]=3.0 (first bot pass at 2.7: L8 13%, L10 35% — too easy). Flag-on run of the suite caught a 10-chapter assumption in a test.
- 2026-11-27 C1 batch 1 ✅ Siege Tower (4 tuning rounds; night-6 debut spiked losses, moved to night 9). Next batch idea: a chapter 11 is the big one (terrain atlas + boss) — plan it as a multi-slice batch; meanwhile keep lanes (feel, health).
- 2026-11-27 B1 ✅ B2 ✅ (B3 continues as the code-health lane). Stage C started: C1 batch 1 = Siege Tower (rolling tower that unloads Wall Climbers at the wall; 3D prop), ch 9–10 + Endless.
- 2026-11-27 B3 slice 2: foeFx.ts. Lesson: when cutting by doc-comment boundaries, check for undocumented methods swallowed at the end (drawParts was; restored from HEAD).
- 2026-11-27 Game-feel slice: animated kingdom view (clouds, birds, chimney smoke, flag sway; on-screen only).
- 2026-11-27 B2 slice 2: Conquest milestone in Next goals (first goal for graduates).
- 2026-11-27 B2 slice 1: Conquest board (18 milestones, gold, Trophies panel, kingdom flags). Next: B2 slice 2 (look at what a chapter-10 graduate does next session — Endless / weekly payoff), interleave a game-feel slice.
- 2026-11-27 B3 slice 1: bossFx.ts extracted (BossFxEnv adapter). Pattern for future slices: move a self-contained effect family + its state into a class, pass a small env object.
- 2026-11-27 Game-feel slice: new-foe deaths (Shield Wall/Climber corpses; Balloon Bomber pop + falling basket).
- 2026-11-27 B1 slice 3: banner blessings (one exclusive epic per banner, ×3 weight). Next: game-feel lane slice, then B1 close-out review (does a banner run *feel* different? playtest each once).
- 2026-11-27 B1 slice 2: War Banner emblem on the plaza banners (in-run identity).
- 2026-11-27 B1 slice 1 ✅ War Banners shipped (6 banners, chapter sheet, tuned in 3 rounds: Bastion was 31/27/54% → 13/8/16; Pyre/Hunter/Levy buffed). Next B1 slice: give banners visible identity in-run (HUD chip + themed camp flag) and see whether a second fork (mid-run) is needed — prefer extending existing systems over new prompts.
- 2026-11-27 B0 ✅ audit written above; B1 War Banners designed.
- 2026-11-27 A3 ✅ 3D-castle icon (192/512/apple), share-link preview image + og/twitter meta. Stage A complete (A4 parked by rule). Next: B0 variety audit.
- 2026-11-27 A2 ✅ perf profile at 4× CPU: JS ≈ small, raster dominates, no hotspot → S3 closed, S4 done. Save guards added (field-coverage check vs sanitizeSave, round-trip of weapon/pet/crowns, 400-round junk fuzz). A1 ✅ after two slices.
- 2026-11-27 A1 slice 2: "rusher" persona (taps Start the night without building) saw "Drag to walk" all night and the go-fight nudge was hidden behind it — 0 kills in a minute. Fixed: pre-night tips skip once night falls; the go-fight nudge outranks tutorial tips; a towerless player back at dawn with coins gets the build tip again.
- 2026-11-27 A1 slice 1: fresh-player playtest (real drags, tutorial-following bot) found two problems — the tower info card covered the screen all night (and mentioned the Forge before it exists), and nothing told an idle new player to go fight, so night 1 dragged past a minute. Fixed: card shrinks to its title at night, Forge line only once a Forge is built; new "foes at the wall — walk over" nudge + guide arrow (retires after being answered twice). Night 1 now clears in ~43 s when followed.
- 2026-11-27 A0 ✅ dated rotations verified for Nov 22 → Mar 2027 (Endless twists incl. Tidal from Jan 4, daily hero pool with Cleric/Marshal, weekly quests; side-game quests stay filtered). Test added.
- 2026-11-27 Supervisor plan written; Stage A started.
