import { useEffect, useRef } from "react";

export default function Overlay({ phase, loadText, score, best, round, wordsPlayed, onStart }) {
  const buttonRef = useRef(null);
  useEffect(() => { buttonRef.current?.focus(); }, [phase]);

  if (phase === "load") {
    return (
      <div className="overlay">
        <div className="card"><h2>단어장 불러오는 중</h2><p>{loadText}</p></div>
      </div>
    );
  }
  if (phase === "demo") {
    return (
      <div className="overlay">
        <div className="card">
          <h2>컴퓨터와 끝말잇기</h2>
          <p>단어 20만 개를 아는 컴퓨터를 이겨 보세요. 두음법칙(리→이, 녀→여)도 인정돼요.</p>
          <button ref={buttonRef} className="btn red" type="button" onClick={onStart}>시작하기</button>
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
          <p>{round}판 동안 단어 {wordsPlayed}개를 이었어요{record ? ". 최고 기록이에요!" : ""}</p>
          <button ref={buttonRef} className="btn red" type="button" onClick={onStart}>다시 하기</button>
        </div>
      </div>
    );
  }
  return null;
}
