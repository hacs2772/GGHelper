// 메이플: 넥슨 오픈 API로 캐릭터 하나와 최근 90일 경험치를 읽어요. 다음 날부터는 새 날짜만
import { gate, ask, Stop } from './gate.mjs';
import MAPLE from '../calc/maple.js';
const DAY = 864e5, KST = 9 * 36e5, N = 91, ymd = t => new Date(t).toISOString().slice(0, 10);
// 별 · 잠재를 올리는 자리만 (훈장 · 뱃지 · 포켓처럼 못 올리는 것은 빼요)
const SLOT = /^(무기|모자|상의|하의|신발|장갑|망토|어깨장식|귀고리|얼굴장식|눈장식|펜던트2?|벨트|반지[1-4]|기계 심장)$/;
const JOB = { 전사: ['히어로', '팔라딘', '다크나이트'], 마법사: ['아크메이지(불,독)', '아크메이지(썬,콜)', '비숍'], 궁수: ['보우마스터', '신궁', '패스파인더'], 도적: ['나이트로드', '섀도어', '듀얼블레이더'], 해적: ['바이퍼', '캡틴', '캐논마스터'],
  기사단: ['소울마스터', '플레임위자드', '윈드브레이커', '나이트워커', '스트라이커', '미하일'], 레지스탕스: ['배틀메이지', '와일드헌터', '메카닉', '블래스터', '제논', '데몬슬레이어', '데몬어벤져'], 초월자: ['제로'], '프렌즈 월드': ['키네시스'] };
const ALONE = ['아란', '에반', '루미너스', '메르세데스', '은월', '엔젤릭버스터', '카데나', '일리움', '아크', '호영', '아델', '카인', '라라', '칼리'];
const job = c => { for (const g in JOB) if (JOB[g].includes(c)) return `${g}-${c}`; return ALONE.includes(c) ? c + '-전체 전직' : ''; };

