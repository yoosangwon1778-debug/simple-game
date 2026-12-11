import { useEffect, useReducer } from "react";
import { HANGUL_WORD, allowedStarts, lastChar } from "../lib/hangul";
import { isWord, loadDictionary } from "../lib/dictionary";
import { pickOpening, pickReply, suggest } from "../lib/ai";
import { isBlocked } from "../lib/blocklist";

export const TURN_MS = 15000;
const MAX_LIVES = 3;
const BEST_KEY = "wc-best";

const DEMO_CHAIN = ["기차", "차고", "고래", "래퍼", "퍼즐", "즐거움"].map((w, i) => ({
  word: w, by: i % 2 ? "me" : "cpu", points: 0, round: 0,
}));

function readBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
function writeBest(value) {
  try { localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage unavailable */ }
}

// phase: load → demo → cpu ⇄ me, with "pause" between rounds and "over" at the end
const initial = {
  phase: "load", loadText: "0%", chain: DEMO_CHAIN, score: 0, best: readBest(),
  lives: MAX_LIVES, combo: 0, hints: 3, round: 1, level: 1, allowAny: false,
  deadline: 0, freshRound: true, message: null, lostPrompt: false,
};

function reducer(s, a) {
  switch (a.type) {
    case "progress": return { ...s, loadText: a.text };
    case "loaded": return { ...s, phase: "demo", message: a.ok ? null : { text: "큰 단어장을 못 불러와서 기본 단어만 써요", kind: "bad" } };
    case "newGame":
      return { ...initial, phase: "cpu", chain: [], best: s.best, level: s.level, allowAny: s.allowAny, freshRound: true };
    case "cpuPlay":
      return { ...s, phase: "me", deadline: a.now + TURN_MS, freshRound: false,
        chain: [...s.chain, { word: a.word, by: "cpu", points: 0, round: s.round }] };
    case "cpuStuck":
      return { ...s, phase: "pause", score: s.score + 100, round: s.round + 1, freshRound: true,
        best: Math.max(s.best, s.score + 100),
        message: { text: `컴퓨터가 '${a.last}'에서 막혔어요! +100`, kind: "good" } };
    case "reject": return { ...s, message: { text: a.text, kind: "bad" }, rejectCount: (s.rejectCount || 0) + 1 };
    case "play": {
      const combo = s.combo + 1;
      const points = a.word.length * 10 + Math.ceil(a.msLeft / 1000) * 2 + Math.min(combo, 10) * 5;
      const score = s.score + points;
      return { ...s, phase: "cpu", combo, score, best: Math.max(s.best, score),
        chain: [...s.chain, { word: a.word, by: "me", points, round: s.round }],
        message: { text: a.msLeft > 10000 ? "번개 같은 속도!" : "좋아요", kind: "good" } };
    }
    case "lose": {
      const lives = s.lives - 1;
      const text = `${a.reason}${a.example ? ` 예를 들면 '${a.example}'` : ""}`;
      return { ...s, lives, combo: 0, phase: lives > 0 ? "pause" : "over",
        round: lives > 0 ? s.round + 1 : s.round, freshRound: true, message: { text, kind: "bad" } };
    }
    case "hint": return { ...s, hints: s.hints - 1, combo: 0, message: a.word
      ? { text: `힌트로 '${a.word}'를 넣었어요. 연속 기록은 0으로 돌아가요`, kind: "" }
      : { text: "줄 수 있는 힌트가 없어요. 사전 밖 단어를 허용해 보세요", kind: "bad" } };
    case "resume": return { ...s, phase: "cpu" };
    case "setLevel": return { ...s, level: a.level };
    case "setAllowAny": return { ...s, allowAny: a.value };
    default: return s;
  }
}

export function useWordChainGame() {
  const [state, dispatch] = useReducer(reducer, initial);
  const { phase, chain, deadline, level, freshRound, round } = state;
  const last = chain.length ? lastChar(chain[chain.length - 1].word) : "";
  const usedWords = () => new Set(chain.map((r) => r.word));

  // Load the dictionary once.
  useEffect(() => {
    let alive = true;
    loadDictionary((text) => alive && dispatch({ type: "progress", text }))
      .then((ok) => alive && dispatch({ type: "loaded", ok }));
    return () => { alive = false; };
  }, []);

  // Computer's turn: think for a moment, then play or give up.
  useEffect(() => {
    if (phase !== "cpu") return;
    const t = setTimeout(() => {
      const used = usedWords();
      const word = freshRound ? pickOpening(used) : pickReply(last, used, level);
      if (word) dispatch({ type: "cpuPlay", word, now: performance.now() });
      else dispatch({ type: "cpuStuck", last });
    }, 600 + Math.random() * 900);
    return () => clearTimeout(t);
  }, [phase, round, chain.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Player's clock.
  useEffect(() => {
    if (phase !== "me") return;
    const t = setTimeout(
      () => dispatch({ type: "lose", reason: "시간 초과!", example: suggest(last, usedWords()) }),
      Math.max(0, deadline - performance.now()),
    );
    return () => clearTimeout(t);
  }, [phase, deadline]); // eslint-disable-line react-hooks/exhaustive-deps

  // Short pause between rounds, then the computer opens the next one.
  useEffect(() => {
    if (phase !== "pause") return;
    const t = setTimeout(() => dispatch({ type: "resume" }), 1400);
    return () => clearTimeout(t);
  }, [phase]);

  // Keep the stored best score in sync.
  useEffect(() => { if (state.best > readBest()) writeBest(state.best); }, [state.best]);

  const submit = (raw) => {
    if (phase !== "me") return false;
    const word = raw.trim().replace(/\s+/g, "");
    if (!word) return false;
    const starts = allowedStarts(last);
    let error = "";
    if (!HANGUL_WORD.test(word)) error = "완성된 한글 두 글자 이상으로 써 주세요";
    else if (!starts.includes(word[0])) error = `'${starts.join("' 또는 '")}'(으)로 시작해야 해요`;
    else if (usedWords().has(word)) error = "이미 나온 단어예요";
    else if (isBlocked(word)) error = "게임에서 쓸 수 없는 단어예요";
    else if (!state.allowAny && !isWord(word)) error = "사전에 없는 단어예요";
    if (error) { dispatch({ type: "reject", text: error }); return false; }
    dispatch({ type: "play", word, msLeft: Math.max(0, deadline - performance.now()) });
    return true;
  };

  const giveUp = () => phase === "me" && dispatch({ type: "lose", reason: "포기!", example: suggest(last, usedWords()) });

  const hint = () => {
    if (phase !== "me" || state.hints < 1) return null;
    const word = suggest(last, usedWords());
    dispatch({ type: "hint", word });
    return word;
  };

  return {
    state,
    starts: last ? allowedStarts(last) : [],
    newGame: () => dispatch({ type: "newGame" }),
    submit, giveUp, hint,
    setLevel: (level) => dispatch({ type: "setLevel", level }),
    setAllowAny: (value) => dispatch({ type: "setAllowAny", value }),
  };
}
