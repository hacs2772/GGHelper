// GGHelper 엔진 검사: node scripts/check.mjs
// 1) 52장에서 나올 수 있는 5장 조합 2,598,960개를 모두 판정해서 족보별 개수가 정답과 같은지
// 2) 족보 이름 · 비교(키커 포함)
// 3) 잘 알려진 승률(AA 대 1명 약 85% 등)과 맞는지
// 4) 살아 있는 상대의 카드가 보였을 때 그 사람 패로 넣어서 계산하는지
// 5) 넛츠 6) 섯다 족보 · 특수 패 · 승률 7) 스타팅 핸드 표
// 8) 요트다이스 점수 · 전략 표 9) 고스톱 점수
// 10) 화면이 불러오는 파일이 다 있는지, 인터넷 없이 쓰기(sw.js) · 서버(Dockerfile) 목록이 맞는지
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../calc/engine.js');
let bad = 0;
const ok = (cond, msg) => { if (!cond) { bad++; console.log('  틀림: ' + msg); } };
const cards = s => s.split(' ').map(E.C);
const score = s => { const c = cards(s); return E.ev(c, c.length); };

console.log('1) 5장 조합 전부 판정');
const want = [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40];
const got = new Array(9).fill(0), h = new Int32Array(5);
for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) for (let c = b + 1; c < 52; c++)
  for (let d = c + 1; d < 52; d++) for (let e = d + 1; e < 52; e++) {
    h[0] = a; h[1] = b; h[2] = c; h[3] = d; h[4] = e; got[E.ev(h, 5) >> 20]++;
  }
E.CAT.forEach((n, i) => ok(got[i] === want[i], `${n}: ${got[i]} (정답 ${want[i]})`));

console.log('2) 족보 이름 · 비교');
const names = {
  'As Ks Qs Js 10s 2d 3c': '로열 스트레이트 플러시', '9h 8h 7h 6h 5h Ah 2c': '9 탑 스트레이트 플러시',
  'Qs Qh Qd Qc 5d 2s 3s': 'Q 포카드', 'Ks Kh Kd 7c 7s 7d 3d': 'K 풀하우스 (7 페어)',
  'Ad Jd 8d 6d 2d Kd 3s': 'A 탑 플러시', 'As 2d 3c 4h 5s Kd Kh': '백스트레이트 (A-2-3-4-5)',
  'As Ks Qd Jc 10h 2d 3c': '마운틴 (A 탑 스트레이트)', '8s 8h 8c Kd 3s 4d 9c': '8 트리플',
  'Jh Jc 4s 4d Ac 3c 3d': 'J·4 투페어', 'Ah Qc 9s 5d 3c 2h 7d': 'A 하이카드',
};
for (const [k, v] of Object.entries(names)) ok(E.handName(score(k)) === v, `${k} → ${E.handName(score(k))} (정답 ${v})`);
const win = [
  ['As Ad Kc 7d 2h 3s 9c', 'Ks Kd Ac 7d 2h 3s 9c'],   // AA > KK
  ['Jh Jc 4s 4d 3c 3d Ac', 'Jh Jc 4s 4d 3c 3d Kc'],   // 페어 셋이면 키커 A
  ['2s 3d 4c 5h 6s Kd Kh', 'As 2d 3c 4h 5s Kd Kh'],   // 6 탑 > 백스트레이트
  ['Ah Kh Qh Jh 9h 2c 3d', 'Ah Kh Qh Jh 8h 2c 3d'],   // 플러시 다섯째 카드
  ['Ks Kh Kd 8c 8s 2d 3d', 'Ks Kh Kd 7c 7s 7d 3d'],   // KKK88 > KKK77
];
for (const [a, b] of win) ok(score(a) > score(b), `${a} 가 ${b} 보다 세야 해요`);
ok(score('As Kd Qh Jc 9s 3d 2c') === score('Ad Ks Qc Jh 9d 3s 2h'), '무늬만 다르면 비겨야 해요');

