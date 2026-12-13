# Gator Grab Auto 6 (`pocket-heist/`): Game-Theory Plan

This is a living plan for adding game-theory mechanics to Pocket Heist. A new session can pick it up from here.

## How to resume in a new session

1. Read this file's **Status** table and the **Log** at the end. The next slice is the first unticked row.
2. Read only that slice's section, and the code lines it names (CLAUDE.md: read narrowly).
3. Run the `grill-me` skill with that slice's **Open questions** before you write code.
4. Build the slice as one small, playable change. Give the user the **UAT** steps, then stop and wait.
5. When the user passes UAT: commit the slice, tick its row in Status, and add one line to the Log.
6. If the user changes a rule or number during grilling, update the slice section here in the same commit.

Line numbers below refer to `pocket-heist/game.js` as of commit `4534c52`. If they have drifted, grep for the function name.

---

## Status

| # | Slice | Theory it teaches | Status |
|---|-------|-------------------|--------|
| 1 | Cash bags and a "Take" score | Mechanism design (fix the payoffs) | [ ] |
| 2 | Heat multiplier on cash | Risk–return trade-off | [ ] |
| 3 | Hot cash and safehouses | Push-your-luck, optimal stopping | [ ] |
| 4 | Pincer cop guards the stairs | Opponent best response, minimax | [ ] |
| 5 | Cop types with tells | Bayesian games, updating beliefs | [ ] |
| 6 | Bribes | Bargaining with hidden information, ultimatum game | [ ] |
| 7 | Getaway driver | Iterated prisoner's dilemma, shadow of the future | [ ] |
| 8 | Fence auction | Second-price (Vickrey) auction | [ ] |
| 9 | Firecracker decoy (night) | Deception, signalling | [ ] |
| 10 | Stakeout exits | Mixed-strategy equilibrium, inspection game | [ ] |
| 11 | Daily score and tie-break | Fair contest design | [ ] |
| 12 | Daily wager | Commitment devices, risk preference | [ ] |
| 13 | Adaptive cops (Endless) | Evolutionary game theory, arms race | [ ] |
| 14 | Rival Florida Man (optional) | Free riding, common pool, chicken | [ ] |

Order: slices 1–3 fix the scoring, which every later slice depends on. Slices 4–5 make the opponent worth reading. After that, slices can move around, but slices 6–8 need the cash from 1 and 3, and slices 7–8 need the safehouse from 3.

---

## Part 1: Analysis of the game as it is now

### What kind of game it is

- **One player against nature.** The cops follow a fixed, short-sighted policy: hit if next to you, otherwise step toward you along the longer axis (`goblinsAct` game.js:709-749, `stepToward` 679-695). They have no strategy of their own, so there is no equilibrium to find. There is only your best response to a known machine, which makes the game an optimisation puzzle.
- **Perfect information by day.** You see every cop, wall, stair and relic, and the cops' rule is deterministic. The only randomness in play is the Pool Noodle's 25% block (game.js:731) and wandering at night (697-707).
- **Imperfect information at night only.** At night cops see you only along a clear row or column, and otherwise head for where they last saw you (`canSee` 667-676, game.js:721-729). This is the one place where hiding and reading the opponent matter.

### The payoff problem: a dominant strategy

The score is **Best Block** only (`saveBest` game.js:130-140). The only meta-reward is +2 max HP once you reach Block 5 (game.js:366).

| Action | Payoff | Cost |
|---|---|---|
| Head for the stairs | +1 Block (the score), +3 HP (game.js:766), and the block ends *before cops act* (game.js:757-775) | Turns spent walking |
| KO a cop | Fang: +1 HP (game.js:603). Path cleared | +1 star (game.js:589-592). At 3+ stars the next block gets an extra cop (game.js:340-341) |
| Grab a relic | A passive buff | Detour turns |
| Wait | Sets up a wall slam | A free turn for the cops |

What follows from that table:

