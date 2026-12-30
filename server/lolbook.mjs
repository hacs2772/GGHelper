// 롤 도감: 라이엇이 공개한 Data Dragon 에서 새 패치가 나왔는지 여섯 시간마다 보고, 나왔으면 줄여서 저장해요. 열쇠는 필요 없어요
import BOOK from '../calc/lolbook.js';
export function lolbook({ base = 'https://ddragon.leagueoflegends.com', rd, wr, every = 6 * 36e5 }) {
  let B = null, at = 0, job = null;
  const get = async p => { for (let i = 0; ; i++) { const r = await fetch(`${base}/${p}`, { signal: AbortSignal.timeout(30000) }).catch(() => null); if (r && r.ok) return r.json(); if (i >= 2) throw Error('ddragon ' + p); await new Promise(z => setTimeout(z, 1500 * (i + 1))); } };
  async function look() {
    if (!B) { B = await rd('lolbook'); if (B && !(B.C && B.N && B.f === 1)) B = null; }
    const V = BOOK.vers(await get('api/versions.json'), 1); if (!V.length || B && B.v === V[0]) return;
    const b = await BOOK.make(get); if (b.C.length < 100 && !process.env.DDRAGON_URL) throw Error('ddragon 이상한 답'); b.f = 1; B = b; await wr('lolbook', b); console.log('롤 새 패치', b.v);
  }
  const start = () => { if (!job && Date.now() - at > every) { at = Date.now(); job = look().catch(e => { at = Date.now() - every + 6e5; console.log('롤 도감을 못 읽었어요', e.message); }).finally(() => { job = null; }); } return job; };
  // 폰이 가진 패치와 같으면 짧게 답해요. 기다리게 하지 않고 뒤에서 읽어요
  return { start, v: () => B ? B.v : '', api: v => { start(); return B && B.v !== v ? B : { v: B ? B.v : '' }; } };
}
