// Words the game never plays, suggests or accepts: slurs, profanity and sexual terms.
// The dictionary has them because it is a dictionary, not because they suit a game.

// Blocked anywhere inside a word (chosen so they rarely hit innocent words).
const PARTS = [
  "씨발", "시발놈", "병신", "새끼", "좆", "씹", "개놈", "개년", "잡놈", "잡년", "쌍놈", "쌍년",
  "미친놈", "미친년", "첩년", "계집년", "화냥", "갈보", "후레", "호로새끼", "호로자식",
  "매음", "매춘", "창녀", "강간", "윤간", "음란", "포르노", "근친상간", "구강성교", "자위행위",
  "섹스", "오입질", "오입쟁이", "똥구멍",
  "깜둥이", "쪽바리", "짱깨", "왜놈", "되놈",
];

// Blocked only as the whole word (as parts they appear in innocent words).
const WHOLE = new Set([
  "창부", "음부", "외음부", "음경", "성교", "간음", "정액", "변태", "자지", "보지", "밀통",
  "오입", "근친", "화간", "수간", "계집", "니미", "애미", "애비",
  "불구자", "절름발이", "앉은뱅이", "귀머거리", "벙어리", "문둥이", "난쟁이", "양키", "기생오라비",
]);

export function isBlocked(word) {
  return WHOLE.has(word) || PARTS.some((p) => word.includes(p));
}
