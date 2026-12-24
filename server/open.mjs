// 공공데이터포털(apis.data.go.kr) 부르기. 열쇠 하나를 시세 · 상장종목 · 재무정보가 같이 써요 (활용신청은 하나씩)
import { ask, Stop } from './gate.mjs';
export const num = v => +String(v ?? '').replace(/,/g, '') || 0;
// { L: 줄들, all: 모두 몇 줄 }. 열쇠가 틀렸거나 활용신청을 안 했으면 key, 바쁘거나 오늘 몫을 다 썼으면 busy
export function open({ key, base = 'https://apis.data.go.kr', turn }) {
  const K = /%[0-9A-Fa-f]{2}/.test(key) ? key : encodeURIComponent(key); // 열쇠는 두 가지 모양(Encoding · Decoding) 다 돼요
  return async (path, q, name) => {
    const r = await ask(`${base}/1160100/${path}?serviceKey=${K}&resultType=json&${new URLSearchParams(q)}`, {}, turn), t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { }
    const code = j && j.OpenAPI_ServiceResponse ? String((j.OpenAPI_ServiceResponse.cmmMsgHeader || {}).returnReasonCode) : (/<returnReasonCode>(\d+)/.exec(t) || [])[1], res = j && (j.response || j), rc = res && res.header && String(res.header.resultCode);
    if (code || !r.ok || !res || !res.body || rc && rc !== '00' && rc !== '0') { const c = code || rc || 'http ' + r.status; throw new Stop(/^(20|29|30|31|32|33)$/.test(c) || !code && (r.status === 401 || r.status === 403) ? 'key' : 'busy', name + ' ' + c); }
    const it = res.body.items && res.body.items.item; return { L: Array.isArray(it) ? it : it ? [it] : [], all: num(res.body.totalCount) };
  };
}