1. **KOs are dominated.** A KO's only lasting effect is +1 wanted star, which only ever *adds* cops. Fighting is worth it only when a cop blocks the path. The rational play is "pacifist stairs-dash".
2. **No push-your-luck.** The stairs bank everything at once and heal you, so there is never a reason to stay on a block.
3. **Relic value depends on strategy, and the dominant strategy flattens it.** Under a stairs-dash, the Lawn Flamingo (shortcuts) and Pool Noodle (survival) beat the Gator Tooth (needs KOs) and the Clip-on Mustache (needs 10 KOs per HP). The Mustache is a neat **commitment device**: dropping it loses its sunk progress (`afterRelicLost` game.js:190-196). It is just pointed at an action (KOs) that the payoffs punish.
4. **Stars have the right shape but the wrong sign.** Heat that rises with aggression and cools with restraint (game.js:759-760) is a good risk dial, but it has no upside yet.
5. **The game has already fixed a dominant strategy once.** Stun immunity after a slam (game.js:626, 713-718) stops stun-locking. That is mechanism design, and the plan below does the same thing on purpose.
6. **The Daily is a race with no interaction.** Maps and combat are seeded (game.js:312, 388), so everyone faces the same problem. But the card's hero stat is Block (card.js:151), kills and turns break no ties, and nothing one player does touches another. It is a fair *contest*, but not yet a *game* between players.

### Design goal for the plan

> Every turn should be a choice between options with real, visible prices. No option should be best in every situation, and at least some choices should depend on what you believe the other side will do.

Test each slice against this: *after this slice, is there still one move a player should always make?* If yes, the slice didn't work.

---

## Part 2: Theory catalogue

The brief was to use every game-theory idea that fits. This table maps each idea to a slice, or says why it is parked.

