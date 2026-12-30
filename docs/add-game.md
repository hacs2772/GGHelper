# 게임 하나 더하기

게임 하나 = 파일 하나 + 사진 한 장이에요. 첫 화면 · 찾기 · 종류 · 뒤로 가기 · 저장 · 이름 적기 · 말하기는 `app.js`에 이미 있어서 그대로 써요.

1. **사진**: 그 게임이 떠오르는 사진을 `photos/<id>.jpg` (900×600)로 넣어요. 물건은 `scripts/photos/`로 만들고, 사람은 자유롭게 쓰는 사진(CC0)으로. 맞는 사진이 없으면 `big: '이름<br>두 줄', hue: '#색'`을 `name` 바로 뒤에 써요
2. **계산**(있으면): `calc/<이름>.js`. 브라우저 기능 없이. `scripts/check.mjs`에 정답 몇 개를 적어 검사해요
3. **화면**: `games/<id>.js`

```js
{
let s = Object.assign({ n: 4 }, GG.load('myid', {}));
GG.add({
  id: 'myid', name: '게임 이름', man: [2, 12], cat: '모임', // man 몇 명이 하는지 (첫 화면 "몇 명?")
  find: '찾을 때 쓸 다른 이름',
  keep: () => GG.save('myid', s),                    // 버튼을 누를 때마다 폰에 저장
  view: () => `<div class="in">${GG.head('게임 이름')}<div class="card">${GG.step('사람', s.n, 'n', '명')}</div></div>`,
  act: { bump(v) { s.n = GG.lim(s.n + +v, 2, 12); } }, // data-a="bump" 버튼을 누르면
  css: `...`,                                         // 이 게임을 열었을 때만 켜져요
});
}
```

4. `index.html` 아래쪽에 `<script src="games/<id>.js"></script>` 한 줄. 놓은 순서가 첫 화면 순서예요
5. `sh scripts/build-font.sh` → `node scripts/build-sw.mjs` → `node scripts/check.mjs`

종류(`cat`)를 새로 만들려면 `app.js`의 `CATS`에 더해요. 게임이 하나도 없는 종류는 화면에 안 나와요.
이름으로 기록을 찾는 게임(PC 게임)은 `games/me.js`의 `ME.game({...})`을 써요. 이름 적기 · 읽는 중 · 영수증 · 자세히 · 친구 비교 · 사진 보내기가 다 들어 있어요 (`games/lol.js`가 예). 기록은 `server/`에 읽는 파일을 하나 더 만들어요.
첫 화면 "오늘" 칸에 한 줄을 보여 주려면 `note: () => '할 일 2개 남았어요'`처럼 짧은 글을 돌려줘요. 보여 줄 것이 없거나 아직 안 써 본 사람이면 빈 글자를 돌려줘요.
"내 화면"에서 늘 어둡게를 고르면 밝은 게임도 `.dark`로 나와요. 색은 `var(--ink)` · `var(--btni)` 같은 이름으로 쓰고, 종이 그림처럼 늘 밝아야 하는 게임은 `light: true`를 적어요.
지우거나 처음으로 가는 버튼은 `GG.toast('비웠어요', 0, () => { s = old; })`로 되돌리기를 같이 줘요. 둘 중 하나 고르기는 `GG.seg('1등은', 'low', s.low, [[0, '높은 점수'], [1, '낮은 점수']])`, 긴 화면의 시작 버튼은 `<div class="dock">`으로 감싸면 늘 아래에 보여요.
폰을 돌려 보는 게임은 `GG.pass(...)`, 사람 고르기는 `GG.whos(...)`를 써요 (`games/liar.js`가 가장 짧은 예).
낱말이 필요하면 `calc/words.js`(주제마다 낱말, 비슷한 짝, 첫소리)를 같이 써요. 글을 적는 칸은 `class="ip"`, 규칙 목록은 `class="rules"`.
화면 안의 버튼으로 뒤로 갈 때는 `history.back()` 말고 `GG.back()`. 빠르게 두 번 눌러도 앱 밖으로 안 나가요. 소리가 중요한 게임은 첫 화면에 `${GG.loud()}` (아이폰 무음 안내).
