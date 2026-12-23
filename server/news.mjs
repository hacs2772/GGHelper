/* 주식 기사: NAVER API HUB 뉴스 검색. 제목 · 신문사 주소 · 시간만 보여 주고, 읽는 것은 원래 기사에서 해요
   GET /api/stock/news?c=005930   { state: 'ok', list: [{ t 제목, u 주소, s 신문사 주소, at 시간 }] }
   하루 25,000번까지라 같은 회사는 20분 동안 다시 안 물어봐요. 파일로 저장하지 않아요 */
import { gate, ask, Stop } from './gate.mjs';
const KEEP = 20 * 6e4, CAP = 20000, DAY = 864e5, ENT = { quot: '"', amp: '&', lt: '<', gt: '>', apos: "'", nbsp: ' ' };
const plain = s => String(s || '').replace(/<\/?b>/g, '').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, k) => { if (k[0] !== '#') return ENT[k.toLowerCase()] ?? m; const n = /^#x/i.test(k) ? parseInt(k.slice(2), 16) : +k.slice(1); return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ''; }).replace(/\s+/g, ' ').trim();
const web = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x : null; } catch (e) { return null; } }, flat = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// 이름이 제목에 있는 기사를 먼저, 모자라면 본문에 나온 기사로. 거의 같은 제목은 하나만
export function choose(items, nm, now = Date.now(), max = 5) {
  const k = flat(nm), A = [], B = [], seen = new Set();
  for (const x of items || []) {
    const t = plain(x.title), u = web(x.link) || web(x.originallink), at = Date.parse(x.pubDate); if (!t || !u || !(at > now - 30 * DAY)) continue;
    const id = flat(t.replace(/^\s*[\[(（【][^\])）】]*[\])）】]/, '')).slice(0, 12); if (seen.has(id)) continue; const L = flat(t).includes(k) ? A : flat(plain(x.description)).includes(k) ? B : null; if (!L) continue;
    seen.add(id); L.push({ t: t.slice(0, 120), u: u.href, s: (web(x.originallink) || u).hostname.replace(/^(www|m|news)\./, ''), at: Math.min(at, now) });
  }
  return [...A.slice(0, max), ...B.slice(0, Math.max(0, 3 - A.length))].sort((a, b) => b.at - a.at);
}

export function news({ id, secret, base = 'https://naverapihub.apigw.ntruss.com', perSec = 10 }) {
  const G = gate([[perSec, 1]]), box = new Map(); let day = 0, n = 0;
  async function read(nm) {
    const d = Math.floor(Date.now() / DAY); if (d !== day) { day = d; n = 0; } if (++n > CAP) throw new Stop('busy', '오늘 몫을 다 썼어요');
    const r = await ask(`${base}/search/v1/news?query=${encodeURIComponent(nm + ' 주가')}&display=60&sort=date&format=json`, { 'X-NCP-APIGW-API-KEY-ID': id, 'X-NCP-APIGW-API-KEY': secret }, () => G.turn());
    if (!r.ok) { await r.body?.cancel(); throw new Stop(r.status === 401 || r.status === 403 ? 'key' : 'busy', 'http ' + r.status); }
    const j = await r.json().catch(() => null); if (!j || !Array.isArray(j.items)) throw new Stop('busy', '답이 이상해요'); return choose(j.items, nm);
  }
  return nm => {
    const now = Date.now(), x = box.get(nm); if (x && now < x.end) return x.job;
    const y = { end: now + KEEP }; y.job = read(nm).then(list => ({ state: 'ok', list }), e => { y.end = Date.now() + 6e4; console.log('기사를 못 읽었어요', e.message); return { state: 'err', why: e instanceof Stop ? e.why : 'busy' }; });
    box.delete(nm); box.set(nm, y); if (box.size > 400) box.delete(box.keys().next().value); return y.job;
  };
}
