// Cutscene scripts. Data-driven steps staged inside the live spread render:
//   say     dialogue line (advance with Space / X / Enter / click)
//   guest   staged actor kind: 'hand' (Aldous) | 'cochlea' | 'wraith' | null
//   at      guest placement: 'right' | 'left' | 'above' | 'trapped'
//   sfx     procedural audio cue name
//   act     one-shot world effect on entering the step
//   prompt  interactive beat: gameplay runs and the step completes when the
//           named action is pressed (jump, nib, blot, fold, move...)
export const CUTSCENES = {
  prologue: {
    title: 'The Night the Ink Woke',
    anchor: [0, 0],
    steps: [
      { who: 'The Scriptorium, 1384', text: 'Winter. One candle. Brother Aldous bends over the Codex Mundi — his life’s work, unfinished, him fading beside it.', guest: 'hand', at: 'above', sfx: 'scrape' },
      { who: 'The Candle', text: 'The candle tips. A spark kisses the gilded edge of the final chapter, and begins — slowly — to eat inward.', sfx: 'singeWarn' },
      { who: 'A Tear', text: 'Aldous dreams he has ruined everything. One tear falls… into his dish of cinnabar ink.', fx: 'tear' },
      { who: 'Rubric', text: 'You wake as a drop of living vermilion, armed with a fractured brass nib. Wiggle, little blot — press Space to leap!', guest: null, prompt: 'jump' },
      { who: 'Sir Cochlea (off-page)', text: 'HO THERE! Mind the candle, mind the margins, and mind me — I saw the whole thing. Knight of the margin, at your service!', sfx: 'bell' },
    ],
  },
  rescue: {
    title: 'A Knight in a Vine',
    anchor: [0, 0],
    steps: [
      { who: 'Sir Cochlea', text: 'Unhand me, border! These vines have expectations! …Oh. A red speck with a nib. You wouldn’t happen to be— ✂', guest: 'cochlea', at: 'trapped' },
      { who: 'Sir Cochlea', text: 'Snip this binding thread with your nib — press X, toward me, like a knight with scissors!', prompt: 'nib', act: 'freeCochlea' },
      { who: 'Sir Cochlea', text: 'FREE! The Codex is unravelling, little blot: seven Colophons scattered, the Wraith scraping the book blank, fire at the edges.', guest: 'cochlea', at: 'right' },
      { who: 'Sir Cochlea', text: 'Recover the Colophons at each chapter’s end and bind the book before the embers reach the spine. I shall ride the margins and heckle helpfully. Onward — run right!', sfx: 'checkpoint' },
    ],
  },
  ch1end: {
    title: 'The First Cut',
    anchor: [0, 4],
    steps: [
      { who: 'Sir Cochlea', text: 'Hold onto your ribbon, Rubric — something on the spine just moved like a knife.', guest: 'cochlea', at: 'right' },
      { who: 'The Pumice Wraith', text: 'Only the spotless endures.', guest: 'wraith', at: 'above', sfx: 'scrape', act: 'shake' },
      { who: 'Sir Cochlea', text: 'The binding cord is cut and the ink tide is rising! CLIMB, little blot — and do not look down!', sfx: 'roar' },
    ],
  },
  ch2intro: {
    title: 'The Bestiary of Fools',
    anchor: [1, 0],
    steps: [
      { who: 'Sir Cochlea', text: 'The Bestiary! Half the beasts here were never finished — Aldous inked a wing and wandered off to despair beautifully.', guest: 'cochlea', at: 'right' },
      { who: 'Sir Cochlea', text: 'Fold the drawn half over the blank half and blot your own wings into being. Even unfinished things deserve a sky.', sfx: 'seal' },
    ],
  },
  chimeraIntro: {
    title: 'The Chimera of Misprints',
    anchor: [1, 4],
    steps: [
      { who: 'Sir Cochlea', text: 'Lion left, serpent right, goat in the middle having opinions. Two heads, two crimson seals — pogo their crowns!', guest: 'cochlea', at: 'right', sfx: 'roar' },
      { who: 'The Chimera', text: 'MISPRINT! MISPRINT! …which head said that?', guest: null },
    ],
  },
  ch3intro: {
    title: 'The Herbal of Stained Glass',
    anchor: [2, 0],
    steps: [
      { who: 'Sir Cochlea', text: 'Mind the top half of this page, Rubric — it’s a whole garden hanging upside-down. Fold it down onto your side.', guest: 'cochlea', at: 'right' },
      { who: 'The Pumice Wraith (passing)', text: 'Only the spotless endures. (somewhere above, paper scrapes)', guest: 'wraith', at: 'above', sfx: 'scrape' },
      { who: 'Sir Cochlea', text: 'Ignore the scraping ghost in the ceiling. Probably. Pin things with Q and keep moving.', sfx: 'pin' },
    ],
  },
  ch4intro: {
    title: 'The Atlas of Folded Seas',
    anchor: [3, 0],
    steps: [
      { who: 'Sir Cochlea', text: 'Charts! Rhumb lines! A diagonal crease can lie a waterfall down into a road. Physics, but sideways.', guest: 'cochlea', at: 'right' },
      { who: 'Sir Cochlea', text: 'Something enormous is coiled along the margin warning. HIC SVNT DRACONES, indeed.', sfx: 'fold' },
    ],
  },
  leviathanIntro: {
    title: 'Leviathan of the Uncharted Edge',
    anchor: [3, 4],
    steps: [
      { who: 'Sir Cochlea', text: 'Dive into the serpent’s inked spine and swim to its brass collar rings. Three rings, little blot — break them all!', guest: 'cochlea', at: 'right', sfx: 'roar' },
      { who: 'Leviathan', text: 'HIC SVNT DRACONES. (Here be dragons — and one very soggy sprite.)', guest: null, sfx: 'fold' },
    ],
  },
  ch5intro: {
    title: 'The Horologium of Gold Leaf',
    anchor: [4, 0],
    steps: [
      { who: 'Sir Cochlea', text: 'Midnight and gold leaf — the astronomy chapter. Chain your bursts sign to sign and the sky becomes a staircase.', guest: 'cochlea', at: 'right' },
      { who: 'Sir Cochlea', text: '…Do you smell burning? No? Splendid. Probably nothing. (Moths drift past, far away, like sparks that learned wings.)', sfx: 'singeWarn' },
    ],
  },
  ch6intro: {
    title: 'The Palimpsest',
    anchor: [5, 0],
    steps: [
      { who: 'Sir Cochlea', text: 'This is where Aldous scraped hardest. His doubts, his grief, his failing eyes — all erased to blank white. Fold it, Rubric.', guest: 'cochlea', at: 'right' },
      { who: 'Under-Script', text: 'Press F and read what he tried to forget. Crossed-out lines are still lines.', guest: null, prompt: 'fold' },
      { who: 'Aldous, scraped away', text: '“The eyes go first. Then the hand. God forgive the unfinished page.” — and under it, smaller: “Begin again.”', sfx: 'checkpoint' },
    ],
  },
  wraithIntro: {
    title: 'The Pumice Wraith',
    anchor: [5, 4],
    steps: [
      { who: 'The Pumice Wraith', text: 'Little smudge. Little sin. I will make you clean.', guest: 'wraith', at: 'above', sfx: 'scrape' },
      { who: 'Sir Cochlea', text: 'It believes smudges are sins! Flood its white shroud with red — strike, blot, strike again. Colour is mercy!', guest: 'cochlea', at: 'right' },
    ],
  },
  wraithOutro: {
    title: 'Refusal Made Revision',
    anchor: [6, 0],
    steps: [
      { who: 'The Pumice Wraith', text: 'You… coloured me. The spotless… blooms?', guest: 'wraith', at: 'right' },
      { who: 'Sir Cochlea', text: 'Blot your vermilion onto that pale shroud, Rubric — erasure into revision, by hand!', prompt: 'blot', act: 'floodWraith' },
      { who: 'The Pumice Wraith', text: 'Then take my knife. Cut the burnt edges clean, and let the flawed book live.', sfx: 'checkpoint' },
    ],
  },
  ch7intro: {
    title: 'The Apocalypse of Embers',
    anchor: [6, 0],
    steps: [
      { who: 'Sir Cochlea', text: 'The fire is at the heart of the book now. Hares! Moths! Everyone who ever cheered for the red blot — margins, to arms!', guest: 'cochlea', at: 'right', sfx: 'roar' },
      { who: 'Margin Hares', text: '(trumpets! a fanfare of extremely timely rabbits, cheering you upward)', guest: 'hares', at: 'left', sfx: 'bell' },
      { who: 'Rubric', text: 'Light the seven signature anchors and bind the Codex. CLIMB. (Press Space to advance.)', guest: null },
    ],
  },
  swarmIntro: {
    title: 'The Cinder-Moth Swarm',
    anchor: [6, 4],
    steps: [
      { who: 'Sir Cochlea', text: 'Seven anchors, one burning spine, and a sky full of lace moths. Light them all before the surge arrives — CLIMB!', guest: 'cochlea', at: 'right', sfx: 'roar' },
      { who: 'Cinder-Moth Swarm', text: 'Taste of candle… taste of ending…', guest: 'wraith', at: 'above', sfx: 'singeWarn' },
    ],
  },
  finale: {
    title: 'The Binding of the Codex',
    anchor: [7, 0],
    steps: [
      { who: 'Sir Cochlea', text: 'The seven Colophons hum along the spine. Stitch them home with your nib — flick X at the glow, like sewing light.', guest: 'cochlea', at: 'right', prompt: 'nib', act: 'stitch' },
      { who: 'Every Marginalia Creature', text: 'Ink pours from every margin — hares, snails, star-wheels, one reformed ghost — and the fire drowns in colour.', sfx: 'burst' },
    ],
  },
  inkHeart: {
    title: 'A Signature in Vermilion',
    anchor: [7, 1],
    steps: [
      { who: 'Sir Cochlea', text: 'Dawn. Aldous wakes, turns the miraculous pages, and smiles at last. One blank space remains beside his name, Rubric. Yours.', guest: 'cochlea', at: 'right' },
      { who: 'Rubric', text: 'Stamp your mark — press V to blot a tiny vermilion heart beside the signature.', prompt: 'blot', act: 'stampHeart' },
      { who: 'The Folio', text: 'He signs. You sign. The book is unbound — and, impossibly, finished.', sfx: 'seal' },
    ],
  },
};

