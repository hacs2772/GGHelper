/* 블랙잭 계산: 한 장 더 받을지 멈출지, 그때 이길 확률. 브라우저 기능을 쓰지 않아요
   숫자 0~9 = A 2 3 4 5 6 7 8 9 10(J Q K). deck 은 남은 장 수. 딜러는 17부터 멈춰요 (A를 11로 센 17도)
   지금 멈추거나 한 장만 더 받을 때는 딜러가 받는 카드까지 한 장씩 빼며 그대로 세고,
   두 장 넘게 더 받는 길은 딜러 쪽만 빠른 셈(quick)에 앞의 차이를 더해서 써요. 그대로 센 값과 0.1%p 안쪽이에요 (scripts/check.mjs) */
(function (root) {
  const full = n => [4, 4, 4, 4, 4, 4, 4, 4, 4, 16].map(x => x * n), idx = r => r === 'A' ? 0 : 'JQK'.includes(r) || r === '10' ? 9 : +r - 1;
  // 가장 좋게 센 점수: [점수, A를 11로 세고 있는지]
  const total = c => { let s = 0, a = 0; for (const x of c) { s += x + 1; if (!x) a = 1; } return a && s + 10 <= 21 ? [s + 10, true] : [s, false]; };
  // 딜러 끝 점수 확률: [17,18,19,20,21,터짐,블랙잭]. noBJ 면 딜러가 블랙잭이 아닌 걸 아는 것
  function dealer(deck, up, noBJ) {
    const D = [...deck], out = [0, 0, 0, 0, 0, 0, 0]; let N = D.reduce((a, b) => a + b, 0);
    const go = (hard, ace, n, p) => {
      const s = ace && hard + 10 <= 21 ? hard + 10 : hard; if (s >= 17) { if (s > 21) out[5] += p; else if (n === 2 && s === 21) out[6] += p; else out[s - 17] += p; return; }
      for (let r = 0; r < 10; r++) { if (!D[r]) continue; const x = p * D[r] / N; D[r]--; N--; go(hard + r + 1, ace || !r, n + 1, x); D[r]++; N++; }
    };
    go(up + 1, !up, 1, 1); if (noBJ && out[6] < 1) { const k = 1 - out[6]; out[6] = 0; for (let i = 0; i < 6; i++) out[i] /= k; } return out;
  }
  // 딜러가 받는 동안 덱이 그대로라고 보는 빠른 셈
  function quick(deck, up) {
    const N = deck.reduce((a, b) => a + b, 0), q = deck.map(x => x / N), out = [0, 0, 0, 0, 0, 0, 0], M = {};
    const go = (hard, ace) => { // 두 장 넘게 받은 뒤
      const s = ace && hard + 10 <= 21 ? hard + 10 : hard; if (s >= 17) { const o = [0, 0, 0, 0, 0, 0]; o[s > 21 ? 5 : s - 17] = 1; return o; }
      const k = hard * 2 + (ace ? 1 : 0); if (M[k]) return M[k]; const o = [0, 0, 0, 0, 0, 0]; for (let r = 0; r < 10; r++) if (q[r]) { const x = go(hard + r + 1, ace || !r); for (let i = 0; i < 6; i++) o[i] += q[r] * x[i]; } return M[k] = o;
    };
    let bj = 0; for (let r = 0; r < 10; r++) { if (!q[r]) continue; if (!up && r === 9 || up === 9 && !r) { bj = q[r]; continue; } const x = go(up + r + 2, !up || !r); for (let i = 0; i < 6; i++) out[i] += q[r] * x[i]; }
    for (let i = 0; i < 6; i++) out[i] /= 1 - bj; return out;
  }
  const versus = (s, bj, d) => { if (s > 21) return [0, 0, 1]; if (bj) return [1 - d[6], d[6], 0]; let w = d[5], t = 0; for (let i = 0; i < 5; i++) { if (17 + i < s) w += d[i]; else if (17 + i === s) t += d[i]; } return [w, t, 1 - w - t]; };
  /* mine 내 카드들, up 딜러가 펼친 카드, deck 남은 장 수(내 카드 · 딜러 카드 · 보인 카드를 이미 뺀 것)
     → { stand, hit, double: [이김, 비김, 짐], bust 한 장 더 받으면 넘칠 확률, best } */
  function advise(mine, up, deck) {
    const memo = new Map(), D = [...deck]; let N = D.reduce((a, b) => a + b, 0); const noBJ = true;
    let fix = null, deep = 0; // 앞 단계에서 잰 (그대로 센 값 - 빠른 값)
    const deal = () => { const k = D.join(); let d = memo.get(k); if (d) return d; if (deep < 2) { d = dealer(D, up, noBJ); const f = quick(D, up); d.fix = d.map((x, i) => x - f[i]); } else d = quick(D, up).map((x, i) => x + (fix ? fix[i] : 0)); memo.set(k, d); return d; };
    const st = c => versus(total(c)[0], false, deal()), ev = x => x[0] - x[2];
    const seen = new Map();
    const hit = c => { let w = 0, t = 0, l = 0; for (let r = 0; r < 10; r++) { if (!D[r]) continue; const p = D[r] / N, keep = fix; c.push(r); D[r]--; N--; deep++; if (deep === 1) fix = deal().fix; const s = total(c)[0]; let x; if (s > 21) x = [0, 0, 1]; else if (s === 21) x = st(c); else x = best(c); D[r]++; N++; c.pop(); deep--; fix = keep; w += p * x[0]; t += p * x[1]; l += p * x[2]; } return [w, t, l]; };
    const best = c => { const k = D.join(); let b = seen.get(k); if (b) return b; const s = st(c), [tt, soft] = total(c); if (tt >= 19 || !soft && tt >= 18) b = s; else { const h = hit(c); b = ev(h) > ev(s) ? h : s; } seen.set(k, b); return b; };
    const [s, soft] = total(mine), bj = mine.length === 2 && s === 21, stand = bj ? versus(21, true, dealer(D, up, false)) : st(mine);
    if (s >= 21) return { stand, best: 'stand', bust: 0, bj };
    const h = hit([...mine]); let bust = 0; for (let r = 0; r < 10; r++) { if (total([...mine, r])[0] > 21) bust += D[r] / N; }
    // 딱 한 장만 받고 멈추기 (더블)
    let w = 0, t = 0, l = 0; for (let r = 0; r < 10; r++) { if (!D[r]) continue; const p = D[r] / N, c = [...mine, r]; D[r]--; N--; const x = total(c)[0] > 21 ? [0, 0, 1] : st(c); D[r]++; N++; w += p * x[0]; t += p * x[1]; l += p * x[2]; }
    const one = [w, t, l], out = { stand, hit: h, one, bust, bj, soft, best: ev(h) > ev(stand) ? 'hit' : 'stand' };
    out.dbl = mine.length === 2 && 2 * ev(one) > Math.max(ev(h), ev(stand));
    if (mine.length === 2 && mine[0] === mine[1]) { // 나누기: 한 손이 받을 결과 ×2 (다시 나누지는 않는다고 봐요)
      let e = 0; for (let r = 0; r < 10; r++) { if (!D[r]) continue; const p = D[r] / N; D[r]--; N--; seen.clear(); deep = 2; fix = memo.get(deck.join()).fix; const c = [mine[0], r]; e += p * ev(mine[0] === 0 || total(c)[0] === 21 ? st(c) : best(c)); D[r]++; N++; }
      out.split = 2 * e > Math.max(ev(h), ev(stand), out.dbl ? 2 * ev(one) : -9);
    }
    return out;
  }
  const api = { full, idx, total, dealer, quick, versus, advise };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GGBlackjack = api;
})(typeof self !== 'undefined' ? self : this);
