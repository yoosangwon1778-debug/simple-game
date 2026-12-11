import { allowedStarts, lastChar } from "./hangul";
import { familiarWords, followCount, isFamiliar, wordsStartingWith } from "./dictionary";

export const LEVELS = ["쉬움", "보통", "어려움"];
const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];
const canContinue = (w) => followCount(lastChar(w)) > 0;

// Opening word for a new round: a familiar word that is easy to continue.
export function pickOpening(used) {
  const list = familiarWords().filter((w) => !used.has(w) && followCount(lastChar(w)) > 30);
  return pickRandom(list) || null;
}

// Computer's reply. Returns null when it has nothing left (the player wins the round).
export function pickReply(last, used, level) {
  const candidates = allowedStarts(last)
    .flatMap((s) => wordsStartingWith(s, { rare: level === 2 }))
    .filter((w) => !used.has(w));
  if (!candidates.length) return null;

  if (level === 0) {
    const easy = candidates.filter((w) => isFamiliar(w) && canContinue(w));
    const short = candidates.filter((w) => w.length <= 3 && followCount(lastChar(w)) > 40);
    return pickRandom(easy.length ? easy : short.length ? short : candidates);
  }
  if (level === 1) {
    const fair = candidates.filter(canContinue); // no one-shot "한방단어"
    const familiar = fair.filter(isFamiliar);
    return pickRandom(familiar.length && Math.random() < 0.6 ? familiar : fair.length ? fair : candidates);
  }
  // Hard: aim for endings that leave the player the fewest options.
  const sample = candidates.length > 400 ? Array.from({ length: 400 }, () => pickRandom(candidates)) : [...candidates];
  sample.sort((a, b) => followCount(lastChar(a)) - followCount(lastChar(b)));
  return pickRandom(sample.slice(0, 4));
}

// A word to suggest to the player (hint or "you could have said...").
export function suggest(last, used) {
  const options = allowedStarts(last).flatMap((s) => wordsStartingWith(s)).filter((w) => !used.has(w));
  const nice = options.filter((w) => isFamiliar(w) || w.length <= 3);
  return pickRandom(nice.length ? nice : options) || null;
}