export function nexon({ key, base = 'https://open.api.nexon.com', perSec = 5 }) {
  const G = gate([[perSec, 1]]);
  async function get(path, query, prio = 0) {
    const u = base + '/maplestory/v1/' + path + '?' + new URLSearchParams(query);
    for (let i = 0; ; i++) {
      const r = await ask(u, { 'x-nxopen-api-key': key }, () => G.turn(prio)); if (r.ok) return r.json();
      const code = ((await r.json().catch(() => ({}))).error || {}).name || '';
      if (code === 'OPENAPI00005' || r.status === 401 || r.status === 403) throw new Stop('key', 'nexon ' + code);
      if (r.status === 429 || code === 'OPENAPI00007') { if (i >= 3) throw new Stop('busy', 'nexon ' + code); G.rest(1500 * (i + 1)); continue; }
      if (/OPENAPI000(09|10|11)/.test(code)) throw new Stop('busy', 'nexon ' + code);
      return null; // 없는 이름이거나 그 날짜 기록이 없음
    }
  }

  /* P = 저장해 둔 것 { name, me: 캐릭터, lv: {날짜: [레벨, 경험치 %]} } */
  async function read(P, tell, save) {
    tell(0); const id = await get('id', { character_name: P.name }); if (!id || !id.ocid) throw new Stop('none');
    const ocid = id.ocid, b = await get('character/basic', { ocid }); if (!b || !b.character_name) throw new Stop('none');
    tell(1); const now = Date.now() + KST, today = Math.floor(now / DAY) * DAY, rday = ymd(new Date(now).getUTCHours() >= 10 ? today : today - DAY), cls = b.character_class, jn = job(cls); let n = 0;
    const c = p => p.then(x => { tell(1, ++n, 9); return x; }), rank = q => c(get('ranking/overall', { date: rday, ocid, ...q })).then(r => ((r && r.ranking || []).find(x => x.character_name === b.character_name) || {}).ranking || 0);
    const [it, st, tr, un, dj, pop, r1, r2, r3] = await Promise.all([c(get('character/item-equipment', { ocid })), c(get('character/stat', { ocid })), c(get('character/propensity', { ocid })), c(get('user/union', { ocid })), c(get('character/dojang', { ocid })), c(get('character/popularity', { ocid })),
      rank({}), rank({ world_name: b.world_name }), jn ? rank({ class: jn }) : c(Promise.resolve(0))]);
    const cp = +((st && st.final_stat || []).find(x => x.stat_name === '전투력') || {}).stat_value || 0, T = tr || {}, made = Date.parse((b.character_date_create || '').slice(0, 10)) || 0;
    P.name = b.character_name;
    P.me = {
      nm: b.character_name, cls, world: b.world_name, lv: b.character_level, ex: +b.character_exp_rate || 0, guild: b.character_guild_name || '', made, cp: Math.round(cp / 10000), union: un && un.union_level || 0, dojo: dj && dj.dojang_best_floor || 0, pop: pop && pop.popularity || 0,
      // 월드 · 직업으로 좁혔는데 전체 순위와 똑같으면 좁혀지지 않은 것이라 안 보여 줘요
      rk: [['전체', r1], [b.world_name, r2 < r1 ? r2 : 0], [cls, r3 < r1 ? r3 : 0]].filter(x => x[1]),
      tr: tr ? { 카리스마: T.charisma_level, 감성: T.sensibility_level, 통찰력: T.insight_level, 의지: T.willingness_level, 손재주: T.handicraft_level, 매력: T.charm_level } : {},
      gear: (it && it.item_equipment || []).filter(g => SLOT.test(g.item_equipment_slot) && (+g.starforce || g.potential_option_grade)).map(g => ({ s: g.item_equipment_slot, n: g.item_name, st: +g.starforce || 0, p: g.potential_option_grade || '' })),
    };

    // 날마다 경험치: 어제까지 91일. 양 끝이 같으면 그 사이는 하나도 안 오른 것이라 안 불러요 (하루 몫 아끼기)
    const end = today - (new Date(now).getUTCHours() < 3 ? 2 : 1) * DAY, D = Array.from({ length: N }, (_, i) => end - (N - 1 - i) * DAY), floor = Math.max(made, Date.UTC(2023, 11, 21)), was = P.lv || {}, L = D.map(t => was[ymd(t)]);
    const left = () => L.filter(x => x === undefined).length, told = () => tell(2, 90 - Math.min(90, left()), 90);
    const one = async i => { if (L[i] !== undefined) return; const r = D[i] < floor ? null : await get('character/basic', { ocid, date: ymd(D[i]) }, 1); L[i] = r && r.character_level ? [r.character_level, +r.character_exp_rate || 0] : null; told(); };
    const same = (a, b) => a && b ? a[0] === b[0] && a[1] === b[1] : a === b;
    const fill = async (i, j) => { if (j - i < 2) return; if (same(L[i], L[j]) && (L[i] || D[j] < floor)) { for (let k = i + 1; k < j; k++) if (L[k] === undefined) L[k] = L[i]; return told(); } const m = i + j >> 1; await one(m); await Promise.all([fill(i, m), fill(m, j)]); };
    told(); await Promise.all([one(0), one(N - 1)]); await fill(0, N - 1);
    P.lv = Object.fromEntries(D.map((t, i) => [ymd(t), L[i]])); P.day0 = D[1]; await save();
  }
  const stat = P => P.lv && P.day0 ? MAPLE.stat(P.me, Array.from({ length: N }, (_, i) => P.lv[ymd(P.day0 + (i - 1) * DAY)]), P.day0) : null;
  // 하는 중인 이벤트 [이름, 끝나는 날 20270113, 주소]. 하루에 한 번만 물어봐요. 끝이 0시면 그 전날까지예요
  let ev = null, evAt = 0;
  async function events() {
    if (Date.now() - evAt < DAY) return ev; evAt = Date.now() - DAY + 6e5; const r = await get('notice-event', {}); // 안 되면 10분 뒤에 다시
    const L = (r && r.event_notice || []).map(x => { const t = Date.parse(x.date_event_end || ''); return [String(x.title || '').trim().slice(0, 60), t ? +ymd(t - 1 + KST).replace(/-/g, '') : 0, /^https:\/\/maplestory\.nexon\.com\//.test(x.url || '') ? x.url : '']; }).filter(x => x[0] && x[1]);
    if (L.length) { ev = L.slice(0, 60); evAt = Date.now(); } return ev;
  }
  return { read, events, stat, say: MAPLE.say, title: MAPLE.title };
}
