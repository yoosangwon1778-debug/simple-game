// Hangul syllable helpers: decompose a syllable into 초성/중성/종성 and apply 두음법칙.
const BASE = 0xac00;
const CHO_N = 2; // ㄴ
const CHO_R = 5; // ㄹ
const CHO_O = 11; // ㅇ
// Vowels that turn ㄴ/ㄹ into ㅇ: ㅑ ㅕ ㅖ ㅛ ㅠ ㅣ
const Y_VOWELS = [2, 6, 7, 12, 17, 20];

export const HANGUL_WORD = /^[가-힣]{2,8}$/;

export function decompose(syllable) {
  const code = syllable.charCodeAt(0) - BASE;
  return [Math.floor(code / 588), Math.floor((code % 588) / 28), code % 28];
}

export function compose(cho, jung, jong) {
  return String.fromCharCode(BASE + cho * 588 + jung * 28 + jong);
}

// 두음법칙: 력→역, 로→노, 녀→여, 리→이 ...
export function applyDueum(syllable) {
  const [cho, jung, jong] = decompose(syllable);
  if (cho === CHO_R) return compose(Y_VOWELS.includes(jung) ? CHO_O : CHO_N, jung, jong);
  if (cho === CHO_N && Y_VOWELS.includes(jung)) return compose(CHO_O, jung, jong);
  return syllable;
}

// Syllables a word may start with, after a word ending in `last`.
export function allowedStarts(last) {
  const alt = applyDueum(last);
  return alt === last ? [last] : [last, alt];
}

export const lastChar = (word) => word.slice(-1);
