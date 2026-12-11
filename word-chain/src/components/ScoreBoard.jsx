const MAX_LIVES = 3;

export default function ScoreBoard({ score, best, combo, lives }) {
  return (
    <header className="top">
      <h1>끝말잇<span>기</span></h1>
      <div className="stats">
        <Stat label="점수" value={score} />
        <Stat label="최고 점수" value={best} />
        <Stat label="연속" value={combo} />
        <Stat label="목숨" value={"♥".repeat(lives) + "♡".repeat(MAX_LIVES - lives)} className="hearts" />
      </div>
    </header>
  );
}

function Stat({ label, value, className = "" }) {
  return (
    <div className="stat">
      <b className={className}>{value}</b>
      <small>{label}</small>
    </div>
  );
}