console.log('3) 알려진 승률');
const eq = (hole, opp, n = 80000) => {
  const hc = cards(hole), deck = [];
  for (let c = 0; c < 52; c++) if (!hc.includes(c)) deck.push(c);
  const g = E.grp(-1, [], deck, hc);
  for (let i = 0; i < n; i++) E.sim(g, hc, opp);
  return (g.w + g.t / 2) / g.n * 100;
};
for (const [hole, opp, lo, hi] of [['As Ah', 1, 84.2, 86.2], ['7s 2h', 1, 33.6, 35.6], ['Ks Qs', 1, 62.4, 64.4], ['As Ah', 9, 30, 32.5]]) {
  const v = eq(hole, opp);
  ok(v > lo && v < hi, `${hole} 대 ${opp}명: ${v.toFixed(1)}% (${lo}~${hi}%)`);
}

console.log('4) 상대가 보여 준 카드');
// 내 KK 대 상대 A 한 장이 보임: 보인 카드를 그 사람 패로 넣은 값이,
// 나머지 한 장을 하나하나 정해서 따로 계산한 평균과 같아야 해요 (둘 다 약 67%)
{
  const hc = cards('Ks Kd'), shown = E.C('Ah'), deck = [];
  for (let c = 0; c < 52; c++) if (!hc.includes(c) && c !== shown) deck.push(c);
  const g = E.grp(-1, [], deck, hc);
  for (let i = 0; i < 200000; i++) E.sim(g, hc, 1, [[shown, -1]]);
  const v = (g.w + g.t / 2) / g.n * 100;
  let tot = 0;
  for (const x of deck) {
    const g1 = E.grp(-1, [], deck.filter(c => c !== x), hc);
    for (let i = 0; i < 8000; i++) E.sim(g1, hc, 1, [[shown, x]]);
    tot += (g1.w + g1.t / 2) / g1.n;
  }
  const avg = tot / deck.length * 100;
  ok(Math.abs(v - avg) < 1 && v > 65 && v < 69, `KK 대 A가 보인 상대: ${v.toFixed(1)}% / 따로 계산 ${avg.toFixed(1)}%`);
  // 두 장 다 보이면: KK 대 AA 약 18%
  const aa = [E.C('Ah'), E.C('Ac')], d2 = [];
  for (let c = 0; c < 52; c++) if (!hc.includes(c) && !aa.includes(c)) d2.push(c);
  const g2 = E.grp(-1, [], d2, hc);
  for (let i = 0; i < 80000; i++) E.sim(g2, hc, 1, [aa]);
  const v2 = (g2.w + g2.t / 2) / g2.n * 100;
  ok(v2 > 17 && v2 < 19.5, `KK 대 AA: ${v2.toFixed(1)}% (17~19.5%)`);
}

console.log('5) 넛츠 (나를 이기는 패)');
{
  let r = E.beaters(cards('As Ks'), cards('Qs Js 10s 2d 3c'), []);
  ok(r.beat === 0 && r.tie === 0 && r.total === 990, `로열이면 이기는 패 0개 (${r.beat}/${r.total})`);
  r = E.beaters(cards('9h 9d'), cards('Ks 7h 2c 9c 4d'), []);
  ok(r.beat === 3 && r.groups.length === 1 && r.groups[0].cat === 3, `9 셋 대 K 셋 3조합 (${r.beat})`);
  r = E.beaters(cards('9h 9d'), cards('Ks 7h 2c 9c 4d'), [E.C('Kh')]);
  ok(r.beat === 1, `K 한 장이 버려졌으면 K 셋은 1조합 (${r.beat})`);
}

