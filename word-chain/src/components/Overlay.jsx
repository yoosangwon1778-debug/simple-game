import { useEffect, useRef, useState } from "react";
import { LEVELS } from "../lib/ai";

const LEVEL_DESC = [
  "자주 쓰는 쉬운 단어만 내요",
  "일반 명사로 겨뤄요. 한 번에 끝나는 단어는 안 내요",
  "드문 단어까지 쓰고, 이을 단어가 적은 끝 글자를 노려요",
];

export default function Overlay({ phase, loadText, score, best, round, wordsPlayed, level, onLevel, onStart, onMenu }) {
  const [confirming, setConfirming] = useState(false);
  const buttonRef = useRef(null);
  useEffect(() => { buttonRef.current?.focus(); }, [phase, confirming]);

  if (phase === "load") {
    return (
      <div className="overlay">
        <div className="card"><h2>단어장 불러오는 중</h2><p>{loadText}</p></div>
      </div>
    );
  }
  if (phase === "demo" && confirming) {
    return (
      <div className="overlay">
        <div className="card">
          <h2><span className="level-name">{LEVELS[level]}</span> 난이도로<br />시작할까요?</h2>
          <p>게임이 끝나기 전에는 난이도를 바꿀 수 없어요.</p>
          <div className="choice">
            <button ref={buttonRef} className="btn red" type="button" onClick={() => { setConfirming(false); onStart(); }}>예</button>
            <button className="btn ghost" type="button" onClick={() => setConfirming(false)}>아니오</button>
          </div>
        </div>
      </div>
    );
  }
  if (phase === "demo") {
    return (
      <div className="overlay">
        <div className="card">
          <h2>컴퓨터와 끝말잇기</h2>
          <p>단어 20만 개를 아는 컴퓨터를 이겨 보세요. 두음법칙(리→이, 녀→여)도 인정돼요.</p>
          <div className="seg" role="group" aria-label="난이도">
            {LEVELS.map((name, i) => (
              <button key={name} type="button" aria-pressed={level === i} onClick={() => onLevel(i)}>{name}</button>
            ))}
          </div>
          <p className="level-desc">{LEVEL_DESC[level]}</p>
          <button ref={buttonRef} className="btn red" type="button" onClick={() => setConfirming(true)}>시작하기</button>
        </div>
      </div>
    );
  }
  if (phase === "over") {
    const record = score > 0 && score >= best;
    return (
      <div className="overlay">
        <div className="card">
          <h2>게임 끝</h2>
          <div className="big">{score}</div>
          <p>{LEVELS[level]} 난이도, {round}판 동안 단어 {wordsPlayed}개를 이었어요{record ? ". 최고 기록이에요!" : ""}</p>
          <button ref={buttonRef} className="btn red" type="button" onClick={onMenu}>다시 하기</button>
        </div>
      </div>
    );
  }
  return null;
}
