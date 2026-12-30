/* 롤 도감: 라이엇이 공개한 자료(Data Dragon)를 작게 줄이고, 두 패치를 견줘 바뀐 것을 찾아요. 앱 · 서버 · scripts/build-lol.mjs 가 같이 써요. 브라우저 기능 없음
   챔피언 { id, k 이름, t 별명, g 종류, p 자원, s 능력치, q: [[이름, 재사용[], 소모[], 설명, 충전식]] × 4 (Q W E R), v: [패시브 이름, 설명] }
   아이템 { id, n 이름, c 값, x 파는 값, s: [[능력치, 숫자, %]], d 효과, f 재료, w 찾는 말 }   피해량 숫자는 공개 자료에 없어요 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.LBOOK = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const TAG = { Fighter: '전사', Mage: '마법사', Assassin: '암살자', Marksman: '원거리', Tank: '탱커', Support: '서포터' }, KEY = 'QWER';
  const ST = [['hp', '체력', 'hpperlevel'], ['mp', '마나', 'mpperlevel'], ['attackdamage', '공격력', 'attackdamageperlevel'], ['armor', '방어력', 'armorperlevel'], ['spellblock', '마법 저항력', 'spellblockperlevel'], ['attackspeed', '공격 속도', 'attackspeedperlevel'], ['movespeed', '이동 속도'], ['attackrange', '사거리'], ['hpregen', '체력 재생', 'hpregenperlevel']];
  const clean = s => String(s || '').replace(/<(passive|active|rarityMythic|keyword)>\s*([^<]{1,30}?)\s*<\/\1>\s*(<br\s*\/?>)/g, '$2: ').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]*>/g, '').replace(/\{\{.*?\}\}/g, '').replace(/&nbsp;/g, ' ').replace(/\s+([.,)])/g, '$1').replace(/\s+/g, ' ').trim();
  const same = a => a.every(x => x === a[0]) ? [a[0]] : a;
  function champs(full) {
    return Object.values(full.data).map(c => ({
      id: c.id, k: c.name, t: clean(c.title), g: (c.tags || []).map(x => TAG[x]).filter(Boolean), p: (c.partype || '').trim(), s: ST.flatMap(([a, , b]) => [c.stats[a], b ? c.stats[b] : 0]),
      q: c.spells.slice(0, 4).map(s => { const free = !/^[\s%]*(\{\{ ?cost ?\}\}|$)|^\s*\{\{/.test(s.costType) || !s.cost.some(x => x > 0); return [clean(s.name), same(s.cooldown), free ? [] : same(s.cost), clean(s.description), +s.maxammo > 0 ? 1 : 0]; }), v: [clean(c.passive.name), clean(c.passive.description)],
    })).sort((a, b) => a.k < b.k ? -1 : 1);
  }
  function items(js) {
    const D = js.data, ok = id => { const v = D[id]; return id.length < 6 && v.maps && v.maps['11'] && v.gold.purchasable && v.gold.total > 0 && v.inStore !== false && !v.requiredChampion && !v.requiredAlly; }, by = {};
    for (const id of Object.keys(D).filter(ok).sort((a, b) => a - b)) {
      const v = D[id], m = /<stats>([\s\S]*?)<\/stats>/.exec(v.description), s = (m ? m[1].split(/<br\s*\/?>/) : []).map(x => { const n = /<attention>\s*(-?[\d.]+)\s*(%?)/.exec(x), nm = clean(x.replace(/<attention>[\s\S]*?<\/attention>/, '')); return n && nm ? [nm, +n[1], n[2] ? 1 : 0] : null; }).filter(Boolean);
      const x = { id, n: clean(v.name), c: v.gold.total, x: v.gold.sell, s, d: clean((v.description || '').replace(/<stats>[\s\S]*?<\/stats>/, '')), f: (v.from || []).filter(i => D[i]), w: (v.colloq || '').toLowerCase().split(';').map(t => t.trim()).filter(Boolean).slice(0, 6).join(' ') };
      if (!by[x.n]) by[x.n] = x;
    }
    return Object.values(by).sort((a, b) => b.c - a.c || (a.n < b.n ? -1 : 1));
  }
  const spells = js => Object.values(js.data).filter(v => v.modes.includes('CLASSIC')).map(v => [clean(v.name), v.cooldown[0], clean(v.description)]).sort((a, b) => a[0] < b[0] ? -1 : 1);

  /* 두 패치 견주기 → { c: [[챔피언 id, [[무엇, 옛것, 새것]]]], i: [[아이템 이름, 줄들, 'new'|'out']] } */
  const list = a => a.length ? a.join(' / ') : '없음';
  function diff(C0, C1, I0, I1) {
    const a = Object.fromEntries(C0.map(c => [c.id, c])), c = [], i = [];
    for (const n of C1) {
      const o = a[n.id], L = []; if (!o) { c.push([n.id, [['새 챔피언', '', '']]]); continue; }
      ST.forEach(([, nm], j) => { if (o.s[j * 2] !== n.s[j * 2]) L.push([nm, o.s[j * 2], n.s[j * 2]]); if (o.s[j * 2 + 1] !== n.s[j * 2 + 1]) L.push([`레벨마다 ${nm}`, o.s[j * 2 + 1], n.s[j * 2 + 1]]); });
      n.q.forEach((q, j) => { const p = o.q[j] || [q[0], q[1], q[2], q[3]], k = `${KEY[j]} ${q[0]}`; if (list(p[1]) !== list(q[1])) L.push([k + ' 재사용', list(p[1]), list(q[1])]); if (list(p[2]) !== list(q[2])) L.push([`${k} 소모`, list(p[2]), list(q[2])]); if (p[3] !== q[3] && list(p[1]) === list(q[1])) L.push([k, '', '설명이 바뀌었어요']); });
      if (o.v[1] !== n.v[1]) L.push([`패시브 ${n.v[0]}`, '', '설명이 바뀌었어요']); if (L.length) c.push([n.id, L]);
    }
    const b = Object.fromEntries(I0.map(x => [x.n, x])), was = new Set(I1.map(x => x.n)), say = s => s[1] + (s[2] ? '%' : '');
    for (const n of I1) {
      const o = b[n.n], L = []; if (!o) { i.push([n.n, [['값', '', n.c]], 'new']); continue; }
      if (o.c !== n.c) L.push(['값', o.c, n.c]); const u = s => s[0] + s[2], p = Object.fromEntries(o.s.map(s => [u(s), s])), q = Object.fromEntries(n.s.map(s => [u(s), s]));
      for (const s of n.s) if (!p[u(s)] || say(p[u(s)]) !== say(s)) L.push([s[0], p[u(s)] ? say(p[u(s)]) : '없음', say(s)]); for (const s of o.s) if (!q[u(s)]) L.push([s[0], say(s), '없음']);
      if (o.d !== n.d) L.push(['효과', '', '설명이 바뀌었어요']); if ([...o.f].sort().join() !== [...n.f].sort().join()) L.push(['재료', '', '바뀌었어요']); if (L.length) i.push([n.n, L]);
    }
    for (const o of I0) if (!was.has(o.n)) i.push([o.n, [], 'out']);
    return { c, i };
  }

  // 바뀐 줄 하나가 좋아진 것인지: 1 좋아짐, -1 나빠짐, 0 모름. 재사용 · 소모 · 값은 작을수록 좋아요
  const sums = v => String(v).split(' / ').reduce((a, x) => a + (parseFloat(x) || 0), 0), good = ([k, a, b]) => { if (a === '' || b === '') return 0; const d = sums(b) - sums(a); return Math.sign(/재사용|소모|^값$/.test(k) ? -d : d); };
  const mood = L => { const G = L.map(good).filter(Boolean); return !G.length ? 0 : G.every(x => x > 0) ? 1 : G.every(x => x < 0) ? -1 : 0; };
  // 이름으로 찾기: 띄어쓰기 없이, 치는 중인 글자도, 첫소리만도, 영어 이름도
  const flat = s => String(s).toLowerCase().replace(/[\s.'’·:&,-]/g, '').normalize('NFKD'), cho = s => s.replace(/[\u1161-\u11ff]/g, '');
  const nfc = s => String(s).normalize('NFC').toLowerCase().replace(/[\s.'’·:&,-]/g, ''); // 트페 → 트위스티드 페이트처럼 글자를 순서대로만 맞춰도 찾아요
  function find(L, q, key) { const w = flat(q), W = [...nfc(q)]; if (!w) return []; const only = !/[\u1161-\u11ff]/.test(w) && /[\u1100-\u115f]/.test(w); return L.map(x => { let at = 99; for (const k of key(x)) { const f = flat(k), i = f.indexOf(w), j = only ? cho(f).indexOf(w) : -1; if (i >= 0) at = Math.min(at, i ? 2 : 0); if (j >= 0) at = Math.min(at, j ? 3 : 1); if (W.length > 1 && !only) { let n = 0; for (const c of nfc(k)) if (c === W[n]) n++; if (n === W.length) at = Math.min(at, 4); } } return [at, x]; }).filter(x => x[0] < 99).sort((a, b) => a[0] - b[0]).map(x => x[1]); }

  /* 패치 목록에서 16.24 · 16.23 처럼 큰 번호마다 제일 새것 */
  const vers = (L, n) => { const o = []; for (const v of L) { const m = /^(\d+\.\d+)\.\d+$/.exec(v); if (m && !o.some(x => x.startsWith(m[1] + '.'))) o.push(v); if (o.length === n) break; } return o; };
  /* get(주소) 로 받아서 책 한 권: { v 패치, at, C, I, S, N: [{ v, c, i }] 새 패치부터 } */
  async function make(get, n = 3, at = Date.now()) {
    const V = vers(await get('api/versions.json'), n + 1), D = []; for (const v of V) { const u = `cdn/${v}/data/ko_KR/`, [c, i] = [await get(u + 'championFull.json'), await get(u + 'item.json')]; D.push({ v, C: champs(c), I: items(i) }); }
    const S = spells(await get(`cdn/${V[0]}/data/ko_KR/summoner.json`)); return { v: V[0], at, C: D[0].C, I: D[0].I, S, N: D.slice(0, -1).map((x, k) => ({ v: x.v, ...diff(D[k + 1].C, x.C, D[k + 1].I, x.I) })) };
  }

  /* ---------- 화면에서 쓰는 셈 ---------- */
  const haste = (cd, h) => cd * 100 / (100 + h), n1 = v => +v.toFixed(1) + '';
  // 레벨 n 능력치 (1레벨 + 레벨마다 × 조금씩 커지는 몫). 공격 속도는 % 로 늘어요
  const grow = n => (n - 1) * (.7025 + .0175 * (n - 1)), at = (c, n) => ST.map(([k, nm], j) => { const a = c.s[j * 2], b = c.s[j * 2 + 1], v = k === 'attackspeed' ? a * (1 + b / 100 * grow(n)) : a + b * grow(n); return [nm, k === 'attackspeed' ? v.toFixed(2) : n1(k === 'hpregen' ? v : Math.round(v)), v]; }).filter(x => x[0] !== '마나' || c.p === '마나');
  // 능력치 하나 값: 능력치가 하나뿐인 기본 아이템에서 제일 싼 것으로 (롱소드 = 공격력). 패시브 효과는 못 세요
  function worth(I) { const P = {}; for (const x of I) if (x.s.length === 1 && !x.f.length && !x.d) { const [n, v, p] = x.s[0], k = n + (p ? '%' : ''); P[k] = Math.min(P[k] || 1e9, x.c / v); } return x => { let sum = 0; for (const [n, v, p] of x.s) { const u = P[n + (p ? '%' : '')]; if (!u) return null; sum += u * v; } return x.s.length ? sum : null; }; }
  return { TAG, KEY, ST, clean, champs, items, spells, diff, good, mood, find, vers, make, haste, at, worth, n1 };
});
