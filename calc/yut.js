/* 윷놀이 계산: 말판 길, 잡기 · 업기, 어디로 가면 좋은지. 브라우저 기능을 쓰지 않아요
   자리 번호: 0 아직 안 나온 말, 1~20 바깥 길 (5 모, 10 뒷모, 15 찌모, 20 참먹이), 21 모도 22 모개 23 방 24 속윷 25 속모, 26 뒷모도 27 뒷모개 28 사려 29 안찌, 99 다 나간 말
   모 · 뒷모 · 방에 멈추면 다음부터 지름길로 가요. 참먹이에 멈춘 말은 한 칸 더 가야 나가요
   윷가락 하나가 배(납작한 쪽)로 나올 확률은 0.6 으로 봐요 (등이 둥글어서 배가 조금 더 잘 나와요. 어림이에요) */
(function (root) {
  const OUT = 99, NAMES = ['', '도', '개', '걸', '윷', '모', '뒷도', '뒷개', '뒷걸', '뒷윷', '뒷모', '찌도', '찌개', '찌걸', '찌윷', '찌모', '날도', '날개', '날걸', '날윷', '참먹이', '모도', '모개', '방', '속윷', '속모', '뒷모도', '뒷모개', '사려', '안찌'];
  const THROW = { '-1': '빽도', 1: '도', 2: '개', 3: '걸', 4: '윷', 5: '모' };
  const q = .6, B = (n, k) => [1, 4, 6, 4, 1][k] * q ** k * (1 - q) ** (n - k);
  const prob = back => ({ ...(back ? { '-1': B(4, 1) / 4 } : {}), 1: B(4, 1) * (back ? .75 : 1), 2: B(4, 2), 3: B(4, 3), 4: B(4, 4), 5: B(4, 0) });
  // 한 칸 앞. first 면 멈춰 있던 자리에서 떠나는 첫 칸(지름길로 꺾어요), from 은 바로 앞 자리
  const next = (p, first, from) => p === 0 ? 1 : p === 20 ? OUT : first && p === 5 ? 21 : first && p === 10 ? 26 : p === 22 ? 23 : p === 27 ? 23 : p === 23 ? (first || from === 27 ? 28 : 24) : p === 25 ? 15 : p === 29 ? 20 : p + 1;
  // 말 = { p 자리, h 지나온 자리들 }. 빽도는 온 길로 한 칸 돌아가요
  function move(t, k) {
    let p = t.p, h = [...(t.h || [])];
    if (p === OUT) return null;
    if (k < 0) { if (!p) return null; const b = h.pop(); return b ? { p: b, h } : { p: 20, h: [] }; } // 도에서 빽도 → 참먹이
    for (let i = 0; i < k; i++) { const n = next(p, i === 0, h[h.length - 1]); if (p) h.push(p); p = n; if (p === OUT) return { p, h: [] }; }
    return { p, h };
  }
  // 말 하나가 그 자리에서 나갈 때까지 몇 차례 걸리는지 (윷 · 모는 한 번 더 던져요)
  const memo = {};
  function turns(back) {
    if (memo[back]) return memo[back];
    const P = prob(back), T = Array(30).fill(6), U = Array(30).fill(5); T[OUT] = U[OUT] = 0;
    const PRE = { 1: 20, 21: 5, 26: 10, 23: 22, 28: 23, 20: 19, 24: 23 }, go = (p, k) => k < 0 ? (p ? PRE[p] || p - 1 : 0) : move({ p }, k).p;
    for (let it = 0; it < 200; it++) for (let p = 29; p >= 0; p--) {
      let u = 0; for (const k in P) { const n = go(p, +k); u += P[k] * (+k > 3 ? (n === OUT ? 0 : U[n]) : T[n]); }
      U[p] = u; T[p] = 1 + u;
    }
    return memo[back] = T;
  }
  // 한 차례에 나오는 것들: [확률, [끗수들]]
  const RL = {}, rolls = back => RL[!!back] || (RL[!!back] = (() => { const P = prob(back), L = []; const go = (pr, a) => { for (const k in P) { const x = pr * P[k], b = [...a, +k]; if (+k > 3 && b.length < 3) go(x, b); else L.push([x, b]); } }; go(1, []); return L; })());
  const groups = T => { const m = new Map(); T.forEach((t, i) => { if (t.p === OUT) return; const k = t.p ? t.p : 'new'; if (k === 'new' && m.has(k)) return; m.set(k, [...(m.get(k) || []), i]); }); return [...m.values()]; };
  // 말 하나가 한 차례에 멈출 수 있는 자리들: 나오는 것마다 한 줄 (같은 자리의 말은 한 번만 계산해요)
  const RC = new Map();
  function reach(t, back) {
    const key = back + '|' + t.p + '|' + (t.h || []).slice(-3).join(); let r = RC.get(key); if (r) return r;
    r = rolls(back).map(([, a]) => { const s = new Set(), go = (x, a) => a.forEach((k, i) => { const n = move(x, k); if (n && n.p !== OUT) { s.add(n.p); go(n, a.filter((_, j) => j !== i)); } }); go(t, a); return s; });
    RC.set(key, r); return r;
  }
  // 상대 팀이 다음 차례에 그 자리를 잡을 확률
  function danger(T, spot, back) {
    const R = [], seen = new Set(); for (const t of T) if (t.p !== OUT && !seen.has(t.p)) { seen.add(t.p); R.push(reach(t, !!back)); }
    let s = 0; rolls(back).forEach(([pr], i) => { if (R.some(r => r[i].has(spot))) s += pr; }); return s;
  }
  // 말 옮기기: P 팀마다 말 목록, me 내 팀, ids 옮길 말들, k 끗수 → { P, got 잡은 말 수, up 업은 말 수, to }
  function play(P, me, ids, k) {
    const n = move(P[me][ids[0]], k); if (!n) return null; let got = 0;
    const Q = P.map((T, a) => T.map((t, i) => { if (a === me) return ids.includes(i) ? { p: n.p, h: [...n.h] } : t; if (n.p !== OUT && n.p && t.p === n.p) { got++; return { p: 0, h: [] }; } return t; }));
    const up = n.p === OUT ? 0 : P[me].filter((t, i) => !ids.includes(i) && t.p === n.p).length;
    if (up) Q[me] = Q[me].map(t => t.p === n.p ? { p: n.p, h: [...n.h] } : t);
    return { P: Q, got, up, to: n.p };
  }
  // 그 팀이 다 나가려면 몇 차례 (업은 말은 같이 가니까 한 번만 세요)
  const need = (T, back) => { const t = turns(back); let s = 0; const seen = new Set(); for (const x of T) { if (x.p === OUT) continue; if (x.p) { if (seen.has(x.p)) continue; seen.add(x.p); } s += t[x.p]; } return s; };
  // 판이 나에게 얼마나 좋은지 (차례 수로)
  function worth(P, me, back) {
    const t = turns(back), other = P.map((_, a) => a).filter(a => a !== me); let v = -need(P[me], back); if (P[me].every(x => x.p === OUT)) return 1000;
    for (const a of other) v += need(P[a], back) / other.length;
    const spots = [...new Set(P[me].filter(x => x.p && x.p !== OUT).map(x => x.p))];
    for (const s of spots) { const n = P[me].filter(x => x.p === s).length; let safe = 1; for (const a of other) safe *= 1 - danger(P[a], s, back); v -= (1 - safe) * (n * t[0] - t[s] + .8); }
    return v;
  }
  // 남은 끗수 R 을 어떤 순서로 어떤 말에 쓰면 좋은지. 첫 수마다 점수를 매겨서 좋은 순서로
  function advise(P, me, R, back) {
    const best = (P, R, extra) => { if (!R.length) return worth(P, me, back) + extra; let b = -1e9; [...new Set(R)].forEach(k => { const rest = [...R]; rest.splice(rest.indexOf(k), 1); let any = false; for (const g of groups(P[me])) { const r = play(P, me, g, k); if (!r) continue; any = true; b = Math.max(b, best(r.P, rest, extra + (r.got && k < 4 ? 1 : 0))); } if (!any) b = Math.max(b, best(P, rest, extra)); }); return b; };
    const L = []; const Q = R.length > 3 ? R.slice(0, 3) : R;
    for (const k of new Set(Q)) { const rest = [...Q]; rest.splice(rest.indexOf(k), 1); for (const g of groups(P[me])) { const r = play(P, me, g, k); if (!r) continue; let risk = 1; if (r.to !== OUT) P.forEach((_, a) => { if (a !== me) risk *= 1 - danger(r.P[a], r.to, back); }); L.push({ k, ids: g, from: P[me][g[0]].p, to: r.to, got: r.got, up: r.up, risk: r.to === OUT ? 0 : 1 - risk, v: best(r.P, rest, r.got && k < 4 ? 1 : 0) }); } }
    return L.sort((a, b) => b.v - a.v);
  }
  // 윷가락 네 개 던지기: [가락마다 배인지] (맨 앞 가락에 빽도 표시)
  const toss = rnd => { const s = [0, 1, 2, 3].map(() => rnd() < q ? 1 : 0); return s; };
  const read = (s, back) => { const n = s[0] + s[1] + s[2] + s[3]; return n === 0 ? 5 : n === 1 && back && s[0] ? -1 : n; };
  const api = { OUT, NAMES, THROW, prob, move, turns, groups, danger, play, need, advise, toss, read };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GGYut = api;
})(typeof self !== 'undefined' ? self : this);