console.log('6) 섯다');
const SD = require('../calc/sutda.js');
{
  const id = (m, sp) => (m - 1) * 2 + (sp ? 0 : 1);
  const H = (a, b) => SD.hand(a, b);
  const names = [[id(3,1), id(8,1), '38광땡'], [id(1,1), id(8,1), '18광땡'], [id(10,0), id(10,1), '장땡'], [id(9,1), id(9,0), '9땡'],
    [id(1,0), id(2,1), '알리'], [id(1,1), id(4,0), '독사'], [id(4,0), id(6,0), '세륙'], [id(4,1), id(7,1), '암행어사'], [id(3,1), id(7,1), '땡잡이'],
    [id(4,0), id(9,1), '구사'], [id(4,1), id(9,1), '멍텅구리구사'], [id(5,0), id(4,1), '갑오'], [id(2,0), id(8,0), '망통'], [id(3,0), id(8,1), '1끗'], [id(1,0), id(8,0), '9끗']];
  for (const [a, b, n] of names) ok(H(a, b).name === n || (n === '9끗' && H(a, b).name === '갑오'), `섯다 ${SD.label(a)} + ${SD.label(b)} → ${H(a, b).name} (정답 ${n})`);
  // 특수 패
  ok(SD.result([H(id(4,1), id(7,1)), H(id(1,1), id(3,1))]) === 'w', '암행어사가 13광땡을 잡아요');
  ok(SD.result([H(id(4,1), id(7,1)), H(id(3,1), id(8,1))]) === 'l', '암행어사는 38광땡은 못 잡아요');
  ok(SD.result([H(id(3,1), id(7,1)), H(id(9,1), id(9,0))]) === 'w', '땡잡이가 9땡을 잡아요');
  ok(SD.result([H(id(3,1), id(7,1)), H(id(10,1), id(10,0))]) === 'l', '땡잡이는 장땡은 못 잡아요');
  ok(SD.result([H(id(4,0), id(9,0)), H(id(1,0), id(2,0))]) === 't', '구사: 상대가 알리면 다시');
  ok(SD.result([H(id(4,0), id(9,0)), H(id(2,0), id(2,1))]) === 'l', '구사: 상대가 땡이면 짐');
  ok(SD.result([H(id(4,1), id(9,1)), H(id(10,0), id(10,1))]) === 't', '멍텅구리구사: 상대가 장땡이면 다시');
  // 20장에서 나오는 190가지 패의 개수
  const cnt = {}; for (let a = 0; a < 20; a++) for (let b = a + 1; b < 20; b++) { const n = H(a, b).name; cnt[n] = (cnt[n] || 0) + 1; }
  ok(cnt['38광땡'] === 1 && cnt['13광땡'] === 1 && cnt['18광땡'] === 1 && cnt['장땡'] === 1 && cnt['알리'] === 4 && cnt['암행어사'] === 1 && cnt['땡잡이'] === 1 && cnt['멍텅구리구사'] === 1 && cnt['구사'] === 3, '섯다 190가지 패 개수: ' + JSON.stringify(cnt));
  // 한 명일 때: 몬테카를로 값이 전부 센 값과 같아야 해요
  for (const hole of [[id(5,0), id(5,1)], [id(1,0), id(2,1)], [id(3,1), id(7,1)], [id(2,0), id(6,1)]]) {
    const ex = SD.beaters(hole, []), mc = SD.odds(hole, 1, [], [], 60000);
    const wEx = (ex.total - ex.beat - ex.tie) / ex.total * 100;
    ok(Math.abs(mc.w * 100 - wEx) < 1, `섯다 ${ex.me.name} 한 명: ${(mc.w * 100).toFixed(1)}% / 전부 센 값 ${wEx.toFixed(1)}%`);
  }
}

console.log('7) 스타팅 핸드 표');
{
  const ST = require('../calc/starting.js');
  const r1 = ST.rank(1, E.C('As'), E.C('Ah')), r2 = ST.rank(1, E.C('7s'), E.C('2h')), r3 = ST.rank(5, E.C('As'), E.C('Ks'));
  ok(r1.top < 1 && Math.abs(r1.w + r1.t / 2 - 85.2) < 1.2, `AA 한 명: 상위 ${r1.top.toFixed(1)}%, ${r1.w}%`);
  ok(r2.top > 90, `72o 한 명: 상위 ${r2.top.toFixed(1)}%`);
  ok(r3.top < 4, `AKs 다섯 명: 상위 ${r3.top.toFixed(1)}%`);
  let sum = 0; for (let i = 0; i < 169; i++) sum += ST.weight(i); ok(sum === 1326, `시작 패 조합 수 ${sum}`);
}

