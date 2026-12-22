// 롤: 라이엇 공식 API로 사람 한 명의 2년치 판을 읽어요. 두 번째부터는 새로 한 판만
import { gate, ask, pool, Stop } from './gate.mjs';
import LOL from '../calc/lol.js';

export function riot({ key, base, ddragon = 'https://ddragon.leagueoflegends.com', names, keepNames }) {
  const first = [[20, 1], [100, 120]], G = { asia: gate(first), kr: gate(first) };
  async function get(where, path, prio) {
    for (let i = 0; ; i++) {
      const r = await ask((base || `https://${where}.api.riotgames.com`) + path, { 'X-Riot-Token': key }, () => G[where].turn(prio));
      const lim = r.headers.get('x-app-rate-limit'); if (lim) G[where].set(lim.split(',').map(x => x.split(':').map(Number)));
      if (r.ok) return r.json();
      await r.body?.cancel();
      if (r.status === 404) return null;
      if (r.status === 401 || r.status === 403) throw new Stop('key', 'riot ' + r.status);
      if (r.status !== 429 || i >= 5) throw new Stop('busy', 'riot ' + r.status);
      G[where].rest((+r.headers.get('retry-after') || 5) * 1000);
    }
  }

  // 챔피언 번호 → 한글 이름. 하루에 한 번
  let ko = names || {}, koAt = 0;
  async function champs() {
    if (Date.now() - koAt < 864e5) return;
    try {
      const j = async u => { const r = await fetch(ddragon + u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error(r.status); return r.json(); };
      const v = (await j('/api/versions.json'))[0], d = (await j(`/cdn/${v}/data/ko_KR/champion.json`)).data;
      ko = Object.fromEntries(Object.values(d).map(c => [c.key, c.name])); koAt = Date.now(); keepNames && keepNames(ko);
    } catch (e) { console.log('챔피언 이름을 못 받았어요', e.message); }
  }

  // 판 하나에서 필요한 것만: calc/lol.js 의 판 모양 + 판 번호
  function slim(m, puuid) {
    const i = m && m.info, me = i && i.participants.find(p => p.puuid === puuid); if (!me) return null;
    const sec = i.gameEndTimestamp ? i.gameDuration : Math.round(i.gameDuration / 1000);
    if (sec < 300 || /^Abort/.test(i.endOfGameResult || '')) return null; // 다시하기 · 취소된 판
    const q = LOL.queue(i.queueId, i.mapId), pos = i.mapId === 11 ? LOL.POS[me.teamPosition] || '' : '';
    return [i.gameStartTimestamp, sec, q, pos, ko[me.championId] || me.championName, me.win ? 1 : 0, me.kills, me.deaths, me.assists, i.participants.reduce((a, p) => a + (p.teamId === me.teamId ? p.kills : 0), 0), +m.metadata.matchId.split('_')[1]];
  }

  /* P = 저장해 둔 것 { name, recs, todo, scan, tier, mastery } · tell(단계, 몇 개, 모두) */
  async function read(P, tell, save) {
    tell(0); await champs();
    const [name, tag] = P.name.split('#'), who = await get('asia', `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`, 0);
    if (!who) throw new Stop('none');
    P.name = `${who.gameName || name}#${who.tagLine || tag}`; const id = who.puuid, now = Date.now();
    const [rank, mas] = await Promise.all([get('kr', '/lol/league/v4/entries/by-puuid/' + id, 0), get('kr', '/lol/champion-mastery/v4/champion-masteries/by-puuid/' + id, 0)]);
    const solo = (rank || []).find(r => r.queueType === 'RANKED_SOLO_5x5'); P.tier = solo ? LOL.tier(solo.tier, solo.rank) : '';
    P.mastery = Object.fromEntries((mas || []).map(m => [ko[m.championId] || m.championId, m.championPoints]));

    // 판 번호 목록: 처음엔 2년치, 다음부터는 지난번 뒤로 (하루 겹쳐서). 번호가 클수록 새 판
    tell(1); P.recs = P.recs || []; const old = now - 730 * 864e5, since = Math.floor(Math.max(old, (P.scan || 0) - 864e5) / 1000), have = new Set(P.recs.map(r => r[10])), todo = new Set(P.todo || []);
    for (let s = 0; ; s += 100) { const L = await get('asia', `/lol/match/v5/matches/by-puuid/${id}/ids?startTime=${since}&start=${s}&count=100`, 0) || []; for (const x of L) if (!have.has(+x.split('_')[1])) todo.add(x); if (L.length < 100) break; }
    P.scan = now; P.recs = P.recs.filter(r => r[0] > old);
    const list = [...todo].sort((a, b) => b.split('_')[1] - a.split('_')[1]), of = list.length; let n = 0;
    const one = prio => async x => { const r = slim(await get('asia', '/lol/match/v5/matches/' + x, prio), id); if (r) P.recs.push(r); todo.delete(x); n++; P.todo = [...todo]; tell(of > 20 && n > 20 ? 2 : 1, n, n > 20 ? of : Math.min(20, of)); if (n % 50 === 0) await save(); };
    P.todo = list; await pool(list.slice(0, 20), 10, one(0)); if (of > 20) { tell(2, n, of); await save(); } await pool(list.slice(20), 10, one(1));
    P.full = true; if (!P.recs.length) throw new Stop('empty');
  }
  const stat = P => LOL.stat(P.recs || [], { now: P.scan, all: P.full, mastery: P.mastery, tier: P.tier });
  return { read, stat, say: LOL.say, title: LOL.title };
}
