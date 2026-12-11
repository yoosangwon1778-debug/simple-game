import { allowedStarts } from "./hangul";
import { isBlocked } from "./blocklist";

// Loaded once and never mutated afterwards, so game code can read it directly.
// words.json: { c: common nouns, r: rarer nouns, f: familiar everyday words }, space-separated.
const dict = {
  all: new Set(),
  familiar: new Set(),
  byStartCommon: new Map(),
  byStartAll: new Map(),
};

// A small built-in list so the game still works if words.json fails to load.
const FALLBACK =
  "기차 차고 고래 래퍼 사과 과자 자전거 거울 울타리 리본 본문 문어 어머니 니트 트럭 럭비 비누 누나 나무 무지개 개미 미술 안경 경찰 이불 불꽃 꽃병 병원 원숭이 이름 바다 다리 사자 자동차 차표 표정 정원 두부 부채 채소 소리 카메라 라면 면도 도토리 토끼 은행 아기 기린 키위 위성 고양이 이야기 기억 새우 우산 산책 책상 상자 자석 석류 호랑이 이마 마늘 보물 물개 개구리 구름 벽돌 돌고래 소나무 연필 필통 통장 장갑 이웃 웃음 음악 악어 어린이 이슬 퍼즐 게임 금붕어 어부 축구 구두 지구 구멍 판다 피아노 노래 시계 계단 단풍 풍선 선물 물감 감자 자두 두유 유리 우유 유자 가방 방석 타조 조개 진주 요리 그림 강아지 지우개 기타 기와 와인 인형 형제 제비 비행기 오이 수박 박수 수영 영화 화분 분수 수건 건물 물고기 기름";

function push(map, word) {
  const key = word[0];
  const list = map.get(key);
  if (list) list.push(word);
  else map.set(key, [word]);
}

function index({ c = "", r = "", f = "" }) {
  const common = new Set();
  for (const w of c.split(" ")) if (w && !isBlocked(w)) common.add(w);
  for (const w of (f + " " + FALLBACK).split(" ")) if (w.length > 1 && !isBlocked(w)) { dict.familiar.add(w); common.add(w); }
  for (const w of common) { dict.all.add(w); push(dict.byStartCommon, w); push(dict.byStartAll, w); }
  for (const w of r.split(" ")) if (w && !dict.all.has(w) && !isBlocked(w)) { dict.all.add(w); push(dict.byStartAll, w); }
}

// Fetches words.json with byte progress. Resolves to true if the full list loaded.
// Memoized, so a second call (e.g. React StrictMode in dev) reuses the first load.
let loading = null;
export function loadDictionary(onProgress) {
  loading ??= fetchAndIndex(onProgress);
  return loading;
}

async function fetchAndIndex(onProgress) {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}words.json`);
    if (!res.ok) throw new Error(res.status);
    const total = Number(res.headers.get("Content-Length")) || 0;
    const reader = res.body.getReader();
    const chunks = [];
    let received = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      onProgress?.(total ? `${Math.round((received / total) * 100)}%` : `${(received / 1048576).toFixed(1)} MB 받음`);
    }
    const text = new TextDecoder().decode(await new Blob(chunks).arrayBuffer());
    index(JSON.parse(text));
    return true;
  } catch {
    index({});
    return false;
  }
}

export const isWord = (w) => dict.all.has(w);
export const isFamiliar = (w) => dict.familiar.has(w);
export const wordsStartingWith = (syllable, { rare = false } = {}) =>
  (rare ? dict.byStartAll : dict.byStartCommon).get(syllable) || [];
export const familiarWords = () => [...dict.familiar];

// How many dictionary words could follow a word ending in `last`.
export const followCount = (last) =>
  allowedStarts(last).reduce((n, s) => n + (dict.byStartAll.get(s)?.length || 0), 0);
