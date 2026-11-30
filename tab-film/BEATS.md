# Tab: beats

## Story

1. **Who:** Sami, who paid for dinner on the last night of a Lisbon weekend with five friends.
2. **Want and cost:** he wants his €212.45 back. He posts the receipt in the group chat and the replies pile up ("how much is mine?", "I only had the fish", "did we split the wine?"). Then nothing: by Thursday his "guys?" sits there, seen by 5.
3. **Turn (27 %):** he long-presses the receipt photo and picks "Split with Tab". Tab reads the receipt line by line.
4. **Steps:** the lines become items; he taps three faces onto the wine and splits the rest evenly; Inês's share comes out at €38.90 (she did only have the fish); one press tears the receipt into five shares and sends them into the chat; they get paid one by one while "owed to you" runs down.
5. **Payoff:** "Owed to you €0.00", the chat card reads "Settled". The receipt that opened the film comes back torn in two as Tab's mark.

One sentence: Sami was owed €212.45 and the group chat kept stalling, **until** he dropped the receipt into Tab, **then** it read every line and sent each friend their exact share, **so** a week of "I'll pay you back" settled in one evening.

**Concept:** One artefact, many verbs (12), because the receipt is the thing everyone argues over and every feature is a verb done to it (read, split, tear, send, pay). Rejected: the number (9), because €212.45 counting down alone never shows how the split happens; a conversation (10), because a chat-only film hides the product doing the work.

## Devices

