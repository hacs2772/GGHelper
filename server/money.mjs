/* 회사 실적: 공공데이터포털의 금융위원회 기업 재무정보(한 해에 한 번). 시세와 같은 열쇠를 써요
   GET /api/stock/money?c=005930   { state: 'ok', all: 자회사까지 더한 것인지, y: [{ y 해, s 매출, o 영업이익, n 순이익, d 빚, e 내 돈 }] }  오래된 해부터 네 해까지, 원
   종목번호 → 법인등록번호(상장종목정보) → 요약재무제표. 법인등록번호는 안 바뀌어서 파일에 적어 두고, 실적은 하루 동안 다시 안 물어봐요 */
import { gate, Stop } from './gate.mjs';
import { open, num } from './open.mjs';
const DAY = 864e5, MISS = 36e5;

// 한 회사의 줄들에서 고르기: 자회사까지 더한 것(연결)이 마지막 해에 있으면 그것, 없으면 회사 하나만 본 것(별도). 같은 해가 둘이면 나중에 나온 것
export function years(L) {
  const M = { a: new Map(), b: new Map() };
  for (const x of L || []) {
    const y = +x.bizYear, t = `${x.fnclDcd} ${x.fnclDcdNm}`, k = /연결|Consolidated|^110\b/.test(t) ? 'a' : /별도|개별|Separate|^120\b/.test(t) ? 'b' : ''; if (!k || !(y > 1990 && y < 2100) || x.curCd && x.curCd !== 'KRW') continue;
    const v = f => x[f] === undefined || x[f] === null || x[f] === '' ? null : num(x[f]), r = { y, s: v('enpSaleAmt'), o: v('enpBzopPft'), n: v('enpCrtmNpf'), d: v('enpTdbtAmt'), e: v('enpTcptAmt'), at: String(x.basDt || '') }; if (r.s === null && r.o === null && r.n === null) continue;
    const was = M[k].get(y); if (!was || r.at >= was.at) M[k].set(y, r);
  }
  const top = m => Math.max(0, ...m.keys()), k = M.a.size && top(M.a) >= top(M.b) ? 'a' : 'b'; return { all: k === 'a', y: [...M[k].values()].sort((a, b) => a.y - b.y).slice(-4).map(({ at, ...r }) => r) };
}

export function money({ key, base, rd, wr, perSec = 5, now = () => Date.now() }) {
  const G = gate([[perSec, 1]]), call = open({ key, base, turn: () => G.turn() }), box = new Map(); let ids = null;
  async function id(c) {
    ids = ids || await rd('crno') || {}; if (ids[c]) return ids[c]; const from = new Date(now() - 20 * DAY + 9 * 36e5).toISOString().slice(0, 10).replace(/-/g, '');
    const { L } = await call('GetKrxListedInfoService_V3/getItemInfo_V3', { numOfRows: 50, pageNo: 1, beginBasDt: from, likeSrtnCd: c }, '상장종목'), x = L.find(x => String(x.srtnCd).replace(/^A(?=\w{6}$)/, '') === c && /^\d{13}$/.test(x.crno)); if (!x) return '';
    ids[c] = x.crno; await wr('crno', ids).catch(() => { }); return x.crno;
  }
  async function read(c) { const n = await id(c); if (!n) return { all: false, y: [] }; const { L } = await call('service/GetFinaStatInfoService_V2/getSummFinaStat_V2', { numOfRows: 100, pageNo: 1, crno: n }, '재무정보'); return years(L); }
  return c => {
    const x = box.get(c); if (x && now() < x.end) return x.job; const y = { end: now() + DAY };
    y.job = read(c).then(v => { if (!v.y.length) y.end = now() + MISS; return { state: 'ok', ...v }; }, e => { y.end = now() + 6e4; console.log('실적을 못 읽었어요', e.message); return { state: 'err', why: e instanceof Stop ? e.why : 'busy' }; });
    box.delete(c); box.set(c, y); if (box.size > 1500) box.delete(box.keys().next().value); return y.job;
  };
}
