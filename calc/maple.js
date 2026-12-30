/* 메이플 기록 → 숫자와 성향. 서버(진짜 기록)와 앱(예시)이 같이 써요. 브라우저 기능 없음 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.MAPLE = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const DAY = 864e5, PG = ['', '레어', '에픽', '유니크', '레전드리'], sum = (L, f) => L.reduce((a, x) => a + f(x), 0);
  // 하루에 오른 경험치 (레벨 하나 = 100%). 레벨이 오른 날은 남은 것 + 새로 찬 것
  const gain = (a, b) => !a || !b ? 0 : Math.max(0, Math.round(((b[0] - a[0]) * 100 + b[1] - a[1]) * 1000) / 1000);

  /* c { nm, cls, world, lv, ex, guild, made, cp, union, dojo, pop, rk, tr: {성향: 레벨}, gear: [{ s 자리, n 이름, st 별, p 잠재 }] }
     lv = 날마다 [레벨, 경험치 %] 또는 null, 91개 (맨 앞은 첫날을 재려고 하루 더) · day0 = 둘째 날의 날짜(ms) */
  function stat(c, lv, day0) {
    let was = lv[0]; // 기록이 빈 날은 건너뛰고, 그 앞날과 견줘요
    const g = lv.slice(1).map((v, i) => { const x = { t: day0 + i * DAY, v: gain(was, v) }; was = v || was; return x; }), on = g.filter(x => x.v > 0);
    let run = 0, best = 0; for (const x of g) { run = x.v > 0 ? run + 1 : 0; best = Math.max(best, run); }
    const tr = Object.entries(c.tr || {}).sort((a, b) => b[1] - a[1]), gear = c.gear || [], weak = [...gear].sort((a, b) => PG.indexOf(a.p) - PG.indexOf(b.p) || a.st - b.st);
    return { ...c, tr, gear: undefined, weak, gain: g, on: on.length, sum: sum(on, x => x.v), best, we: on.length ? on.filter(x => new Date(x.t).getUTCDay() % 6 === 0).length / on.length : 0, stars: sum(gear, x => x.st), leg: gear.filter(x => x.p === '레전드리').length };
  }

  const n0 = v => Math.round(v).toLocaleString('ko-KR'), pc = v => Math.round(v * 100), J = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 || /[013678]$/.test(w) ? a : b); };
  function say(p) {
    const L = [], o = p.on / p.gain.length;
    L.push({ id: 'days', v: p.on + '일', k: `${p.gain.length}일 중 경험치가 오른 날`, t: !p.on ? '요즘은 쉬는 중이에요.' : p.we > .5 && o < .6 ? `그중 ${pc(p.we)}%가 주말이에요. 평일에는 쉬어요.` : o > .7 ? `제일 길게는 ${p.best}일을 하루도 안 빠졌어요.` : '하고 싶을 때만 켜는 편이에요.' });
    if (p.weak.length > 2) { const [a, b] = p.weak; L.push({ id: 'gear', v: p.stars + '성', k: `장비 ${p.weak.length}개의 별을 다 더하면`, t: `${J(a.s, '과', '와')} ${J(b.s, '이', '가')} 제일 뒤처져요. ${J(a.s, '은', '는')} ${a.st}성, 잠재 ${J(a.p || '없음', '이에요', '예요')}.` }); }
    if (p.tr.length > 2) { const [a, b] = p.tr, z = p.tr[p.tr.length - 1]; L.push({ id: 'trait', v: String(z[1]), k: `게임 안 성향 중 제일 낮은 ${z[0]}`, t: z[1] >= 80 ? '여섯 가지가 다 높아요. 하나를 해도 끝까지 채우는 편이에요.' : a[1] - z[1] < 20 ? '여섯 가지가 다 비슷해요.' : `${a[0]} ${a[1]}, ${b[0]} ${J(String(b[1]), '이랑', '랑')} 차이가 커요. ${{ '손재주': '만드는 일은 귀찮아해요.', '카리스마': '보스는 급하지 않아요.' }[z[0]] || '하는 것만 해요.'}` }); }
    if (p.union) L.push({ id: 'union', v: n0(p.union), k: '유니온 레벨', t: p.union > 8000 ? '한 캐릭터만 키우는 게 아니라 여러 캐릭터를 같이 키웠어요.' : '여러 캐릭터보다 하나에 더 집중하는 편이에요.' });
    return L;
  }
  function title(p) {
    const o = p.on / p.gain.length, full = p.weak.length && p.leg / p.weak.length > .6;
    return !p.on ? `잠깐 쉬는 중인 ${p.cls}` : o < .6 && p.we > .5 ? `주말에 몰아서 하는 ${p.cls}` : o > .85 ? `빠지는 날이 없는 ${p.cls}` : full ? `장비부터 끝낸 ${p.cls}` : o > .5 ? `꾸준히 사냥하는 ${p.cls}` : `하고 싶을 때만 켜는 ${p.cls}`;
  }
  // 만 메소 단위 숫자를 말로: 33600 → 3억 3,600만
  const man = m => { m = Math.round(m); const e = Math.floor(m / 10000), r = m % 10000; return (e ? n0(e) + '억' : '') + (r ? (e ? ' ' : '') + n0(r) + '만' : '') || '0'; };
  return { stat, say, title, gain, man, PG };
});
