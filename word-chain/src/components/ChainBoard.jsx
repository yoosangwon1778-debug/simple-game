import { Fragment, useEffect, useRef } from "react";
import ChainRow from "./ChainRow";

export default function ChainBoard({ chain, phase, round, children }) {
  const listRef = useRef(null);
  const demo = phase === "load" || phase === "demo";

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chain.length]);

  const wordsThisRound = chain.filter((r) => r.round === round).length;

  return (
    <section className="board" aria-label="단어 사슬">
      <div className="boardhead">
        <span>{demo ? "예시 판" : `${round}판, 단어 ${wordsThisRound}개`}</span>
        <span>단어를 누르면 표준국어대사전이 열려요</span>
      </div>
      <div className="chain" ref={listRef} aria-live="polite">
        {chain.map((entry, i) => (
          <Fragment key={`${entry.round}-${entry.word}`}>
            {i > 0 && entry.round !== chain[i - 1].round && <div className="sep">{entry.round}판 시작</div>}
            <ChainRow entry={entry} demo={demo} isNew={!demo && i === chain.length - 1} />
          </Fragment>
        ))}
      </div>
      {children}
    </section>
  );
}
