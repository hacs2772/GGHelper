/* 메이플 월드(메이플 플래닛 · 메이플랜드 · 클래식 월드) 계산: 찾기, 사냥터 고르기, 명중, 몇 방, 주문서, 경험치.
   자료는 calc/mworld-data.js (빅뱅 전 숫자). 여기는 세는 법만 있고 브라우저 기능은 안 써요
   식은 빅뱅 전 팬들이 모은 것 (ayumilovemaple 2009-09-06). 넥슨이 낸 공식 식은 아니라서 화면에 "약"을 붙여요 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.MW = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), D = (mob, me) => Math.max(0, mob - me);
  /* 다음 레벨까지 드는 경험치 (1~199). 50까지는 식, 51부터 앞 값의 1.0548배 */
  const EX = [0]; for (let n = 1; n < 200; n++) EX[n] = n <= 3 ? 2 * n * n + 13 * n : n <= 5 ? 4 * n * n + 7 * n : n <= 50 ? (n % 3 ? (n ** 4 + 55 * n * n - 56) / 9 : (n ** 4 + 57 * n * n) / 9) : Math.floor(1.0548 * EX[n - 1]);
  const exp = n => EX[n] || 0;
  // 월드: 늘 켜진 경험치 배율. 플래닛 4배(+300%)는 2026년 9월 기준이고, 나머지는 원래대로 1배에서 사람이 고쳐요
  const WORLD = [['planet', '메이플 플래닛', 4], ['land', '메이플랜드', 1], ['classic', '클래식 월드', 1]];
  // 플래닛 레벨 차이 벌칙 (2026-09-17부터, 120레벨까지의 일반 몬스터): [아이템, 메소] 배율
  const cut = (me, mob) => { const d = me - mob; return mob > 120 || d <= 20 ? [4, 2] : d <= 30 ? [3.2, 1.6] : d <= 40 ? [.5, .5] : [.2, .2]; };

  /* 명중: 물리는 스탯창 명중률, 마법은 지력/10 + 행운/10 */
  const needAcc = (ev, mob, me) => Math.ceil(2 * (1.84 + .07 * D(mob, me)) * ev - 1e-9), hit = (acc, ev, mob, me) => ev ? lim(acc / ((1.84 + .07 * D(mob, me)) * ev) - 1, 0, 1) : 1;
  const needMag = (ev, mob, me) => Math.ceil((ev + 1) * (1 + D(mob, me) / 24) - 1e-9), hitMag = (int, luk, ev, mob, me) => { const s = Math.floor(int / 10) + Math.floor(luk / 10), x = s / ((ev + 1) * (1 + .0415 * D(mob, me))); return x >= 1 ? 1 : lim(-2.5795 * x * x + 5.2343 * x - 1.6749, 0, 1); };

  /* 몇 방: 한 번 칠 때 lo~hi 가 고르게 나온다고 보고, n방 안에 죽을 확률 */
  const F = [1]; for (let i = 1; i < 13; i++) F[i] = F[i - 1] * i;
  const phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), p = 1 - .3989422804 * Math.exp(-z * z / 2) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z < 0 ? 1 - p : p; };
  const dead = (hp, lo, hi, n) => { if (n * lo >= hp) return 1; if (n * hi < hp) return 0; if (hi === lo) return 1; const x = (hp - n * lo) / (hi - lo); if (n > 12) return 1 - phi((x - n / 2) / Math.sqrt(n / 12)); let s = 0; for (let k = 0; k <= x; k++) s += (k % 2 ? -1 : 1) * (x - k) ** n / (F[k] * F[n - k]); return lim(1 - s, 0, 1); };
  const hits = (hp, lo, hi) => { if (!(lo > 0 && hi >= lo)) return null; const a = Math.ceil(hp / hi), b = Math.ceil(hp / lo); let avg = a; for (let n = a; n < b && n < a + 400; n++) avg += 1 - dead(hp, lo, hi, n); return { a, b, avg, one: dead(hp, lo, hi, a) }; };

  /* 주문서: n번 발라 k번 붙을 확률. 실패하면 boom% 로 부서지는 것은 끝까지 안 부서질 확률도 */
  const scroll = (n, pc, boom = 0) => { const p = pc / 100, P = []; let c = 1; for (let k = 0; k <= n; k++) { P.push(c * p ** k * (1 - p) ** (n - k)); c = c * (n - k) / (k + 1); } return { P, avg: n * p, live: (1 - (1 - p) * boom / 100) ** n, least: k => P.slice(k).reduce((a, b) => a + b, 0) }; };

  /* ---------- 자료 펴기 ---------- */
  const JOBS = [[1, '전사'], [2, '마법사'], [4, '궁수'], [8, '도적'], [16, '해적']], jobs = b => !b ? '누구나' : JOBS.filter(j => b & j[0]).map(j => j[1]).join(' · ');
  const ST = { s: '힘', d: '민첩', i: '지력', l: '행운', a: '공격력', m: '마력', p: '물리방어', q: '마법방어', c: '명중', e: '회피', h: '체력', n: '마나', v: '이동속도', j: '점프' };
  const stat = t => [...(t || '').matchAll(/([a-z])(-?\d+)/g)].map(m => [ST[m[1]], +m[2], m[1]]);
  const EL = { F: '불', I: '얼음', L: '번개', S: '독', H: '성', D: '암흑' }, elem = t => { const o = { weak: [], half: [], none: [] }; for (const m of (t || '').matchAll(/([A-Z])([123])/g)) if (EL[m[1]]) o[m[2] === '3' ? 'weak' : m[2] === '2' ? 'half' : 'none'].push(EL[m[1]]); return o; };
  const flat = s => s.toLowerCase().replace(/[\s·,.\-_<>()[\]:'"]/g, ''), CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', cho = s => [...s].map(c => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
  const head = s => s.toLowerCase().split(/\s+/).map(w => /^\d/.test(w) ? w.replace(/\D/g, '') : w[0] || '').join('');
  // 얼마나 맞는지: 0 이면 아니에요. 줄임말(장공60)과 첫소리(ㅈㄱ)도 돼요
  const match = (x, q) => {
    const k = flat(q); if (!k) return 0; if (x.f === k) return 100; const at = x.f.indexOf(k); if (at === 0) return 80 - Math.min(20, x.f.length / 3); if (at > 0) return 60 - Math.min(20, at);
    if (/^[ㄱ-ㅎ\d]+$/.test(k)) { if (!/[ㄱ-ㅎ]/.test(k)) return 0; const c = x.c || (x.c = cho(x.f)), i = c.indexOf(k); return i === 0 ? 50 : i > 0 && k.length > 1 ? 30 : 0; }
    const W = q.trim().toLowerCase().split(/\s+/); if (W.length > 1 && W.every(w => x.f.includes(flat(w)))) return 55;
    if (k.length < 2 || x.h.length < 2) return 0; if (k[0] !== x.h[0]) return 0; let i = 0; for (const c of x.h) if (c === k[i]) i++; return i === k.length ? 45 - (x.h.length - k.length) : 0;
  };
  function open(D) {
    const key = o => { o.f = flat(o.name); o.h = head(o.name); return o; }, by = L => new Map(L.map(x => [x.id, x]));
    const mobs = D.mobs.map(([id, name, lv, hp, xp, pa, ma, pd, md, acc, ev, fl, el, drop]) => key({ t: 'mob', id, name, lv, hp, xp, pa, ma, pd, md, acc, ev, undead: !!(fl & 1), boss: !!(fl & 2), still: !!(fl & 4), el, drop, maps: [] })), M = by(mobs);
    const maps = D.maps.map(([id, s, name, town, mb, near, sw, home]) => key({ t: 'map', id, st: D.streets[s], name, town: !!town, mobs: mb.filter(x => M.has(x[0])), near, sea: !!sw, home })), P = by(maps);
    const items = D.items.map(r => { const [id, name, k, ...x] = r, kind = D.kinds[k], o = key({ t: 'item', id, name, kind, from: [], use: [], gift: [] }); if (kind === '주문서') [o.pc, o.st, o.boom] = x; else if (kind === '소비') [o.hp, o.mp] = x; else if (kind === '표창' || kind === '불릿') { o.lv = x[0] || 0; o.st = x[1] ? 'a' + x[1] : ''; } else if (x.length > 3) { [o.lv, o.job, o.st, o.rq, o.up, o.sp, o.price] = x; o.gear = true; } return o; }), I = by(items);
    const quests = D.quests.map(([id, name, lo, hi, npc, job, want, kill, xp, meso, gift, pre]) => key({ t: 'quest', id, name, lo, hi, npc: D.npc[npc], at: D.at[npc] || [], job, want, kill, xp, meso, gift, pre })), Q = by(quests);
    for (const p of maps) for (const [m, n] of p.mobs) M.get(m).maps.push([p.id, n]); for (const m of mobs) { m.maps.sort((a, b) => b[1] - a[1]); for (const i of m.drop) if (I.has(i)) I.get(i).from.push(m.id); }
    for (const i of items) i.from.sort((a, b) => !M.get(a).maps.length - !M.get(b).maps.length || M.get(a).lv - M.get(b).lv); for (const q of quests) { for (const [i] of q.want) I.get(i) && I.get(i).use.push(q.id); for (const [i] of q.gift) I.get(i) && I.get(i).gift.push(q.id); }
    const all = { mob: mobs, map: maps, item: items, quest: quests }, get = (t, id) => ({ mob: M, map: P, item: I, quest: Q })[t].get(+id);
    const find = (q, T = ['item', 'mob', 'map', 'quest']) => T.flatMap(t => all[t].map(x => [x, match(x, q) - (t === 'quest' ? 6 : 0) + (t === 'item' && x.from.length ? 3 : 0) + (t === 'mob' && x.maps.length ? 5 : 0)]).filter(r => r[1] > 5 && match(r[0], q))).sort((a, b) => b[1] - a[1] || a[0].name.length - b[0].name.length || a[0].id - b[0].id).map(r => r[0]);
    // 가장 가까운 마을에서 걸어가는 길 (맵 번호 줄). 이어진 곳을 모르면 빈 줄
    const way = id => { const was = new Map([[id, 0]]), q = [id]; for (const a of q) { const p = P.get(a); if (p.town && a !== id) { const L = []; for (let b = a; b; b = was.get(b)) L.push(b); return L; } for (const b of p.near) if (P.has(b) && !was.has(b)) { was.set(b, a); q.push(b); } } return []; };
    /* 사냥터 고르기: 몬스터 레벨이 나보다 lo~hi 차이 안, 마릿수가 모자라지 않은 맵을 점수 순으로.
       점수 = 한 번 칠 때 버는 경험치 × 마릿수(20마리면 가득). 데미지를 안 적었으면 내 레벨 몬스터를 두 방에 잡는 사람으로 봐요 */
    const usual = me => { const H = mobs.filter(m => m.maps.length && !m.boss && Math.abs(m.lv - me) <= 3).map(m => m.hp).sort((a, b) => a - b), h = H.length ? H[H.length >> 1] : me * me * 6; return [h * .4, h * .6]; };
    const spots = (me, o = {}) => { const { lo = me > 115 ? 105 - me : -lim(me / 4, 4, 10), hi = 5, dmg = null, acc = null, int = 0, luk = 0 } = o, L = [], X = dmg || usual(me); for (const p of maps) { const R = p.mobs.map(([m, n]) => [M.get(m), n]).filter(r => !r[0].boss && r[0].xp > 0); const n = R.reduce((a, r) => a + r[1], 0); if (n < 6) continue; let xp = 0, w = 0, lv = 0, top = 0, h = 0; for (const [m, c] of R) { const k = hits(m.hp, X[0], X[1]), ht = acc != null ? hit(acc, m.ev, m.lv, me) : int ? hitMag(int, luk, m.ev, m.lv, me) : 1; xp += c * m.xp; w += c * k.avg / Math.max(.02, ht); lv += c * m.lv; h += c * ht; top = Math.max(top, m.lv); } lv /= n; if (lv < me + lo || lv > me + hi || top > me + hi + 5) continue; L.push({ p, n, lv, xp: xp / n, eff: xp / w, hit: h / n, sc: xp / w * Math.min(1, n / 20) }); } return L.sort((a, b) => b.sc - a.sc || b.n - a.n); };
    return { mobs, maps, items, quests, get, find, way, spots, kinds: D.kinds };
  }
  return { exp, WORLD, cut, needAcc, hit, needMag, hitMag, dead, hits, scroll, JOBS, jobs, stat, elem, open, match, flat };
});