console.log('8) 요트다이스');
{
  const Y = require('../calc/yacht.js');
  const T = [[0, [1, 1, 3, 1, 6], 3], [5, [6, 6, 1, 2, 3], 12], [6, [1, 2, 3, 4, 6], 16], [7, [5, 5, 5, 5, 2], 22], [7, [5, 5, 5, 2, 2], 0], [8, [5, 5, 5, 2, 2], 19], [8, [5, 5, 5, 2, 3], 0],
    [9, [1, 2, 3, 4, 4], 15], [9, [3, 4, 5, 6, 1], 15], [9, [1, 2, 3, 5, 6], 0], [10, [2, 3, 4, 5, 6], 30], [10, [1, 2, 3, 4, 6], 0], [11, [4, 4, 4, 4, 4], 50], [11, [4, 4, 4, 4, 1], 0]];
  for (const [k, d, w] of T) ok(Y.pts(k, d) === w, `${Y.NAMES[k]} ${d.join('')} → ${Y.pts(k, d)} (정답 ${w})`);
  // 처음 다섯 개를 굴린 모든 경우(7,776가지)마다 가장 좋은 것을 남겼을 때 평균
  const first = e => { let t = 0; for (const d of Y.MS[5]) { let w = 120; for (let n = 1; n < 7; n++) for (let c = d.filter(x => x === n).length; c > 1; c--) w /= c; let b = -1; for (let m = 0; m < 32; m++) b = Math.max(b, e[Y.key(d.filter((_, i) => m >> i & 1))]); t += w * b; } return t / 7776; };
  const yo = first(Y.solve(d => Y.pts(11, d) ? 1 : 0)[2]) * 100;
  ok(Math.abs(yo - 4.603) < .001, `세 번 굴려 요트 ${yo.toFixed(3)}% (정답 4.603%)`);
  ok(Y.total({ 0: 3, 1: 6, 2: 9, 3: 12, 4: 15, 5: 18 }) === 98 && Y.total({ 0: 2, 1: 6, 2: 9, 3: 12, 4: 15, 5: 18 }) === 62, '63점 보너스 35');
  // 표(C로 계산)의 평균 점수가, 다음 칸 표로 여기서 다시 계산한 평균과 같은지: 아무 상황 40가지
  let far = 0, seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  for (let i = 0; i < 40; i++) {
    const used = {}; for (let k = 0; k < 12; k++) if (rnd(12) < i % 12) used[k] = k < 6 ? (k + 1) * rnd(5) : 0;
    if (Object.keys(used).length === 12) continue;
    far = Math.max(far, Math.abs(first(Y.plan(used)[2]) - Y.average(used)));
  }
  ok(far < .06, `전략 표와 다시 계산한 값의 차이 최대 ${far.toFixed(3)}점`);
  ok(Math.abs(Y.average() - 191.77) < .05, `가장 잘했을 때 평균 ${Y.average().toFixed(2)}점`);
}

console.log('9) 고스톱');
{
  const G = require('../calc/gostop.js'), at = s => s.split(' ').filter(Boolean).map(x => { const m = parseInt(x, 10), t = x.replace(/^\d+/, ''); const i = G.CARDS.findIndex(c => c[0] === m && c[1] === t); ok(i >= 0, `${x} 카드가 없어요`); return i; });
  ok(G.CARDS.length === 24, `그림 카드 ${G.CARDS.length}장`);
  const T = [['1광 3광 8광', {}, 3], ['1광 3광 12광', {}, 2], ['1광 3광 8광 12광', {}, 4], ['1광 3광 8광 11광 12광', {}, 15], ['1광 3광', {}, 0], ['2열끗 4열끗 8열끗', {}, 5], ['2열끗 4열끗 5열끗 6열끗 8열끗', {}, 6],
    ['1홍단 2홍단 3홍단', {}, 3], ['6청단 9청단 10청단', {}, 3], ['4초단 5초단 7초단', {}, 3], ['1홍단 2홍단 6청단 9청단 12비띠', {}, 1], ['1홍단 2홍단 3홍단 6청단 9청단', {}, 4], ['', { pi: 9 }, 0], ['', { pi: 12 }, 3],
    ['1광 3광 8광', { go: 1 }, 4], ['1광 3광 8광', { go: 2 }, 5], ['1광 3광 8광', { go: 3 }, 12], ['1광 3광 8광', { go: 4 }, 28], ['', { go: 2 }, 0], ['1광 3광 8광', { shake: 1 }, 6], ['1광 3광 8광', { shake: 2, gwangbak: true }, 24],
    ['1광 3광 8광', { pibak: true }, 3], ['', { pi: 10, pibak: true }, 2], ['5열끗 6열끗 7열끗 9열끗 10열끗 12열끗 2열끗', {}, 6], ['1홍단 2홍단 3홍단 2열끗 4열끗 8열끗', { pi: 12, go: 1 }, 12]];
  for (const [c, o, w] of T) { const r = G.score({ on: at(c), ...o }); ok(r.total === w, `${c || '피'} ${JSON.stringify(o)} → ${r.total}점 (정답 ${w}점)`); }
}

