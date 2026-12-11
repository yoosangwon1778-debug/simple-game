const BASE = 0xac00;
const CHO_N = 2;
const CHO_R = 5;
const CHO_O = 11;
const Y_VOWELS = [2, 6, 7, 12, 17, 20];

export const HANGUL_WORD = /^[가-힣]{2,8}$/;

export function decompose(syllable) {
  const code = syllable.charCodeAt(0) - BASE;
  return [Math.floor(code / 588), Math.floor((code % 588) / 28), code % 28];
}

export function compose(cho, jung, jong) {
  return String.fromCharCode(BASE + cho * 588 + jung * 28 + jong);
}

export function applyDueum(syllable) {
  const [cho, jung, jong] = decompose(syllable);
  if (cho === CHO_R) return compose(Y_VOWELS.includes(jung) ? CHO_O : CHO_N, jung, jong);
  if (cho === CHO_N && Y_VOWELS.includes(jung)) return compose(CHO_O, jung, jong);
  return syllable;
}

export function allowedStarts(last) {
  const alt = applyDueum(last);
  return alt === last ? [last] : [last, alt];
}

export const lastChar = (word) => word.slice(-1);
