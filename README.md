# We Few

A turn-based tactics game on a square grid, retelling the battle of Agincourt,
25 October 1415. Each side is about a dozen named characters who stand for how
their army fought.

- **Play it:** https://canonvault.github.io/we-few/ or serve this folder and
  open `index.html`. Only the fonts load from the web.

## Rules in short

- Lead the English or the French. Arrange your people, then take turns moving
  and attacking. The odds are always shown before you commit.
- English win by felling 9 French, or by holding through turn 10. French win by
  felling Henry, or any 7 English.
- Mud slows armoured men and horses and gets them struck twice. Stakes stop
  horses. Longbows are deadly to riders. Crowding makes it hard to swing.

## Code layout

- `index.html` holds everything. The rules sit between `/*ENGINE*/` and
  `/*END ENGINE*/` with no page code, so they can be run on their own.
- `art/`: for each character, a strip of three poses for fights (`-a`), a small
  board figure (`-b`) and a portrait (`-p`).
- The story lives in `TALE` (map and conversations) and `LINES` (spoken in battle). Notes marked
  Recorded, Legend or Imagined tell players what the chronicles say.
- `tools/recolour.py` makes recoloured stand-ins from existing art.
- Each side's computer picks one of three plans per battle (`PLANS`, `think`).
  `tools/plans.js` plays every plan against every other.
- `tools/balance.js` plays 400 computer battles; `tools/play-styles.js` compares
  careful and careless English play (`node tools/<name>.js`).

Historical fiction: the named lords were there, but a dozen figures stand in for
thousands.