| Concept | Where it lands |
|---|---|
| Dominant / dominated strategies | Part 1 diagnosis. Slices 1–2 remove them |
| Mechanism design (set the rules so the behaviour you want is rational) | Slices 1, 2, 11 |
| Expected value vs variance, risk–return frontier | Slices 2, 3 |
| Optimal stopping, push-your-luck | Slice 3 |
| Minimax, opponent best response | Slice 4 |
| Bayesian games (hidden types, priors, updating) | Slices 5, 6, 7 |
| Signalling and screening (tells, offers that reveal type) | Slices 5, 6 |
| Ultimatum game, bargaining with a reservation price | Slice 6 |
| Iterated prisoner's dilemma, Tit-for-Tat, Grim trigger, folk theorem, discounting | Slice 7 |
| Auctions (Vickrey truth-telling, winner's curse) | Slice 8 |
| Deception, cheap talk, manipulating beliefs | Slice 9 |
| Mixed-strategy Nash equilibrium, indifference principle, matching pennies, inspection game | Slice 10 |
| Contest design, tie-breaks, lexicographic scoring | Slice 11 |
| Commitment devices, burning bridges, credible threats to yourself | Slice 12 (and the existing Mustache) |
| Evolutionary game theory, replicator dynamics, ESS, arms races | Slice 13 |
| Free riding, tragedy of the commons, game of chicken | Slice 14 |
| Sunk cost (as a bias to exploit) | Existing Mustache; slice 3's hot cash |
| Real options (value of a free slot) | Slice 8: the auction makes slot space cost money |
| Stackelberg leader/follower (cops show their next move) | **Parked**: it changes the game's feel a lot. Reconsider after slice 5 |
| Multi-player PD, public goods, global heat across all players | **Parked**: needs a server, and every game here is offline/static |
| Schelling points ("pick the exit most players pick") | **Parked**: needs a server to count answers |
| Headless strategy simulator (bots play 1,000 runs to check no strategy dominates) | **Parked**: needs the rules split from the DOM, a refactor. Ask the user if balance gets hard to judge by feel |

---

## Part 3: The slices

Each slice lists the rule, the reasoning, starting numbers (tune in grilling), the code it touches, UAT steps and open questions. Numbers are a first guess. Change them freely and record the change here.

### Slice 1: Cash bags and a "Take" score

**Rule.** Each block spawns cash bags 💰 on open tiles that are not the start, the stairs, a cop or a relic: 1 bag on Blocks 1–3, 2 bags from Block 4. Stepping on a bag adds $10 to this run's **Take**. The HUD shows `$Take`. Endless saves **Best Take** (`pocket-heist.bestTake`) next to Best Block. Block still unlocks the HP perk.

**Why.** Today the score is distance, so the shortest path wins. Cash placed off the shortest path gives every block a real detour decision: each extra turn is another chance for cops to hit you. This is the **mechanism design** fix: change what is scored, and the rational behaviour changes with it.

**Touches.** `newFloor` item spawn (game.js:348-354), `playerAct` pickup (653-656), `render` HUD (506-510), a new storage key next to `BEST_KEY` (15), and a new sprite in `sprites.js`.

**UAT.** On the phone: see 1 bag on Block 1. Grab it and the HUD shows $10. Reach Block 4 and see 2 bags. Die, restart, and Best Take shows your best.

**Open questions.** Does Take replace Block as the headline score, or sit beside it? Should Daily use Take now or wait for slice 11? Bag sprite style?

### Slice 2: Heat multiplier on cash

**Rule.** A bag is worth `$10 × (1 + stars)`. At 0 stars that is $10; at 5 stars it is $60. Stars still add a cop at 3+ (game.js:340-341) and still cool by 1 on a block with no KOs (759-760). The HUD shows the live bag value, e.g. `⭐3 · bag $40`.

**Why.** This flips stars from pure penalty to a **risk–return dial**. KOs now raise both your income and your danger. A careful player sits at 0–2 stars for safe $10–30 bags; a brawler pushes to 5 stars for $60 bags against an extra cop. Neither style dominates. The best one depends on HP, relics (the Gator Tooth finally pays) and the map. The existing cooling rule makes heat a resource you manage, not a ratchet.

**Touches.** Bag pickup from slice 1, and `render` (506-510).

**UAT.** Grab a bag at 0 stars: +$10. KO two cops, grab a bag: +$30. Clear a block without KOs: stars drop by 1, and so does the shown bag value.

**Open questions.** Linear or steeper (`× 2^stars`)? Should the 5-star cap stay?

### Slice 3: Hot cash and safehouses

**Rule.** Cash you grab is **hot** (shown in orange). It becomes **banked** (white) only at a **Safehouse**, after clearing Blocks 3, 6, 9 and so on. Get busted and you lose all hot cash; banked cash is your score. At the Safehouse screen you choose one:
- **Lay low**: stars go to 0, full heal. Bag values drop back to $10.
- **Stay hot**: keep your stars (and multiplier), heal only the normal +3.

**Why.** This adds **push-your-luck / optimal stopping**. Between safehouses every bag raises what you stand to lose. At the safehouse you trade safety against income: lay low (low variance) or stay hot (high EV, high variance). It also makes the **sunk cost** bias bite: players will push on to protect hot cash they "already have". Slices 6–8 need this screen.

**Touches.** Stairs handler in `turn` (game.js:757-775) for the safehouse stop, death handler (777-793), `render`, and a small overlay in `index.html` and `style.css` (like the result card).

**UAT.** Grab bags on Blocks 1–3 (orange). Reach the Safehouse; the cash turns white. Pick Lay low: stars 0, full HP. On the next run, die on Block 5 holding hot cash: Take = banked only.

**Open questions.** Lose all hot cash or half? Safehouse every 3 blocks? Should the Daily have safehouses?

### Slice 4: Pincer cop guards the stairs

**Rule.** With 2+ cops on a block, the cop farthest from you does **zone defence**: it walks to the tile next to the stairs and holds there, only stepping in to hit you when you come next to it. The other cops chase as now.

**Why.** Today's cops are myopic chasers, and a stairs-dash beats chasers. A goalkeeper on the exit is the simplest **best response** to the player's dominant strategy. It forces a real plan each block: fight the keeper, slam it into a wall, or lure it off. This is one ply of **minimax**: the opponent now reacts to what you want, not just to where you are.

**Touches.** `goblinsAct` (game.js:709-749), plus a guard flag set in `newFloor` (343-347).

**UAT.** Reach Block 4 (2 cops). One cop goes to the stairs and waits there. The other chases. You can still get past the keeper by slam, sandwich or KO.

**Open questions.** Should the keeper rejoin the chase if you idle for N turns? Should night change its behaviour?

### Slice 5: Cop types with tells

**Rule.** Each cop is a hidden **type**, with a visual **tell** (hat colour):
- **Rookie** (common): 1 in 3 turns it steps somewhere random.
- **Veteran**: aims at the tile you are heading toward (your last move direction), not where you are now.
- **Dirty**: chases like now, but can be bribed (slice 6).

Tells are honest in this slice.

**Why.** This makes it a **Bayesian game**: you face a mix of types, and what you should do depends on which type is in front of you. Honest tells teach the types first. A later tweak can make tells 80% reliable, so players also have to **update beliefs** from behaviour ("that 'rookie' just predicted me…").

**Touches.** Cop creation in `newFloor` (343-347), `goblinsAct` (709-749), and cop sprite variants in `sprites.js`.

**UAT.** See three hat colours across a few blocks. A rookie sometimes wanders off. A veteran cuts you off when you walk in a straight line.

**Open questions.** Type mix per block? Do types scale with block number? Noisy tells now or later?

### Slice 6: Bribes

**Rule.** When you stand next to a cop and have hot cash, a **Bribe** button appears offering 25% of your hot cash (minimum $10). Each cop has a hidden **price**: Dirty $10–30, Rookie $40–80, Veteran never.
- **Accepted**: the cop takes the cash and leaves the block.
- **Refused**: the cop keeps nothing, but bribing is a crime: +1 star, and your turn is used.

**Why.** This is an **ultimatum game with hidden information**. You make one offer to a cop whose reservation price you can't see, so you must judge it from its type (the slice 5 tell) and your situation. A refusal costs you a turn and heat, so careless offers are punished. It also makes cash a **resource you can spend**, not just a score, which sharpens the slice 3 choice.

**Touches.** Input handler (game.js:829-859) and a button in `index.html`, the `goblinsAct` turn order, and the `onKill`-style removal of a cop (636).

**UAT.** With $40 hot, stand next to a dirty cop and tap Bribe: it leaves, and you have $30. Bribe a veteran: refused, +1 star, the cop hits you.

**Open questions.** A fixed 25% or a choice of two amounts (which would add screening)? Does a bribed cop come back next block?

### Slice 7: Getaway driver

**Rule.** Each Endless run you have a **driver**. At every Safehouse you choose:
- **Split**: the driver takes 20% of the hot cash you bank.
- **Skim**: you hide it and keep 100%.

The driver also chooses, by a hidden **personality**: Loyal, or **Rat** (tip off the cops: +2 cops on each of the next 3 blocks).

| | Driver loyal | Driver rats |
|---|---|---|
| **You split** | Bank 80% (reward) | Bank 80%, +2 cops ×3 blocks (sucker) |
| **You skim** | Bank 100% (temptation) | Bank 100%, +2 cops ×3 blocks (punishment) |

Personalities (rolled per run, hidden): **Tit-for-Tat** (rats the safehouse after you skim), **Grudger** (rats forever after one skim), **Snake** (rats 50% of the time), **Saint** (never rats). After each safehouse you see what the driver did.

**Why.** In one round, skimming dominates. It is a **prisoner's dilemma**. But the game repeats until you die, and nobody knows when that is, so there is no known last round to unravel from. That is the **folk theorem** setting: cooperation pays if the **shadow of the future** is long enough. Here the discount factor is literally your chance of surviving to the next safehouse. Early in a strong run, split. On 2 HP with a big hot pot, skimming becomes rational. You also learn the driver's type from behaviour (**Bayesian updating**), and Snakes reward an early skim.

**Touches.** The safehouse screen from slice 3 and a cop-count bonus in `newFloor` (341).

**UAT.** Split at the first safehouse: 80% banked. Skim at the second: 100% banked. With a Tit-for-Tat driver, the next 3 blocks have +2 cops and the message says the driver ratted.

**Open questions.** Show the personality on the death screen (the reveal is good learning)? Is 20% the right cut?

### Slice 8: Fence auction

**Rule.** At each Safehouse a **fence** offers one relic. You and a rival buyer place sealed bids from **banked** cash. The rival's bid is drawn from a range shown to you (e.g. $20–80). The highest bid wins and pays the **second-highest** bid.

**Why.** In a **second-price (Vickrey) auction**, bidding exactly what the item is worth to you is a dominant strategy. That is rare, clean game theory the player can discover. Paying with banked cash (your score) makes the valuation real: a Pool Noodle is worth what it will earn you in survival. It also prices **slot space** (the option value of an empty slot).

**Touches.** The safehouse screen (slice 3), relics/slots (game.js:530-563), and a bid input in the overlay.

**UAT.** Bid $50 on a relic; the rival bids $30. You win and pay $30. Bid $10: you lose and pay nothing.

**Open questions.** Should one slice do first-price instead, so players can feel the difference (bid shading, winner's curse)? Can you skip the auction?

### Slice 9: Firecracker decoy (night)

**Rule.** A new relic, **Firecracker** (single use). Tap its slot: a bang lands 3 tiles behind you. Every cop within 5 tiles that can't see you sets its last-seen spot to the bang and goes there. No turn used. The relic is used up.

**Why.** At night the cops act on **beliefs** (`lastSeen`, game.js:722-729), not on the truth. A decoy is **deception**: you change the opponent's beliefs to change their best response. It also adds a timing puzzle about when to spend a one-shot resource.

**Touches.** `RELICS` (game.js:41-46), `dropSlot` (544-563) for tap-to-use, and `lastSeen` in `goblinsAct`.

**UAT.** Play at night (`?time=night`). Hide out of sight lines, use the firecracker, and watch nearby cops walk to the bang. By day it does nothing (or is hidden).

**Open questions.** Should it work by day with a shorter effect? Can a bang behind a wall attract cops?

### Slice 10: Stakeout exits

**Rule.** From Block 4, each block has two exits: the **stairs** (bank $a) and a **storm drain** (bank $b, more, and placed farther away). One unseen **stakeout cop** sits at one exit, chosen at random each block. Exit at a staked-out exit and you take 3 damage and lose half your hot cash ($c). The game picks the drain with the equilibrium probability:

`p(drain staked) = (b + c) / (a + b + 2c)`

At that rate the two exits have the same expected value, so the player cannot exploit the guard. A guard that is too predictable would be beatable; a guard at equilibrium is not.

**Why.** **Matching pennies / the inspection game**: neither side has a pure best move, so the solution is a **mixed strategy**. Using the **indifference principle** keeps the guard unexploitable. Players will feel "the big payout is guarded more often", which is exactly the equilibrium. At night the stakeout is revealed only in line of sight, which links it to slice 9: a firecracker can pull the stakeout off its exit.

**Touches.** `newFloor` exit placement (game.js:335-337, 355), the stairs check in `turn` (757), and a drain sprite.

**UAT.** On Block 4+, see two exits with their $ values. Over ~10 blocks, the drain is caught more often than the stairs, but neither exit is always safe.

**Open questions.** Show the probabilities in the HUD (teaching) or keep them hidden (feel)? Does the drain skip a block?

### Slice 11: Daily score and tie-break

**Rule.** The Daily's score becomes **Take**, then **Block**, then **fewer turns** (lexicographic). The card's hero stat becomes `$Take`, with Block and turns below (card.js:151-153). The caption includes the full score so friends can compare in WhatsApp.

**Why.** **Contest design**: the Daily is fair (seeded), but players can only compete on what the scoring separates. A strict tie-break order turns "we both got Block 6" into a real ranking, and it rewards the risk–return play from slices 1–3 instead of pure survival.

**Touches.** `recordDaily` (game.js:249-257), `dailyDoneText` (410-412) and card.js `draw`/`caption` (95-191).

**UAT.** Finish a Daily. The card shows $ first, then Block and turns. Copy it and paste into WhatsApp: the caption has the same score.

**Open questions.** Should the Daily have safehouses and a driver, or stay simpler than Endless?

### Slice 12: Daily wager

**Rule.** Before the Daily starts, pick a target: **Block 4, 6 or 8**. Reach it and your Take is ×1.5. Bust before it and your Take is ×0.5. The card shows the wager and whether you made it.

**Why.** A **commitment device**: you lock in a risk level before seeing the run, like burning your boats. It shows a player's **risk preference** to their friends, and it changes in-run choices: you play safe until the target, then cash in. It is also a credible threat against yourself, because the payoff rule can't be undone mid-run.

**Touches.** `startDaily` (game.js:379-396), a small picker before the run, `recordDaily` and the card.

**UAT.** Start a Daily, pick Block 6, reach it, and the card shows ×1.5. Next day, pick Block 8, die on 5, and the card shows ×0.5.

**Open questions.** Is a wager optional? Are the multipliers right?

### Slice 13: Adaptive cops (Endless)

**Rule.** Endless counts your tactics across runs in `pocket-heist.tactics`: slams, sandwiches, bribes, drains, firecrackers. At run start, the cop mix shifts toward counters for your most-used tactic. Examples: lots of slams brings more **Padded** cops (immune to stun); lots of bribes brings more **Internal Affairs** cops (a bribe attempt calls backup). A one-line "Police briefing" at run start names the shift. Counts decay by 20% each run, so the meta keeps moving.

**Why.** **Evolutionary game theory**: a population of opponents adapts to the strategy you use most (**replicator dynamics**), so no single tactic stays an **ESS**. It turns your own habits into the next opponent, an **arms race**, and keeps long-term Endless play fresh.

**Touches.** `reset` (game.js:364-376), cop creation, and the event points for each tactic.

**UAT.** Slam a lot for two runs. The third run's briefing says padded cops are out, and some cops don't stun.

**Open questions.** Should the shift be visible in numbers? Should there be a cap so the game never becomes unwinnable?

### Slice 14 (optional): Rival Florida Man

**Rule.** From Block 6, a rival crook NPC sometimes appears. He walks to the nearest bag and grabs it. Cops chase whichever of you has more stars, or the closer one on a tie.

**Why.** Bags become a **common pool**: every bag he takes is one you don't. But he also draws cops, so you can **free-ride** on his heat. Racing him to a bag with a cop nearby is a **game of chicken**: someone has to back off.

**Touches.** `goblinsAct` targeting, bag spawns from slice 1, and a new sprite.

**UAT.** On Block 6+, the rival appears, grabs a bag and pulls a cop away from you.

---

## Part 4: Cross-cutting rules for every slice

- **One slice, one change.** If grilling grows a slice, split it and add rows to Status.
- **Keep Pocket Dungeon untouched.** All changes stay in `pocket-heist/`. Storage keys start `pocket-heist.`.
- **Teach in the message line.** Each new mechanic explains itself once in `#msg`, in the game's tone ("The driver ratted you out. Three blocks of extra heat.").
- **Measure what's cheap.** Where it costs one line, add a field to an existing GA event (`block_reached`, `run_end` at game.js:764, 781) so strategy use can be checked later. For example: take, stars, bribes and splits.
- **Daily stays reproducible.** Anything random that affects the Daily uses `floorRandom` or `combatRandom` (game.js:312, 388), never `Math.random`.
- **Dominance check at UAT.** After each slice, ask the user: "Is there now one move you'd always make?" Note the answer in the Log.

---

## Log

Add one line per finished slice: date, slice, commit, UAT result, the answer to the dominance check, and any number changes.

- 2026-12-13: Plan written. No code changed.
