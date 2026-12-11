# 끝말잇기

컴퓨터와 겨루는 한국어 끝말잇기 웹 게임. React + Vite.

## 기능
- 컴퓨터와 1:1 대결, 난이도 3단계 (어려움은 이어 갈 단어가 적은 끝 글자를 노림)
- 표준국어대사전 명사 약 20만 개로 단어 검증, 중복 단어 금지
- 두음법칙 (력→역, 리→이, 녀→여 …)
- 턴당 15초 타이머, 글자 수·남은 시간·연속 보너스로 점수 계산
- 목숨 3개, 힌트 3번, 최고 점수는 localStorage에 저장
- 금칙어 필터: 비속어, 혐오 표현, 성적인 단어는 컴퓨터가 쓰지도, 힌트로 주지도, 받아 주지도 않음

## 실행
```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 에 정적 파일 생성
```
`vite.config.js`의 `base: "./"` 덕분에 `dist/`를 GitHub Pages, Vercel 등 어디에 올려도 그대로 동작합니다.

## 구조
```
public/words.json            단어장 (c: 일반 명사, r: 드문 명사, f: 익숙한 단어)
src/lib/hangul.js            초성·중성·종성 분해, 두음법칙
src/lib/dictionary.js        단어장 로딩(진행률), 첫 글자 색인, 검증
src/lib/ai.js                컴퓨터 단어 선택, 힌트
src/lib/blocklist.js         금칙어 목록과 검사
src/hooks/useWordChainGame.js  게임 상태(useReducer)와 턴·타이머 흐름
src/components/              ScoreBoard, ChainBoard, ChainRow, TurnPanel, TimerBar, Settings, Overlay
```

## 데이터 출처
국립국어원 표준국어대사전 (CC BY-SA 2.0 KR). 사전 덤프에서 옛말·방언·북한어를 빼고 2~5글자 한글 명사만 남겼습니다.
