import { useWordChainGame } from "./hooks/useWordChainGame";
import ScoreBoard from "./components/ScoreBoard";
import ChainBoard from "./components/ChainBoard";
import Overlay from "./components/Overlay";
import TurnPanel from "./components/TurnPanel";
import Settings from "./components/Settings";

export default function App() {
  const game = useWordChainGame();
  const { state, newGame, setLevel, setAllowAny } = game;

  return (
    <div className="wrap">
      <ScoreBoard score={state.score} best={state.best} combo={state.combo} lives={state.lives} />
      <ChainBoard chain={state.chain} phase={state.phase} round={state.round}>
        <Overlay phase={state.phase} loadText={state.loadText} score={state.score} best={state.best}
          round={state.round} wordsPlayed={state.chain.filter((r) => r.by === "me").length} onStart={newGame} />
      </ChainBoard>
      <section className="panel">
        <TurnPanel game={game} />
        <Settings level={state.level} allowAny={state.allowAny} onLevel={setLevel} onAllowAny={setAllowAny} />
      </section>
      <p className="foot">단어 데이터: 국립국어원 표준국어대사전(CC BY-SA 2.0 KR)에서 뽑은 명사 약 20만 개.</p>
    </div>
  );
}
