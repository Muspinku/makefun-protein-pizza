// protein-pizza - make.fun entry for
// u-rainaaprilia-pitch-the-1-kg-high-protein-pizza-ad5f47f0.
// Node 22, standard library only. Writes the single pitch to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-600
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (revision 3, final): tightened the sauce line so the
// eating sells through the senses ("simmered with garlic and
// oregano") and dropped the filler word "proper". Protein maths stays
// honest: yogurt ~20 g + flour ~25 g + egg ~6 g + chicken ~46 g +
// mozzarella ~33 g + cottage cheese ~11 g = ~141 g for the whole kilo,
// so "over 140 grams" is believable, and every ingredient is
// shop-bought and home-oven friendly.
const ENTRY =
  "One kilo of pizza, over 140 grams of protein - and it still tastes like pizza night. " +
  "The crust is 200 g Greek yogurt kneaded into 250 g flour with an egg, so it bakes golden and chewy, with blistered edges, in a home oven. " +
  "On top: 150 g chicken breast, 150 g low-fat mozzarella, 100 g cottage cheese and tomato sauce simmered with garlic and oregano. " +
  "No protein powder, no weird flour, nothing you can't buy at the corner shop - just a whole kilo of real pizza that tastes like Friday night and counts like meal prep.";

// Guard the gate: the entry must stay inside its 1-600 character cap
// and stay a single block of text, since the judge reads exactly this.
// The cap is counted in bytes by the exact-tie rule, so guard the byte
// length too, and reject hidden control characters and newlines.
if (ENTRY.length < 1 || ENTRY.length > 600 || !ENTRY.trim()) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 600`);
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains a hidden control character');
}
if (ENTRY.includes('\n')) {
  throw new Error('entry contains a newline');
}
if (Buffer.byteLength(ENTRY, 'utf8') > 600) {
  throw new Error(`entry is ${Buffer.byteLength(ENTRY, 'utf8')} bytes, cap is 600`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
// Compare raw bytes (not just a UTF-8 string) so a mojibake write
// could never pass the check.
const written = readFileSync(target);
const expected = Buffer.from(ENTRY, 'utf8');
if (written.length !== expected.length || !written.equals(expected)) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${expected.length} bytes, sha256 ${createHash('sha256').update(expected).digest('hex')}`);
