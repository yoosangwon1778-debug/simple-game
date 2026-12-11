import { LEVELS } from "../lib/ai";

export default function Settings({ level }) {
  return (
    <div className="opts">
      <p className="level-now">난이도 <b>{LEVELS[level]}</b> · 게임이 끝나기 전에는 바꿀 수 없어요</p>
      <ul className="rules">
        <li>두 글자 이상 명사, 한 번 쓴 단어는 다시 못 써요</li>
        <li>한 턴 15초. 빨리 이을수록 점수가 커요</li>
        <li>시간 초과나 포기는 목숨 하나, 컴퓨터가 막히면 +100</li>
      </ul>
    </div>
  );
}
