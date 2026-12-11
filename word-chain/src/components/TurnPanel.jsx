import { useEffect, useRef, useState } from "react";
import TimerBar from "./TimerBar";
import { TURN_MS } from "../hooks/useWordChainGame";

export default function TurnPanel({ game }) {
  const { state, starts, submit, giveUp, hint, newGame } = game;
  const { phase, deadline, hints, message, rejectCount } = state;
  const [value, setValue] = useState("");
  const inputRef = useRef(null);
  const myTurn = phase === "me";

  // Fresh input and focus at the start of each of my turns.
  useEffect(() => {
    if (myTurn) { setValue(""); inputRef.current?.focus({ preventScroll: true }); }
  }, [myTurn, deadline]);

  // Shake the input on each rejected word.
  useEffect(() => {
    const el = inputRef.current;
    if (!rejectCount || !el) return;
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  }, [rejectCount]);

  const onSubmit = (e) => {
    e.preventDefault();
    if (submit(value)) setValue("");
  };
  const onHint = () => {
    const w = hint();
    if (w) setValue(w);
    inputRef.current?.focus();
  };

  let title = "앞 단어 끝 글자로 이어요";
  let sub = "컴퓨터가 먼저 시작해요";
  if (phase === "cpu") { title = "컴퓨터가 생각 중…"; sub = ""; }
  if (phase === "pause") { title = "다음 판 준비 중"; sub = "컴퓨터가 새 단어로 시작해요"; }
  if (phase === "over") { title = "게임이 끝났어요"; sub = "다시 하기를 누르면 새 게임이 시작돼요"; }
  if (myTurn) {
    title = `'${starts[0]}'(으)로 시작하세요`;
    sub = starts[1] ? <>두음법칙으로 <span className="alt">'{starts[1]}'</span>도 돼요</> : "두 글자 이상 명사";
  }

  return (
    <>
      <div className={`seal${phase === "cpu" ? " cpu" : ""}`}>
        <div className="stamp" aria-hidden="true">{starts[0] || "?"}</div>
        <div className="say"><strong>{title}</strong><p>{sub}</p></div>
      </div>
      <TimerBar running={myTurn} deadline={deadline} total={TURN_MS} />
      <form onSubmit={onSubmit} autoComplete="off">
        <input id="word" ref={inputRef} value={value} onChange={(e) => setValue(e.target.value)}
          maxLength={8} placeholder="단어 입력" aria-label="단어 입력" disabled={!myTurn} />
        <button className="btn red" disabled={!myTurn}>단어 잇기</button>
      </form>
      <div className={`msg ${message?.kind || ""}`} role="status">{message?.text}</div>
      <div className="tools">
        <button className="btn ghost" type="button" onClick={onHint} disabled={!myTurn || hints < 1}>힌트 ({hints})</button>
        <button className="btn ghost" type="button" onClick={giveUp} disabled={!myTurn}>모르겠어요</button>
        <button className="btn ghost" type="button" onClick={newGame}>새 게임</button>
      </div>
    </>
  );
}