- **Signature motif:** the receipt and its zigzag torn edge. It opens the film (macro on the total), it is torn into five shares for the spectacle, and it closes the film as the mark (a receipt torn in two).
- **Opening:** `PullReveal` (library, camera): a macro of the receipt's printed total, already drifting, pulls back hard to the chat message that holds it.
- **Type treatment:** the ballpoint stroke. A key word is marked by a hand-drawn ballpoint-blue underline drawn as it lands (built with the kit's `Stroke`), the way people mark a receipt. Used on "owes" in the problem line and on "themselves" in the claim.
- **Joins:** J1 macro to chat (`PullReveal`, carry the object, camera out); J2 the chat scrolls up to Thursday (movement through, the whole chat travels); J3 it scrolls back down to the receipt (movement, a scroll with a reader: the photo); J4 "Split with Tab" grows into Tab (`GrowIris`, the press, cause and effect); J5 the receipt shrinks into the card's header while the rows build (carry the object, hand-built); J6 Inês's share giant flies into her label (`Output`, carry the word); J7 the receipt grows back out of the header and tears (carry the object, hand-built); J8 the five strips land as five rows of the chat card (carry the object, hand-built); J9 "Settled" lifts out of the card header to giant size (carry the word, hand-built scale jump); J10 the giant word shoves off and the claim enters at its speed (movement, `VelocityCut`-style by hand); J11 the claim gives way and the receipt glyph tears into the mark (hard cut on the beat into the mark, allowed).
- **Spectacle (f590-660, 2.3 s):** the receipt drops large into the frame, a tear runs along each share, and five strips carrying a name and an amount peel off and fly up out of the frame, accelerating.
- **Integration form:** none beyond the group chat, which is a generic messaging surface (no real company's product is rebuilt).
- **Product at work:** a touch dot (`Pointer touch`) for every press, a long-press ring, a scan band reading the receipt, `ActionMorph` for "Send 5 requests", `Odometer` (step roll) for the balance.
- **Ending:** the claim "Receipts that split themselves" with its ballpoint underline, then `LockupType` beside the mark born from the torn receipt.
- **Designed moves (one every 3-4 s):** PullReveal f40, pile escalation f70-165, scroll to Thursday f170, long-press menu f226, GrowIris f254, scan band f270, receipt-to-header f330, wave of avatars f445, Output f500, ActionMorph f566, tear f590, strips-to-rows f640, paid cascade f700, Settled scale jump f752, shove to claim f815, tear-to-mark f872.

**Poster frame:** f620, the receipt mid-tear, five strips lifting off it with names and amounts on the ballpoint-blue ground band, the touch ring fading below.

## Beats

| # | Frames | Composition | What the viewer sees | What moves | Join to next | Sound |
|---|---|---|---|---|---|---|
| 1 | 0-40 | macro | the receipt's printed lines in Geist Mono, "TOTAL €253.80" crossing the frame | slow drift and push on the paper | J1 PullReveal f40 | silence, then the bed enters f40 |
| 2 | 40-170 | stack | the group chat "Lisbon crew": Sami's receipt photo and "Dinner was €253.80, split it?"; replies pile in, one, then more, then many | bubbles cut on and rise, the chat climbs, the camera pulls back as the count grows, the unread badge climbs | J2 the chat travels up | soft pops on the first three replies |
| 3 | 170-205 | centred-object | "Thursday" separator; Sami's "guys?" with "Seen by 5"; nothing comes | slow push on the lone bubble | J3 the chat scrolls back down to the photo | breath gap |
| 4 | 205-254 | macro | the receipt photo picked out; a finger long-presses it; a menu: Reply, Forward, Split with Tab | touch lands, ring fills, menu springs from the photo, tap on "Split with Tab" | J4 GrowIris f254 | soft click on the tap |
| 5 | 254-330 | object | Tab: the receipt alone, a ballpoint-blue scan band reads it; each line underlined as it is read | band travels down, lines tick blue | J5 receipt shrinks into the card header | quiet ticks |
| 6 | 330-500 | ui-card | Tab's split card: "Tasca do Sol · 10 items · €253.80"; rows build; avatars dock; taps put three faces on the wine; "Split the rest evenly" fills every row | rows at 9,9,9,7,5,4,3,3 f; touch taps; wave of avatars; shares count | J6 Inês's share lifts giant | soft clicks on taps |
| 7 | 500-560 | output-big | "€38.90" giant, "Inês" under it | cut on giant, creep, then travels into her label | J7 the receipt grows back out of the header | low thud on the cut |
| 8 | 560-590 | macro | "Send 5 requests" button pressed | ActionMorph: press, progress, check | J7 continues: the receipt drops large | click |
| 9 | 590-660 | spectacle | the receipt tears into five strips, each a name and an amount, peeling off and flying up | tears run, strips lift and accelerate out | J8 strips land as rows of the chat card | paper tear |
| 10 | 660-752 | stack | the group chat again: Tab's card "Owed to you €212.45" with five rows; "Paid" lands on each row, faster each time | rows flip to Paid, the balance steps down | J9 "Settled" lifts out of the header | soft ticks on each Paid |
| 11 | 752-815 | giant-type | "Settled" at spectacle size, a ballpoint underline drawn under it | rises from the header, creeps | J10 shove | music lift |
| 12 | 815-872 | centred-type | "Receipts that split themselves", the underline on "themselves" | enters at the shove's speed, settles, creeps | J11 hard cut on the beat | |
| 13 | 872-940 | lockup | a receipt tears in two inside a ballpoint-blue squircle; "Tab" letters in | tear, tile grows, LockupType glide; creep to the end | end | music only, rings out |

## Join test

| Frame | Last subject of A | First subject of B | Carried | Class | On a beat? |
|---|---|---|---|---|---|
| 40 | receipt total, macro | chat with the receipt photo | the receipt itself (camera out) | camera out of the object (PullReveal) | bed enters on it |
| 172 | the pile of replies | "Thursday" and "guys?" | the chat, travelling up (motion blur) | movement through | no, carried |
| 206 | "guys?" seen by 5 | the receipt photo | the chat, scrolling back to the photo | movement, scroll with a reader | no, carried |
| 254 | "Split with Tab" row pressed | Tab reading the receipt | the press: the row grows into Tab | cause and effect (GrowIris) | the turn |
| 330 | receipt being read | split card | the receipt, shrinking into the card header | carry the object | no, carried |
| 496 | Inês's face tapped | Inês's share, giant | her avatar circle opening to the sheet | cause and effect | no, carried |
| 548 | Inês's sheet | split card | the sheet closing back into her face | carry the object | no, carried |
| 588 | "Sending" | the receipt, large | the receipt growing back out of the header | carry the object | no, carried |
| 610 | whole receipt | five torn strips | the receipt, torn in place | carry the object (spectacle) | tear on the music hit |
| 640 | flipped strips | rows of the chat card | each strip becomes its row | carry the object | no, carried |
| 752 | "€0.00" | "Settled" giant | the word lifted from the amount line | carry the word | no, carried |
| 815 | "Settled" | the claim | the motion: shove off left, claim enters at speed | movement through | no, carried |
| 885 | the claim | the torn-receipt mark | nothing: hard cut | hard cut into the mark (allowed) | on the music's breath |

Grounds: one cool white ground for the whole film; no change of mode or accent, so no story reason needed. Every join exported from the final (`out/joins/main-final-join-*.png`) and checked frame by frame.

## Motion passes

| Frame | Move | What was not smooth | Change | Re-checked on |
|---|---|---|---|---|
| 47-69 | chat after the pull | dead hold (23 f still) | PullReveal drifts back 3 % over 90 f; a slow live drift on the chat world | check on the preview: no still run over 15 f |
| 345-480 | split card | camera parked while small taps happen (4.5 s with little change) | a chained camera that rides the scan band, then pushes toward the taps and the send button | check: longest still stretch 1.0 s |
| 384-430 | camera on the card | zoom 1.15 cut the card on both sides | zoom capped at 1.045 | sheet f400-420 |
| 690-750 | paid cascade | parked card | slow live push plus a lean toward each row as it flips | check: no still run |
| 520-550 | Inês sheet | creep ended early, 11 f still | creep 3 % over 70 f | check: 13 f, a read hold |
| 752-790 | "Settled" lift | transform origin switched mid-move (a jump) | the word's centre is interpolated, one origin | joins 752 |

## Polish passes

Pass 1 (on preview joins and stills):

| Frame | What was wrong | Fix | Re-checked on |
|---|---|---|---|
| f252-262 | chat content showed below the input bar during the PullReveal settle | header and input-bar covers extended past the frame | joins 254 |
| f254-263 | iris edge hard to read | accent rim on the opening box, 12 f | joins 254 |
| f336-353 | full-height card slab, empty while rows built | card height follows its rows | joins 330 |
| f338 | card title overprinted by the shrinking receipt | title enters once the thumbnail lands | joins 330 |
| f604-609 | blurred top bar left on screen after the card fell away | card drop distance 2300 px | joins 588 |
| f636-656 | landing strips crossed and overprinted each other | bottom strip lands first | joins 640 |
| f638-650 | empty card frame behind the strips | the card grows up out of the rows after they land | joins 660 |
| f186-200 | "guys?" bubble cut by the right edge at the Thursday zoom | the world shifts left with the zoom | sheet f190-200 |

Pass 2 (on the final):

| Frame | What was wrong | Fix | Re-checked on |
|---|---|---|---|
| f769-774 | "Settled" overprinted the card header while lifting | header lines cut away, card drops earlier, the chat header leaves upward | sheet f766-771 |
| f480 | dock share labels touched the divider | dock 20 px higher, divider 8 px lower | still f480 full size |

Effort marks: idle life (live drifts and creeps everywhere), local reactions (avatar and pill dips on every tap, Paid pops), specific content (named dishes, irregular amounts), a texture family (the zigzag torn edge: receipt, strips, mark), a designed world (receipt, chat, Tab built in code), variation (the receipt changes role at each return), sound on picture (tear on the music hit, ticks on Paid, nothing on the ending), one surprise (Inês "only had the fish": her share is the smallest), bespoke joins (receipt into the header, strips into rows). 9 of 10; optics partial (motion blur on fast moves only).

## Rubric (self-score, 20)

1 focal 1 · 2 one thing 1 · 3 crops 1 · 4 readable 1 · 5 grounds 1 · 6 light 1 · 7 colour 1 · 8 UI 1 · 9 marks 1 · 10 type 1 · 11 story 1 · 12 first frame 1 · 13 joins 1 · 14 motion 1 · 15 strong moves 1 · 16 pace 1 · 17 compositions 1 · 18 camera 1 · 19 output and spectacle 1 · 20 ending 1 → 20, with honest caveats: the chat replies are small at the "many" pull-back (by design, 29 px), and `motion` still flags bubble cut-ons as pops.

Poster frame: f620 (mid-tear). Material: the receipt's torn edge. Contrast of scale: €38.90 at 250 px and "Settled" at 240 px against 36-40 px UI. Story: Sami was owed €212.45 until he dropped the receipt into Tab, then it sent each friend their share, so the chat settled in an evening.
