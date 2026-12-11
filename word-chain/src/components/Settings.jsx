import { LEVELS } from "../lib/ai";

export default function Settings({ level, allowAny, onLevel, onAllowAny }) {
  return (
    <div className="opts">
      <div className="seg" role="group" aria-label="난이도">
        {LEVELS.map((name, i) => (
          <button key={name} type="button" aria-pressed={level === i} onClick={() => onLevel(i)}>{name}</button>
        ))}
      </div>
      <label className="chk">
        <input type="checkbox" checked={allowAny} onChange={(e) => onAllowAny(e.target.checked)} />
        사전에 없는 단어도 인정
      </label>
      <ul className="rules">
        <li>두 글자 이상 명사, 한 번 쓴 단어는 다시 못 써요</li>
        <li>한 턴 15초. 빨리 이을수록 점수가 커요</li>
        <li>시간 초과나 포기는 목숨 하나, 컴퓨터가 막히면 +100</li>
      </ul>
    </div>
  );
}
