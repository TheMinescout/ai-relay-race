// Apocrypha — the secret challenge folio (GDD §15). A rewritten Spilled Pigment
// surge gauntlet with Eraser Blight now creeping over the far margin.
// Unlocked from the Folio at 35 Gold-Leaf Seals; outside the campaign totals.
import { CHAPTER3 } from './chapter3.js';

function buildApocrypha() {
  const base = CHAPTER3.spreads[4];
  const def = JSON.parse(JSON.stringify(base));
  def.id = 'AP-1';
  def.chapter = 9;
  def.title = 'Apocrypha: The Jar, Rewritten';
  def.subtitle = 'The surge, again — but the eraser has been here since.';
  def.regions = [...(def.regions || []), { type: 'blight', x: 24, y: 1, w: 7, h: 6 }];
  return def;
}

export const APOCRYPHA = buildApocrypha();
export const APOCRYPHA_REQUIREMENT = 35;
export const APOCRYPHA_CHAPTER = { number: 9, name: 'Apocrypha', blurb: 'A secret gauntlet outside the campaign.', spreads: [APOCRYPHA] };
