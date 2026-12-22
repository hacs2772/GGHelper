/* 세븐포커 계산: 몬테카를로로 이길 확률을 세요. 족보 판정은 calc/engine.js 것을 쓰고, 한국 규칙만 덧붙여요
   - 백스트레이트(A-2-3-4-5)는 마운틴 바로 아래, 다른 스트레이트보다 위
   - 숫자까지 똑같으면 무늬로 갈라요: ♠ > ♦ > ♥ > ♣ (동네마다 달라요). suit 를 끄면 비긴 것으로 세요 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./engine.js')); else root.SEVEN = f(root.GGEngine); })(typeof self !== 'undefined' ? self : this, function (E) {
  const SR = [3, 1, 2, 0]; // 무늬 순서 (엔진은 ♠♥♦♣ 순서)
  // 스트레이트만 순서를 바꿔요: 백스트레이트(3)를 K 탑(11)과 마운틴(12) 사이로
  const up = v => { const c = v >> 20; if (c !== 4 && c !== 8) return v; const t = v >> 16 & 15; return c << 20 | (t === 12 ? 13 : t === 3 ? 12 : t) << 16; };
  // 족보를 이루는 제일 높은 숫자의 무늬 중 제일 센 것
  function suit(cs, n, v) {
    const c = v >> 20, r = v >> 16 & 15, top = (c === 4 || c === 8) && r === 3 ? 12 : r; let fs = -1, b = 0;
    if (c === 5 || c === 8) { const k = [0, 0, 0, 0]; for (let i = 0; i < n; i++) if (++k[cs[i] & 3] === 5) fs = cs[i] & 3; }
    for (let i = 0; i < n; i++) if (cs[i] >> 2 === top && (fs < 0 || (cs[i] & 3) === fs)) b = Math.max(b, SR[cs[i] & 3]); return b;
  }
  const score = (cs, n, su) => { const v = E.ev(cs, n); return up(v) * 4 + (su ? suit(cs, n, v) : 0); };
  let seed = (Date.now() ^ 0x5bd1e995) >>> 0 || 9; const rnd = n => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) % n; };
  const M = new Int32Array(7), O = new Int32Array(7);
  // g.beat[k] = 상대 k가 나를 이긴 횟수
  // me 내 카드들, opp 남은 상대마다 보이는 카드들, dead 버린 카드. 한 번 부르면 g 에 n번 더 세요
  const start = (me, opp, dead = [], su = true) => { const u = new Set([...me, ...opp.flat(), ...dead]), D = []; for (let c = 0; c < 52; c++) if (!u.has(c)) D.push(c); return { me, opp, su, D: Int32Array.from(D), w: 0, t: 0, n: 0, cat: new Float64Array(9), beat: new Float64Array(opp.length) }; };
  function run(g, times) {
    const { me, opp, D, su } = g;
    for (let q = 0; q < times; q++) {
      let L = D.length; const draw = (T, have) => { for (let i = 0; i < have.length; i++) T[i] = have[i]; for (let i = have.length; i < 7; i++) { const j = rnd(L), c = D[j]; D[j] = D[--L]; D[L] = c; T[i] = c; } };
      draw(M, me); const v = E.ev(M, 7), mine = up(v) * 4 + (su ? suit(M, 7, v) : 0); g.cat[v >> 20]++; g.n++; let tie = 0, lost = 0;
      for (let k = 0; k < opp.length; k++) { draw(O, opp[k]); const x = score(O, 7, su); if (x > mine) { lost = 1; g.beat[k]++; } else if (x === mine) tie = 1; }
      if (!lost) { if (tie) g.t++; else g.w++; }
    }
    return g;
  }
  const odds = (me, opp, dead, su, times = 20000) => { const g = run(start(me, opp, dead, su), times); return { w: g.w / g.n, t: g.t / g.n }; };
  /* 처음 네 장: 무엇을 버리고 무엇을 펼칠지. 버리기는 네 가지를 다 계산해 보고, 펼치기는 힌트를 제일 적게 주는 카드로
     (짝 · 같은 무늬 · 이어지는 숫자가 아닌 카드. 다 비슷하면 낮은 카드) */
  function first(four, opp, su, times = 9000) {
    const E4 = four.map((_, i) => { const r = odds(four.filter((_, j) => j !== i), Array.from({ length: opp }, () => []), [four[i]], su, times); return r.w + r.t / 2; }), drop = E4.indexOf(Math.max(...E4));
    const keep = [0, 1, 2, 3].filter(i => i !== drop), tell = i => keep.filter(j => j !== i).reduce((s, j) => { const a = four[i], b = four[j], d = Math.abs((a >> 2) - (b >> 2)); return s + (d === 0 ? 100 : 0) + ((a & 3) === (b & 3) ? 12 : 0) + (d > 0 && d < 3 ? 8 : 0); }, 0) + (four[i] >> 2) / 13;
    const open = keep.slice().sort((a, b) => tell(a) - tell(b))[0]; return { drop, open, eq: E4 };
  }
  return { start, run, odds, first, score, suit, up, SR };
});
