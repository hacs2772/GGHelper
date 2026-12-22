// 가짜 넥슨 · 라이엇 · AI. 검사할 때만 써요 (test.mjs). 사람 이름은 졸린오리 · 감자튀김만 있어요
import http from 'node:http';
const DAY = 864e5, wait = ms => new Promise(r => setTimeout(r, ms));
export const log = [], hit = p => log.filter(x => x.p.startsWith(p)).length;
export const T0 = Date.now(), GAMES = 260, over = { riot: 0, nexon: 0 }, win = { riot: [], nexon: [] };
const fast = (who, n, ms) => { const t = Date.now(), L = win[who] = win[who].filter(x => t - x < ms); L.push(t); if (L.length > n) { over[who]++; return true; } };
export const S = { extra: 0, flaky: 1, keyBad: false, lim429: 0, slow: 0 }; // 검사에서 바꿔 보는 것
const matchOf = no => {
  const i = 1000 + GAMES + S.extra - no, t = no > 1000 + GAMES ? T0 - 36e5 : T0 - (i + 1) * 2 * DAY / 2.0 - 36e5, me = { puuid: 'PU', championId: no % 3 ? 103 : 64, championName: 'Ahri', teamPosition: no % 5 ? 'MIDDLE' : 'JUNGLE', teamId: 100, win: no % 2 === 0, kills: 5, deaths: 3, assists: 7 };
  return { metadata: { matchId: 'KR_' + no }, info: { gameStartTimestamp: Math.round(t), gameEndTimestamp: 1, gameDuration: no === 1100 ? 200 : 1800, queueId: no % 4 ? 420 : 450, mapId: no % 4 ? 11 : 12, endOfGameResult: 'GameComplete', participants: [no % 4 ? me : { ...me, teamPosition: '' }, ...Array.from({ length: 4 }, () => ({ puuid: 'x', teamId: 100, kills: 3 })), ...Array.from({ length: 5 }, () => ({ puuid: 'y', teamId: 200, kills: 9 }))] } };
};
const kst = new Date(Date.now() + 9 * 36e5), ymd = t => new Date(t).toISOString().slice(0, 10), T = Date.parse(ymd(+kst)); export const today = T;
const lvl = t => { const d = Math.round((T - t) / DAY); return d < 0 ? 0 : d <= 30 ? 280 + (30 - d) * .02 : 280; }; // 30일 전부터 날마다 2%씩
export const fake = http.createServer(async (q, s) => {
  const u = new URL(q.url, 'http://x'), p = u.pathname, out = (c, v, h = {}) => { s.writeHead(c, { 'content-type': 'application/json', ...h }); s.end(JSON.stringify(v)); }; let body = ''; for await (const c of q) body += c;
  if (S.slow) await wait(S.slow); log.push({ p, q: u.searchParams, h: q.headers, body });
  if (p === '/api/versions.json') return out(200, ['1.1.1']);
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
    if (k === 'id') return Q.get('character_name') === '감자튀김' ? out(200, { ocid: 'OC' }) : Q.get('character_name') === '점검중' ? out(400, { error: { name: 'OPENAPI00011' } }) : out(400, { error: { name: 'OPENAPI00004' } });
    if (k === 'character/basic') { const d = Q.get('date'), v = lvl(d ? Date.parse(d) : T); return out(200, { character_name: '감자튀김', world_name: '스카니아', character_class: '비숍', character_level: Math.floor(v), character_exp_rate: ((v % 1) * 100).toFixed(3), character_guild_name: '국밥단', character_date_create: '2020-12-24T00:00+09:00' }); }
    if (k === 'character/item-equipment') return out(200, { item_equipment: [{ item_equipment_slot: '무기', item_name: '아케인셰이드 스태프', starforce: '17', potential_option_grade: '유니크' }, { item_equipment_slot: '모자', item_name: '앱솔랩스', starforce: '15', potential_option_grade: '에픽' }, { item_equipment_slot: '벨트', item_name: '타일런트', starforce: '10', potential_option_grade: null }, { item_equipment_slot: '훈장', item_name: '훈장', starforce: '0', potential_option_grade: null }, { item_equipment_slot: '반지4', item_name: '특수 반지', starforce: '0', potential_option_grade: null }] });
    if (k === 'character/stat') return out(200, { final_stat: [{ stat_name: '전투력', stat_value: '91204321' }] });
    if (k === 'character/propensity') return out(200, { charisma_level: 74, sensibility_level: 100, insight_level: 91, willingness_level: 66, handicraft_level: 31, charm_level: 100 });
    if (k === 'user/union') return out(200, { union_level: 8240 }); if (k === 'character/dojang') return out(200, { dojang_best_floor: 58 }); if (k === 'character/popularity') return out(200, { popularity: 211 });
    if (k === 'ranking/overall') return out(200, { ranking: [{ character_name: '감자튀김', ranking: Q.get('class') === '마법사-비숍' ? 6120 : Q.get('world_name') ? 121400 : 121400 }] });
  }
  if (p === '/v1/models') return out(200, { data: [{ id: 'claude-opus-a', type: 'model', created_at: '2025-01-01T00:00:00Z', display_name: 'a' }, { id: 'claude-opus-b', type: 'model', created_at: '2026-01-01T00:00:00Z', display_name: 'b' }, { id: 'claude-other-c', type: 'model', created_at: '2026-06-01T00:00:00Z', display_name: 'c' }], has_more: false, first_id: null, last_id: null });
  if (p === '/v1/messages') { const b = JSON.parse(body), ids = b.output_config.format.schema.required, o = Object.fromEntries(ids.map(i => [i, i === 'night' ? '밤이 되면 87% 켜져요' : '가짜 AI가 쓴 ' + i])); o.title = '지고는 못 자는 미드'; return out(200, { id: 'm', type: 'message', role: 'assistant', model: b.model, content: [{ type: 'text', text: JSON.stringify(o) }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 } }); }
  out(404, {});
}).listen(0, '127.0.0.1'); await wait(100);
export const F = 'http://127.0.0.1:' + fake.address().port;
export const keys = { NEXON_KEY: 'NK', NEXON_URL: F, NEXON_PER_SEC: 40, RIOT_KEY: 'RK', RIOT_URL: F, DDRAGON_URL: F, ANTHROPIC_API_KEY: 'AK', ANTHROPIC_BASE_URL: F };