// Which scenes queue when a spread begins (scene ids, in order).
export function scenesForSpread(save, ci, si, spread) {
  const seen = (id) => !!save.seenCutscenes?.[id];
  const out = [];
  if (ci === 0 && si === 0) { if (!seen('prologue')) out.push('prologue'); if (!seen('rescue')) out.push('rescue'); }
  if (spread?.id === '1-5' && !seen('ch1end')) out.push('ch1end');
  if (ci === 1 && si === 0 && !seen('ch2intro')) out.push('ch2intro');
  if (spread?.boss === 'chimera' && !seen('chimeraIntro')) out.push('chimeraIntro');
  if (ci === 2 && si === 0 && !seen('ch3intro')) out.push('ch3intro');
  if (ci === 3 && si === 0 && !seen('ch4intro')) out.push('ch4intro');
  if (spread?.boss === 'leviathan' && !seen('leviathanIntro')) out.push('leviathanIntro');
  if (ci === 4 && si === 0 && !seen('ch5intro')) out.push('ch5intro');
  if (ci === 5 && si === 0 && !seen('ch6intro')) out.push('ch6intro');
  if (spread?.boss === 'wraith' && !seen('wraithIntro')) out.push('wraithIntro');
  if (ci === 6 && si === 0) { if (!seen('wraithOutro')) out.push('wraithOutro'); if (!seen('ch7intro')) out.push('ch7intro'); }
  if (spread?.boss === 'swarm' && !seen('swarmIntro')) out.push('swarmIntro');
  if (ci === 7 && si === 0 && !seen('finale')) out.push('finale');
  if (spread?.id === 'E-2' && !seen('inkHeart')) out.push('inkHeart');
  return out;
}