console.log('10) 파일 목록');
{
  const fs = require('node:fs'), rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), has = f => fs.existsSync(new URL('../' + f, import.meta.url));
  const { build } = await import('./build-sw.mjs');
  const html = rd('index.html'), sw = rd('sw.js'), dock = rd('Dockerfile'), games = fs.readdirSync(new URL('../games/', import.meta.url)), calc = fs.readdirSync(new URL('../calc/', import.meta.url));
  ok(sw === build(), 'sw.js가 옛날 거예요. node scripts/build-sw.mjs 를 돌려요 (안 그러면 폰에 옛 화면이 남아요)');
  const files = new Set(['sw.js', 'manifest.webmanifest']);
  for (const m of html.matchAll(/(?:src|href)="([^"#:?]+\.[a-z0-9]+)"/g)) files.add(m[1]);
  for (const m of rd('manifest.webmanifest').matchAll(/"src":\s*"([^"]+)"/g)) files.add(m[1].replace(/^\.\//, ''));
  const code = ['app.css', 'app.js', ...games.map(g => 'games/' + g)].map(rd).join('\n');
  for (const m of code.matchAll(/url\(((?:photos|fonts)\/[^)$]+)\)/g)) files.add(m[1]);
  for (const m of code.matchAll(/pic\('([a-z0-9]+\.jpg)'\)/g)) files.add('photos/' + m[1]);
  // 게임마다 첫 화면 사진이 있는지
  const ids = [...games.map(g => rd('games/' + g)).join('\n').matchAll(/(?:\bid: '|\bgame\(')([a-z]+)'/g)].map(m => m[1]);
  ok(ids.length >= 8 && new Set(ids).size === ids.length, '게임 이름표: ' + ids.join(' ')); for (const id of ids) files.add(`photos/${id}.jpg`);
  for (const g of games) ok(html.includes(`games/${g}`), `index.html이 games/${g}를 불러오지 않아요`);
  for (const f of files) {
    ok(has(f), `${f} 파일이 없어요`);
    if (f !== 'sw.js') ok(sw.includes(`'./${f}'`), `sw.js 목록에 ${f}가 없어요`);
    ok(f.includes('/') ? dock.includes(`COPY ${f.split('/')[0]}/`) : new RegExp(`COPY [^\\n]*\\b${f.replace(/\./g, '\\.')}\\b`).test(dock), `Dockerfile COPY에 ${f}가 없어요`);
  }
  ok(!/(?:src|href)="https?:|url\(https?:|cdn\./.test(html + code.replace(/<a href="https:[^>]+>/g, '')), '바깥 사이트 파일을 불러와요 (인터넷 없을 때 깨져요)');
  for (const c of calc) ok(!/\b(document|window|localStorage|navigator)\./.test(rd('calc/' + c)), `calc/${c}가 브라우저 기능을 써요`);
}

console.log(bad ? `\n${bad}개 틀림` : '\n모두 통과');
process.exit(bad ? 1 : 0);
