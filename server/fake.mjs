// 가짜 넥슨 · 라이엇 · 공공데이터 · AI. 검사할 때만 써요 (test.mjs). 사람 이름은 졸린오리 · 감자튀김만 있어요
import http from 'node:http';
const DAY = 864e5, wait = ms => new Promise(r => setTimeout(r, ms));
export const log = [], hit = p => log.filter(x => x.p.startsWith(p)).length;
export const T0 = Date.now(), GAMES = 260, over = { riot: 0, nexon: 0 }, win = { riot: [], nexon: [] };
const fast = (who, n, ms) => { const t = Date.now(), L = win[who] = win[who].filter(x => t - x < ms); L.push(t); if (L.length > n) { over[who]++; return true; } };
export const S = { extra: 0, flaky: 1, keyBad: false, lim429: 0, slow: 0, day: 0, cut: 0 }; // 검사에서 바꿔 보는 것
const matchOf = no => {
  const i = 1000 + GAMES + S.extra - no, t = no > 1000 + GAMES ? T0 - 36e5 : T0 - (i + 1) * 2 * DAY / 2.0 - 36e5, me = { puuid: 'PU', championId: no % 3 ? 103 : 64, championName: 'Ahri', teamPosition: no % 5 ? 'MIDDLE' : 'JUNGLE', teamId: 100, win: no % 2 === 0, kills: 5, deaths: 3, assists: 7 };
  return { metadata: { matchId: 'KR_' + no }, info: { gameStartTimestamp: Math.round(t), gameEndTimestamp: 1, gameDuration: no === 1100 ? 200 : 1800, queueId: no % 4 ? 420 : 450, mapId: no % 4 ? 11 : 12, endOfGameResult: 'GameComplete', participants: [no % 4 ? me : { ...me, teamPosition: '' }, ...Array.from({ length: 4 }, () => ({ puuid: 'x', teamId: 100, kills: 3 })), ...Array.from({ length: 5 }, () => ({ puuid: 'y', teamId: 200, kills: 9 }))] } };
};
const kst = new Date(Date.now() + 9 * 36e5), ymd = t => new Date(t).toISOString().slice(0, 10), T = Date.parse(ymd(+kst)); export const today = T;
const lvl = t => { const d = Math.round((T - t) / DAY); return d < 0 ? 0 : d <= 30 ? 280 + (30 - d) * .02 : 280; }; // 30일 전부터 날마다 2%씩
/* 가짜 주식: 회사 40개와 이름만 많은 코넥스 1,100개 (두 쪽으로 나뉘어 와요).
   000010 오름전자 날마다 조금씩 · 000020 쪼갠식품 100번째 전날에 5대 1 · 000030 없어진상사 60번째 전날부터 없음 · 000040 돌아선조선 · 000050 북적게임즈 */
