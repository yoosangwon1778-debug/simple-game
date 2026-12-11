const CELLS = 8; // one 원고지 line
const WHO = { me: "나", cpu: "컴퓨터" };
const dictUrl = (w) => `https://stdict.korean.go.kr/search/searchResult.do?pageSize=10&searchKeyword=${encodeURIComponent(w)}`;

export default function ChainRow({ entry, isNew, demo }) {
  const { word, by, points } = entry;
  return (
    <div className={`row ${by}${isNew ? " new" : ""}`}>
      <span className="who">{demo ? "예시" : WHO[by]}</span>
      <a className="cells" href={dictUrl(word)} target="_blank" rel="noopener noreferrer" title={`${word} 사전에서 보기`}>
        {Array.from({ length: CELLS }, (_, i) =>
          i < word.length
            ? <span key={i} className={`c${i === word.length - 1 ? " last" : ""}`}>{word[i]}</span>
            : <span key={i} className="c e" />,
        )}
      </a>
      <span className="pts">{points ? `+${points}` : ""}</span>
    </div>
  );
}