export const HOL = 20; const kd = t => new Date(t).toISOString().slice(0, 10).replace(/-/g, ''), DAYS = (() => { const L = []; for (let i = 1; L.length < 700; i++) { const t = T - i * DAY; if (new Date(t).getUTCDay() % 6 && i !== HOL) L.push(kd(t)); } return L; })();
const ago = d => DAYS.indexOf(d), CN = ['오름전자', '쪼갠식품', '없어진상사', '돌아선조선', '북적게임즈'];
const wob = (k, a) => { let x = Math.imul(k * 7919 + a * 104729 + 13, 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296 - .5; };
const walk = Array.from({ length: 40 }, (_, k) => { const p = []; let v = 10000 + k * 1000; for (let a = 0; a < 700; a++) { p.push(v); v /= 1 + (k === 0 ? .004 + wob(k, a) * .004 : k === 3 ? (a < 9 ? .008 : a < 80 ? -.006 : 0) + wob(k, a) * .01 : k === 4 ? (a < 3 ? .02 : 0) + wob(k, a) * .02 : wob(k, a) * .03); } return p; });
export const priceOf = (k, a) => Math.round(k === 1 && a >= 100 ? walk[k][a] * 5 : walk[k][a]);
const stockDay = d => { const a = ago(d); if (a < 0 || a < S.cut) return []; const o = []; for (let k = 0; k < 40; k++) { if (k === 2 && a < 60) continue; const p = priceOf(k, a), b = k === 1 && a === 99 ? Math.round(walk[1][100]) : priceOf(k, a + 1); o.push({ basDt: d, srtnCd: String((k + 1) * 10).padStart(6, '0'), isinCd: 'K', itmsNm: CN[k] || '회사' + k, mrktCtg: k % 2 ? 'KOSDAQ' : 'KOSPI', clpr: String(p), vs: String(p - b), fltRt: '.27', mkp: '1', hipr: '1', lopr: '1', trqu: '1', trPrc: String((k === 4 && a < 3 ? 90 : k ? 20 + k : 95) * 1e8), lstgStCnt: '1', mrktTotAmt: String((5000 + k) * 1e8) }); } for (let i = 0; i < 1100; i++) o.push({ basDt: d, srtnCd: String(900000 + i), itmsNm: '코넥스' + i, mrktCtg: 'KONEX', clpr: '100', vs: '0', trPrc: '1', mrktTotAmt: '1' }); return o; };
export const fake = http.createServer(async (q, s) => {
  const u = new URL(q.url, 'http://x'), p = u.pathname, out = (c, v, h = {}) => { s.writeHead(c, { 'content-type': 'application/json', ...h }); s.end(JSON.stringify(v)); }; let body = ''; for await (const c of q) body += c;
  if (S.slow && !p.startsWith('/1160100')) await wait(p.startsWith('/1160100') ? 0 : S.slow); log.push({ p, q: u.searchParams, h: q.headers, body });
  if (p === '/api/versions.json') return out(200, ['15.1.1', '14.24.1', 'lolpatch_7.20']);
  // 롤 도감 자료: 앞 패치와 새 패치가 조금 달라요 (숫자는 지어낸 것)
  if (/^\/cdn\/.*(championFull|item|summoner)\.json$/.test(p)) {
    const N = p.includes('15.1.1'), sp = (name, cooldown, cost) => ({ name, description: `${name}<br>설명 {{ x }}`, cooldown, cost, costType: ' {{ cost }}', maxammo: '-1' }), ch = (id, name, hp, q) => ({ id, name, title: '별명', tags: ['Mage'], partype: '마나', stats: { hp, hpperlevel: 100, mp: 400, mpperlevel: 20, attackdamage: 50, attackdamageperlevel: 3, armor: 20, armorperlevel: 4, spellblock: 30, spellblockperlevel: 1, attackspeed: .6, attackspeedperlevel: 2, movespeed: 330, attackrange: 550, hpregen: 3, hpregenperlevel: .5 }, spells: [q, sp('둘', [9], [30]), sp('셋', [12], [60]), sp('넷', [100, 90, 80], [100])], passive: { name: '기본', description: '늘 켜져 있어요' } });
    const it = (name, total, ad, o = {}) => ({ name, description: `<mainText><stats>공격력 <attention>${ad}</attention></stats><br><br></mainText>`, colloq: ';칼;', from: [], gold: { base: total, total, sell: total / 2, purchasable: true }, maps: { 11: true }, ...o });
    return out(200, { data: p.includes('championFull') ? { Ahri: ch('Ahri', '아리', N ? 610 : 590, N ? sp('구슬', [9, 8, 7, 6, 5], [50, 50, 50, 50, 50]) : sp('구슬', [7, 7, 7, 7, 7], [55, 55, 55, 55, 55])), LeeSin: ch('LeeSin', '리 신', 600, sp('하나', [10], [50])) } : p.includes('item') ? { 1036: it('긴 칼', N ? 400 : 350, 10), [N ? 1040 : 1039]: it(N ? '새 칼' : '옛 칼', 900, 25), 7000: it('못 사는 칼', 100, 1, { gold: { total: 100, sell: 1, purchasable: false } }) } : { SummonerFlash: { name: '점멸', cooldown: [300], description: '순간이동', modes: ['CLASSIC'] } } });
  }
  if (p.endsWith('/champion.json')) return out(200, { data: { Ahri: { key: '103', name: '아리' }, LeeSin: { key: '64', name: '리 신' } } });
  if (p.startsWith('/riot') || p.startsWith('/lol')) {
    if (S.keyBad || q.headers['x-riot-token'] !== 'RK') return out(403, {}); if (!/league|mastery/.test(p) && fast('riot', 40, 1000)) return out(429, {}, { 'retry-after': '1' });
    const L = { 'x-app-rate-limit': '40:1,4000:120' };
    if (p.includes('by-riot-id')) return decodeURIComponent(p).replace(' ', '').includes('졸린오리/KR1') ? out(200, { puuid: 'PU', gameName: '졸린 오리', tagLine: 'KR1' }, L) : out(404, {}, L);
    if (p.includes('league')) return out(200, [{ queueType: 'RANKED_FLEX_SR', tier: 'IRON', rank: 'I' }, { queueType: 'RANKED_SOLO_5x5', tier: 'GOLD', rank: 'II' }], L);
    if (p.includes('mastery')) return out(200, [{ championId: 103, championPoints: 100000 }, { championId: 64, championPoints: 40000 }], L);
    if (p.endsWith('/ids')) { const st = +u.searchParams.get('start'), since = +u.searchParams.get('startTime') * 1000, all = Array.from({ length: GAMES + S.extra }, (_, i) => 1000 + GAMES + S.extra - i).filter(n => matchOf(n).info.gameStartTimestamp >= since); return out(200, all.slice(st, st + 100).map(n => 'KR_' + n), L); }
    const no = +p.split('KR_')[1]; if (no === 1050 && S.flaky-- > 0) return out(503, {}); if (no === 1200 && S.lim429++ === 0) return out(429, {}, { 'retry-after': '1' });
    return out(200, matchOf(no), L);
  }
  if (p.startsWith('/maplestory')) {
    if (q.headers['x-nxopen-api-key'] !== 'NK') return out(400, { error: { name: 'OPENAPI00005' } }); if (fast('nexon', 50, 1000)) return out(429, { error: { name: 'OPENAPI00007' } });
    const k = p.replace('/maplestory/v1/', ''), Q = u.searchParams;
    if (k === 'notice-event') { S.evs = (S.evs || 0) + 1; return out(200, { event_notice: [{ title: '눈꽃 이벤트', url: 'https://maplestory.nexon.com/News/Event/1', date_event_start: '2026-12-01T10:00+09:00', date_event_end: '2027-01-21T00:00+09:00' }, { title: '밤 이벤트', url: 'https://나쁜.example/', date_event_end: '2027-02-17T23:59+09:00' }, { title: '늘 하는 것', url: '', date_event_end: null }] }); }
    if (k === 'id') return Q.get('character_name') === '감자튀김' ? out(200, { ocid: 'OC' }) : Q.get('character_name') === '점검중' ? out(400, { error: { name: 'OPENAPI00011' } }) : out(400, { error: { name: 'OPENAPI00004' } });
    if (k === 'character/basic') { const d = Q.get('date'), v = lvl(d ? Date.parse(d) : T); return out(200, { character_name: '감자튀김', world_name: '스카니아', character_class: '비숍', character_level: Math.floor(v), character_exp_rate: ((v % 1) * 100).toFixed(3), character_guild_name: '국밥단', character_date_create: '2020-12-24T00:00+09:00' }); }
    if (k === 'character/item-equipment') return out(200, { item_equipment: [{ item_equipment_slot: '무기', item_name: '아케인셰이드 스태프', starforce: '17', potential_option_grade: '유니크' }, { item_equipment_slot: '모자', item_name: '앱솔랩스', starforce: '15', potential_option_grade: '에픽' }, { item_equipment_slot: '벨트', item_name: '타일런트', starforce: '10', potential_option_grade: null }, { item_equipment_slot: '훈장', item_name: '훈장', starforce: '0', potential_option_grade: null }, { item_equipment_slot: '반지4', item_name: '특수 반지', starforce: '0', potential_option_grade: null }] });
    if (k === 'character/stat') return out(200, { final_stat: [{ stat_name: '전투력', stat_value: '91204321' }] });
    if (k === 'character/propensity') return out(200, { charisma_level: 74, sensibility_level: 100, insight_level: 91, willingness_level: 66, handicraft_level: 31, charm_level: 100 });
    if (k === 'user/union') return out(200, { union_level: 8240 }); if (k === 'character/dojang') return out(200, { dojang_best_floor: 58 }); if (k === 'character/popularity') return out(200, { popularity: 211 });
    if (k === 'ranking/overall') return out(200, { ranking: [{ character_name: '감자튀김', ranking: Q.get('class') === '마법사-비숍' ? 6120 : Q.get('world_name') ? 121400 : 121400 }] });
  }
  if (p === '/1160100/GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3') {
    const Q = u.searchParams; if (Q.get('serviceKey') !== 'S+K/=' || S.keyBad) return out(403, { OpenAPI_ServiceResponse: { cmmMsgHeader: { errMsg: 'SERVICE_KEY_IS_NOT_REGISTERED_ERROR', returnAuthMsg: '등록되지 않은 서비스키', returnReasonCode: '30' } } });
    if (S.oneDay && ago(Q.get('basDt')) !== 0) return out(200, { OpenAPI_ServiceResponse: { cmmMsgHeader: { returnReasonCode: '22' } } });
    const L = stockDay(Q.get('basDt')), n = +Q.get('numOfRows'), pg = +Q.get('pageNo'); return out(200, { response: { header: { resultCode: '00', resultMsg: 'NORMAL SERVICE.' }, body: { numOfRows: n, pageNo: pg, totalCount: L.length, items: { item: L.slice((pg - 1) * n, pg * n) } } } });
  }
  if (p === '/1160100/GetKrxListedInfoService_V3/getItemInfo_V3' || p === '/1160100/service/GetFinaStatInfoService_V2/getSummFinaStat_V2') {
    const Q = u.searchParams, send = L => out(200, { response: { header: { resultCode: '00', resultMsg: 'NORMAL SERVICE.' }, body: { numOfRows: 100, pageNo: 1, totalCount: L.length, items: L.length ? { item: L } : '' } } }); if (Q.get('serviceKey') !== 'S+K/=' || S.noMoney) return out(403, { OpenAPI_ServiceResponse: { cmmMsgHeader: { returnReasonCode: '30' } } });
    if (p.includes('Krx')) { const c = Q.get('likeSrtnCd'); return send(c === '000090' ? [] : [{ basDt: '20261222', srtnCd: 'A' + c, isinCd: 'K', mrktCtg: 'KOSPI', itmsNm: 'x', crno: '1301110' + c, corpNm: 'x' }]); }
    // 항목 이름과 글자 모양은 진짜 답(2025년 별도 요약)을 옮긴 공개 자료와 같게
    const y = (bizYear, k, s, o, basDt = bizYear + '1231') => ({ basDt, crno: Q.get('crno'), bizYear, fnclDcd: k ? '110' : '120', fnclDcdNm: k ? '연결요약재무제표' : '별도요약재무제표', enpSaleAmt: String(s), enpBzopPft: String(o), iclsPalClcAmt: '1', enpCrtmNpf: String(o * .8), enpTastAmt: '9', enpTdbtAmt: '300000000000', enpTcptAmt: '100000000000', enpCptlAmt: '5', fnclDebtRto: '300', curCd: 'KRW' });
    return send(Q.get('crno').endsWith('000020') ? [y('2025', 0, 5e11, 1e10)] : [y('2025', 1, 26e11, 45e10), y('2025', 0, 1e11, 1e9), y('2023', 1, 2e12, -5e10), y('2024', 1, 1e12, 1e10, '20240630'), y('2024', 1, 22e11, 3e11), y('2022', 1, 18e11, 1e11), y('2021', 1, 15e11, 1e11)]);
  }
  if (p === '/search/v1/news') {
    if (q.headers['x-ncp-apigw-api-key-id'] !== 'NI' || q.headers['x-ncp-apigw-api-key'] !== 'NSK' || S.newsBad) return out(401, { error: { errorCode: '200', message: 'Authentication Failed', details: '' } });
    const nm = u.searchParams.get('query').replace(' 주가', ''), ago = h => new Date(Date.now() - h * 36e5).toUTCString().replace('GMT', '+0000'), it = (title, h, link, d = '') => ({ title, originallink: 'https://www.shinmun.example/a' + h, link, description: d, pubDate: ago(h) });
    return out(200, { lastBuildDate: ago(0), total: 6, start: 1, display: 60, items: [it(`<b>${nm}</b>, 1분기 이익 &quot;깜짝&quot; 늘어 &amp; 또`, 1, 'https://n.news.naver.com/mnews/article/001/1'), it(`[속보] <b>${nm}</b>, 1분기 이익 "깜짝" 늘어난 듯`, 2, 'https://n.news.naver.com/2'), it('오늘의 날씨', 3, 'https://n.news.naver.com/3'), it('오늘 많이 산 주식', 4, 'https://n.news.naver.com/4', `<b>${nm}</b> 등이 올랐다`), it(`${nm} 나쁜 주소`, 5, 'javascript:alert(1)').title && { ...it(`${nm} 나쁜 주소`, 5, 'javascript:alert(1)'), originallink: 'x' }, it(`${nm} 아주 오래된 기사`, 24 * 50, 'https://n.news.naver.com/6'), it(`${nm} <img src=x onerror=alert(1)> 공장`, 30, 'https://n.news.naver.com/7')] });
  }
  if (p === '/v1/models') return out(200, { data: [{ id: 'claude-opus-a', type: 'model', created_at: '2025-01-01T00:00:00Z', display_name: 'a' }, { id: 'claude-opus-b', type: 'model', created_at: '2026-01-01T00:00:00Z', display_name: 'b' }, { id: 'claude-other-c', type: 'model', created_at: '2026-06-01T00:00:00Z', display_name: 'c' }], has_more: false, first_id: null, last_id: null });
  if (p === '/v1/messages') { const b = JSON.parse(body), ids = b.output_config.format.schema.required, o = Object.fromEntries(ids.map(i => [i, i === 'night' ? '밤이 되면 87% 켜져요' : '가짜 AI가 쓴 ' + i])); o.title = '지고는 못 자는 미드'; return out(200, { id: 'm', type: 'message', role: 'assistant', model: b.model, content: [{ type: 'text', text: JSON.stringify(o) }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 } }); }
  out(404, {});
}).listen(0, '127.0.0.1'); await wait(100);
export const F = 'http://127.0.0.1:' + fake.address().port;
export const keys = { NEXON_KEY: 'NK', NEXON_URL: F, NEXON_PER_SEC: 40, RIOT_KEY: 'RK', RIOT_URL: F, DDRAGON_URL: F, ANTHROPIC_API_KEY: 'AK', ANTHROPIC_BASE_URL: F };
export const stockKeys = { STOCK_KEY: 'S+K/=', STOCK_URL: F, STOCK_PER_SEC: 2000, NEWS_ID: 'NI', NEWS_SECRET: 'NSK', NEWS_URL: F };
